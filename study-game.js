/**
 * AKHILLA | وضع المذاكرة: "مناوبة الطوارئ" (study-game.js)
 * كل اختبار = حالة في الطوارئ. الصح بيقدّم العلاج، والغلط بيقلل استقرار الحالة.
 */
import {
  normalizeQuestion, gradeSingleQuestion, evaluateExamAttempt, buildExamAttemptPayload,
  canAiGradeEssay, buildEssayGradingPrompt, parseAiGradingResponse,
  detectTextDirection, optionIndexToLetter
} from "./exam-engine.js";
import { avatar, getBuddy } from "./characters.js";

const MAX_XRAY = 2;       // أشعة (50:50)
const MAX_CONSULT = 2;    // استشارة زميل
const MAX_TRIES = 3;      // أقصى مرات يرجع فيها نفس السؤال في جولة الأخطاء
const DRAFT_PREFIX = "akhilla_study_draft_";
const CALM_KEY = "akhilla_study_calm";

const PRAISE_OK = ["إجابة صحيحة", "قرار سليم", "تمام يا دكتور"];
const PRAISE_COMBO = ["سلسلة قوية", "أداء ثابت تحت الضغط"];
const PRAISE_RETRY = ["اتصلّحت من أول الغلطة"];
const PRAISE_WRONG = ["غلط. اقرا الشرح قبل ما تكمّل", "غلط، وهيرجع لك في المراجعة"];
const rankOf = (pct) => (pct >= 90 ? "استشاري" : pct >= 75 ? "أخصائي" : pct >= 55 ? "طبيب مقيم" : "طبيب امتياز");

// اختيارات بتشاور على مكانها أو على اختيارات تانية: ممنوع تتخلط
const ORDER_SENSITIVE = /(all|none|both)\s+(of\s+)?(the\s+)?(above|these|them|previous)|\b(all|none) of\b|\babove\b|\b[A-F]\s*(and|&|or|\+)\s*[A-F]\b|\bboth\s+[A-F]\b|(كل|جميع)\s+(ما|مما)|ما\s+سبق|مما\s+سبق|لا\s+شيء|لا\s+توجد|كلاهما|كليهما|(^|\s)[أابجد]\s*و\s*[أابجد]($|\s)/i;
const LETTER_REFERENCE = /\b(option|choice|answer)\s*\(?[A-F]\b|(الاختيار|الإجابة|اختيار)\s*\(?([A-F]|[أبجد])(\)|\s|$|\.)/;

const pickRand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const hashOf = (s) => [...String(s)].reduce((h, c) => ((h * 31) + c.charCodeAt(0)) >>> 0, 7);
const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
const comboBonusFor = (best) => (best >= 3 ? Math.min(30, best * 3) : 0);

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function flattenItems(questions, passageLabel) {
  const items = [];
  questions.forEach((q, blockIdx) => {
    if (q.type === "passage") {
      (q.subQuestions || []).forEach((sq, subIdx) => items.push({
        key: `${blockIdx}:${subIdx}`, blockIdx, subIdx, question: sq, label: `${blockIdx + 1}.${subIdx + 1}`,
        passage: q.passage || "", passageTitle: q.title || passageLabel, passageImageUrl: q.imageUrl || ""
      }));
    } else {
      items.push({ key: String(blockIdx), blockIdx, subIdx: null, question: q, label: String(blockIdx + 1), passage: "", passageTitle: "", passageImageUrl: "" });
    }
  });
  return items;
}

export function createStudyRunner(app) {
  const { esc, t, ico, pick, safeUrl, toast, openModal, api } = app;

  const isCalm = () => { try { return localStorage.getItem(CALM_KEY) === "on"; } catch { return false; } };
  const setCalm = (on) => { try { localStorage.setItem(CALM_KEY, on ? "on" : "off"); } catch { /* ignore */ } };

  function banner(emoji, text, tone = "hot") {
    document.querySelectorAll(".study-banner").forEach((n) => n.remove());
    if (isCalm()) return;
    const el = document.createElement("div");
    el.className = `study-banner tone-${tone}`;
    el.innerHTML = `<strong>${esc(text)}</strong>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1900);
  }

  function countUp(el, to, { prefix = "", suffix = "" } = {}) {
    if (!el) return;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 900);
      el.textContent = `${prefix}${Math.round(to * (1 - Math.pow(1 - p, 3)))}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function openHelp(maxHearts, onClose) {
    const item = (icon, title, body) => `<div class="study-help-item"><div><h4>${title}</h4><p>${body}</p></div></div>`;
    openModal({
      title: "إزاي بتلعب؟",
      panelClass: "study-help-panel",
      bodyHtml: `<div class="study-help">
        <p class="study-help-lead">انت <b>النبطشي</b> في الطوارئ. ده تدريب: بعد كل سؤال بتشوف الإجابة والشرح.</p>
        ${item("", "شاشة المراقبة", "الإجابة الصح بتقدّم العلاج. الغلط أو التخطي بيقلل استقرار الحالة، والنبض بيسرع.")}
        ${maxHearts ? item("", "هامش الخطأ", `عندك ${maxHearts} أخطاء مسموحة.`) : ""}
        ${item("", "مدى ثقتك", "لو جاوبت «وأنا متأكد» وغلطت بتخسر الضعف. و3 إجابات واثقة صح ورا بعض بترجّع خطأ.")}
        ${item("", "الأدوات", `استبعاد اختيارين (${MAX_XRAY}) واستشارة زميل (${MAX_CONSULT}).`)}
        ${item("", "مراجعة الأخطاء", `اللي غلطت فيه بيرجع في الآخر (بحد أقصى ${MAX_TRIES} مرات).`)}
        ${item("", "XP", "دقة أول محاولة + مكافأة السلسلة. رصيدك بيزيد بالفرق عن أحسن مرة ليك.")}
        <button type="button" class="btn btn-primary btn-block mt-3" id="study-help-ok">فهمت</button>
      </div>`,
      onMount: (close) => { document.getElementById("study-help-ok").onclick = () => { close(); onClose?.(); }; }
    });
  }

  return async function renderStudyQuizRunner(container, examId, opts = {}) {
    app.cleanup();
    const uid = app.state.user.uid;
    const snap = await api.getDoc(api.doc(api.db, "exams", examId)).catch(() => null);
    const emptyView = (msg) => {
      container.innerHTML = `<div class="empty-state"><p class="mb-4">${esc(msg)}</p><a href="#/exams" class="btn btn-primary">${esc(t("backToExams"))}</a></div>`;
    };
    if (!snap || !snap.exists()) return emptyView(t("noData"));
    const exam = { id: snap.id, ...snap.data() };
    const subSnap = exam.subjectId ? await api.getDoc(api.doc(api.db, "subjects", exam.subjectId)).catch(() => null) : null;
    const subject = subSnap && subSnap.exists() ? subSnap.data() : null;
    const subjectLabel = subject ? [subject.code, subject.nameAr, subject.nameEn].filter(Boolean).join(" — ") : "";
    const questions = (Array.isArray(exam.questions) ? exam.questions : []).map((q) => normalizeQuestion(q));
    const items = flattenItems(questions, t("passageLabel"));
    if (!container.isConnected) return;
    if (items.length === 0) return emptyView("لا توجد أسئلة مضافة في هذا الاختبار بعد.");

    const byKey = new Map(items.map((it) => [it.key, it]));
    const total = items.length;
    const maxHearts = app.getStudyHearts(exam);
    const examTitle = pick(exam, "title");
    const maxXp = exam.xpReward !== undefined && exam.xpReward !== null ? Math.max(0, Number(exam.xpReward)) : 80;
    const signature = `${total}:${hashOf(JSON.stringify(questions))}`;
    const draftKey = `${DRAFT_PREFIX}${uid}_${exam.id}`;
    const weakKey = `akhilla_study_weak_${uid}_${exam.id}`;
    const readWeak = () => { try { const w = JSON.parse(localStorage.getItem(weakKey) || "null"); return w?.sig === signature ? w.keys.filter((k) => byKey.has(k)) : []; } catch { return []; } };
    const storeWeak = (keys) => { try { localStorage.setItem(weakKey, JSON.stringify({ sig: signature, keys })); } catch { /* ignore */ } };

    const freshState = () => ({
      sig: signature,
      queue: items.map((it) => ({ key: it.key, isRetry: false })),
      index: 0, phase: "answering", answer: null, grade: null, inRetry: false,
      retry: [],                 // مفاتيح هترجع في موجة الأخطاء الجاية
      tries: {},                 // key -> عدد مرات الرجوع
      weak: [],                  // كل سؤال احتاج مراجعة
      damage: {},                // key -> 1 أو 0.5 من دم المرض
      order: {},                 // ترتيب الاختيارات المعروض
      eliminated: {},            // key -> اختيارات اتشالت
      assisted: {},              // key -> استعان بمساعدة
      hints: {},                 // key -> نص استشارة الزميل
      firstAnswers: questions.map((q) => (q.type === "passage" ? new Array(q.subQuestions.length).fill(null) : null)),
      selfRatings: {}, aiGrades: {}, sure: false, sureTotal: 0, sureRight: 0, sureRun: 0, traps: [], drill: 0,
      hearts: maxHearts, unlimited: false, combo: 0, bestCombo: 0,
      xray: MAX_XRAY, consult: MAX_CONSULT, raged: false, elapsed: 0
    });

    const readDraft = () => {
      try {
        const d = JSON.parse(localStorage.getItem(draftKey) || "null");
        return d && d.sig === signature && d.queue?.length && d.queue.every((x) => byKey.has(x.key)) ? d : null;
      } catch { return null; }
    };
    const clearDraft = () => { try { localStorage.removeItem(draftKey); } catch { /* ignore */ } };

    let S = freshState();
    let started = false, finished = false, alive = true, freshQ = true, passageOpen = true;
    let fx = "", gained = 0, lostHeart = false, startedAt = 0, aiConfig = null;

    const elapsedSec = () => S.elapsed + (startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0);
    const save = () => {
      if (!started || finished || S.drill) return;
      try {
        localStorage.setItem(draftKey, JSON.stringify({ ...S, elapsed: elapsedSec(), phase: S.phase === "checking" ? "answering" : S.phase }));
      } catch { /* التخزين ممتلئ أو مقفول: اللعب يكمل عادي */ }
    };

    const onHide = () => save();
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    document.body.classList.add("study-immersive");
    app.setCleanup(() => {
      save();
      alive = false;
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onHide);
      document.body.classList.remove("study-immersive");
      document.querySelectorAll(".study-banner").forEach((n) => n.remove());
      const modal = document.getElementById("modal-root");
      if (modal) modal.innerHTML = "";
    });

    /* ---------- قواعد اللعبة ---------- */
    const entry = () => S.queue[S.index];
    const curItem = () => byKey.get(entry().key);
    const viewKey = () => `${entry().key}#${entry().isRetry ? S.tries[entry().key] || 1 : 0}`;
    const liveEval = () => evaluateExamAttempt(questions, S.firstAnswers, S.selfRatings, S.aiGrades);
    const runXp = (evalRes = liveEval()) => (maxXp > 0 ? Math.round((evalRes.percentage / 100) * maxXp) + comboBonusFor(S.bestCombo) : 0);
    const curedRatio = () => Object.values(S.damage).reduce((a, b) => a + b, 0) / (S.drill || total);
    const heartsActive = () => maxHearts > 0 && !isCalm() && !S.unlimited;
    const isRage = () => !isCalm() && !S.inRetry && S.phase !== "interstitial" && total >= 6 && S.index >= S.queue.length - 3;

    function orderFor(q) {
      const key = viewKey();
      const n = (q.options || []).length;
      if (!S.order[key] || S.order[key].length !== n) {
        const natural = [...Array(n).keys()];
        const locked = q.options.some((o) => ORDER_SENSITIVE.test(String(o))) || LETTER_REFERENCE.test(`${q.explanation || ""} ${q.q || ""}`);
        S.order[key] = locked ? natural : shuffle(natural);
      }
      return S.order[key];
    }

    const hasInput = (q) => {
      if (q.type === "mcq") return S.answer !== null && S.answer !== undefined;
      if (q.type === "tf") return S.answer === true || S.answer === false;
      return String(S.answer ?? "").trim().length > 0;
    };

    function setFirstAnswer(item, value) {
      if (item.subIdx !== null) S.firstAnswers[item.blockIdx][item.subIdx] = value;
      else S.firstAnswers[item.blockIdx] = value;
    }

    function queueForReview(key) {
      if (!S.weak.includes(key)) S.weak.push(key);
      if ((S.tries[key] || 0) < MAX_TRIES && !S.retry.includes(key)) {
        S.tries[key] = (S.tries[key] || 0) + 1;
        S.retry.push(key);
      }
    }

    function applyOutcome(grade, { skipped = false, xpBefore }) {
      const { key, isRetry } = entry();
      const assisted = Boolean(S.assisted[viewKey()]);
      grade._assisted = assisted;
      grade._skipped = skipped;
      const sure = S.sure && !skipped;
      grade._sure = sure;
      if (sure) {
        S.sureTotal++;
        if (grade.status === "correct") { S.sureRight++; S.sureRun++; if (heartsActive() && S.sureRun % 3 === 0 && S.hearts < maxHearts) { S.hearts++; toast("3 إجابات واثقة صح: استرجعت خطأ", "success"); } }
        else { S.sureRun = 0; if (grade.status === "wrong" && !S.traps.includes(key)) S.traps.push(key); }
      }
      lostHeart = false;

      if (grade.status === "correct") {
        S.damage[key] = 1;
        if (assisted) {
          fx = "hit"; app.playSound("partial");
          if (!isRetry) queueForReview(key);
        } else {
          S.combo++;
          S.bestCombo = Math.max(S.bestCombo, S.combo);
          fx = S.combo >= 3 ? "crit" : "hit";
          app.playSound(S.combo >= 3 ? "combo" : "correct");
          if (S.combo === 3) banner("", "3 صح ورا بعض", "hot");
          else if (S.combo === 5) banner("", "5 ورا بعض: الحالة بتستجيب", "blaze");
          else if (S.combo === 10) banner("", "10 ورا بعض: أداء استشاري", "legend");
        }
      } else if (grade.status === "partial") {
        S.damage[key] = Math.max(S.damage[key] || 0, 0.5);
        S.combo = 0; fx = "hit"; app.playSound("partial");
        queueForReview(key);
      } else {
        S.combo = 0; fx = "attack"; app.playSound("wrong");
        if (heartsActive() && S.hearts > 0) { S.hearts = Math.max(0, S.hearts - (sure ? 2 : 1)); lostHeart = true; }
        if (!isCalm()) navigator.vibrate?.([30, 40, 30]);
        queueForReview(key);
      }
      S.grade = grade;
      S.phase = "feedback";
      gained = Math.max(0, runXp() - xpBefore);
      if (S.drill) gained = 0;
      if (gained > 0) app.xpPop(gained);
      save();
      renderStep();
    }

    async function check({ skip = false } = {}) {
      if (S.phase !== "answering" || finished) return;
      const item = curItem(), q = item.question, retry = entry().isRetry;
      if (!skip && !hasInput(q)) { toast("اختار أو اكتب إجابتك الأول، أو اضغط تخطي", "warning"); return; }
      const value = skip ? null : S.answer;
      const xpBefore = runXp();
      if (!retry) setFirstAnswer(item, value);
      if (skip) return applyOutcome(gradeSingleQuestion(q, null), { skipped: true, xpBefore });

      if (q.type === "essay" && canAiGradeEssay(q)) {
        S.phase = "checking"; renderStep();
        if (!aiConfig) aiConfig = await app.loadAiConfig();
        if (aiConfig.enabled !== false) {
          try {
            const single = [{ key: item.key, question: q.q, modelAnswer: q.answer, keywords: q.keywords || [], studentAnswer: String(value || "").trim(), maxPoints: q.points || 1, passageContext: item.passage || "" }];
            const prompt = buildEssayGradingPrompt(single, { strictness: aiConfig.strictness || "balanced", subjectName: subjectLabel, examTitle });
            const { rawText, modelUsed } = await app.callAi(prompt, aiConfig, 20000);
            const aiGrade = parseAiGradingResponse(rawText, single)[item.key];
            if (!alive) return;
            if (aiGrade) {
              aiGrade.model = modelUsed;
              if (!retry) S.aiGrades[item.key] = aiGrade;
              return applyOutcome(gradeSingleQuestion(q, value, null, aiGrade), { xpBefore });
            }
          } catch {
            if (alive) toast("تعذر تصحيح AI، قيّم إجابتك بنفسك", "warning");
          }
        }
        if (!alive) return;
        S.phase = "answering";
      }
      const grade = gradeSingleQuestion(q, value);
      if (grade.status === "needs_self_review") { S.grade = grade; S.phase = "await_self"; save(); renderStep(); return; }
      applyOutcome(grade, { xpBefore });
    }

    function rate(ratio) {
      if (S.phase !== "await_self") return;
      const item = curItem();
      const xpBefore = runXp();
      if (!entry().isRetry) S.selfRatings[item.key] = ratio;
      applyOutcome(gradeSingleQuestion(item.question, S.answer, ratio), { xpBefore });
    }

    function removeOptions(q, count) {
      const key = viewKey();
      const gone = new Set(S.eliminated[key] || []);
      const wrong = (q.options || []).map((_, i) => i).filter((i) => i !== Number(q.answer) && !gone.has(i));
      const removed = shuffle(wrong).slice(0, count);
      removed.forEach((i) => gone.add(i));
      S.eliminated[key] = [...gone];
      if (removed.includes(S.answer)) S.answer = null;
      return removed;
    }

    const liveOptions = (q) => (q.options || []).length - (S.eliminated[viewKey()] || []).length;
    const canXray = (q) => q.type === "mcq" && S.xray > 0 && liveOptions(q) >= 4;
    const canConsult = (q) => {
      if (S.consult <= 0 || S.hints[viewKey()]) return false;
      if (q.type === "mcq") return liveOptions(q) >= 3;
      if (q.type === "term") return Boolean(q.answer);
      if (q.type === "essay") return (q.keywords || []).length > 0;
      return false;
    };

    function useXray() {
      const q = curItem().question;
      if (S.phase !== "answering" || !canXray(q)) return;
      removeOptions(q, 2);
      S.assisted[viewKey()] = true; S.xray--;
      app.playSound("partial"); save(); renderStep();
    }

    function useConsult() {
      const q = curItem().question;
      if (S.phase !== "answering" || !canConsult(q)) return;
      let hint = "";
      if (q.type === "mcq") {
        const [i] = removeOptions(q, 1);
        hint = `أنا متأكد إنها مش ${optionIndexToLetter(orderFor(q).indexOf(i), "en")}`;
      } else if (q.type === "term") {
        const letters = String(q.answer).trim();
        hint = `بتبدأ بحرف "${letters[0]}" وعدد حروفها ${letters.replace(/\s+/g, "").length}`;
      } else {
        hint = `متنساش تتكلم عن: ${String(q.keywords[0]).split("|")[0]}`;
      }
      S.hints[viewKey()] = hint;
      S.assisted[viewKey()] = true; S.consult--;
      app.playSound("partial"); save(); renderStep();
    }

    function goTo(index) {
      S.index = index; S.phase = "answering"; S.answer = null; S.grade = null; S.sure = false;
      fx = ""; freshQ = true; gained = 0; lostHeart = false;
      if (isRage() && !S.raged) { S.raged = true; banner("", "آخر 3 قرارات في الحالة", "hot"); app.playSound("wrong"); }
      save(); renderStep(); window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function startRetryWave() {
      S.queue = S.retry.map((key) => ({ key, isRetry: true }));
      S.retry = []; S.inRetry = true;
      goTo(0);
    }

    function proceed() {
      if (S.index < S.queue.length - 1) return goTo(S.index + 1);
      if (S.retry.length === 0) return finish();
      if (S.inRetry) return startRetryWave();
      S.phase = "interstitial"; save(); renderStep();
    }

    function next() {
      if (S.phase !== "feedback" || finished) return;
      if (!heartsActive() || S.hearts > 0) return proceed();
      openModal({
        title: "الحالة حرجة",
        panelClass: "levelup-panel",
        bodyHtml: `<div class="levelup"><h2>خلصت هامش الخطأ</h2><p class="text-sm text-muted">تحب تكمّل إزاي؟</p><div class="stack mt-4"><button type="button" class="btn btn-primary btn-block" id="study-continue-free">كمّل من غير حد للأخطاء</button><button type="button" class="btn btn-secondary btn-block" id="study-restart-fresh">ابدأ الحالة من جديد</button><button type="button" class="btn btn-outline btn-block" id="study-end-now">إنهاء وحفظ النتيجة</button></div></div>`,
        onMount: (close) => {
          document.getElementById("study-continue-free").onclick = () => { S.unlimited = true; close(); proceed(); };
          document.getElementById("study-restart-fresh").onclick = () => { close(); restart(); };
          document.getElementById("study-end-now").onclick = () => { close(); finish(); };
        }
      });
    }

    function restart() {
      finished = true; clearDraft();
      renderStudyQuizRunner(container, exam.id, { skipIntro: true });
    }

    function confirmExit() {
      openModal({
        title: "هتسيب النبطشية؟",
        bodyHtml: `<p class="text-sm mb-4">جولتك محفوظة على الجهاز ده، وتقدر تكمّلها من نفس المكان.</p>
          <div class="modal-footer"><button type="button" class="btn btn-outline" id="study-exit">حفظ وخروج</button><button type="button" class="btn btn-primary" id="study-stay">كمّل</button></div>`,
        onMount: (close) => {
          document.getElementById("study-stay").onclick = close;
          document.getElementById("study-exit").onclick = () => { close(); save(); window.location.hash = "#/exams"; };
        }
      });
    }

    /* ---------- الإنهاء والـ XP ---------- */
    async function finish() {
      if (finished) return;
      const seconds = Math.max(1, elapsedSec());
      finished = true;
      if (S.drill) return finishDrill();
      storeWeak([...new Set([...S.traps, ...S.weak])]);
      const evalRes = liveEval();
      const run = runXp(evalRes);
      container.innerHTML = `<div class="study-wrap"><div class="card study-interstitial"><div class="spinner" style="margin:0 auto 1rem;"></div><strong>جاري حفظ الجولة...</strong></div></div>`;

      // الرصيد يزيد بالفرق عن أحسن جولة سابقة فقط. لو معرفناش الأحسن، منضيفش حاجة.
      let previousBest = null, savedId = null, earned = 0, problem = "";
      try {
        const old = await api.getDocs(api.query(api.collection(api.db, "examAttempts"), api.where("uid", "==", uid)));
        previousBest = old.docs.map((d) => d.data())
          .filter((a) => a.examId === exam.id && a.mode === "study")
          .reduce((best, a) => Math.max(best, maxXp > 0 ? Math.round((Number(a.percentage || 0) / 100) * maxXp) + comboBonusFor(Number(a.bestCombo || 0)) : 0), 0);
        earned = Math.max(0, run - previousBest);
        const ref = await api.addDoc(api.collection(api.db, "examAttempts"), {
          uid, userName: app.state.profile?.fullName || "", mode: "study", bestCombo: S.bestCombo,
          ...buildExamAttemptPayload({ exam, examTitle: `[مذاكرة] ${examTitle}`, questions, answers: S.firstAnswers, selfRatings: S.selfRatings, aiGrades: S.aiGrades, evalRes, earnedXp: earned }),
          createdAt: api.serverTimestamp()
        });
        savedId = ref.id;
        clearDraft();
      } catch (err) {
        earned = 0;
        problem = app.mapError(err);
      }
      if (savedId) await app.awardXp(earned, `وضع المذاكرة: ${examTitle} (${evalRes.percentage}%)`);
      if (!container.isConnected) return;
      renderSummary({ evalRes, run, earned, previousBest, savedId, problem, seconds });
    }

    function finishDrill() {
      // لسه غلط = اللي لسه مستني مراجعة أو ما اتحلش صح
      const keys = S.queue.map((x) => x.key);
      const left = readWeak().filter((k) => keys.includes(k) && S.damage[k] !== 1);
      storeWeak(left);
      document.body.classList.remove("study-immersive");
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-summary"><h1 class="study-rank-title">خلصت مراجعة أخطائك</h1><p class="study-rank-line">${left.length ? `فاضل ${left.length} محتاجين مراجعة كمان` : "صلّحتهم كلهم"}</p><p class="study-calib">جولة تدريب: من غير XP.</p><a href="#/exams" class="btn btn-primary mt-4">${esc(t("backToExams"))}</a></div></div>`;
    }

    function renderSummary({ evalRes, run, earned, previousBest, savedId, problem, seconds }) {
      const ratio = curedRatio();
      const cured = ratio >= 0.999;
      const pct = evalRes.percentage;
      const headline = cured ? "الحالة خرجت بسلام" : ratio >= 0.6 ? "الحالة في تحسن" : "الحالة محتاجة متابعة";
      const line = `تقييمك في النبطشية: ${rankOf(pct)}`;
      const calib = S.sureTotal ? `قلت «متأكد» ${S.sureTotal} مرة وطلع صح ${S.sureRight}.${S.traps.length ? " راجع الأخطاء الواثقة الأول، دي أخطر حاجة في الامتحان." : ""}` : "";
      const weakItems = [...S.traps, ...S.weak.filter((k) => !S.traps.includes(k))].map((k) => byKey.get(k));
      const xpNote = !savedId
        ? `الجولة متحفظتش، فالـ XP لسه متضافش. ${esc(problem)}`
        : earned > 0
          ? previousBest ? `رقم قياسي جديد! أحسن جولة ليك كانت ${previousBest} XP، واتضاف الفرق.` : "أول علاج للحالة دي: الـ XP كله اتضاف."
          : `أحسن جولة ليك ${previousBest} XP. اكسرها عشان رصيدك يزيد.`;
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-summary animate-in">
        <h1 class="study-rank-title">${esc(headline)}</h1>
        <p class="study-rank-line">${esc(line)}</p>
        <div class="study-ring" style="--pct:${pct}"><div class="study-ring-inner"><strong id="sum-acc">${pct}%</strong><span>دقة أول محاولة</span></div></div>
        <p class="page-subtitle mb-2">${esc(examTitle)}</p>${calib ? `<p class="study-calib">${calib}</p>` : ""}
        <div class="study-summary-stats">
          <div class="study-stat-tile combo"><span class="text-xs fw-bold">أطول سلسلة</span><strong>×${S.bestCombo}</strong></div>
          <div class="study-stat-tile time"><span class="text-xs fw-bold">الوقت</span><strong>${clock(seconds)}</strong></div>
          <div class="study-stat-tile weak"><span class="text-xs fw-bold">محتاجة مراجعة</span><strong>${S.weak.length}</strong></div>
          <div class="study-stat-tile xp"><span class="text-xs fw-bold">XP الجولة</span><strong id="sum-xp">${run}</strong><small>اتضاف +${earned}</small></div>
        </div>
        ${weakItems.length ? `<div class="study-weak-list"><h3>راجع دول قبل الامتحان</h3>${weakItems.slice(0, 6).map((it) => `<div class="study-weak-item" dir="auto"><span class="study-q-num">${esc(it.label)}</span><span>${S.traps.includes(it.key) ? "<b>خطأ واثق:</b> " : ""}${esc(String(it.question.q || "").slice(0, 110))}</span></div>`).join("")}${weakItems.length > 6 ? `<p class="text-xs text-muted">+ ${weakItems.length - 6} تانيين</p>` : ""}</div>` : `<p class="study-weak-none">مفيش ولا سؤال محتاج مراجعة!</p>`}
        <p class="study-xp-breakdown">${xpNote}</p>
        <div class="flex-row flex-wrap mt-4" style="justify-content:center;gap:10px;">
          ${savedId ? "" : `<button type="button" class="btn btn-primary" id="study-retry-save">حاول الحفظ تاني</button>`}
          <button type="button" class="btn ${savedId ? "btn-primary" : "btn-secondary"}" id="study-replay-btn">نبطشية جديدة</button>
          ${savedId ? `<a href="#/exams/review/${encodeURIComponent(savedId)}" class="btn btn-outline">${ico("eye", "ico-sm")} عرض الامتحان متصحح</a>` : ""}
          <a href="#/exams" class="btn btn-secondary">← ${esc(t("backToExams"))}</a>
        </div></div></div>`;
      document.body.classList.remove("study-immersive");
      app.playSound("win");
      if (!isCalm()) {
        if (cured && pct >= 90) app.confetti(60, 1500);
        countUp(container.querySelector("#sum-acc"), pct, { suffix: "%" });
        countUp(container.querySelector("#sum-xp"), run);
      }
      container.querySelector("#study-replay-btn").onclick = restart;
      container.querySelector("#study-retry-save")?.addEventListener("click", () => { finished = false; finish(); });
    }

    /* ---------- العرض ---------- */
    function arenaHtml() {
      if (isCalm()) return "";
      const progress = Math.round(curedRatio() * 100);
      const limited = maxHearts > 0 && !S.unlimited;
      const health = limited ? S.hearts / maxHearts : 1;
      const state = health > 0.6 ? "ok" : health > 0.2 ? "warn" : "crit";
      const label = { ok: "مستقرة", warn: "محتاجة انتباه", crit: "حرجة" }[state];
      const bpm = { ok: 88, warn: 124, crit: 162 }[state];
      const beat = "l18 0 l5 -5 l5 5 l8 0 l4 5 l6 -30 l6 40 l5 -15 l12 0 l8 -8 l8 8 l15 0";
      return `<div class="monitor is-${state} ${fx ? `fx-${fx}` : ""}">
        <div class="mon-head"><span>استقرار الحالة</span><strong>${label}</strong></div>
        <div class="mon-screen"><span class="mon-buddy" title="${getBuddy().name}">${avatar(getBuddy().id, 52)}</span><svg class="mon-ecg" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" style="--speed:${(240 / bpm).toFixed(2)}s"><path d="M0 35 ${Array(6).fill(beat).join(" ")}"/></svg><div class="mon-bpm"><b>${bpm}</b><small>نبضة/د</small></div></div>
        <div class="mon-foot"><span>تقدّم العلاج ${progress}%</span><div class="mon-bar" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></div>${limited ? `<span>هامش الخطأ ${S.hearts}/${maxHearts}</span>` : ""}</div>
      </div>`;
    }

    function controlHtml(q) {
      const locked = S.phase !== "answering";
      const stateClass = (picked, right) => (S.phase === "feedback" ? (right ? "correct" : picked ? "wrong" : "") : picked ? "selected" : "");
      if (q.type === "mcq") {
        const gone = new Set(S.eliminated[viewKey()] || []);
        return `<div class="stack st-options">${orderFor(q).map((oIdx, pos) => {
          const opt = q.options[oIdx];
          const cls = `${stateClass(S.answer === oIdx, oIdx === Number(q.answer))} ${gone.has(oIdx) ? "eliminated" : ""}`;
          return `<button type="button" class="quiz-option ${cls}" style="--i:${pos}" data-st-opt="${oIdx}" ${locked || gone.has(oIdx) ? "disabled" : ""} dir="${detectTextDirection(opt)}"><span class="quiz-opt-letter">${esc(optionIndexToLetter(pos, "en"))}</span><span>${esc(opt)}</span></button>`;
        }).join("")}</div>`;
      }
      if (q.type === "tf") {
        const box = (val, label, icon) => `<button type="button" class="quiz-option tf-option ${stateClass(S.answer === val, Boolean(q.answer) === val)}" style="--i:${val ? 0 : 1}" data-st-tf="${val}" ${locked ? "disabled" : ""}><span class="quiz-opt-letter">${ico(icon, "ico-sm")}</span><span>${esc(label)}</span></button>`;
        return `<div class="tf-grid">${box(true, t("trueLabel"), "check")}${box(false, t("falseLabel"), "x")}</div>`;
      }
      if (q.type === "term") return `<input type="text" id="st-text" class="exam-text-input" dir="auto" value="${esc(S.answer || "")}" ${locked ? "disabled" : ""} placeholder="${esc(t("writeTermPlaceholder"))}" autocomplete="off" />`;
      return `<textarea id="st-text" class="exam-text-input exam-essay-input" dir="auto" ${locked ? "disabled" : ""} placeholder="${esc(t("writeEssayPlaceholder"))}">${esc(S.answer || "")}</textarea>`;
    }

    function correctAnswerHtml(q, grade) {
      if (q.type === "mcq") {
        const right = Number(q.answer), opt = q.options?.[right] ?? "—";
        return `<div class="study-fb-answer" dir="${detectTextDirection(opt)}"><span class="study-fb-label">الإجابة الصحيحة:</span><strong>${esc(optionIndexToLetter(orderFor(q).indexOf(right), "en"))} — ${esc(opt)}</strong></div>`;
      }
      if (q.type === "tf") return `<div class="study-fb-answer"><span class="study-fb-label">الإجابة الصحيحة:</span><strong>${esc(q.answer ? t("trueLabel") : t("falseLabel"))}</strong></div>`;
      if (q.type === "term") {
        const alts = (q.acceptedAnswers || []).length ? `<div class="text-xs text-muted mt-1">${esc(t("acceptedAnswersLabel"))}: ${q.acceptedAnswers.map(esc).join(" • ")}</div>` : "";
        return `<div class="study-fb-answer" dir="auto"><span class="study-fb-label">المصطلح الصحيح:</span><strong>${esc(q.answer || "—")}</strong>${grade?.feedbackNote ? `<div class="text-xs mt-1 text-gold fw-bold">• ${esc(grade.feedbackNote)}</div>` : ""}${alts}</div>`;
      }
      return `<div class="study-fb-answer" dir="auto"><span class="study-fb-label">${esc(t("modelAnswer"))}:</span><div style="white-space:pre-line;">${esc(q.answer || "لم تُضف إجابة نموذجية")}</div>${grade?.aiFeedback ? `<div class="study-ai-note mt-2"><span class="badge badge-info mb-1">${ico("sparkles", "ico-sm")} تعليق AI</span><div class="text-sm">${esc(grade.aiFeedback)}</div></div>` : ""}</div>`;
    }

    function drawerHtml(q) {
      const explain = q.explanation ? `<div class="study-fb-exp"><strong>الشرح:</strong> ${esc(q.explanation)}</div>` : "";
      if (S.phase === "answering") return `<div class="study-drawer state-idle"><div class="study-drawer-inner"><button type="button" class="btn btn-secondary" id="st-skip-btn">تخطي</button><button type="button" class="btn btn-outline study-cta" id="st-check-btn" ${hasInput(q) ? "" : "disabled"}>جاوب، مش متأكد</button><button type="button" class="btn btn-primary study-cta" id="st-sure-btn" ${hasInput(q) ? "" : "disabled"}>جاوب وأنا متأكد</button></div></div>`;
      if (S.phase === "checking") return `<div class="study-drawer state-checking"><div class="study-drawer-inner" style="justify-content:center;gap:14px;"><div class="spinner" style="width:28px;height:28px;"></div><strong>جاري تصحيح AI...</strong></div></div>`;
      if (S.phase === "await_self") return `<div class="study-drawer state-partial"><div class="study-drawer-inner study-drawer-col"><div class="study-fb-body"><strong>قارن إجابتك بالإجابة النموذجية</strong>${correctAnswerHtml(q, S.grade)}${explain}</div><div class="self-grade-group"><button type="button" class="self-grade-btn active-full" data-st-rate="1">✓ صح كاملة</button><button type="button" class="self-grade-btn active-partial" data-st-rate="0.5">◐ صح جزئي</button><button type="button" class="self-grade-btn active-zero" data-st-rate="0">✕ غلط، هعيدها</button></div></div></div>`;
      const st = S.grade?.status || "wrong";
      const title = st === "correct"
        ? S.grade._assisted ? "صح بمساعدة، هيرجع لك" : entry().isRetry ? pickRand(PRAISE_RETRY) : S.combo >= 3 ? `${pickRand(PRAISE_COMBO)} (×${S.combo})` : pickRand(PRAISE_OK)
        : st === "partial" ? "إجابة جزئية" : S.grade?._skipped ? "تم التخطي" : pickRand(PRAISE_WRONG);
      const chips = `${gained > 0 ? `<span class="study-gain-chip">+${gained} XP</span>` : ""}${lostHeart ? `<span class="study-gain-chip loss">الاستقرار ↓</span>` : ""}`;
      const last = S.index >= S.queue.length - 1;
      const label = !last ? "السؤال التالي ←" : S.retry.length ? `مراجعة الأخطاء (${S.retry.length}) ←` : "عرض النتيجة ←";
      return `<div class="study-drawer state-${st === "correct" ? "correct" : st === "partial" ? "partial" : "wrong"} animate-drawer"><div class="study-drawer-inner study-drawer-fb"><div class="study-fb-body"><div class="study-fb-head"><div class="study-fb-badge">${st === "correct" ? "✓" : st === "partial" ? "◐" : "✕"}</div><h3 class="study-fb-title">${esc(title)}</h3>${chips}</div>${correctAnswerHtml(q, S.grade)}${explain}</div><button type="button" class="btn ${st === "correct" ? "btn-success" : "btn-primary"} study-cta" id="st-next-btn">${esc(label)}</button></div></div>`;
    }

    function renderIntro(draft) {
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-intro animate-in">
        <a href="#/exams" class="btn btn-secondary btn-icon study-intro-close" aria-label="رجوع">${ico("x", "ico-sm")}</a>
        <div>${avatar(getBuddy().id, 104)}</div>
        <a href="#/characters" class="text-xs fw-bold">${getBuddy().name} معاك. غيّر رفيقك</a>
        <h1 class="study-intro-title">نبطشية الطوارئ</h1>
        <p class="study-intro-note">كل إجابة قرار بيأثر على استقرارها.</p>
        <p class="page-subtitle">${esc(examTitle)}${subjectLabel ? ` • ${esc(subjectLabel)}` : ""}</p>
        <div class="study-chips"><span class="study-chip">${total} سؤال</span>${maxHearts ? `<span class="study-chip">هامش الخطأ ${maxHearts}</span>` : ""}</div>
        <label class="study-calm"><input type="checkbox" id="study-calm" ${isCalm() ? "checked" : ""}/> <span>وضع هادئ (من غير شاشة مراقبة ولا حد للأخطاء)</span></label>
        <button type="button" class="btn btn-secondary study-help-link" id="study-help-open">إزاي بتلعب؟</button>
        ${draft ? `<button type="button" class="btn btn-primary btn-block study-cta study-start-btn" id="study-resume">كمّل النبطشية (سؤال ${draft.index + 1}/${draft.queue.length})</button><button type="button" class="btn btn-outline btn-block" id="study-start">ابدأ الحالة من الأول</button>`
          : `<button type="button" class="btn btn-primary btn-block study-cta study-start-btn" id="study-start">استلم الحالة</button>`}
      </div></div>`;
      const old = readWeak();
      if (old.length) {
        container.querySelector(".study-intro").insertAdjacentHTML("beforeend", `<button type="button" class="btn btn-secondary btn-block" id="study-drill">راجع أخطاء المرة اللي فاتت بس (${old.length})</button>`);
        container.querySelector("#study-drill").onclick = () => begin({ ...freshState(), drill: old.length, queue: old.map((key) => ({ key, isRetry: false })) });
      }
      container.querySelector("#study-calm").onchange = (e) => setCalm(e.target.checked);
      container.querySelector("#study-help-open").onclick = () => openHelp(maxHearts);
      container.querySelector("#study-start").onclick = () => { clearDraft(); begin(freshState()); };
      container.querySelector("#study-resume")?.addEventListener("click", () => begin(draft));
    }

    function begin(state) {
      S = { ...freshState(), ...state }; started = true; startedAt = Date.now(); freshQ = true; fx = "";
      save(); renderStep();
    }

    function renderInterstitial() {
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-interstitial animate-in">${arenaHtml()}<span class="badge badge-warning mb-2">مراجعة الأخطاء</span><h1 class="page-title mb-2" style="justify-content:center;">لسه فيه قرارات محتاجة تتصلّح</h1><p class="page-subtitle">عدد الأسئلة: ${S.retry.length}</p><div class="flex-row flex-wrap mt-4" style="justify-content:center;gap:12px;"><button type="button" class="btn btn-primary" id="start-retry-round">ابدأ المراجعة</button><button type="button" class="btn btn-secondary" id="skip-retry-round">إنهاء وعرض النتيجة</button></div></div></div>`;
      container.querySelector("#start-retry-round").onclick = startRetryWave;
      container.querySelector("#skip-retry-round").onclick = () => finish();
    }

    function renderStep() {
      if (!alive || finished) return;
      if (S.phase === "interstitial") return renderInterstitial();
      const item = curItem(), q = item.question, retry = entry().isRetry;
      const img = safeUrl(q.imageUrl), pImg = safeUrl(item.passageImageUrl);
      const fresh = freshQ; freshQ = false;
      const answering = S.phase === "answering";
      const done = S.index + (S.phase === "feedback" ? 1 : 0);
      const hint = S.hints[viewKey()];
      container.innerHTML = `<div class="study-wrap ${isRage() ? "is-rage" : ""}">
        <div class="study-topbar"><button type="button" class="btn btn-secondary btn-icon" id="st-exit" aria-label="خروج">${ico("x", "ico-sm")}</button>
          <div class="study-progress-shell"><div class="progress-track study-progress-track"><div class="progress-fill ${retry ? "is-retry" : ""}" style="width:${Math.round((done / S.queue.length) * 100)}%"></div></div><span class="text-xs fw-bold text-muted">${retry ? "أخطاء " : ""}${S.index + 1}/${S.queue.length}</span></div>
          ${S.combo >= 2 ? `<span class="study-combo-pill tier-${S.combo >= 10 ? "legend" : S.combo >= 5 ? "blaze" : S.combo >= 3 ? "hot" : "warm"}">×${S.combo}</span>` : ""}
          ${S.drill ? "" : `<span class="study-xp-chip" title="XP الجولة">XP ${runXp()}</span>`}
          <button type="button" class="btn btn-secondary btn-icon" id="st-help-btn" aria-label="شرح اللعبة">؟</button>
          <button type="button" class="btn btn-secondary btn-icon" id="st-sound-btn" aria-label="الصوت">${app.getSound() ? "🔊" : "🔇"}</button></div>
        ${arenaHtml()}
        <div class="study-stage ${fresh && !isCalm() ? "stagger" : ""}">${retry ? `<div class="study-retry-banner">سؤال للمراجعة</div>` : ""}
          ${item.passage ? `<details class="card study-passage-box" ${passageOpen ? "open" : ""}><summary class="study-passage-summary">${esc(item.passageTitle)}</summary>${pImg ? `<img src="${esc(pImg)}" alt="" style="max-width:100%;max-height:220px;border-radius:12px;margin:0.75rem 0;" />` : ""}<div class="passage-body mt-2" dir="${detectTextDirection(item.passage)}">${esc(item.passage)}</div></details>` : ""}
          <div class="card study-q-card ${fresh ? "animate-in" : ""}">
            <div class="flex-between mb-3"><div class="flex-row flex-wrap"><span class="study-q-num">${esc(item.label)}</span>${app.qTypeBadge(q.type)}</div>
              <div class="flex-row" style="gap:8px;">
                ${answering && canXray(q) ? `<button type="button" class="study-lifeline" id="st-xray">استبعاد اختيارين <small>×${S.xray}</small></button>` : ""}
                ${answering && canConsult(q) ? `<button type="button" class="study-lifeline" id="st-consult">استشارة <small>×${S.consult}</small></button>` : ""}
              </div></div>
            ${hint ? `<div class="study-hint" dir="auto">${esc(hint)}</div>` : ""}
            <h2 class="study-q-title" dir="${detectTextDirection(q.q)}">${esc(q.q)}</h2>
            ${img ? `<img src="${esc(img)}" alt="" class="study-q-img" />` : ""}
            ${controlHtml(q)}
          </div></div>${drawerHtml(q)}</div>`;
      fx = "";
      bind();
    }

    function bind() {
      const enableCheck = (on) => { container.querySelectorAll("#st-check-btn, #st-sure-btn").forEach((b) => { b.disabled = !on; }); };
      const on = (sel, fn) => container.querySelector(sel)?.addEventListener("click", fn);
      const details = container.querySelector(".study-passage-box");
      details?.addEventListener("toggle", () => { passageOpen = details.open; });
      on("#st-exit", confirmExit);
      on("#st-help-btn", () => openHelp(maxHearts));
      on("#st-sound-btn", () => { app.setSound(!app.getSound()); renderStep(); });
      on("#st-xray", useXray);
      on("#st-sure-btn", () => { S.sure = true; check(); });
      on("#st-consult", useConsult);
      on("#st-skip-btn", () => check({ skip: true }));
      on("#st-check-btn", () => { S.sure = false; check(); });
      on("#st-next-btn", next);
      container.querySelectorAll("[data-st-opt]").forEach((b) => (b.onclick = () => {
        if (S.phase !== "answering") return;
        S.answer = Number(b.dataset.stOpt);
        container.querySelectorAll("[data-st-opt]").forEach((x) => x.classList.toggle("selected", x === b));
        enableCheck(true);
      }));
      container.querySelectorAll("[data-st-tf]").forEach((b) => (b.onclick = () => {
        if (S.phase !== "answering") return;
        S.answer = b.dataset.stTf === "true";
        container.querySelectorAll("[data-st-tf]").forEach((x) => x.classList.toggle("selected", x === b));
        enableCheck(true);
      }));
      const text = container.querySelector("#st-text");
      if (text) {
        text.addEventListener("input", () => { S.answer = text.value; enableCheck(text.value.trim()); });
        if (S.phase === "answering") text.focus({ preventScroll: true });
      }
      container.querySelectorAll("[data-st-rate]").forEach((b) => (b.onclick = () => rate(Number(b.dataset.stRate))));
    }

    app.setKeyHandler((e) => {
      if (!started || finished || S.phase === "interstitial" || document.getElementById("m-backdrop")) return;
      const tag = document.activeElement?.tagName, key = e.key.toLowerCase();
      if (e.key === "Enter") {
        if (tag === "TEXTAREA" && !e.ctrlKey && !e.metaKey) return;
        if (tag === "BUTTON" && !document.activeElement.matches(".quiz-option")) return; // الزرار المحدد هيتنفذ لوحده
        if (S.phase === "answering" && hasInput(curItem().question)) { e.preventDefault(); check(); }
        else if (S.phase === "feedback") { e.preventDefault(); next(); }
        return;
      }
      if (S.phase !== "answering" || ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      const q = curItem().question;
      if (q.type === "mcq") {
        const pos = { 1: 0, a: 0, 2: 1, b: 1, 3: 2, c: 2, 4: 3, d: 3, 5: 4, e: 4, 6: 5, f: 5 }[key];
        const oIdx = pos === undefined ? undefined : orderFor(q)[pos];
        if (oIdx !== undefined && !(S.eliminated[viewKey()] || []).includes(oIdx)) { S.answer = oIdx; renderStep(); }
      } else if (q.type === "tf") {
        if (["1", "t", "a"].includes(key)) { S.answer = true; renderStep(); }
        if (["2", "f", "b"].includes(key)) { S.answer = false; renderStep(); }
      }
    });

    const draft = readDraft();
    if (opts.skipIntro) begin(freshState());
    else renderIntro(draft);
  };
}

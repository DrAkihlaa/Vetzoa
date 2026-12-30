/**
 * VETRION | وضع المذاكرة: "دكتور ضد المرض" (study-game.js)
 * كل اختبار = حالة حيوان مريض. الإجابة الصح ضربة للمرض، والغلط هجوم على المريض.
 */
import {
  normalizeQuestion, gradeSingleQuestion, evaluateExamAttempt, buildExamAttemptPayload,
  computeChapterBreakdown,
  canAiGradeEssay, buildEssayGradingPrompt, parseAiGradingResponse,
  detectTextDirection, optionIndexToLetter
} from "./exam-engine.js";

const MAX_XRAY = 2;       // أشعة (50:50)
const MAX_CONSULT = 2;    // استشارة زميل
const MAX_TRIES = 3;      // أقصى مرات يرجع فيها نفس السؤال في جولة الأخطاء
const DRAFT_PREFIX = "akhilla_study_draft_";
const CALM_KEY = "akhilla_study_calm";

const PATIENTS = [
  { emoji: "🐶", name: "الكلب بندق" }, { emoji: "🐱", name: "القطة مشمش" },
  { emoji: "🐮", name: "البقرة قشطة" }, { emoji: "🐴", name: "الحصان برق" },
  { emoji: "🐑", name: "الخروف فلفل" }, { emoji: "🐰", name: "الأرنب لوز" }
];
// أمراض خيالية عمدًا: مفيش معلومة طبية ممكن تتفهم غلط
const DISEASES = ["فيروس النسيان", "بكتيريا اللخبطة", "طفيل التأجيل", "فطر السرحان", "ميكروب التوتر"];

const PRAISE_OK = ["ضربة في الجون يا دكتور 🎯", "تشخيص ممتاز 💪", "العلاج شغال ⚡", "كده المريض بيتحسن 🌟"];
const PRAISE_COMBO = ["ضربة قاضية 🔥", "المرض مش ملاحق عليك 🚀", "دكتور بجد 👑"];
const PRAISE_RETRY = ["المرة دي ثبتت في دماغك 🧠", "اتعلمت من الغلطة وعالجتها ✅"];
const PRAISE_WRONG = ["المرض هجم! اقرا الشرح ورد عليه", "ولا يهمك، الغلطة دي هتثبت المعلومة 💡", "قريبة، هتقابلك تاني عشان تخلص عليها"];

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

const DISEASE_THEMES = [
  { main: "#9b5de5", dark: "#5f2ca8", glow: "rgba(155,93,229,.42)" },
  { main: "#f15bb5", dark: "#a82471", glow: "rgba(241,91,181,.42)" },
  { main: "#ef476f", dark: "#a31c3d", glow: "rgba(239,71,111,.42)" },
  { main: "#00b4d8", dark: "#006987", glow: "rgba(0,180,216,.42)" },
  { main: "#ff8c42", dark: "#b84a0b", glow: "rgba(255,140,66,.42)" }
];

let vSeq = 0;
function virusBossSvg(theme, state = "idle", size = 68) {
  const id = `vb${++vSeq}`;
  const rage = state === "rage";
  const dead = state === "dead";
  const main = rage ? "#ff3b5c" : theme.main;
  const dark = rage ? "#8f0e2c" : theme.dark;
  const eyes = dead
    ? `<path d="M40 53l10 10M50 53l-10 10M70 53l10 10M80 53l-10 10" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`
    : rage
      ? `<path d="M36 47l18 7M84 47l-18 7" stroke="#ffe066" stroke-width="4.5" stroke-linecap="round"/><circle cx="46" cy="58" r="6" fill="#fff"/><circle cx="74" cy="58" r="6" fill="#fff"/><circle cx="46" cy="58" r="3" fill="#2b0b18"/><circle cx="74" cy="58" r="3" fill="#2b0b18"/>`
      : `<circle cx="45" cy="56" r="7.5" fill="#fff"/><circle cx="75" cy="56" r="7.5" fill="#fff"/><circle cx="46.5" cy="56" r="3.8" fill="#1e102e"/><circle cx="76.5" cy="56" r="3.8" fill="#1e102e"/><circle cx="48" cy="54" r="1.4" fill="#fff"/><circle cx="78" cy="54" r="1.4" fill="#fff"/>`;
  const mouth = dead
    ? `<circle cx="60" cy="76" r="6" fill="#260f38"/>`
    : rage
      ? `<path d="M43 78q8-9 17 0q9-9 17 0q-17 12-34 0z" fill="#2b0b18"/><path d="M49 75l3 5 3-5M65 75l3 5 3-5" fill="#fff"/>`
      : `<path d="M45 73q15 11 30 0" stroke="#220b34" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="vb-svg state-${state}" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <radialGradient id="${id}g" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fff" stop-opacity=".45"/>
        <stop offset="35%" stop-color="${main}"/>
        <stop offset="100%" stop-color="${dark}"/>
      </radialGradient>
    </defs>
    <g class="vb-spikes">
      ${[0,45,90,135,180,225,270,315].map((a) => `<g transform="rotate(${a} 60 60)"><rect x="55" y="10" width="10" height="22" rx="5" fill="${dark}"/><circle cx="60" cy="11" r="7" fill="${main}"/></g>`).join("")}
    </g>
    <circle cx="60" cy="60" r="36" fill="url(#${id}g)" stroke="${dark}" stroke-width="3"/>
    <ellipse cx="47" cy="40" rx="12" ry="6" transform="rotate(-22 47 40)" fill="#fff" opacity=".28"/>
    <circle cx="34" cy="72" r="4" fill="#fff" opacity=".16"/>
    <circle cx="84" cy="70" r="5" fill="#fff" opacity=".14"/>
    ${eyes}${mouth}
  </svg>`;
}

function xrayIconSvg(size = 18) {
  return `<svg class="xray-ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="2" fill="rgba(56,189,248,.16)"/>
    <path d="M12 6v12M8 9h8M7.5 12.5h9M9 16h6" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

export function createStudyRunner(app) {
  const { esc, t, ico, pick, safeUrl, safeImgUrl, mascot, toast, openModal, api, squad } = app;
  const getLead = (id) => squad.getMascot(id);
  const activeChar = () => squad.getActiveMascotId();

  const isCalm = () => { try { return localStorage.getItem(CALM_KEY) === "on"; } catch { return false; } };
  const setCalm = (on) => { try { localStorage.setItem(CALM_KEY, on ? "on" : "off"); } catch { /* ignore */ } };

  function banner(emoji, text, tone = "hot", charId = null) {
    document.querySelectorAll(".study-banner").forEach((n) => n.remove());
    if (isCalm()) return;
    const el = document.createElement("div");
    el.className = `study-banner tone-${tone}`;
    const art = charId ? `<span class="study-banner-char">${squad.renderMascot(charId, "excited", 44)}</span>` : `<span class="study-banner-emoji">${emoji}</span>`;
    el.innerHTML = `${art}<strong>${esc(text)}</strong>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2100);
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
    const item = (icon, title, body) => `<div class="study-help-item"><div class="study-help-ico">${icon}</div><div><h4>${title}</h4><p>${body}</p></div></div>`;
    openModal({
      title: "إزاي بتلعب؟",
      panelClass: "study-help-panel",
      bodyHtml: `<div class="study-help">
        <p class="study-help-lead">كل اختبار <b>حالة مريضة</b> وانت الدكتور. ده <b>تدريب مش امتحان</b>: بعد كل سؤال بتعرف الصح وتقرا الشرح.</p>
        ${item("🦠", "دم المرض", "كل إجابة صح ضربة للمرض. لما دمه يخلص، المريض يخف. من <b>٣ صح ورا بعض</b> ضرباتك تبقى قاضية.")}
        ${maxHearts === 0
          ? item("🧘", "من غير قلوب", "الاختبار ده متضبط من غير قلوب، فالغلط مش بيخصم حاجة.")
          : item("❤️", `صحة المريض (${maxHearts} قلوب)`, "الغلط أو التخطي بيخلي المرض يهاجم فتخسر قلب. كل <b>٥ صح ورا بعض</b> بترجّع قلب.")}
        ${item("😡", "هياج المرض", "في آخر ٣ أسئلة المرض بيهيج. ركّز وخلّص عليه.")}
        ${item("🩻", `أشعة (${MAX_XRAY} مرات)`, "في أسئلة الاختيار من متعدد: بتشيل اختيارين غلط.")}
        ${item("🧑‍⚕️", `استشارة زميل (${MAX_CONSULT} مرات)`, "زميلك يستبعد اختيار غلط، أو يقولك أول حرف في المصطلح، أو نقطة من إجابة المقالي.")}
        ${item("⚔️", "جولة الأخطاء", `اللي غلطت فيه أو استعنت فيه بيرجعلك في الآخر لحد ما تجيبه صح (بحد أقصى ${MAX_TRIES} مرات).`)}
        ${item("⚡", "الـ XP", "العداد فوق هو <b>XP الجولة الحقيقي</b>: دقتك من أول محاولة + مكافأة الكومبو. رصيدك بيزيد <b>بس بالفرق</b> لو كسرت أحسن جولة ليك في نفس الاختبار.")}
        ${item("🧘", "الوضع الهادي", "من غير معركة ولا قلوب ولا مؤثرات، لو عايز تذاكر بهدوء.")}
        ${item("💾", "الحفظ", "جولتك بتتحفظ لوحدها على الجهاز ده، وتقدر تكمّلها بعدين.")}
        <button type="button" class="btn btn-primary btn-block mt-3" id="study-help-ok">فهمت، يلا نعالج</button>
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
    if (exam.isPublished !== true && !(app.isAdmin && app.isAdmin())) {
      return emptyView("هذا الاختبار غير منشور حاليًا للطلاب.");
    }
    const subSnap = exam.subjectId ? await api.getDoc(api.doc(api.db, "subjects", exam.subjectId)).catch(() => null) : null;
    const subject = subSnap && subSnap.exists() ? subSnap.data() : null;
    const subjectLabel = subject ? [subject.code, subject.nameAr, subject.nameEn].filter(Boolean).join(" — ") : "";
    let hasPracticePack = false;
    let sourceQuestions = Array.isArray(exam.questions) ? exam.questions : [];
    if (exam.allowOfflineStudy === true) {
      const packSnap = await api.getDoc(api.doc(api.db, "examPracticePacks", examId)).catch(() => null);
      if (packSnap && packSnap.exists() && Array.isArray(packSnap.data()?.questions) && packSnap.data().questions.length > 0) {
        sourceQuestions = packSnap.data().questions;
        hasPracticePack = true;
      }
    }
    const questions = sourceQuestions.map((q) => normalizeQuestion(q));
    const items = flattenItems(questions, t("passageLabel"));
    if (!container.isConnected) return;
    if (items.length === 0) return emptyView("لا توجد أسئلة مضافة في هذا الاختبار بعد.");

    const byKey = new Map(items.map((it) => [it.key, it]));
    const total = items.length;
    const maxHearts = app.getStudyHearts(exam);
    const patient = PATIENTS[hashOf(exam.id) % PATIENTS.length];
    const diseaseIdx = hashOf(exam.id + "d") % DISEASES.length;
    const disease = DISEASES[diseaseIdx];
    const diseaseTheme = DISEASE_THEMES[diseaseIdx % DISEASE_THEMES.length];
    const examTitle = pick(exam, "title");
    const maxXp = exam.xpReward !== undefined && exam.xpReward !== null ? Math.max(0, Number(exam.xpReward)) : 80;
    const signature = `${total}:${hashOf(JSON.stringify(questions))}`;
    const draftKey = `${DRAFT_PREFIX}${uid}_${exam.id}`;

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
      selfRatings: {}, aiGrades: {},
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
    let companionId = activeChar();
    let wrongStreak = 0;
    let squadCallout = null; // { charId, mood, text }
    let started = false, finished = false, alive = true, freshQ = true, passageOpen = true;
    let fx = "", gained = 0, lostHeart = false, startedAt = 0, aiConfig = null;
    const setCallout = (charId, mood, text) => { squadCallout = { charId, mood, text }; };
    const lineVars = () => {
      const rem = Math.max(0, S.queue.length - S.index - 1);
      return {
        combo: S.combo,
        patient: patient.name,
        disease,
        left: rem === 1 ? "سؤال واحد" : rem === 2 ? "سؤالين" : `${rem} أسئلة`
      };
    };
    const say = (charId, cat) => squad.drawGameLine(charId, cat, lineVars());
    const pickSpeaker = (primary, pool) => (Math.random() < 0.62 ? primary : pickRand(pool));

    const elapsedSec = () => S.elapsed + (startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0);
    const save = () => {
      if (!started || finished) return;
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
    const curedRatio = () => Object.values(S.damage).reduce((a, b) => a + b, 0) / total;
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
      if (q.type === "match" || q.type === "labeling" || q.type === "location" || q.type === "table" || (q.type === "essay" && (q.fields || []).length > 0)) {
        return Boolean(S.answer && typeof S.answer === "object" && Object.values(S.answer).some((v) => String(v ?? "").trim().length > 0));
      }
      if (q.type === "drawing") return Boolean(S.answer && (typeof S.answer === "string" ? S.answer.trim() : S.answer.dataUrl));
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
      lostHeart = false;

      if (grade.status === "correct") {
        const hadMiss = wrongStreak > 0;
        wrongStreak = 0;
        S.damage[key] = 1;
        if (assisted) {
          fx = "hit"; app.playSound("partial");
          setCallout("pino", "happy", say("pino", "retryWin"));
          if (!isRetry) queueForReview(key);
        } else {
          S.combo++;
          S.bestCombo = Math.max(S.bestCombo, S.combo);
          fx = S.combo >= 3 ? "crit" : "hit";
          app.playSound(S.combo >= 3 ? "combo" : "correct");
          if (S.combo === 3) {
            banner("🔥", "ميمي: ضربة قاضية! كومبو ×3", "hot", "mimi");
            if (!isCalm()) app.confetti(38, 1200);
            setCallout("mimi", "excited", say("mimi", "combo"));
          } else if (S.combo === 5) {
            banner("⚡", "لوكا: كومبو ×5! المرض بيترنح", "blaze", "loka");
            if (!isCalm()) app.confetti(65, 1600);
            setCallout("loka", "excited", say("loka", "combo"));
          } else if (S.combo === 10) {
            banner("👑", "الشلّة كلها: كومبو ×10 أسطوري!", "legend", "loka");
            if (!isCalm()) app.confetti(120, 2200);
            setCallout("mimi", "excited", say("mimi", "combo"));
          } else if (isRetry) {
            const sp = pickSpeaker(companionId, ["loka", "pino", "toto", "mimi"]);
            setCallout(sp, "cheer", say(sp, "retryWin"));
          } else if (hadMiss) {
            const sp = pickSpeaker(companionId, ["loka", "mimi", "toto"]);
            setCallout(sp, "excited", say(sp, "comeback"));
          } else if (S.combo >= 3) {
            const sp = pickSpeaker(companionId, ["loka", "mimi", "pino", "toto"]);
            setCallout(sp, "excited", say(sp, "combo"));
          } else {
            const sp = pickSpeaker(companionId, ["loka", "mimi", "pino", "toto"]);
            setCallout(sp, "cheer", say(sp, "correct"));
          }
          if (heartsActive() && S.combo % 5 === 0 && S.hearts < maxHearts) {
            S.hearts++;
            if (!isCalm()) app.confetti(40, 1400);
            setCallout("toto", "cheer", getLead("toto").gameLines.heal);
            toast("🐰 توتو: رجّعنا قلب للمريض بسبب الكومبو! ❤️", "success");
          }
        }
      } else if (grade.status === "offline_saved") {
        // Offline with separated answer keys: save answer without leaking solutions,
        // without losing hearts, and without granting fake XP or combo.
        fx = "hit"; app.playSound("partial");
        setCallout(companionId, "think", "تم حفظ إجابتك أوفلاين! هنصححها ونحسب الـ XP أول ما النت يرجع.");
      } else if (grade.status === "partial") {
        wrongStreak = 0;
        S.damage[key] = Math.max(S.damage[key] || 0, 0.5);
        S.combo = 0; fx = "hit"; app.playSound("partial");
        const sp = pickSpeaker("pino", [companionId, "toto"]);
        setCallout(sp, "think", say(sp, "partial"));
        queueForReview(key);
      } else if (skipped) {
        S.combo = 0; fx = "attack"; app.playSound("wrong");
        if (heartsActive() && S.hearts > 0) { S.hearts--; lostHeart = true; }
        const sp = pickSpeaker(companionId, ["pino", "toto", "loka"]);
        setCallout(sp, "think", say(sp, "skip"));
        queueForReview(key);
      } else {
        wrongStreak++;
        S.combo = 0; fx = "attack"; app.playSound("wrong");
        if (heartsActive() && S.hearts > 0) { S.hearts--; lostHeart = true; }
        // Dynamic empathetic speaker switching based on consecutive misses
        const sp = wrongStreak >= 3 ? "toto" : wrongStreak === 2 ? "pino" : pickSpeaker(companionId, ["toto", "loka", "mimi", "pino"]);
        setCallout(sp, "sad", say(sp, "wrong"));
        if (!isCalm()) navigator.vibrate?.([30, 40, 30]);
        queueForReview(key);
      }
      S.grade = grade;
      S.phase = "feedback";
      gained = Math.max(0, runXp() - xpBefore);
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

      // Phase 2 security:
      // - If admin opted into `allowOfflineStudy` and `examPracticePacks/{examId}` is available,
      //   grade deterministically in 0ms locally (works both ONLINE & OFFLINE!).
      //   Official XP is still awarded ONLY server-side by the Worker on finish().
      // - Otherwise (official exams), grade server-side on the Worker and never expose keys.
      const onlineNow = typeof app.isOnline === "function" ? app.isOnline() : (typeof navigator === "undefined" || navigator.onLine !== false);
      if (!hasPracticePack && exam.hasSeparatedAnswerKeys === true && typeof app.gradeStudyItemViaWorker === "function") {
        if (!onlineNow) {
          return applyOutcome({
            status: "offline_saved",
            earnedPoints: 0,
            maxPoints: Number(q.points || 1),
            feedbackNote: "تم حفظ إجابتك محلياً — سيتم التصحيح وحساب XP تلقائياً عند عودة الإنترنت."
          }, { xpBefore });
        }
        S.phase = "checking"; renderStep();
        if (!aiConfig) aiConfig = await app.loadAiConfig();
        try {
          const wRes = await app.gradeStudyItemViaWorker({
            examId: exam.id,
            questionKey: item.key,
            answer: value,
            subjectName: subjectLabel
          }, aiConfig, 20000);
          if (!alive) return;
          if (wRes?.reveal && typeof wRes.reveal === "object") {
            const rev = wRes.reveal;
            if (rev.answer !== undefined && rev.answer !== null) q.answer = rev.answer;
            if (Array.isArray(rev.acceptedAnswers)) q.acceptedAnswers = rev.acceptedAnswers;
            if (Array.isArray(rev.keywords)) q.keywords = rev.keywords;
            if (rev.explanation) q.explanation = rev.explanation;
            if (Array.isArray(rev.pairs)) q.pairs = rev.pairs;
            if (Array.isArray(rev.rows)) q.rows = rev.rows;
            if (Array.isArray(rev.labels)) q.labels = rev.labels;
            if (Array.isArray(rev.items)) q.items = rev.items;
          }
          if (wRes?.aiGrade && !retry) S.aiGrades[item.key] = wRes.aiGrade;
          if (wRes?.grade) return applyOutcome(wRes.grade, { xpBefore });
        } catch (err) {
          console.error("[VETRION AI] study-game server grading failed:", err?.message || err, err);
          if (!alive) return;
          toast(`تعذر التحقق من الإجابة عبر الخادم: ${String(err?.message || err).slice(0, 140)}`, "warning");
          S.phase = "answering";
          renderStep();
          return;
        }
      }

      if (["essay", "table", "term", "location", "labeling"].includes(q.type) && canAiGradeEssay(q)) {
        if (onlineNow) {
          S.phase = "checking"; renderStep();
          if (!aiConfig) aiConfig = await app.loadAiConfig();
          if (aiConfig.enabled !== false) {
          try {
            const modelAnswer = q.type === "table"
              ? (q.rows || []).map((r) => (q.columns || []).map((c, i) => `${c}: ${(r.cells || [])[i] || ""}`).join(" | ")).join("\n")
              : q.type === "labeling"
                ? (q.labels || []).map((l, i) => `${l.num || i + 1}: ${l.answer}`).join("\n")
                : q.type === "location"
                  ? (q.items || []).map((it) => `${it.structure}: ${it.answer}`).join("\n")
                  : q.type === "term"
                    ? `${q.answer || ""}${(q.acceptedAnswers || []).length ? ` | Synonyms: ${q.acceptedAnswers.join(" | ")}` : ""}`
                    : (q.answer || "");
            const studentAnswer = value && typeof value === "object" && !Array.isArray(value)
              ? Object.entries(value).map(([k, v]) => `${k}: ${String(v ?? "").trim()}`).filter((l) => !l.endsWith(": ")).join("\n")
              : String(value || "").trim();
            const single = [{ key: item.key, question: q.q, modelAnswer, keywords: q.keywords || [], studentAnswer, maxPoints: q.points || 1, passageContext: item.passage || "" }];
            const res = await app.gradeEssaysViaWorker(single, aiConfig, { subjectName: subjectLabel, examTitle }, 20000);
            const aiGrade = res.grades?.[item.key] || Object.values(res.grades || {})[0] || null;
            if (!alive) return;
            if (aiGrade) {
              aiGrade.model = aiGrade.model || res.modelUsed;
              if (!retry) S.aiGrades[item.key] = aiGrade;
              return applyOutcome(gradeSingleQuestion(q, value, null, aiGrade), { xpBefore });
            }
          } catch (err) {
            console.error("[VETRION AI] study-game grading failed:", err?.message || err, err);
            if (alive) toast(`تعذر تصحيح AI (${String(err?.message || err).slice(0, 120)}) — قيّم إجابتك بنفسك`, "warning");
          }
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

    function showXrayOverlay() {
      if (isCalm()) return;
      document.querySelectorAll(".xray-overlay").forEach((n) => n.remove());
      const el = document.createElement("div");
      el.className = "xray-overlay";
      el.innerHTML = `<div class="xray-scan-card">
        <div class="xray-scan-beam"></div>
        ${squad.renderMascot("pino", "excited", 74)}
        <div class="xray-scan-text">
          <strong>${xrayIconSvg(16)} أشعة بينو شغّالة!</strong>
          <span>شلتلك اختيارين غلط عشان تشوف الإجابة أوضح</span>
        </div>
      </div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1450);
    }

    function useXray() {
      const q = curItem().question;
      if (S.phase !== "answering" || !canXray(q)) return;
      removeOptions(q, 2);
      S.assisted[viewKey()] = true; S.xray--;
      setCallout("pino", "cheer", getLead("pino").gameLines.xray);
      showXrayOverlay();
      app.playSound("partial"); save(); renderStep();
    }

    function useConsult() {
      const q = curItem().question;
      if (S.phase !== "answering" || !canConsult(q)) return;
      let hint = "";
      if (q.type === "mcq") {
        const [i] = removeOptions(q, 1);
        hint = `بينو: أنا متأكد إنها مش ${optionIndexToLetter(orderFor(q).indexOf(i), "en")}`;
      } else if (q.type === "term") {
        const letters = String(q.answer).trim();
        hint = `بينو: بتبدأ بحرف "${letters[0]}" وعدد حروفها ${letters.replace(/\s+/g, "").length}`;
      } else {
        hint = `بينو: متنساش تتكلم عن: ${String(q.keywords[0]).split("|")[0]}`;
      }
      S.hints[viewKey()] = hint;
      S.assisted[viewKey()] = true; S.consult--;
      setCallout("pino", "think", `${getLead("pino").gameLines.consult} ${hint.replace(/^بينو:\s*/, "")}`);
      app.playSound("partial"); save(); renderStep();
    }

    function goTo(index) {
      S.index = index; S.phase = "answering"; S.answer = null; S.grade = null;
      fx = ""; freshQ = true; gained = 0; lostHeart = false;
      squadCallout = null;
      const remaining = S.queue.length - S.index;
      if (isRage() && !S.raged) {
        S.raged = true;
        banner("😡", `ميمي: ${disease} هاج! آخر ٣ ضربات`, "hot", "mimi");
        setCallout("mimi", "excited", getLead("mimi").gameLines.rage);
        app.playSound("wrong");
      } else if (!isCalm() && !S.inRetry && S.queue.length >= 5 && (remaining === 2 || remaining === 1)) {
        const sp = pickSpeaker(companionId, ["loka", "mimi", "toto"]);
        setCallout(sp, "excited", squad.drawGameLine(sp, "finalStretch", {
          combo: S.combo, patient: patient.name, disease,
          left: remaining === 1 ? "آخر سؤال" : "آخر سؤالين"
        }));
      }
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
        title: `💔 ${patient.name} تعب جدًا`,
        panelClass: "levelup-panel",
        bodyHtml: `<div class="levelup"><div class="mascot-bob">${squad.renderMascot("toto", "sad", 116)}</div><h2>توتو: لسه نقدر ننقذه!</h2><p class="text-sm text-muted">متستسلمش يا دكتور، تحب تكمّل إزاي؟</p><div class="stack mt-4"><button type="button" class="btn btn-primary btn-block" id="study-continue-free">∞ كمّل من غير قلوب</button><button type="button" class="btn btn-secondary btn-block" id="study-restart-fresh">🔁 ابدأ الحالة من جديد</button><button type="button" class="btn btn-outline btn-block" id="study-end-now">إنهاء وحفظ النتيجة</button></div></div>`,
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
        title: "هتسيب المريض؟",
        bodyHtml: `<p class="text-sm mb-4">جولتك محفوظة على الجهاز ده، وتقدر تكمّلها من نفس المكان.</p>
          <div class="modal-footer"><button type="button" class="btn btn-outline" id="study-exit">حفظ وخروج</button><button type="button" class="btn btn-primary" id="study-stay">كمّل العلاج</button></div>`,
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
      const evalRes = liveEval();
      const run = runXp(evalRes);
      const clientAttemptId = typeof app.generateClientAttemptId === "function"
        ? app.generateClientAttemptId("sty")
        : `sty_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      // Offline: do NOT save unverified attempts or grant XP locally.
      if (typeof app.isOnline === "function" && !app.isOnline()) {
        if (typeof app.enqueueOfflineAttempt === "function") {
          app.enqueueOfflineAttempt({
            localId: clientAttemptId,
            clientAttemptId,
            uid,
            userName: app.state.profile?.fullName || "",
            examId: exam.id || "",
            subjectId: exam.subjectId || "",
            subjectLabel,
            examType: exam.examType || "quiz",
            durationMinutes: exam.durationMinutes || 0,
            examTitle,
            mode: "study",
            bestCombo: S.bestCombo,
            answers: S.firstAnswers,
            selfRatingsMap: S.selfRatings || {},
            createdAtIso: new Date().toISOString()
          });
        }
        clearDraft();
        toast("أنت أوفلاين — تم حفظ الجولة وسيتم التحقق وحساب XP تلقائياً عند عودة الإنترنت.", "warning");
        if (!container.isConnected) return;
        renderSummary({ evalRes, run, earned: 0, previousBest: null, savedId: null, problem: "محفوظ محلياً بانتظار المزامنة والتحقق عند عودة الاتصال.", seconds });
        return;
      }

      container.innerHTML = `<div class="study-wrap"><div class="card study-interstitial"><div class="spinner" style="margin:0 auto 1rem;"></div><strong>جاري التحقق من الجولة وحفظها...</strong></div></div>`;

      // Phase 2 security: scoring, idempotency, attempt creation, and XP delta happen on the Worker.
      let previousBest = null, savedId = null, earned = 0, problem = "", verifiedEval = evalRes;
      try {
        const res = await app.submitAttemptViaWorker({
          examId: exam.id,
          clientAttemptId,
          answers: S.firstAnswers,
          selfRatings: S.selfRatings,
          mode: "study",
          bestCombo: S.bestCombo,
          subjectName: subjectLabel
        });
        savedId = res.attemptId || clientAttemptId;
        earned = Number(res.earnedXp || 0);
        previousBest = res.previousBest !== undefined ? res.previousBest : null;
        if (res.evalRes) verifiedEval = res.evalRes;
        if (res.stats && !res.duplicate && typeof app.applyServerStats === "function") {
          app.applyServerStats(res.stats, earned);
        }
        clearDraft();
      } catch (err) {
        earned = 0;
        problem = String(err?.message || app.mapError(err));
      }
      if (!container.isConnected) return;
      renderSummary({ evalRes: verifiedEval, run, earned, previousBest, savedId, problem, seconds });
    }

    function renderSummary({ evalRes, run, earned, previousBest, savedId, problem, seconds }) {
      const ratio = curedRatio();
      const cured = ratio >= 0.999;
      const pct = evalRes.percentage;
      const stars = pct >= 75 ? 3 : pct >= 55 ? 2 : 1;
      const headline = cured ? `${patient.name} خف تمامًا!` : ratio >= 0.6 ? `${patient.name} بيتحسن` : `${patient.name} محتاج جلسة تانية`;
      const line = cured ? `قضيت على ${disease} 🎉` : `فاضل ${Math.round((1 - ratio) * 100)}% من ${disease}`;
      const weakItems = S.weak.map((k) => byKey.get(k));
      const chapterStats = computeChapterBreakdown(evalRes, questions);
      const chapterBdHtml = chapterStats.length >= 1 ? `<div class="mock-breakdown-card mt-4" style="text-align:start;">
        <div class="flex-between mb-2"><strong>📊 مستواك في كل شابتر</strong><span class="badge badge-info">${chapterStats.length} شابتر</span></div>
        <div class="mock-bd-grid">${chapterStats.map((ch) => {
          const tone = ch.percentage >= 80 ? "good" : ch.percentage >= 60 ? "mid" : "weak";
          const label = ch.percentage >= 80 ? "ممتاز" : ch.percentage >= 60 ? "جيد" : "محتاج مراجعة!";
          return `<div class="mock-bd-item tone-${tone}">
            <div class="flex-between mb-1" style="gap:8px;"><strong class="text-sm" dir="auto">${esc(ch.title)}</strong><span class="badge ${tone === "good" ? "badge-success" : tone === "mid" ? "badge-info" : "badge-warning"}">${ch.percentage}% • ${label}</span></div>
            <div class="progress-track" style="height:8px;"><div class="progress-fill" style="width:${ch.percentage}%"></div></div>
            <div class="flex-between text-xs text-muted mt-1"><span>${ch.correctCount} / ${ch.totalItems} صحيح</span><span class="mono">${ch.earnedPoints} / ${ch.totalPoints} درجة</span></div>
          </div>`;
        }).join("")}</div></div>` : "";
      const xpNote = !savedId
        ? `الجولة متحفظتش، فالـ XP لسه متضافش. ${esc(problem)}`
        : earned > 0
          ? previousBest ? `رقم قياسي جديد! أحسن جولة ليك كانت ${previousBest} XP، واتضاف الفرق.` : "أول علاج للحالة دي: الـ XP كله اتضاف."
          : `أحسن جولة ليك ${previousBest} XP. اكسرها عشان رصيدك يزيد.`;
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-summary animate-in">
        <div class="study-end-patient ${cured ? "cured" : ""}">${patient.emoji}</div>
        <div class="squad-celebrate study-end-squad">${squad.squadRowHtml({ activeId: companionId, mood: cured ? "excited" : "happy", size: 54 })}</div>
        <div class="study-stars" aria-label="${stars} من 3 نجوم">${[1, 2, 3].map((n) => `<span class="study-star ${n <= stars ? "on" : ""}" style="--d:${n * 260}ms">★</span>`).join("")}</div>
        <h1 class="study-rank-title">${esc(headline)}</h1>
        <p class="study-rank-line">${esc(cured ? getLead(companionId).gameLines.win : line)}</p>
        <div class="study-ring" style="--pct:${pct}"><div class="study-ring-inner"><strong id="sum-acc">${pct}%</strong><span>دقة أول محاولة</span></div></div>
        <p class="page-subtitle mb-2">${esc(examTitle)}</p>
        <div class="study-summary-stats">
          <div class="study-stat-tile combo"><span class="text-xs fw-bold">أعلى كومبو</span><strong>🔥 ×${S.bestCombo}</strong></div>
          <div class="study-stat-tile time"><span class="text-xs fw-bold">الوقت</span><strong>${clock(seconds)}</strong></div>
          <div class="study-stat-tile weak"><span class="text-xs fw-bold">محتاجة مراجعة</span><strong>${S.weak.length}</strong></div>
          <div class="study-stat-tile xp"><span class="text-xs fw-bold">XP الجولة</span><strong id="sum-xp">${run}</strong><small>اتضاف +${earned}</small></div>
        </div>
        ${chapterBdHtml}
        ${weakItems.length ? `<div class="study-weak-list"><h3>🎯 راجع دول قبل الامتحان</h3>${weakItems.slice(0, 6).map((it) => `<div class="study-weak-item" dir="auto"><span class="study-q-num">${esc(it.label)}</span><span>${esc(String(it.question.q || "").slice(0, 110))}</span></div>`).join("")}${weakItems.length > 6 ? `<p class="text-xs text-muted">+ ${weakItems.length - 6} تانيين</p>` : ""}</div>` : `<p class="study-weak-none">🎉 مفيش ولا سؤال محتاج مراجعة!</p>`}
        <p class="study-xp-breakdown">${xpNote}</p>
        <div class="flex-row flex-wrap mt-4" style="justify-content:center;gap:10px;">
          ${savedId ? "" : `<button type="button" class="btn btn-primary" id="study-retry-save">حاول الحفظ تاني</button>`}
          <button type="button" class="btn ${savedId ? "btn-primary" : "btn-secondary"}" id="study-replay-btn">🔁 العب تاني</button>
          ${savedId ? `<a href="#/exams/review/${encodeURIComponent(savedId)}" class="btn btn-outline">${ico("eye", "ico-sm")} عرض الامتحان متصحح</a>` : ""}
          <a href="#/exams" class="btn btn-secondary">← ${esc(t("backToExams"))}</a>
        </div></div></div>`;
      document.body.classList.remove("study-immersive");
      app.playSound("win");
      if (!isCalm()) {
        app.confetti(cured ? 220 : stars * 45, 2900);
        countUp(container.querySelector("#sum-acc"), pct, { suffix: "%" });
        countUp(container.querySelector("#sum-xp"), run);
      }
      container.querySelector("#study-replay-btn").onclick = restart;
      container.querySelector("#study-retry-save")?.addEventListener("click", () => { finished = false; finish(); });
    }

    /* ---------- العرض ---------- */
    function arenaHtml() {
      if (isCalm()) return "";
      const hp = Math.max(0, Math.round((1 - curedRatio()) * 100));
      const health = maxHearts > 0 && !S.unlimited ? S.hearts / maxHearts : 1;
      const mood = hp === 0 ? "cured" : health > 0.6 ? "ok" : health > 0.2 ? "tired" : "sick";
      const moodText = { cured: "خف! 🎉", ok: "متماسك", tired: "تعبان", sick: "حالته حرجة" }[mood];
      const bossState = hp === 0 ? "dead" : isRage() ? "rage" : "idle";
      const hearts = maxHearts === 0 ? "" : S.unlimited ? `<span class="study-hearts unlimited">∞ ❤️</span>`
        : `<span class="study-hearts" aria-label="القلوب المتبقية ${S.hearts}">${Array.from({ length: maxHearts }, (_, i) => `<span class="study-heart ${i < S.hearts ? "full" : "lost"}">${i < S.hearts ? "❤️" : "🖤"}</span>`).join("")}</span>`;
      return `<div class="battle battle-deluxe ${isRage() ? "rage" : ""} ${fx ? `fx-${fx}` : ""}" style="--v-color:${diseaseTheme.main};--v-glow:${diseaseTheme.glow}">
        <div class="battle-side patient mood-${mood}">
          <div class="battle-podium patient-podium"><div class="battle-sprite">${patient.emoji}</div></div>
          <strong>${esc(patient.name)}</strong>
          <small class="battle-status-pill status-${mood}">${moodText}</small>
          ${hearts}
        </div>
        <div class="battle-center">
          <div class="battle-vs">${fx === "crit" ? "💥" : fx === "hit" ? "⚡" : fx === "attack" ? "🛡️" : "VS"}</div>
        </div>
        <div class="battle-side foe">
          <div class="battle-podium foe-podium"><div class="battle-sprite vb-wrap">${virusBossSvg(diseaseTheme, bossState, 66)}</div></div>
          <strong>${esc(disease)}</strong>
          <div class="battle-hp" role="progressbar" aria-label="دم المرض" aria-valuenow="${hp}" aria-valuemin="0" aria-valuemax="100"><div style="width:${hp}%"></div></div>
          <small class="battle-status-pill ${isRage() ? "status-sick" : "status-foe"}">${isRage() ? "هايج! احذر" : `دم المرض ${hp}%`}</small>
        </div>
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
      if (q.type === "match") {
        const leftItems = Array.isArray(q.leftItems) && q.leftItems.length > 0
          ? q.leftItems
          : (q.pairs || []).map((p) => p.left);
        const opts = Array.isArray(q.rightOptions) && q.rightOptions.length > 0
          ? q.rightOptions
          : (q.pairs || []).map((p) => p.right).filter(Boolean).slice().sort((a, b) => a.localeCompare(b));
        const ansObj = S.answer && typeof S.answer === "object" ? S.answer : {};
        return `<div class="q-match-list">${leftItems.map((leftText, i) => `
          <div class="q-match-row">
            <div class="q-match-left"><span class="q-pair-num">${i + 1}</span><span dir="auto">${esc(leftText)}</span></div>
            <span class="q-pair-arrow">←</span>
            <select class="form-control q-match-select" data-st-match="${i}" ${locked ? "disabled" : ""}>
              <option value="">اختر المطابق...</option>
              ${opts.map((o) => `<option value="${esc(o)}" ${ansObj[i] === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
            </select>
          </div>`).join("")}</div>`;
      }
      if (q.type === "labeling" || q.type === "location") {
        const list = q.type === "labeling" ? (q.labels || []) : (q.items || []);
        const ansObj = S.answer && typeof S.answer === "object" ? S.answer : {};
        return `<div class="stack" style="gap:9px;">${list.map((it, i) => `
          <div class="q-multi-input-row">
            <span class="badge badge-info q-multi-lbl" dir="auto">${esc(q.type === "labeling" ? (it.num || i + 1) : it.structure)}${q.type === "labeling" && it.hint ? ` (${esc(it.hint)})` : ""}</span>
            <input type="text" class="exam-text-input" dir="auto" data-st-dict="${i}" value="${esc(ansObj[i] || "")}" ${locked ? "disabled" : ""} placeholder="${q.type === "labeling" ? "اسم الجزء..." : "مكان التواجد..."}" autocomplete="off" />
          </div>`).join("")}</div>`;
      }
      if (q.type === "table") {
        const cols = q.columns || [];
        const ansObj = S.answer && typeof S.answer === "object" ? S.answer : {};
        return `<div class="q-table-scroll"><table class="q-data-table"><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${(q.rows || []).map((r, ri) => `<tr>${cols.map((_, ci) => {
          if (r.givenFirst && ci === 0) return `<th dir="auto">${esc((r.cells || [])[0] || "")}</th>`;
          const ck = `${ri}_${ci}`;
          return `<td><textarea class="q-cell-input" dir="auto" rows="2" data-st-cell="${ck}" ${locked ? "disabled" : ""} placeholder="اكتب هنا...">${esc(ansObj[ck] || "")}</textarea></td>`;
        }).join("")}</tr>`).join("")}</tbody></table></div>`;
      }
      if (q.type === "drawing") {
        return `<div class="q-draw-box"><div class="q-draw-toolbar"><span class="text-xs fw-bold text-muted">لوحة الرسم السريعة</span><button type="button" class="btn btn-secondary btn-sm" id="st-draw-clear" ${locked ? "disabled" : ""}>مسح</button></div><canvas id="st-draw-canvas" class="q-draw-canvas" width="640" height="280"></canvas></div>`;
      }
      if (q.type === "essay" && (q.fields || []).length > 0) {
        const ansObj = S.answer && typeof S.answer === "object" ? S.answer : {};
        return `<div class="q-structured-fields">${q.fields.map((fn) => `<div class="form-group" style="margin-bottom:8px;"><label class="form-label" dir="auto">${esc(fn)}</label><textarea class="exam-text-input" style="min-height:82px;resize:vertical;" rows="3" dir="auto" data-st-field="${esc(fn)}" ${locked ? "disabled" : ""} placeholder="اكتب ${esc(fn)}...">${esc(ansObj[fn] || "")}</textarea></div>`).join("")}</div>`;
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
      if (q.type === "match") {
        return `<div class="study-fb-answer"><span class="study-fb-label">التوصيل الصحيح:</span><div class="flex-row flex-wrap" style="gap:6px;margin-top:4px;">${(q.pairs || []).map((p) => `<span class="badge badge-success" dir="auto">${esc(p.left)} → ${esc(p.right)}</span>`).join("")}</div></div>`;
      }
      if (q.type === "labeling" || q.type === "location") {
        const list = q.type === "labeling" ? (q.labels || []) : (q.items || []);
        return `<div class="study-fb-answer"><span class="study-fb-label">الإجابات الصحيحة:</span><div class="flex-row flex-wrap" style="gap:6px;margin-top:4px;">${list.map((it) => `<span class="badge badge-success" dir="auto">${esc(q.type === "labeling" ? it.num : it.structure)}: ${esc(it.answer)}</span>`).join("")}</div></div>`;
      }
      if (q.type === "table") {
        const cols = q.columns || [];
        return `<div class="study-fb-answer"><span class="study-fb-label">الجدول النموذجي:</span><div class="q-table-scroll mt-1"><table class="q-data-table"><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${(q.rows || []).map((r) => `<tr>${cols.map((_, ci) => `<td dir="auto">${esc((r.cells || [])[ci] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
      }
      if (q.type === "drawing") {
        const mImg = safeImgUrl(q.modelImageUrl);
        return `<div class="study-fb-answer"><span class="study-fb-label">الرسمة النموذجية:</span>${mImg ? `<img src="${esc(mImg)}" alt="Model" class="q-draw-preview mt-1" />` : ""}${q.answer ? `<div dir="auto" class="mt-1" style="white-space:pre-line;">${esc(q.answer)}</div>` : ""}</div>`;
      }
      return `<div class="study-fb-answer" dir="auto"><span class="study-fb-label">${esc(t("modelAnswer"))}:</span><div style="white-space:pre-line;">${esc(q.answer || "لم تُضف إجابة نموذجية")}</div>${grade?.aiFeedback ? `<div class="study-ai-note mt-2"><span class="badge badge-info mb-1">${ico("sparkles", "ico-sm")} تعليق AI</span><div class="text-sm">${esc(grade.aiFeedback)}</div></div>` : ""}</div>`;
    }

    function drawerHtml(q) {
      const explain = q.explanation ? `<div class="study-fb-exp"><strong>💡 الشرح:</strong> ${esc(q.explanation)}</div>` : "";
      if (S.phase === "answering") return `<div class="study-drawer state-idle"><div class="study-drawer-inner"><button type="button" class="btn btn-secondary" id="st-skip-btn">تخطي</button><button type="button" class="btn btn-primary study-cta" id="st-check-btn" ${hasInput(q) ? "" : "disabled"}>${ico("check", "ico-sm")} تحقق من الإجابة</button></div></div>`;
      if (S.phase === "checking") {
        const isAiType = ["essay", "table", "term", "location", "labeling"].includes(q.type);
        const label = isAiType ? "جاري تصحيح AI..." : "جاري التحقق من الإجابة...";
        return `<div class="study-drawer state-checking"><div class="study-drawer-inner" style="justify-content:center;gap:14px;"><div class="spinner" style="width:28px;height:28px;"></div><strong>${label}</strong></div></div>`;
      }
      if (S.phase === "await_self") return `<div class="study-drawer state-partial"><div class="study-drawer-inner study-drawer-col"><div class="study-fb-body"><strong>قارن إجابتك بالإجابة النموذجية</strong>${correctAnswerHtml(q, S.grade)}${explain}</div><div class="self-grade-group"><button type="button" class="self-grade-btn active-full" data-st-rate="1">✓ صح كاملة</button><button type="button" class="self-grade-btn active-partial" data-st-rate="0.5">◐ صح جزئي</button><button type="button" class="self-grade-btn active-zero" data-st-rate="0">✕ غلط، هعيدها</button></div></div></div>`;
      const st = S.grade?.status || "wrong";
      if (st === "offline_saved") {
        const last = S.index >= S.queue.length - 1;
        const label = !last ? "السؤال التالي ←" : "حفظ الجولة للمزامنة ←";
        return `<div class="study-drawer state-partial animate-drawer"><div class="study-drawer-inner study-drawer-fb"><div class="study-fb-body"><div class="study-fb-head"><div class="study-fb-badge">⏳</div><div class="study-fb-mascot">${squad.renderMascot(companionId, "think", 54)}</div><div class="study-fb-title-wrap"><span class="study-fb-char-tag">وضع الأوفلاين • محفوظ محلياً</span><h3 class="study-fb-title">تم حفظ إجابتك — هتتصحح أول ما النت يرجع</h3></div></div><p class="text-xs text-muted" style="margin:6px 0 0;">حفاظاً على أمان نماذج الإجابة، بيتم التصحيح وحساب XP عبر السيرفر فور عودة الاتصال.</p></div><button type="button" class="btn btn-primary study-cta" id="st-next-btn">${esc(label)}</button></div></div>`;
      }
      const fbCharId = squadCallout?.charId || (st === "correct" ? (S.combo >= 3 ? "mimi" : companionId) : st === "partial" ? "pino" : "toto");
      const fbChar = getLead(fbCharId);
      const fbMood = squadCallout?.mood || (st === "correct" ? (S.combo >= 3 ? "excited" : "cheer") : st === "partial" ? "think" : "sad");
      const title = squadCallout?.text || (st === "correct"
        ? S.grade._assisted ? "صح بمساعدة، هتقابلك تاني 👀" : entry().isRetry ? pickRand(PRAISE_RETRY) : S.combo >= 3 ? `${pickRand(PRAISE_COMBO)} (×${S.combo})` : pickRand(PRAISE_OK)
        : st === "partial" ? "ضربة جزئية" : S.grade?._skipped ? "تم التخطي" : pickRand(PRAISE_WRONG));
      const chips = `${gained > 0 ? `<span class="study-gain-chip">+${gained} XP</span>` : ""}${lostHeart ? `<span class="study-gain-chip loss">−1 ❤️</span>` : ""}`;
      const last = S.index >= S.queue.length - 1;
      const label = !last ? "السؤال التالي ←" : S.retry.length ? `جولة الأخطاء (${S.retry.length}) ←` : "عرض النتيجة ←";
      return `<div class="study-drawer state-${st === "correct" ? "correct" : st === "partial" ? "partial" : "wrong"} animate-drawer"><div class="study-drawer-inner study-drawer-fb"><div class="study-fb-body"><div class="study-fb-head"><div class="study-fb-badge">${st === "correct" ? "✓" : st === "partial" ? "◐" : "✕"}</div><div class="study-fb-mascot">${squad.renderMascot(fbCharId, fbMood, 54)}</div><div class="study-fb-title-wrap"><span class="study-fb-char-tag" style="color:${fbChar.color};">${esc(fbChar.name)} • ${esc(fbChar.role)}</span><h3 class="study-fb-title">${esc(title)}</h3></div>${chips}</div>${correctAnswerHtml(q, S.grade)}${explain}</div><button type="button" class="btn ${st === "correct" ? "btn-success" : "btn-primary"} study-cta" id="st-next-btn">${esc(label)}</button></div></div>`;
    }

    function renderIntro(draft) {
      const lead = getLead(companionId);
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-intro animate-in">
        <a href="#/exams" class="btn btn-secondary btn-icon study-intro-close" aria-label="رجوع">${ico("x", "ico-sm")}</a>
        <div class="battle intro battle-deluxe" style="--v-color:${diseaseTheme.main};--v-glow:${diseaseTheme.glow}">
          <div class="battle-side patient mood-tired"><div class="battle-podium patient-podium"><div class="battle-sprite">${patient.emoji}</div></div></div>
          <div class="battle-center"><div class="battle-vs">VS</div></div>
          <div class="battle-side foe"><div class="battle-podium foe-podium"><div class="battle-sprite vb-wrap">${virusBossSvg(diseaseTheme, "idle", 64)}</div></div></div>
        </div>
        <span class="badge badge-gold">دكتور ضد المرض</span>
        <h1 class="study-intro-title">${esc(patient.name)} محتاجك!</h1>
        <p class="study-intro-note">عنده <b>${esc(disease)}</b>. جاوب صح عشان تعالجه مع شلّة VETRION!</p>
        <p class="page-subtitle">${esc(examTitle)}${subjectLabel ? ` • ${esc(subjectLabel)}` : ""}</p>
        <div class="study-companion-section">
          <span class="text-xs fw-bold text-muted">اختر رفيقك الأساسي في المعركة (والباقي هيساعدوك!)</span>
          ${squad.squadPickerHtml(companionId)}
          <div class="study-intro-say" id="study-intro-say" style="--m-color:${lead.color};--m-soft:${lead.soft}">
            <strong id="study-intro-say-name">${esc(lead.name)}:</strong> <span id="study-intro-say-text">${esc(lead.gameLines.start)}</span>
          </div>
        </div>
        <div class="study-chips"><span class="study-chip">${total} سؤال</span>${maxHearts ? `<span class="study-chip">❤️ ${maxHearts}</span>` : ""}<span class="study-chip">${xrayIconSvg(15)} أشعة بينو × ${MAX_XRAY}</span><span class="study-chip">🦉 استشارة × ${MAX_CONSULT}</span></div>
        <label class="study-calm"><input type="checkbox" id="study-calm" ${isCalm() ? "checked" : ""}/> <span>🧘 وضع هادي (من غير معركة ولا قلوب)</span></label>
        <button type="button" class="btn btn-secondary study-help-link" id="study-help-open">❓ إزاي بتلعب؟</button>
        ${draft ? `<button type="button" class="btn btn-primary btn-block study-cta study-start-btn" id="study-resume">كمّل العلاج (سؤال ${draft.index + 1}/${draft.queue.length})</button><button type="button" class="btn btn-outline btn-block" id="study-start">ابدأ الحالة من الأول</button>`
          : `<button type="button" class="btn btn-primary btn-block study-cta study-start-btn" id="study-start">يلا نعالج</button>`}
      </div></div>`;
      container.querySelectorAll("[data-study-companion]").forEach((btn) => {
        btn.onclick = () => {
          companionId = squad.setActiveMascotId(btn.dataset.studyCompanion);
          const m = getLead(companionId);
          container.querySelectorAll("[data-study-companion]").forEach((c) => {
            const act = c.dataset.studyCompanion === companionId;
            c.classList.toggle("active", act);
            const art = c.querySelector(".squad-pick-art");
            if (art) art.innerHTML = squad.renderMascot(c.dataset.studyCompanion, act ? "cheer" : "happy", 58);
          });
          const sayBox = container.querySelector("#study-intro-say");
          if (sayBox) { sayBox.style.setProperty("--m-color", m.color); sayBox.style.setProperty("--m-soft", m.soft); }
          container.querySelector("#study-intro-say-name").textContent = `${m.name}:`;
          container.querySelector("#study-intro-say-text").textContent = m.gameLines.start;
          app.playSound("partial");
        };
      });
      container.querySelector("#study-calm").onchange = (e) => setCalm(e.target.checked);
      container.querySelector("#study-help-open").onclick = () => openHelp(maxHearts);
      container.querySelector("#study-start").onclick = () => { clearDraft(); begin(freshState()); };
      container.querySelector("#study-resume")?.addEventListener("click", () => begin(draft));
    }

    function begin(state) {
      S = state; wrongStreak = 0; squad.resetGameDialogueDecks();
      started = true; startedAt = Date.now(); freshQ = true; fx = "";
      save(); renderStep();
    }

    function renderInterstitial() {
      container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-interstitial animate-in">${arenaHtml()}<span class="badge badge-warning mb-2">⚔️ جولة الأخطاء</span><h1 class="page-title mb-2" style="justify-content:center;">المرض لسه عايش!</h1><p class="page-subtitle">${S.retry.length} أسئلة فلتوا منك. خلّص عليهم عشان المريض يخف.</p><div class="flex-row flex-wrap mt-4" style="justify-content:center;gap:12px;"><button type="button" class="btn btn-primary" id="start-retry-round">🔥 يلا نخلّص عليه</button><button type="button" class="btn btn-secondary" id="skip-retry-round">إنهاء وعرض النتيجة</button></div></div></div>`;
      container.querySelector("#start-retry-round").onclick = startRetryWave;
      container.querySelector("#skip-retry-round").onclick = () => finish();
    }

    function renderStep() {
      if (!alive || finished) return;
      if (S.phase === "interstitial") return renderInterstitial();
      const item = curItem(), q = item.question, retry = entry().isRetry;
      const img = safeImgUrl(q.imageUrl), pImg = safeImgUrl(item.passageImageUrl);
      const fresh = freshQ; freshQ = false;
      const answering = S.phase === "answering";
      const done = S.index + (S.phase === "feedback" ? 1 : 0);
      const hint = S.hints[viewKey()];
      container.innerHTML = `<div class="study-wrap ${isRage() ? "is-rage" : ""}">
        <div class="study-topbar"><button type="button" class="btn btn-secondary btn-icon" id="st-exit" aria-label="خروج">${ico("x", "ico-sm")}</button>
          <div class="study-progress-shell"><div class="progress-track study-progress-track"><div class="progress-fill ${retry ? "is-retry" : ""}" style="width:${Math.round((done / S.queue.length) * 100)}%"></div></div><span class="text-xs fw-bold text-muted">${retry ? "أخطاء " : ""}${S.index + 1}/${S.queue.length}</span></div>
          ${S.combo >= 2 ? `<span class="study-combo-pill tier-${S.combo >= 10 ? "legend" : S.combo >= 5 ? "blaze" : S.combo >= 3 ? "hot" : "warm"}">🔥 ×${S.combo}</span>` : ""}
          <span class="study-xp-chip" title="XP الجولة">⚡ ${runXp()}</span>
          <button type="button" class="btn btn-secondary btn-icon" id="st-help-btn" aria-label="شرح اللعبة">؟</button>
          <button type="button" class="btn btn-secondary btn-icon" id="st-sound-btn" aria-label="الصوت">${app.getSound() ? "🔊" : "🔇"}</button></div>
        ${arenaHtml()}
        ${!isCalm() && squadCallout && S.phase === "answering" ? `<div class="study-callout animate-in" style="--m-color:${getLead(squadCallout.charId).color};--m-soft:${getLead(squadCallout.charId).soft}">${squad.renderMascot(squadCallout.charId, squadCallout.mood, 44)}<div><strong>${esc(getLead(squadCallout.charId).name)}</strong><span>${esc(squadCallout.text)}</span></div></div>` : ""}
        <div class="study-stage ${fresh && !isCalm() ? "stagger" : ""}">${retry ? `<div class="study-retry-banner">🔁 سؤال للمراجعة</div>` : ""}
          ${item.passage ? `<details class="card study-passage-box" ${passageOpen ? "open" : ""}><summary class="study-passage-summary">${esc(item.passageTitle)}</summary>${pImg ? `<img src="${esc(pImg)}" alt="" style="max-width:100%;max-height:220px;border-radius:12px;margin:0.75rem 0;" />` : ""}<div class="passage-body mt-2" dir="${detectTextDirection(item.passage)}">${esc(item.passage)}</div></details>` : ""}
          <div class="card study-q-card ${fresh ? "animate-in" : ""}">
            <div class="flex-between mb-3"><div class="flex-row flex-wrap"><span class="study-q-num">${esc(item.label)}</span>${app.qTypeBadge(q.type)}</div>
              <div class="flex-row" style="gap:8px;">
                ${answering && canXray(q) ? `<button type="button" class="study-lifeline study-lifeline-xray" id="st-xray">${xrayIconSvg(16)} <span>أشعة بينو</span> <small>×${S.xray}</small></button>` : ""}
                ${answering && canConsult(q) ? `<button type="button" class="study-lifeline" id="st-consult">🦉 <span>استشارة بينو</span> <small>×${S.consult}</small></button>` : ""}
              </div></div>
            ${hint ? `<div class="study-hint" dir="auto">🦉 ${esc(hint)}</div>` : ""}
            <h2 class="study-q-title" dir="${detectTextDirection(q.q)}">${esc(q.q)}</h2>
            ${img ? `<img src="${esc(img)}" alt="" class="study-q-img" />` : ""}
            ${controlHtml(q)}
          </div></div>${drawerHtml(q)}</div>`;
      fx = "";
      bind();
    }

    function bind() {
      const enableCheck = (on) => { const btn = container.querySelector("#st-check-btn"); if (btn) btn.disabled = !on; };
      const on = (sel, fn) => container.querySelector(sel)?.addEventListener("click", fn);
      const details = container.querySelector(".study-passage-box");
      details?.addEventListener("toggle", () => { passageOpen = details.open; });
      on("#st-exit", confirmExit);
      on("#st-help-btn", () => openHelp(maxHearts));
      on("#st-sound-btn", () => { app.setSound(!app.getSound()); renderStep(); });
      on("#st-xray", useXray);
      on("#st-consult", useConsult);
      on("#st-skip-btn", () => check({ skip: true }));
      on("#st-check-btn", () => check());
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
      const setObjField = (key, val) => {
        const cur = S.answer && typeof S.answer === "object" ? { ...S.answer } : {};
        cur[key] = val;
        S.answer = cur;
        enableCheck(hasInput(curItem().question));
      };
      container.querySelectorAll("[data-st-match]").forEach((s) => s.addEventListener("change", () => setObjField(s.dataset.stMatch, s.value)));
      container.querySelectorAll("[data-st-dict]").forEach((inp) => inp.addEventListener("input", () => setObjField(inp.dataset.stDict, inp.value)));
      container.querySelectorAll("[data-st-cell]").forEach((ta) => ta.addEventListener("input", () => setObjField(ta.dataset.stCell, ta.value)));
      container.querySelectorAll("[data-st-field]").forEach((inp) => inp.addEventListener("input", () => setObjField(inp.dataset.stField, inp.value)));
      const stCanvas = container.querySelector("#st-draw-canvas");
      if (stCanvas) {
        const ctx = stCanvas.getContext("2d");
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, stCanvas.width, stCanvas.height);
        if (S.answer?.dataUrl) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, stCanvas.width, stCanvas.height); im.src = S.answer.dataUrl; }
        let draw = false;
        const pos = (e) => { const r = stCanvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * (stCanvas.width / r.width), y: (e.clientY - r.top) * (stCanvas.height / r.height) }; };
        stCanvas.addEventListener("pointerdown", (e) => { draw = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.strokeStyle = "#0ce3b6"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; });
        stCanvas.addEventListener("pointermove", (e) => { if (!draw) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
        window.addEventListener("pointerup", () => { if (!draw) return; draw = false; S.answer = { dataUrl: stCanvas.toDataURL("image/png") }; enableCheck(true); });
        container.querySelector("#st-draw-clear")?.addEventListener("click", () => { ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, stCanvas.width, stCanvas.height); S.answer = null; enableCheck(false); });
      }
      container.querySelectorAll("[data-st-rate]").forEach((b) => (b.onclick = () => rate(Number(b.dataset.stRate))));
    }

    app.setKeyHandler((e) => {
      if (!started || finished || S.phase === "interstitial" || document.getElementById("m-backdrop")) return;
      const tag = document.activeElement?.tagName, key = e.key.toLowerCase();
      if (e.key === "Enter") {
        const el = document.activeElement;
        if (e.shiftKey) return; // Shift+Enter دايمًا للسطر الجديد وممنوع يسلّم
        if (tag === "TEXTAREA" && !e.ctrlKey && !e.metaKey) return; // جوه الخانات المتعددة/المقالي: Enter ينزل سطر جديد، وCtrl+Enter يسلّم
        if (tag === "INPUT" && el?.matches("[data-st-dict]") && !e.ctrlKey && !e.metaKey) return;
        if (tag === "BUTTON" && !el.matches(".quiz-option")) return; // الزرار المحدد هيتنفذ لوحده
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

/** رِفاق الأخلّاء: شخصيات أصلية مرسومة SVG + معرض التعارف واختيار الرفيق */
const KEY = "akhilla_buddy";
const e = (x, y, rx, ry, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`;
const both = (fn) => fn(1) + `<g transform="matrix(-1 0 0 1 120 0)">${fn(-1)}</g>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;

export const CAST = [
  { id: "bondok", name: "بُندق", kind: "كلب", role: "نبطشي الطوارئ", about: "أول واحد بيوصل وآخر واحد بيمشي. بيحب يراجع بالأسئلة.", says: "سؤال كمان وننام!", bg: "#ffe3c2", fur: "#d99a5b",
    back: () => both(() => e(27, 56, 15, 30, "#8a5530", 18)), front: () => e(60, 82, 22, 17, "#fff1df") },
  { id: "meshmesh", name: "مِشمِش", kind: "قطة", role: "خبيرة التلخيص", about: "بتحوّل المحاضرة لصفحة واحدة بألوان مرتبة.", says: "هات الملخص من الآخر.", bg: "#ffd9cf", fur: "#ffb066",
    back: () => both(() => p("M24 52 L26 14 L55 34Z", "#ffb066") + p("M30 42 L31 23 L46 34Z", "#ff8fa0")), front: () => both(() => `<path d="M14 72 L34 76 M15 84 L34 82" stroke="#a5643a" stroke-width="2" stroke-linecap="round"/>`) + p("M50 27 Q60 40 70 27Z", "#e8863a") },
  { id: "eshta", name: "قِشطة", kind: "بقرة", role: "أم الدفعة", about: "معاها دايماً أكل زيادة وكلمة حلوة قبل الامتحان.", says: "كلت؟ طب ذاكر.", bg: "#d8ecff", fur: "#ffffff",
    back: () => both(() => e(38, 28, 6, 12, "#f0d29a", -25) + e(20, 50, 16, 9, "#4a4050", -20)), front: () => e(42, 48, 17, 19, "#4a4050", 20) + e(60, 87, 28, 17, "#ffc1cc") + both(() => e(51, 88, 3, 4, "#c9707f")) },
  { id: "barq", name: "بَرق", kind: "حصان", role: "بطل السرعة", about: "بيخلّص المراجعة في وقت قياسي، وبيتعلّم يقرا السؤال للآخر.", says: "خلصت! .. هو السؤال كان إيه؟", bg: "#ddd6ff", fur: "#b98260",
    back: () => both(() => e(36, 27, 8, 18, "#b98260", -20)), front: () => p("M38 34 Q46 10 68 20 Q86 26 80 46 Q70 30 60 38 Q52 28 38 34Z", "#5a3b34") + e(60, 87, 25, 17, "#e8c4a6") + both(() => e(52, 87, 3, 3, "#7a5040")) },
  { id: "filfil", name: "فُلفُل", kind: "خروف", role: "صاحب الأسئلة", about: "بيسأل السؤال اللي الكل مكسوف يسأله.", says: "معلش، ممكن تعيد؟", bg: "#d4f5e4", fur: "#f3cfb4",
    back: () => [[30,38],[46,24],[66,22],[84,32],[96,50],[22,56],[24,76],[96,72],[34,92],[84,92]].map(([x,y]) => e(x, y, 17, 17, "#fffaf2")).join("") + both(() => e(20, 62, 14, 8, "#f3cfb4", 25)), front: () => e(48, 34, 13, 11, "#fffaf2") + e(63, 30, 14, 12, "#fffaf2") + e(76, 37, 11, 10, "#fffaf2") },
  { id: "loz", name: "لوز", kind: "أرنب", role: "حارس المواعيد", about: "حافظ جدول الامتحانات ومعاه منبّه لكل حاجة.", says: "فاضل أسبوع، مش شهر.", bg: "#ffdcea", fur: "#f4eee9",
    back: () => both(() => e(43, 24, 10, 27, "#f4eee9", -10) + e(43, 24, 5, 19, "#ffb3c6", -10)), front: () => `<rect x="54" y="82" width="12" height="9" rx="2" fill="#fff" stroke="#d9c9c0"/>` }
];

export function avatar(id, size = 96) {
  const c = CAST.find((x) => x.id === id) || CAST[0];
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="${c.name}"><circle cx="60" cy="60" r="60" fill="${c.bg}"/>${c.back()}${e(60, 66, 39, 37, c.fur)}${c.front()}${both((s) => e(45, 64, 7, 9, "#2d2433") + e(45 + 2.5 * s, 60, 3, 3.5, "#fff") + e(45 - 2 * s, 68, 1.5, 1.5, "#fff") + e(32, 77, 7, 4.5, "rgba(255,110,140,.45)"))}${e(60, 75, 4.5, 3.2, "#5b3a45")}<path d="M52 81 Q56 86 60 80 Q64 86 68 81" fill="none" stroke="#5b3a45" stroke-width="2.2" stroke-linecap="round"/></svg>`;
}

export const getBuddy = () => { try { return CAST.find((c) => c.id === localStorage.getItem(KEY)) || CAST[0]; } catch { return CAST[0]; } };

export function renderCast(container) {
  const mine = getBuddy().id;
  container.innerHTML = `<h1 class="page-title">رِفاق الأخلّاء</h1><p class="page-subtitle mb-4">اتعرّف على الشلة، واختار رفيق يقف معاك في نبطشية الطوارئ.</p>
    <div class="cast-grid">${CAST.map((c) => `<article class="card cast-card ${c.id === mine ? "mine" : ""}">${avatar(c.id, 112)}<h2>${c.name}</h2><p class="text-xs text-muted">${c.kind}، ${c.role}</p><p class="text-sm">${c.about}</p><p class="cast-says">«${c.says}»</p><button type="button" class="btn ${c.id === mine ? "btn-primary" : "btn-secondary"} btn-sm" data-buddy="${c.id}" aria-pressed="${c.id === mine}">${c.id === mine ? "رفيقك" : "اختار " + c.name}</button></article>`).join("")}</div>`;
  container.querySelectorAll("[data-buddy]").forEach((b) => (b.onclick = () => {
    try { localStorage.setItem(KEY, b.dataset.buddy); } catch { /* ignore */ }
    renderCast(container);
  }));
}

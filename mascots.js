/**
 * VETRION | شِلّة VETRION — Deluxe Animated Vet Squad Mascots Module (mascots.js)
 * شخصيات المنصة بجرافيك عالي وتدرجات لونية وحركة حية: لوكا (بدل أخيل)، ميمي، بينو، توتو
 */

export const COMPANION_KEY = "akhilla_companion";
export const FLOAT_MIN_KEY = "akhilla_companion_min";

export const MASCOTS = {
  loka: {
    id: "loka",
    name: "لوكا",
    enName: "Loka",
    role: "كابتن الشلّة",
    roleShort: "الحماس والقيادة",
    emoji: "🐶",
    color: "#14c9a0",
    soft: "rgba(20, 201, 160, 0.18)",
    tagline: "صاحبك اللي دايمًا يرفع معنوياتك ويشعلل الكومبو!",
    greetings: {
      morning: [
        "صباح الفل يا دكتور! جاهز نكسر الدنيا النهارده؟ ☕✨",
        "يا صباح الهمة! محاضرة واحدة الصبح بتعمل فرق رهيب 💪"
      ],
      afternoon: [
        "منوّر يا بطل! نص ساعة تركيز دلوقتي تسبق الكل ⚡",
        "يلا بينا يا دكتور، العيادة والأسئلة مستنيين شطارتك 🩺"
      ],
      night: [
        "سهران بتذاكر؟ أنت أسطورة والله، خُدلك جولة سريعة ونم مرتاح 🌙",
        "الهدوء ده بتاع المذاكرة الجامدة! خلّص خطوة النهارده 🔥"
      ],
      streakHot: (n) => `برافو عليك يا وحش! ${n} ${n === 1 ? "يوم" : "أيام"} متواصلة، كمّل بنفس الطّاقة 🔥`,
      streakRisk: (n) => `الحق يا دكتور! ستريك ${n} ${n === 1 ? "يوم" : "أيام"} هيروح، ادخل حلّ سؤالين وحافظ عليه ⚡`,
      streakZero: "يلا نولّع أول يوم في الستريك النهارده! أنا جنبك 💪"
    },
    tapLines: [
      "اضغط تاني لو محتاج جرعة حماس زيادة! 🚀",
      "كل سؤال بتحله بيقربك من الامتياز خطوة ⭐",
      "مفيش حاجة صعبة عليك يا دكتور، إحنا شلّة واحدة 💚",
      "فاكر لما كانت المادة صعبة؟ دلوقتي أنت بتلعب بيها 😎"
    ],
    roamLines: [
      "يا دكتور! ما تيجي نحل سؤالين على السريع؟ ⚡",
      "أنا مستعد لأي تحدي معاك النهارده 🔥",
      "كوباية مية ونرجع نكمل بقوة 💪",
      "دوسة صغيرة النهارده = امتياز بكره إن شاء الله ⭐"
    ],
    gameLines: {
      start: "يلا يا كابتن! أنا واقف جنبك، هنقضي على المرض ده سوا 🔥",
      correct: ["ضربة في الجون يا دكتور! 🎯", "إيه الحلاوة دي! كده الشغل المظبوط 💪", "العلاج شغال تمام ⚡"],
      combo: ["يا سلام! كومبو نار يا أسطورة 🔥", "المرض مش ملاحق عليك! كمّل 🚀", "أداء دكاترة عالميين 👑"],
      retryWin: ["أهو كده! ثبتت في دماغك المرة دي 🧠", "رجعت جبتها صح، برافو عليك ✅"],
      wrong: ["ولا يهمك يا بطل، الغلطة دي بتثبّت المعلومة 💡"],
      win: "عاش يا دكتور! المريض خف والشلّة كلها فخورة بيك 🎉"
    }
  },
  mimi: {
    id: "mimi",
    name: "ميمي",
    enName: "Mimi",
    role: "ملكة التحدي",
    roleShort: "السرعة والكومبو",
    emoji: "🐱",
    color: "#ff6b9d",
    soft: "rgba(255, 107, 157, 0.18)",
    tagline: "ذكية وسريعة البديهة، بتولّع الحماس وقت الكومبو وهياج المرض!",
    greetings: {
      morning: [
        "مياااو! صباح التحدي يا دكتور، نشوف مين أسرع النهارده؟ 🐾✨",
        "صحصحت؟ يلا نجمع XP قبل الكل ما يصحى 😼⚡"
      ],
      afternoon: [
        "يا بطل! وقت الكومبو الجامد، تحب تبدأ بلعبة سريعة؟ 🎮",
        "أنا جاهزة أعدّلك الصح ورا بعض.. ورّيني شطارتك! 💖"
      ],
      night: [
        "جلسة ليلية سريعة؟ جولة مذاكرة واحدة قبل النوم هتكسبك فرق! ✨",
        "ركّز يا دكتور، السكون ده مثالي للتركيز العالي 🌙"
      ],
      streakHot: (n) => `يا نهار أبيض! ${n} ${n === 1 ? "يوم" : "أيام"} ستريك؟ أنت خطير بجد! 😻`,
      streakRisk: (n) => `استنى استنى! ستريك ${n} ${n === 1 ? "يوم" : "أيام"} في خطر، متسيبوش يضيع! 🙀`,
      streakZero: "يلا نبدأ تحدي جديد النهارده ونسجّل أول يوم في الستريك! 🐾"
    },
    tapLines: [
      "خد بالك! أنا براقب الكومبو بتاعك عن قرب 👀",
      "لو جبت ٣ صح ورا بعض هعملك حفلة صغيرة 🎉",
      "التركيز نص الإجابة.. والنص التاني ثقة في نفسك ✨",
      "مستعد تتحدى رقمك القياسي؟ أنا مراهنة عليك 😼"
    ],
    roamLines: [
      "مياو! لسه مكسرتش رقمك القياسي؟ يلا بينا 😼",
      "في لعبة مستنياك في قسم الاختبارات 🔥",
      "مين أسرع: أنت ولا فيروس النسيان؟ 🐾",
      "تركيزك النهارده يجنّن، كمّل يا بطل 💖"
    ],
    gameLines: {
      start: "تحدي جديد! يلا نكسر رقمك القياسي ونعمل كومبو أسطوري 😼🔥",
      correct: ["يا عيني على السرعة والدقة! ✨", "مياو! ضربة نظيفة جدًا 💖", "ممتاز يا دكتور، اللي بعده! ⚡"],
      combo: ["يا سلام على الكومبو! ولّعت الملعب 🔥", "ضربة قاضية! المرض بيترعش دلوقتي 💥", "أنت في حتة تانية خالص 👑"],
      retryWin: ["اتحديت نفسك وجبتها صح! برافو 😻"],
      wrong: ["معلش، استجمع تركيزك وارجع أشرس في اللي جاي! 😼"],
      rage: "خد بالك! المرض هاج! ركّز وخلّص عليه في الضربات الأخيرة 😡🔥",
      win: "يا جامد! خلّصنا على المرض بأداء يدرّس 😻🎉"
    }
  },
  pino: {
    id: "pino",
    name: "بينو",
    enName: "Pino",
    role: "عالم المحاضرات",
    roleShort: "الأشعة والشرح",
    emoji: "🦉",
    color: "#6c8cff",
    soft: "rgba(108, 140, 255, 0.18)",
    tagline: "صاحبك العبقري اللي بيحب التفاصيل والتلميحات والشرح المبسط!",
    greetings: {
      morning: [
        "صباح المعرفة يا دكتور! معلومة النهارده هتفرق معاك في الامتحان 📚",
        "أهلاً بالعبقري! خلّص محاضرة النهارده وانت مرتاح 🤓"
      ],
      afternoon: [
        "وقت ممتاز للمراجعة! الشرح والتفريغات مستنياك فوق ✨",
        "لو وقف قدامك سؤال في اللعبة، اطلب استشارة بينو فورًا 🦉"
      ],
      night: [
        "المذاكرة بالليل بتثبّت المعلومات في الذاكرة طويلة المدى 🧠",
        "مراجعة هادية لآخر أخطاءك وهتقفل اليوم بامتياز 📖"
      ],
      streakHot: (n) => `إحصائياتك ممتازة! ${n} ${n === 1 ? "يوم" : "أيام"} من الالتزام المتواصل 📊`,
      streakRisk: (n) => `تنبيه ذكي: ستريك ${n} ${n === 1 ? "يوم" : "أيام"} محتاج جلسة مراجعة سريعة النهارده! 🦉`,
      streakZero: "أول خطوة دايمًا هي الأهم. افتح محاضرة واحدة ونبدأ سوا 📘"
    },
    tapLines: [
      "خد مني نصيحة: اقرا الشرح بعد كل سؤال حتى لو جاوبته صح 💡",
      "مفيش غلطة وحشة، كل غلطة هي معلومة جديدة ثبتت في دماغك 🧠",
      "أنا دايمًا جاهز بالأشعة والتلميحات لما تحتاجني 🤓",
      "الامتحان بيحب الفاهم اللي بيتدرّب كتير، وأنت في الطريق الصح!"
    ],
    roamLines: [
      "فكرة ذكية: راجع أخطاء آخر اختبار في 5 دقايق 🦉",
      "جاهز بالأشعة والتلميحات وقت ما تناديني 🩻",
      "كل محاضرة بتخلصها بتعلي مستواك في لائحة الشرف 📈",
      "الفهم العميق أحسن من الحفظ دايمًا 💡"
    ],
    gameLines: {
      start: "حلل السؤال بهدوء.. وأنا جاهز أديك أشعة أو تلميح لو احتجت 🤓✨",
      correct: ["تشخيص علمي دقيق 100%! 🧠", "منطق ممتاز يا دكتور 📚", "تحليل سليم جدًا، استمر ✅"],
      combo: ["تسلسل عبقري! عقلك شغال بأعلى كفاءة ⚡", "دقة مذهلة في التشخيص 👑"],
      retryWin: ["جميل! التعلم من الخطأ هو قمة الذكاء 🧠"],
      wrong: ["اقرا الشرح كويس.. السر كله في التفصيلة الصغيرة دي 💡"],
      xray: "شغّلتلك الأشعة! شلت اختيارين غلط عشان تشوف الإجابة أوضح 🩻",
      consult: "بص يا دكتور.. دي استشارة سريعة من بينو: 🦉",
      win: "نتيجة علمية مشرّفة! راجع الأسئلة اللي احتاجت مراجعة وهتبقى توب 📚🎉"
    }
  },
  toto: {
    id: "toto",
    name: "توتو",
    enName: "Toto",
    role: "حامي القلوب",
    roleShort: "القلوب والدعم",
    emoji: "🐰",
    color: "#b37dff",
    soft: "rgba(179, 125, 255, 0.18)",
    tagline: "ألطف واحد في العيادة، بيحميك ويهوّن عليك كل غلطة ويرجّعلك القلوب!",
    greetings: {
      morning: [
        "هلا يا دكتور الحنين! يومك هيبقى لطيف ومليان إنجاز إن شاء الله 🥕✨",
        "ابتسم وابدأ بخطوة صغيرة.. أنا واثق فيك أوي 💜"
      ],
      afternoon: [
        "اشربلك مية وخد نفس عميق.. وبعدها يلا نكمل بهدوء وحماس 🌸",
        "مجهودك ده عظيم حتى لو خطوة واحدة النهارده 🐰"
      ],
      night: [
        "ربنا يبارك في تعبك يا دكتور.. متضغطش على نفسك وخد راحتك 🌙💜",
        "خمس دقايق مراجعة لطيفة وتنام فرحان بنفسك ✨"
      ],
      streakHot: (n) => `يا قلبي على الالتزام! ${n} ${n === 1 ? "يوم" : "أيام"} ورا بعض، فخور بيك أوي 🥰`,
      streakRisk: (n) => `ممكن دقيقة بس عشان نحافظ على ستريك ${n} ${n === 1 ? "يوم" : "أيام"}؟ أنا مستنيك 💜`,
      streakZero: "ولا يهمك إن الستريك صفر، النهارده بداية جديدة وحلوة سوا 🌸"
    },
    tapLines: [
      "خد بالك من نفسك زي ما بتاخد بالك من المرضى 💜",
      "حتى لو غلطت مرة أو اتنين، المهم إنك بتكمّل 🐰",
      "كل ٥ صح ورا بعض هرجّعلك قلب جديد في اللعبة ❤️",
      "أنا دايمًا في ضهرك.. يلا واحدة واحدة وهنوصل 🌈"
    ],
    roamLines: [
      "فكّر نفسك إنك شاطر وبتتقدم كل يوم 🌸",
      "خُدلك نفس عميق.. أنا هنا أشجعك 💜",
      "واحدة واحدة وهنخلص كل المنهج إن شاء الله 🥕",
      "ابتسم يا دكتور، أنت قدها وقدود ✨"
    ],
    gameLines: {
      start: "متقلقش خالص! أنا هحمي قلوب المريض وأشجعك طول الجولة 💜",
      correct: ["شطّور أوي! المريض مبسوط بيك 🥰", "برافو يا دكتور، حنين وشاطر 🌸", "قلبي فرحان بالإجابة دي ✨"],
      combo: ["يا سلام! كل شوية تقترب من قلب إضافي ❤️", "حماس ولطف ومهارة! عاش 👑"],
      retryWin: ["قلتلك إنك تقدر عليها! فرحتلك أوي 💜"],
      wrong: ["هون عليك يا دكتور! لسه نقدر ننقذ المريض سوا، ركّز في الجاية 💜"],
      heal: "يلااا! رجّعنا قلب للمريض بفضل الكومبو الجامد ده ❤️✨",
      win: "يا سلاااام! المريض خف وبقى تمام، أنت بطل حقيقي 🥰🎉"
    }
  }
};

export const MASCOT_IDS = ["loka", "mimi", "pino", "toto"];

export function getMascot(id) {
  return MASCOTS[id] || MASCOTS.loka;
}

export function getActiveMascotId() {
  try {
    const saved = localStorage.getItem(COMPANION_KEY);
    return MASCOTS[saved] ? saved : "loka";
  } catch {
    return "loka";
  }
}

export function setActiveMascotId(id) {
  if (!MASCOTS[id]) return "loka";
  try {
    localStorage.setItem(COMPANION_KEY, id);
  } catch { /* ignore */ }
  return id;
}

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getGreetingLine(id, { streakNow = 0, doneToday = false } = {}) {
  const m = getMascot(id);
  if (streakNow > 0 && !doneToday) return { text: m.greetings.streakRisk(streakNow), mood: "think" };
  if (streakNow > 0 && doneToday) return { text: m.greetings.streakHot(streakNow), mood: "cheer" };
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return { text: pickRandom(m.greetings.morning), mood: "happy" };
  if (h >= 12 && h < 19) return { text: pickRandom(m.greetings.afternoon), mood: "happy" };
  return { text: pickRandom(m.greetings.night), mood: "happy" };
}

export const AUTH_DIALOGUES = [
  { id: "loka", mood: "cheer", text: "أهلاً بيك في VETRION! أنا لوكا ومعايا الشلّة كلها مستنيينك جوه 🐶✨" },
  { id: "mimi", mood: "excited", text: "جاهز تتحدى نفسك؟ لعبة «دكتور ضد المرض» فيها حماس ومنافسة نار 😼🔥" },
  { id: "pino", mood: "think", text: "المحاضرات، التفريغات، وبنوك الأسئلة متنظمة ليك عشان تنجز أسرع 🦉📚" },
  { id: "toto", mood: "happy", text: "سجّل دخولك وابدأ أول خطوة النهارده.. إحنا في ضهرك دايمًا 🐰💜" }
];

/* ---- Unique SVG id counter (prevents gradient collisions across multiple characters) ---- */
let svgSeq = 0;

function shinyEyes(mood, cx1, cx2, cy, color = "#241e26") {
  if (mood === "cheer" || mood === "excited") {
    return `<g class="m-eyes">
      <path d="M${cx1 - 7.5} ${cy + 2}q7.5-10.5 15 0" stroke="${color}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
      <path d="M${cx2 - 7.5} ${cy + 2}q7.5-10.5 15 0" stroke="${color}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  if (mood === "sad") {
    return `<g class="m-eyes m-blink">
      <ellipse cx="${cx1}" cy="${cy + 1}" rx="5.2" ry="6.5" fill="${color}"/>
      <ellipse cx="${cx2}" cy="${cy + 1}" rx="5.2" ry="6.5" fill="${color}"/>
      <circle cx="${cx1 + 1.8}" cy="${cy - 1.2}" r="2.2" fill="#fff"/>
      <circle cx="${cx2 + 1.8}" cy="${cy - 1.2}" r="2.2" fill="#fff"/>
      <circle cx="${cx1 - 1.8}" cy="${cy + 3.2}" r="1.1" fill="#fff" opacity=".8"/>
      <circle cx="${cx2 - 1.8}" cy="${cy + 3.2}" r="1.1" fill="#fff" opacity=".8"/>
    </g>`;
  }
  return `<g class="m-eyes m-blink">
    <ellipse cx="${cx1}" cy="${cy}" rx="5.6" ry="7.2" fill="${color}"/>
    <ellipse cx="${cx2}" cy="${cy}" rx="5.6" ry="7.2" fill="${color}"/>
    <ellipse cx="${cx1}" cy="${cy + 2.5}" rx="3.4" ry="2.2" fill="#fff" opacity=".18"/>
    <ellipse cx="${cx2}" cy="${cy + 2.5}" rx="3.4" ry="2.2" fill="#fff" opacity=".18"/>
    <circle cx="${cx1 + 2}" cy="${cy - 2.6}" r="2.3" fill="#fff"/>
    <circle cx="${cx2 + 2}" cy="${cy - 2.6}" r="2.3" fill="#fff"/>
    <circle cx="${cx1 - 1.8}" cy="${cy + 2}" r="1.1" fill="#fff" opacity=".9"/>
    <circle cx="${cx2 - 1.8}" cy="${cy + 2}" r="1.1" fill="#fff" opacity=".9"/>
  </g>`;
}

function sparkleBurst(color = "#ffd43b", show = true) {
  if (!show) return "";
  return `<g class="m-sparkle-group">
    <path class="m-sparkle s1" d="M16 24l2.4 5.2L24 31.6l-5.6 2.4-2.4 5.2-2.4-5.2L8 31.6l5.6-2.4z" fill="${color}"/>
    <path class="m-sparkle s2" d="M106 20l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8z" fill="#fff"/>
    <circle class="m-sparkle s3" cx="104" cy="92" r="2.8" fill="${color}"/>
  </g>`;
}

function lokaSvg(mood, uid) {
  const brows = mood === "think"
    ? `<path d="M36 50q8-6 17-2M67 47q9-3 17 2" stroke="#6b4428" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : mood === "sad"
      ? `<path d="M37 52l15-5M68 47l15 5" stroke="#6b4428" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      : "";
  const mouth = (mood === "cheer" || mood === "excited")
    ? `<path d="M49 81q11 20 22 0z" fill="#6d2331"/><ellipse cx="60" cy="88.5" rx="6" ry="3.8" fill="#ff738f"/><ellipse cx="60" cy="87" rx="3" ry="1.3" fill="#ffadc0" opacity=".7"/>`
    : mood === "sad"
      ? `<path d="M51 89q9-8 18 0" stroke="#3b261d" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="m-tear" d="M84 68q4 6 0 10q-4-4 0-10z" fill="#70d6ff"/>`
      : `<path d="M51 82q9 10 18 0" stroke="#3b261d" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  return `<defs>
    <radialGradient id="lokaFace${uid}" cx="45%" cy="32%" r="68%"><stop offset="0%" stop-color="#fffdf4"/><stop offset="65%" stop-color="#ffecc2"/><stop offset="100%" stop-color="#f2cf94"/></radialGradient>
    <linearGradient id="lokaEar${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b6794f"/><stop offset="100%" stop-color="#6e4124"/></linearGradient>
    <linearGradient id="lokaCap${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22e3b8"/><stop offset="100%" stop-color="#087f68"/></linearGradient>
    <radialGradient id="lokaCheek${uid}"><stop offset="0%" stop-color="#ff8fa3" stop-opacity=".8"/><stop offset="100%" stop-color="#ff8fa3" stop-opacity="0"/></radialGradient>
    <radialGradient id="lokaGlow${uid}" cx="50%" cy="55%" r="48%"><stop offset="0%" stop-color="#14c9a0" stop-opacity=".35"/><stop offset="100%" stop-color="#14c9a0" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="64" rx="54" ry="50" fill="url(#lokaGlow${uid})"/>
  ${sparkleBurst("#ffd43b", mood === "cheer" || mood === "excited")}
  <!-- Floppy animated ears -->
  <g class="m-ear-l" style="transform-origin:32px 46px"><path d="M27 38C6 42 3 82 22 90c13 4 19-24 14-46z" fill="url(#lokaEar${uid})" stroke="#5e361c" stroke-width="1.5"/></g>
  <g class="m-ear-r" style="transform-origin:88px 46px"><path d="M93 38c21 4 24 44 5 52-13 4-19-24-14-46z" fill="url(#lokaEar${uid})" stroke="#5e361c" stroke-width="1.5"/></g>
  <!-- Cute waving paw -->
  <g class="m-paw" style="transform-origin:24px 100px"><ellipse cx="24" cy="100" rx="9" ry="7.5" fill="#fff2d6" stroke="#e2bf87" stroke-width="2"/><circle cx="20" cy="96" r="2.1" fill="#e8b88a"/><circle cx="24" cy="94.5" r="2.1" fill="#e8b88a"/><circle cx="28" cy="96" r="2.1" fill="#e8b88a"/></g>
  <!-- Main head -->
  <ellipse cx="60" cy="69" rx="38" ry="34" fill="url(#lokaFace${uid})" stroke="#e5c188" stroke-width="2.6"/>
  <!-- Fluffy top highlight -->
  <ellipse cx="54" cy="49" rx="18" ry="9" fill="#fff" opacity=".35"/>
  <!-- Snout -->
  <ellipse cx="60" cy="82" rx="19.5" ry="13.5" fill="#fffdf9"/>
  <!-- Blush cheeks -->
  <circle cx="33" cy="74" r="9" fill="url(#lokaCheek${uid})"/>
  <circle cx="87" cy="74" r="9" fill="url(#lokaCheek${uid})"/>
  ${shinyEyes(mood, 45, 75, 62)}${brows}
  <!-- Glossy nose -->
  <ellipse cx="60" cy="74.5" rx="7.8" ry="5.4" fill="#3a251c"/>
  <ellipse cx="57.8" cy="72.8" rx="2.4" ry="1.3" fill="#fff" opacity=".82"/>
  ${mouth}
  <!-- Graduation cap -->
  <g class="m-cap">
    <path d="M40 44v11c12 7.5 28 7.5 40 0V44L60 52z" fill="#0d9f81"/>
    <path d="M26 36L60 19l34 17-34 17z" fill="url(#lokaCap${uid})" stroke="#0a745f" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M36 35l24-12 18 9" fill="none" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>
    <g class="m-sway" style="transform-origin:92px 36px">
      <path d="M92 36v17" stroke="#ffd43b" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="92" cy="54" r="4.5" fill="#ffd43b" stroke="#e09f00" stroke-width="1.4"/>
    </g>
    <circle cx="60" cy="36" r="3.4" fill="#ffd43b"/>
  </g>
  <!-- Vet collar badge -->
  <path d="M38 100q22 8 44 0" stroke="#14c9a0" stroke-width="6.5" fill="none" stroke-linecap="round"/>
  <circle cx="60" cy="105" r="6" fill="#ffd43b" stroke="#fff" stroke-width="2"/>
  <path d="M60 102v6M57 105h6" stroke="#0b8f74" stroke-width="2.2" stroke-linecap="round"/>`;
}

function mimiSvg(mood, uid) {
  const brows = mood === "think"
    ? `<path d="M36 52q8-5 15-1M69 49q7-3 15 2" stroke="#783d55" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    : mood === "sad"
      ? `<path d="M38 54l13-4M69 50l13 4" stroke="#783d55" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
      : "";
  const mouth = (mood === "cheer" || mood === "excited")
    ? `<path d="M50 81q5 6.5 10 0q5 6.5 10 0" stroke="#5a263a" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="87.5" rx="5" ry="3.4" fill="#ff6b9d"/>`
    : mood === "sad"
      ? `<path d="M52 87q8-7 16 0" stroke="#5a263a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path class="m-tear" d="M84 70q4 6 0 10q-4-4 0-10z" fill="#70d6ff"/>`
      : `<path d="M50 81q5 5.5 10 0q5 5.5 10 0" stroke="#5a263a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<defs>
    <radialGradient id="mimiFace${uid}" cx="45%" cy="32%" r="70%"><stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#ffeef4"/><stop offset="100%" stop-color="#f9cddb"/></radialGradient>
    <linearGradient id="mimiEar${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffc2d6"/><stop offset="100%" stop-color="#ff7aa6"/></linearGradient>
    <radialGradient id="mimiCheek${uid}"><stop offset="0%" stop-color="#ff70a0" stop-opacity=".75"/><stop offset="100%" stop-color="#ff70a0" stop-opacity="0"/></radialGradient>
    <radialGradient id="mimiGlow${uid}" cx="50%" cy="55%" r="48%"><stop offset="0%" stop-color="#ff6b9d" stop-opacity=".34"/><stop offset="100%" stop-color="#ff6b9d" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="64" rx="54" ry="50" fill="url(#mimiGlow${uid})"/>
  ${sparkleBurst("#ff9ebb", mood === "cheer" || mood === "excited")}
  <!-- Swaying cat tail -->
  <g class="m-sway" style="transform-origin:94px 96px"><path d="M92 98c16-2 22-18 14-28" stroke="#f7bfd2" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M104 72c1.5 2 2.5 5 2 8" stroke="#ff6b9d" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <!-- Animated cat ears -->
  <g class="m-ear-l" style="transform-origin:34px 44px"><path d="M25 52L20 15l31 22z" fill="#ffe6ef" stroke="#f1adc2" stroke-width="2.6" stroke-linejoin="round"/><path d="M29 45l-3-20 18 13z" fill="url(#mimiEar${uid})"/></g>
  <g class="m-ear-r" style="transform-origin:86px 44px"><path d="M95 52l5-37-31 22z" fill="#ffe6ef" stroke="#f1adc2" stroke-width="2.6" stroke-linejoin="round"/><path d="M91 45l3-20-18 13z" fill="url(#mimiEar${uid})"/></g>
  <!-- Face -->
  <ellipse cx="60" cy="69" rx="37" ry="33" fill="url(#mimiFace${uid})" stroke="#f1adc2" stroke-width="2.6"/>
  <ellipse cx="52" cy="49" rx="16" ry="8" fill="#fff" opacity=".6"/>
  <!-- Cute stripes -->
  <path d="M53 38l2 9M60 36v11M67 38l-2 9" stroke="#ff82ad" stroke-width="3.6" stroke-linecap="round" opacity=".82"/>
  <!-- Whiskers -->
  <path d="M18 70l15 2.5M19 78l14-1M102 70l-15 2.5M101 78l-14-1" stroke="#c37b94" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="33" cy="75" r="8.5" fill="url(#mimiCheek${uid})"/>
  <circle cx="87" cy="75" r="8.5" fill="url(#mimiCheek${uid})"/>
  ${shinyEyes(mood, 45, 75, 64, "#3b1f2f")}${brows}
  <path d="M55.5 74.5h9L60 80z" fill="#ff5f96"/>
  ${mouth}
  <!-- Glossy teal bow -->
  <g transform="translate(82 32) rotate(14)">
    <path d="M0 0L-12-8v16zM0 0l12-8v16z" fill="#14c9a0" stroke="#0c8f73" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="4.2" fill="#ffd43b" stroke="#e09f00" stroke-width="1.2"/>
  </g>
  <!-- Collar + bell -->
  <path d="M36 98q24 9 48 0" stroke="#14c9a0" stroke-width="6.5" fill="none" stroke-linecap="round"/>
  <circle cx="60" cy="103.5" r="6" fill="#ffd43b" stroke="#fff" stroke-width="2"/>
  <circle cx="60" cy="105" r="1.7" fill="#c98400"/>`;
}

function pinoSvg(mood, uid) {
  const mouth = (mood === "cheer" || mood === "excited")
    ? `<path d="M52 73l8 11 8-11z" fill="#ffae19" stroke="#d97b00" stroke-width="1.4" stroke-linejoin="round"/>`
    : `<path d="M53.5 73l6.5 9 6.5-9z" fill="#ffae19" stroke="#d97b00" stroke-width="1.3" stroke-linejoin="round"/>`;
  const browTilt = mood === "think"
    ? `<path d="M32 47q12-7 22-2M66 45q10-4 22 2" stroke="#223269" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : mood === "sad"
      ? `<path d="M35 51l14-5M71 46l14 5" stroke="#223269" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      : "";
  return `<defs>
    <radialGradient id="pinoBody${uid}" cx="45%" cy="30%" r="72%"><stop offset="0%" stop-color="#87a2ff"/><stop offset="62%" stop-color="#5372e0"/><stop offset="100%" stop-color="#3850ad"/></radialGradient>
    <radialGradient id="pinoGlow${uid}" cx="50%" cy="55%" r="48%"><stop offset="0%" stop-color="#6c8cff" stop-opacity=".35"/><stop offset="100%" stop-color="#6c8cff" stop-opacity="0"/></radialGradient>
    <radialGradient id="pinoCheek${uid}"><stop offset="0%" stop-color="#ff99b8" stop-opacity=".75"/><stop offset="100%" stop-color="#ff99b8" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="64" rx="54" ry="50" fill="url(#pinoGlow${uid})"/>
  ${sparkleBurst("#ffd43b", mood === "cheer" || mood === "excited")}
  <!-- Fluttering wing tufts -->
  <g class="m-ear-l" style="transform-origin:24px 72px"><ellipse cx="20" cy="75" rx="9" ry="18" transform="rotate(18 20 75)" fill="#4561c4"/></g>
  <g class="m-ear-r" style="transform-origin:96px 72px"><ellipse cx="100" cy="75" rx="9" ry="18" transform="rotate(-18 100 75)" fill="#4561c4"/></g>
  <!-- Ear tufts -->
  <path d="M27 42L16 17l25 16z" fill="#4663c7" stroke="#314796" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M93 42l11-25-25 16z" fill="#4663c7" stroke="#314796" stroke-width="1.5" stroke-linejoin="round"/>
  <!-- Plump owl body -->
  <ellipse cx="60" cy="68" rx="39" ry="37" fill="url(#pinoBody${uid})" stroke="#314796" stroke-width="2.4"/>
  <ellipse cx="60" cy="83" rx="25" ry="20" fill="#f3f6ff"/>
  <!-- Feather texture -->
  <path d="M48 86q5 4 10 0M62 86q5 4 10 0M54 93q6 4 12 0" stroke="#b9c9f5" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- Eye circles -->
  <circle cx="44" cy="62" r="15.5" fill="#fff"/>
  <circle cx="76" cy="62" r="15.5" fill="#fff"/>
  <!-- Gold round glasses with lens shine -->
  <circle cx="44" cy="62" r="16.2" fill="none" stroke="#ffd43b" stroke-width="3.5"/>
  <circle cx="76" cy="62" r="16.2" fill="none" stroke="#ffd43b" stroke-width="3.5"/>
  <path d="M34 54q4-5 10-5" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round" fill="none"/>
  <path d="M66 54q4-5 10-5" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round" fill="none"/>
  ${shinyEyes(mood, 44, 76, 62, "#1c2448")}${browTilt}
  <circle cx="28" cy="76" r="7.5" fill="url(#pinoCheek${uid})"/>
  <circle cx="92" cy="76" r="7.5" fill="url(#pinoCheek${uid})"/>
  ${mouth}
  <!-- Mint fluttering scarf -->
  <g class="m-sway" style="transform-origin:74px 96px"><path d="M74 96l7 16" stroke="#0fb591" stroke-width="8.5" stroke-linecap="round"/><path d="M74 96l7 16" stroke="#62f2d2" stroke-width="2.5" stroke-linecap="round" opacity=".5"/></g>
  <path d="M29 91q31 15 62 0" stroke="#14c9a0" stroke-width="9.5" fill="none" stroke-linecap="round"/>
  <path d="M34 91q26 11 52 0" stroke="#62f2d2" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/>`;
}

function totoSvg(mood, uid) {
  const mouth = (mood === "cheer" || mood === "excited")
    ? `<path d="M51 83q9 14 18 0z" fill="#8f3d73"/><ellipse cx="60" cy="87.5" rx="4.6" ry="2.8" fill="#ff96bd"/>`
    : mood === "sad"
      ? `<path d="M52 89q8-7 16 0" stroke="#533c68" stroke-width="3.2" fill="none" stroke-linecap="round"/><path class="m-tear" d="M83 72q4 6 0 10q-4-4 0-10z" fill="#70d6ff"/>`
      : `<path d="M52.5 83q3.7 5 7.5 0q3.7 5 7.5 0" stroke="#533c68" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<defs>
    <radialGradient id="totoFace${uid}" cx="45%" cy="30%" r="72%"><stop offset="0%" stop-color="#ffffff"/><stop offset="68%" stop-color="#f7f0ff"/><stop offset="100%" stop-color="#e3d2fb"/></radialGradient>
    <linearGradient id="totoEar${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd9ea"/><stop offset="100%" stop-color="#ff9ec7"/></linearGradient>
    <radialGradient id="totoGlow${uid}" cx="50%" cy="55%" r="48%"><stop offset="0%" stop-color="#b37dff" stop-opacity=".35"/><stop offset="100%" stop-color="#b37dff" stop-opacity="0"/></radialGradient>
    <radialGradient id="totoCheek${uid}"><stop offset="0%" stop-color="#ff9ec7" stop-opacity=".8"/><stop offset="100%" stop-color="#ff9ec7" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="66" rx="54" ry="48" fill="url(#totoGlow${uid})"/>
  ${sparkleBurst("#ff9ec7", mood === "cheer" || mood === "excited")}
  <!-- Floppy animated bunny ears -->
  <g class="m-ear-l" style="transform-origin:38px 46px">
    <g transform="rotate(-15 36 30)">
      <ellipse cx="36" cy="27" rx="11.5" ry="25" fill="#f5eeff" stroke="#ccb2f2" stroke-width="2.5"/>
      <ellipse cx="36" cy="28" rx="6" ry="17" fill="url(#totoEar${uid})"/>
    </g>
  </g>
  <g class="m-ear-r" style="transform-origin:82px 46px">
    <g transform="rotate(15 84 30)">
      <ellipse cx="84" cy="27" rx="11.5" ry="25" fill="#f5eeff" stroke="#ccb2f2" stroke-width="2.5"/>
      <ellipse cx="84" cy="28" rx="6" ry="17" fill="url(#totoEar${uid})"/>
    </g>
  </g>
  <!-- Cute waving paw -->
  <g class="m-paw" style="transform-origin:94px 98px"><ellipse cx="94" cy="99" rx="8.5" ry="7" fill="#faf5ff" stroke="#ccb2f2" stroke-width="2"/><circle cx="94" cy="99" r="3" fill="#ffbcd8" opacity=".8"/></g>
  <!-- Face -->
  <ellipse cx="60" cy="72" rx="36" ry="33" fill="url(#totoFace${uid})" stroke="#ccb2f2" stroke-width="2.5"/>
  <ellipse cx="52" cy="52" rx="15" ry="7.5" fill="#fff" opacity=".68"/>
  <!-- Vet nurse badge cap -->
  <rect x="44" y="34" width="32" height="17" rx="7" fill="#fff" stroke="#ccb2f2" stroke-width="2.4"/>
  <path d="M60 37.5v10M55 42.5h10" stroke="#ff5286" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="33" cy="78" r="9" fill="url(#totoCheek${uid})"/>
  <circle cx="87" cy="78" r="9" fill="url(#totoCheek${uid})"/>
  ${shinyEyes(mood, 45, 75, 67, "#3b2752")}
  <ellipse cx="60" cy="76.5" rx="4.8" ry="3.6" fill="#ff7faf"/>
  ${mouth}`;
}

export function renderMascot(charId = "loka", mood = "happy", size = 110, extraClass = "") {
  const id = MASCOTS[charId] ? charId : "loka";
  const uid = `m${++svgSeq}`;
  const body = id === "mimi" ? mimiSvg(mood, uid) : id === "pino" ? pinoSvg(mood, uid) : id === "toto" ? totoSvg(mood, uid) : lokaSvg(mood, uid);
  return `<svg class="mascot mascot-${id} mood-${mood} ${extraClass}" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
}

export function squadRowHtml({ activeId = null, mood = "cheer", size = 64, interactive = false } = {}) {
  return `<div class="squad-row ${interactive ? "is-interactive" : ""}">${MASCOT_IDS.map((id, i) => {
    const m = MASCOTS[id];
    const isAct = activeId === id;
    const tag = interactive ? "button" : "div";
    return `<${tag} ${interactive ? `type="button" data-pick-mascot="${id}"` : ""} class="squad-chip ${isAct ? "active" : ""}" style="--m-color:${m.color};--m-soft:${m.soft};--delay:${i * -0.45}s" title="${m.name} — ${m.role}">
      <span class="squad-chip-art">${renderMascot(id, isAct ? "cheer" : mood, size)}</span>
      <span class="squad-chip-name">${m.name}</span>
    </${tag}>`;
  }).join("")}</div>`;
}

export function squadPickerHtml(activeId = "loka") {
  return `<div class="squad-picker">${MASCOT_IDS.map((id) => {
    const m = MASCOTS[id];
    const active = id === activeId;
    return `<button type="button" class="squad-pick-card ${active ? "active" : ""}" data-study-companion="${id}" style="--m-color:${m.color};--m-soft:${m.soft}">
      <span class="squad-pick-art">${renderMascot(id, active ? "cheer" : "happy", 62)}</span>
      <strong>${m.name}</strong>
      <small>${m.roleShort}</small>
    </button>`;
  }).join("")}</div>`;
}

/* ============================== SMART ANTI-REPEAT GAME DIALOGUE ENGINE ============================== */
const GAME_BANKS = {
  loka: {
    correct: [
      "ضربة في الجون يا دكتور! كده الكلام الصح 🎯",
      "يا سلام عليك! حاسس إني قاعد جنب دكتور استشاري والله 💪",
      "تسلم إيدك! المعلومة دي جبتها من الآخر ⚡",
      "أداء رايق جدًا! المرض ده مش عارف يعمل معاك حاجة 😎",
      "إيه الشطارة دي؟ شكلك مذاكر بجد المرة دي 🔥",
      "الله ينوّر! خطوة كمان والمريض يقوم بالسلامة 🌟",
      "تشخيص يفرّح القلب والله! كمّل بنفس الروقان 💚",
      "عاش يا بطل! أنت داخل على الامتياز وش 💯",
      "مفيش غلطة! دماغك شغالة زي الساعة السويسرية ⏱️",
      "برافو عليك بجد، الإجابة دي كانت محتاجة دكتور صاحي 👀",
      "جميل أوي! كل ضربة زي دي بتفرّق مع {patient} 🐾",
      "تسلسل أفكارك عالي جدًا النهارده، كمّل يا كابتن 🚀"
    ],
    combo: [
      "يا نهار أبيض! كومبو ×{combo} — أنت مولّع الملعب 🔥",
      "إيه الجمال ده؟ ×{combo} ورا بعض من غير ولا وقفة 🚀",
      "دكتور عالمي! {disease} بيصرخ دلوقتي من ×{combo} 💥",
      "لا كده كتير على المرض! ×{combo} صح متواصلين 👑",
      "أنا فخور بيك بجد.. ×{combo} ده شغل أساطير ⚡",
      "كده العيادة كلها هتعرف اسمك! كومبو ×{combo} 🏆",
      "حلاوتك يا بطل! ضربة ×{combo} تهد الحيل 🔥",
      "كمّل متقفش! إحنا في موجة نار ×{combo} 🌊"
    ],
    wrong: [
      "ولا يهمك خالص يا بطل، حتى الكبار بيقعوا في دي. بص الشرح وهتثبت 💡",
      "عادي جدًا! المهم إنك تغلط هنا في التدريب مش في الامتحان 😉",
      "قريبة والله! شوف التفصيلة الصغيرة في الشرح وارجعلها أقوى 💪",
      "خدها بروح رياضية.. {disease} خطف نقطة بس لسه الدور لينا 🔥",
      "أنا لسه مراهن عليك! الغلطة دي هتخليك تفتكرها بالسنين 🧠",
      "مفيش مشكلة، ركّز في الجاية وخلّينا نرد الضربة بضعفها ⚡",
      "بصراحة السؤال كان خبيث شوية! اقرا الشرح ومتسيبهوش يعدي 👀",
      "دوسة فرامل بسيطة.. خد نفس وارجع اكسر الدنيا تاني 🚀",
      "دي هتتعلّم صح في دماغك من دلوقتي! كمّل يا بطل 💚",
      "ولا تتضايق، كل دكتور شاطر غلط الغلطة دي قبل كده ✨"
    ],
    comeback: [
      "أهو كده الرجوع اللي يعجبني! عوضتها في لحظة 🔥",
      "يا سلام على العزيمة! وقعت وقمت أقوى بمراحل 💪",
      "ده الرد الصح على {disease}! برافو عليك ⚡",
      "عجبني إنك مهزتش.. رجعت جبتها صح زي الأسد 👑"
    ],
    partial: [
      "شغل حلو! فاضل تكّة صغيرة وتبقى إجابة نموذجية ✨",
      "أنت على الطريق الصح، راجع الجزء الناقص عشان تكملها 💯",
      "كويس جدًا كبداية! زوّد المعلومة دي وهتقفلها المرة الجاية 👍"
    ],
    retryWin: [
      "أهو كده! المرة دي ثبتت في دماغك بالأسمنت 🧠✅",
      "كنت متأكد إنك هتجيبها لما ترجعلها! برافو 💪",
      "انتقمت من الغلطة بأحلى طريقة! عاش يا دكتور 🔥",
      "فرق السما والأرض! كده المعلومة بقت بتاعتك رسمي ⭐"
    ],
    skip: [
      "عدّيناها دلوقتي، وهنرجعلها تاني وانت أروق 👀",
      "تمام يا بطل، وفّر طاقتك للسؤال اللي جاي وهنجيبها بعدين ⚡",
      "اختيار ذكي لو محتاج تشوفها تاني في جولة الأخطاء 🔁"
    ],
    finalStretch: [
      "يلا يا وحش! فاضل {left} بس وننقذ {patient} رسمي 🏁",
      "آخر نفس يا كابتن! {left} ونحتفل كلنا بالفوز 🔥"
    ]
  },
  mimi: {
    correct: [
      "مياااو! بسرعة ودقة، ده الشغل اللي بيعجبني ✨",
      "يا عيني عليك! جيبتها قبل ما المرض ياخد نفسه 😼",
      "خطييير! أنت صاحي ومصحصح أكتر من القهوة ☕⚡",
      "يا سلام على الأناقة في الحل! ضربة نظيفة 100% 💖",
      "عاش بجد، {patient} ابتسم لما شاف إجابتك 🐾",
      "تحفة! لو في أوسكار للتركيز هتكون بتاعك 🏆",
      "بصراحة أبهرتني! إجابة سريعة وصح في المقص 🎯",
      "أنت مش جاي تهزر النهارده.. عظمة على عظمة 👑",
      "ممتاز يا دكتور! كل مرة بتفاجئني بشطارتك 🌟",
      "رايق وواثق من نفسك.. وده اللي بيكسب أي امتحان 😻",
      "تشخيص حاد زي عين القطة! برافو علييك 👀",
      "أحب الثقة دي! اللي بعده مستنيك يا بطل 🔥"
    ],
    combo: [
      "يا نهار أبيض! ×{combo} ورا بعض؟ أنت في ليفل تاني 😻🔥",
      "مياااو! المرض بيترعش من كومبو ×{combo} ده 💥",
      "إيه الإعصار ده؟ ×{combo} من غير ولا غلطة ⚡",
      "أنت بتكسر الدنيا دلوقتي! ×{combo} ولعهااا 🚀",
      "مش معقول! أنا مش ملاحقة أعدّلك.. ×{combo} 👑",
      "أداء يدرّس والله! خلّينا نوصّلها لأعلى رقم 🔥"
    ],
    wrong: [
      "معلش يا بطل، السؤال ده لف ودوران.. المرة الجاية هتمسكه 😼",
      "تحدي جديد! اقرأ الشرح بسرعة وارجع انتقم من السؤال ده 🔥",
      "هفوة بسيطة! حتى الأبطال بتضيع منهم كورة، كمّل 🐾",
      "أنا لسه في صفك! افتكر المعلومة دي وهنعلّم على {disease} 💖",
      "بص للغلطة كأنها سر عرفته بدري قبل الامتحان 👀",
      "لا تضايق! التركيز يرجع أقوى في الضربة الجاية ⚡",
      "هممم.. {disease} كان محضّر كمين! كشفناه دلوقتي 😼",
      "خد نفس سريع وارجع بشراسة.. لسه الملعب بتاعنا 🚀"
    ],
    comeback: [
      "مياو! هو ده الكلام، رد فعل سريع وقوي 😼⚡",
      "أيوه كده! متسيبش غلطة توقفك ثانية 🔥",
      "يا سلام على العودة! كسبت الجولة النفسية قبل العلمية 💖"
    ],
    partial: [
      "قريب أوي! فاضلك لمسة بسيطة وتبقى بيرفكت ✨",
      "نص الإجابة صح، يلا نثبت النص التاني من الشرح 👀"
    ],
    retryWin: [
      "قلتلك هتجيبه لما ترجع! مياو على الشطارة 😻",
      "انتقام شيك! السؤال ده خلاص بقى في جيبك ✅",
      "كده التحدي اتقفل لصالحك يا دكتور 🏆"
    ],
    skip: [
      "سابناها مؤقتًا.. بس هنرجع نخلص عليها 😼",
      "تمام، خلّي الزخم بتاعك ماشي وهنرجعلها في الآخر ⚡"
    ],
    finalStretch: [
      "آخر {left}! ركّز وخلّص على {disease} بضربة قاضية 😼🔥",
      "وصلنا للحظة الحاسمة! فاضل {left} بس 🏁"
    ]
  },
  pino: {
    correct: [
      "تحليل علمي سليم جدًا! منطقك مرتب 100% 🧠",
      "ممتاز يا دكتور! الإجابة دي بتدل إنك فاهم مش حافظ 📚",
      "دقة تشخيص رائعة! {patient} في أيدٍ أمينة 🦉",
      "رائع! دي نقطة امتحانات كلاسيكية وأنت جبتها صح ✅",
      "شغل احترافي بجد! الربط عندك ممتاز جدًا ⚡",
      "عاش! المعلومة دي ثابتة في دماغك تمام التمام 💡",
      "إجابة دقيقة وموزونة.. أحييك على الهدوء ده 🤓",
      "أهو ده الفهم اللي بيعيش معاك طول الكلية 📘",
      "تشخيص صائب! واضح إنك مركّز في التفاصيل الصغيرة 🎯",
      "مذهل! قريت السؤال صح والتقطت الفكرة على طول ✨"
    ],
    combo: [
      "تسلسل منطقي عبقري! ×{combo} صح متواصلين 🧠⚡",
      "إحصائية مبهرة: كومبو ×{combo} بدقة عالية جدًا 📊",
      "عقلك في قمة النشاط النهارده! ×{combo} برافو 👑",
      "ده أداء طالب أوائل دفعة رسمي! ×{combo} 🌟"
    ],
    wrong: [
      "توقف علمي مفيد: اقرا الشرح ده بهدوء، فيه مفتاح الإجابة 💡",
      "السؤال ده فيه تريك ذكية.. ممتاز إنك قابلته دلوقتي قبل اللجنة 🤓",
      "ولا يهمك، الخطأ ده بالذات هو اللي بيوسع مداركك في المادة 📘",
      "لو لسه شاكك فيها، خد لحظة قارن بين اختيارك والإجابة الصح 🧠",
      "المعلومة دي بتلخبط ناس كتير.. ثبتها في دماغك دلوقتي ✅",
      "تذكّر دايمًا: اللي يفهم غلطته هنا مستحيل يغلطها تاني 🦉",
      "جميل إننا اكتشفنا النقطة دي بدري! هنثبتها في جولة الأخطاء 🔁",
      "خد وقتك في القراءة.. ساعات كلمة واحدة بتقلب المعنى كله 👀"
    ],
    comeback: [
      "استعادة تركيز ممتازة! هو ده التفكير المرن 🤓✅",
      "رائع! قدرت تفصل بين السؤال اللي فات وتحل اللي بعده صح 🧠"
    ],
    partial: [
      "عندك الفكرة الأساسية صح! راجع الكلمات المفتاحية وهتقفلها 💡",
      "قريب من الإجابة الكاملة.. نقطة بسيطة بس اللي كانت ناقصة 📘"
    ],
    retryWin: [
      "تثبيت مثالي في الذاكرة طويلة المدى! برافو 🧠✅",
      "أثبتّ إنك بتتعلم بسرعة جدًا.. عاش يا دكتور 🦉",
      "ده أكبر دليل إن الشرح فرَق معاك! ممتاز 📚"
    ],
    skip: [
      "حكمة الامتحانات: لو محتار، أجّلها وارجعلها بعقل صافي 🦉",
      "تم تأجيلها لجولة الأخطاء عشان تراجعها بروقان 🔁"
    ],
    finalStretch: [
      "بقي {left} فقط! حافظ على هدوءك ودقتك العلمية 🧠🏁"
    ]
  },
  toto: {
    correct: [
      "يا سلام يا دكتور! إجابتك فرّحت قلب {patient} أوي 💜",
      "شطووور! أنا فخور بيك بجد ومبسوط إني معاك 🌸",
      "إجابة جميلة ورايقة زيك تمامًا! كمّل يا بطل ✨",
      "برافو عليك! كل خطوة حلوة كده بتطمنّي على {patient} 🥰",
      "يا قلبي على التركيز! عاش بجد يا دكتور الحنين 🐰",
      "ممتاز أوي! أنت بتتطور بشكل يفرّح والله 🌈",
      "إيه الشطارة اللطيفة دي؟ خليّك مكمل كده بسعادة 💖",
      "عاش يا بطلنا! القلوب في أمان معاك النهارده ❤️",
      "تحفة بجد! أنا بسقّفلك هنا من كل قلبي 👏",
      "ربنا يبارك في مجهودك، إجابة زي العسل ✨"
    ],
    combo: [
      "يا سلااام! ×{combo} صح.. كل شوية بنقرّب لقلب زيادة ❤️",
      "حماس ولطف ومهارة! كومبو ×{combo} يفرح القلب 🥰",
      "أنت بطل بجد! ×{combo} ورا بعض من غير تعب 👑",
      "يا نهار جمال! شوف {patient} بقى مبسوط إزاي بـ ×{combo} 🌸"
    ],
    wrong: [
      "هون عليك يا دكتور 💜 ولا تزعل نفسك، لسه نقدر ننقذ {patient} سوا",
      "معلش حبيبي، كلنا بنغلط وإحنا بنتعلم.. أنا في ضهرك دايمًا 🐰",
      "خد نفس عميق كده.. السؤال اللي جاي بتاعك إن شاء الله 🌸",
      "الغلطة دي مش نهاية العالم خالص، أنت لسه ماشي هايل والله ✨",
      "بص للشرح بحب، وهتلاقي المعلومة بقت أسهل بكتير المرة الجاية 💡",
      "أنا مصدّق فيك ومستحيل أفقد الثقة فيك.. يلا واحدة كمان 💪💜",
      "ولا يهمك يا شاطر، المهم إنك بتحاول وبتتقدم كل دقيقة 🌈",
      "هات حضن تشجيعي وركّز في اللي جاي.. إحنا قدها سوا 🥰"
    ],
    comeback: [
      "يا فرحتي بيك! رجعت تبتسم وتجاوب صح تاني 🥰💜",
      "شوفت؟ لما بتاخد نفس وتهدى بتعمل العجب 🌸",
      "برافو إنك محبطتش! الرد ده يفرح القلب أوي ✨"
    ],
    partial: [
      "مجهود جميل أوي! أنت قربت خالص، شوية مراجعة وتبقى تمام 💜",
      "لطف ومحاولة حلوة.. كمّل تفصيلتها وهتجيبها كاملة المرة الجاية 🌸"
    ],
    retryWin: [
      "قلتلك إنك تقدر عليها! فرحتلك من قلبي والله 🥰✅",
      "أحلى رجوع ده ولا إيه؟ ثبتت في بالك خلاص 💜",
      "يا سلام على الإصرار الحلو ده! عاش يا دكتور 🐰"
    ],
    skip: [
      "ولا يهمك إنك خطيتها، هنرجعلها تاني وانت مرتاح أكتر 🌸",
      "خد راحتك خالص، إحنا هنا عشان نتعلم ونستمتع مش نتضغط 💜"
    ],
    finalStretch: [
      "فاضل {left} بس يا بطل! {patient} مستني يفرح بيك 🥰🏁"
    ]
  }
};

const _deckCache = new Map();
const _recentLines = [];
const RECENT_MAX = 8;

function _shuffleCopy(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function resetGameDialogueDecks() {
  _deckCache.clear();
  _recentLines.length = 0;
}

/**
 * Draws a fresh, non-repeating conversational line for a character and moment.
 * Uses a shuffle-bag deck per (charId, category) plus a small recent-line memory.
 */
export function drawGameLine(charId, category, vars = {}) {
  const id = GAME_BANKS[charId] ? charId : "loka";
  const pool = GAME_BANKS[id][category] || GAME_BANKS.loka[category] || GAME_BANKS.loka.correct;
  const key = `${id}:${category}`;
  let deck = _deckCache.get(key);
  if (!deck || deck.length === 0) {
    deck = _shuffleCopy(pool);
    // Avoid immediate back-to-back repeat across reshuffle
    if (deck.length > 1 && _recentLines.includes(deck[deck.length - 1])) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
    _deckCache.set(key, deck);
  }
  let raw = deck.pop();
  if (_recentLines.includes(raw) && deck.length > 0) {
    const altIdx = deck.findIndex((x) => !_recentLines.includes(x));
    if (altIdx >= 0) {
      const [alt] = deck.splice(altIdx, 1);
      deck.unshift(raw);
      raw = alt;
    }
  }
  _recentLines.push(raw);
  if (_recentLines.length > RECENT_MAX) _recentLines.shift();

  return raw
    .replace(/\{combo\}/g, String(vars.combo ?? ""))
    .replace(/\{patient\}/g, String(vars.patient ?? "المريض"))
    .replace(/\{disease\}/g, String(vars.disease ?? "المرض"))
    .replace(/\{left\}/g, String(vars.left ?? ""));
}

/* ============================== CREATIVE OUTSIDE-GAME DIALOGUE ENGINE ============================== */
const OUTSIDE_BANKS = {
  loka: {
    morning: [
      "صباح الخير يا دكتور! الشمس طلعت والستريك لسه نايم، ما تيجي نصحّيه؟",
      "أول كوباية قهوة + أول محاضرة = يومك اتقفل بدري النهارده.",
      "يا صباح النشاط! إحنا داخلين على يوم تقيل بس إحنا أتقل منه.",
      "صحيت؟ ممتاز. خطوة واحدة دلوقتي هتخليك باقي اليوم رايق وضميرك مرتاح.",
      "لو اليوم ده كان حالة طوارئ، فأنت أحسن دكتور يستلم الشيفت!"
    ],
    afternoon: [
      "الوقت ده بالذات بتاع الإنجاز الهادئ.. نص ساعة دلوقتي بتفرق عن ساعات بليل.",
      "عدّى نص اليوم ولسه عندك فرصة تخلي آخره يفرّحك!",
      "فصلت شوية؟ تمام، بس ارجعلنا بجولة خفيفة تثبّت بيها معلومة واحدة.",
      "العيادة الإلكترونية مفتوحة يا بطل.. جاهز تستقبل أول حالة؟"
    ],
    evening: [
      "يا سلام على قعدة المغرب للمذاكرة.. دماغك بتبقى أروق بكتير.",
      "قبل ما اليوم يلفّ ويخلص، خطفلك محاضرة أو اختبار سريع في الجيب!",
      "هدوء المسا ده مناسب جدًا تلم فيه الحاجات اللي كنت مأجلها."
    ],
    lateNight: [
      "سهران يا دكتور؟ احترمنا مجهودك.. خلّص حاجة صغيرة ونم مطمّن.",
      "لو عيونك لسه مفتوحة، 5 دقايق مراجعة أخطاء وخلاص.. صحتك أولًا.",
      "الهدوء بتاع الساعات المتأخرة ده يطلع منك تركيز مش عادي."
    ],
    streakHot: [
      "إيه الالتزام ده؟ {streak} يوم ورا بعض — أنت بتكتب تاريخ لنفسك!",
      "الستريك بتاعك واصل {streak} يوم ومنوّر المنصة كلها.. عاش يا كابتن.",
      "{streak} يوم متواصلة من غير ما تقطع؟ بجد برافو عليك، استمر كده."
    ],
    streakRisk: [
      "خد بالك يا بطل! ستريك {streak} يوم واقف على شعرة النهارده.",
      "مجهود {streak} يوم يستاهل 3 دقايق بس عشان ميروحش على الفاضي!",
      "إنذار لطيف: خلّص سؤالين دلوقتي ونقذنا ستريك الـ {streak} يوم."
    ],
    streakZero: [
      "أول يوم في أي سلسلة جامدة بيبدأ بخطوة صغيرة.. يلا نبدأ النهارده؟",
      "الستريك فاضي دلوقتي، بس قرار واحد منك يولّعه تاني.",
      "مش مهم وقفت إمتى، المهم إنك رجعت النهارده. يلا بينا!"
    ],
    tap: [
      "لو كل دكتور بيذاكر زيّك كده، الحيوانات كانت هتحتفل في الشارع.",
      "سر صغير: أصعب محاضرة هي اللي لسه مفتحتهاش بس.",
      "بتضغط عليّا؟ كده أنت جاهز تدوس في المنهج كمان!",
      "مش لازم تخلص كل حاجة النهارده، المهم تطلع من اليوم بمعلومة جديدة.",
      "الامتياز مش سحر.. هو بس استمرار وأنت عندك منه كتير.",
      "لما تزهق، ادخل لعبة «دكتور ضد المرض» وهتلاقي نفسك ذاكرت وانت بتضحك.",
      "فكّر في لحظة ما تطلع النتيجة وتكون فخور إنك تعبت.",
      "كل ضغطة عليّا بتديك دفعة معنويات مجانية.. عايز كمان؟"
    ],
    roam: [
      "فكرة سريعة: افتح اختبار قديم وشوف مستواك فرق قد إيه!",
      "المكان هنا هادي.. ما تيجي نشعلله بجولة أسئلة؟",
      "لو بتذاكر دلوقتي: برافو عليك، أنت بتبني نفسك بجد.",
      "متنساش تشرب مية وتفصل عيونك عن الشاشة دقيقة.",
      "إحنا فريق واحد.. أنا موجود لو احتجت أي حماس."
    ]
  },
  mimi: {
    morning: [
      "مياو.. الناس لسه بتتثاوب وأنت تقدر تسبقهم بجولة سريعة دلوقتي!",
      "صباح الخير يا بطل! قهوتك جنبك؟ أنا هنا أراقب إنجازك.",
      "يوم جديد، تحدي جديد.. يا ترى هتكسر رقمك القياسي النهارده؟"
    ],
    afternoon: [
      "الظهر ده بيجيب كسل؟ جرب تحل 3 أسئلة بس وهتلاقي دماغك فقت!",
      "حاسة إن عندك طاقة مخبّيها.. طلّعها في تحدي سريع!",
      "لو عايز تغير جو من الشرح، المعركة في الاختبارات مستنياك."
    ],
    evening: [
      "المسا وقت الرواق والتركيز العالي.. يلا نلمّ كام XP على الماشي!",
      "يا سلام لو تقفّل يومك بكومبو نار ينسيك أي تعب."
    ],
    lateNight: [
      "إيه السهر ده؟ طالما صاحي، خُدلك جولة خفيفة تكسب بيها اليوم.",
      "الليل هادي بس منافسينك في لائحة الشرف لسه بيجمعوا نقاط!"
    ],
    streakHot: [
      "خطييير! {streak} يوم ورا بعض؟ أنا كده بدأت أحسد التزامك.",
      "ما شاء الله عليك! {streak} يوم ستريك — حافظ على القمة دي.",
      "يا نهار أبيض على الاستمرارية! {streak} يوم شغّال نار."
    ],
    streakRisk: [
      "استنى استنى! ستريك {streak} يوم في خطر.. متخلّيش اليوم يضيع.",
      "مياو! فاضل شوية والـ {streak} يوم يطيروا.. ادخل أنقذهم دلوقتي."
    ],
    streakZero: [
      "يلا نبدأ تحدي بسيط النهارده ونسجّل أول رقم في الستريك!",
      "العداد صفر؟ فرصة حلوة نصفر القلق ونبدأ بداية نضيفة."
    ],
    tap: [
      "خُد بالك.. الكومبو الجاي في اللعبة أنا اللي هعدّه بنفسي.",
      "بتلعب معايا؟ طيب روح العب جولة عشان أصفّقلك بجد!",
      "أكتر حاجة بتهزم النسيان إنك تختبر نفسك قبل ما تفتكر إنك جاهز.",
      "ثقة في النفس + تركيز = درجة تقفل بيها المادة.",
      "مياو! شكلك النهارده جاي تكسر الدنيا ومحدش قدّك.",
      "مين أذكى؟ سؤال خبيث في الامتحان ولا دكتور متدرب عليه؟ أنت طبعًا!",
      "جرب تكسر أعلى سكور ليك في آخر مادة ذاكرتها.",
      "الدلع حلو، بس الإنجاز أحلى بكتير."
    ],
    roam: [
      "تحدي الـ 5 دقايق: تقدر تحل اختبار قصير من غير ولا غلطة؟",
      "لائحة الشرف بتنادي على اسمك.. طلعلك خطوة كمان!",
      "أنا براقبك من هنا.. يلا أريني شطارتك.",
      "نغمة سريعة، تركيز عالي، وXP في الجيب!"
    ]
  },
  pino: {
    morning: [
      "صباح المعرفة! أول ساعتين الصبح هم أحسن وقت للفهم العميق.",
      "ملخص سريع قبل ما تبدأ يومك بيخلي باقي المذاكرة أسهل بمرتين.",
      "أهلاً يا دكتور! كل معلومة بتجمعها الصبح بتثبت أحسن."
    ],
    afternoon: [
      "نصيحة علمية: ذاكر 25 دقيقة وارتاح 5 دقايق.. تركيزك هيفضل في القمة.",
      "لو لسه مش عارف تبدأ منين، افتح المادة اللي فيها أقل نسبة إنجاز."
    ],
    evening: [
      "مراجعة الأخطاء القديمة قبل الليل بتحوّل الذاكرة القصيرة لطويلة.",
      "المسا وقت مثالي تربط فيه أفكار المحاضرات ببعض."
    ],
    lateNight: [
      "الدراسة الهادية بالليل ممتازة، بس النوم نفسه هو اللي بيثبّت المعلومات!",
      "اقفل على معلومة واحدة مهمة ونام بدري عشان تصحى مستعد."
    ],
    streakHot: [
      "إحصائية رائعة: {streak} يوم من التعلم المستمر.. ده سر التفوق الحقيقي.",
      "منحنى تقدمك طالع لفوق! {streak} يوم التزام متواصل."
    ],
    streakRisk: [
      "تذكير لطيف: مراجعة دقيقتين تحمي سلسلة الـ {streak} يوم بتاعتك.",
      "حافظ على استمرارية الـ {streak} يوم عشان العادة تفضل ثابتة في دماغك."
    ],
    streakZero: [
      "العادات الكبيرة بتبدأ من محاضرة واحدة قصيرة.. نبدأ دلوقتي؟",
      "كل رحلة علمية بتبدأ بخطوة أولى بسيطة وواضحة."
    ],
    tap: [
      "سر التفوق إنك تقرا الشرح حتى في الأسئلة اللي جاوبتها صح.",
      "لو نسيت معلومة النهارده، افتكر إن المراجعة الثانية بتثبتها أضعاف.",
      "فهم السبب وراء الإجابة بيخليك تحل أي سؤال حتى لو اتغيّرت صيغته.",
      "في لعبة «دكتور ضد المرض»، الأشعة والتلميحات بتاعتي تحت أمرك دايمًا.",
      "الامتحان مش اختبار ذكاء قد ما هو اختبار تدريب واستعداد.",
      "اكتب الفكرة اللي بتلخبطك بجملة واحدة، وهتلاقيها بقت بديهية.",
      "لو مادة شكلها كبيرة، قسّمها لمحاضرات صغيرة وخلّص واحدة واحدة.",
      "الخطأ في التدريب هو أرخص ثمن تدفعه عشان تضمن الصح في اللجنة."
    ],
    roam: [
      "جرب تشرح آخر فكرة ذاكرتها لنفسك كأنك بتشرحها لزميلك.",
      "لو وقف قدامك سؤال، استشارة بينو دايمًا جاهزة في اللعبة.",
      "البيانات بتقول: المراجعة المتباعدة بتضاعف الحفظ!",
      "ركز في الفهم وهتلاقي الحفظ جاي لوحده."
    ]
  },
  toto: {
    morning: [
      "صباح الورد يا دكتور! خُد نفس عميق وابدأ يومك برحمة مع نفسك.",
      "يا صباح اللطف! أي خطوة صغيرة النهارده هي إنجاز حقيقي.",
      "ابتسم كده، ربنا يوفقك ويفتح لك كل باب صعب النهارده."
    ],
    afternoon: [
      "شربت مية النهارده؟ صحتك أهم من أي مادة وبعدها نكمل سوا.",
      "مجهودك حتى لو قليل أحسن مليون مرة من إنك تقعد قلقان ومتحاولش."
    ],
    evening: [
      "مساء الخير يا شاطر! كفاية إنك فتحت المنصة وحاولت النهارده.",
      "ساعة هادية ورايقة دلوقتي تكفي وتوفي.. متضغطش على نفسك."
    ],
    lateNight: [
      "يا قلبي على تعبك! لو تعبان كفاية النهارده ونكمّل بكره بنشاط.",
      "ربنا يبارك في سهرك.. خلّص حاجة خفيفة وخد قسط راحة حلو."
    ],
    streakHot: [
      "يا فرحتي بيك! {streak} يوم ورا بعض.. أنا فخور بالتزامك ده أوي.",
      "كل يوم بتثبت إنك قدها! {streak} يوم ستريك يستاهلوا أحلى تحية."
    ],
    streakRisk: [
      "ممكن دقيقتين بس عشان نحافظ على تعبك في الـ {streak} يوم؟",
      "خايف على ستريك الـ {streak} يوم يروح منك.. طمّني ودوس خطوة صغيرة."
    ],
    streakZero: [
      "مفيش أي مشكلة لو الستريك بدأ من جديد، الأهم إنك هنا دلوقتي.",
      "كل بداية جديدة فيها خير كتير.. يلا نبدأها سوا بابتسامة!"
    ],
    tap: [
      "أنت بتبذل مجهود أكبر مما تتخيل، ادّي نفسك شوية تقدير.",
      "لو اليوم تقيل عليك، قسمه نصين وخُد خطوة واحدة دلوقتي.",
      "في اللعبة متخافش من القلوب اللي بتضيع.. أنا برجعها لك بالكومبو!",
      "مش مهم سرعتك مقارنة بغيرك، المهم إنك بتكبر وبتتقدم كل يوم.",
      "الكلام الحلو لنفسك بيخلي المذاكرة أخف بكتير.",
      "ربنا مش بيضيع تعب أي حد.. كمّل وإحنا معاك.",
      "لما تغلط في سؤال، ابتسم وقول: حلو، دي معلومة عرفتها بدري.",
      "أنت قد المسؤولية وقد الحلم اللي بتسعى له."
    ],
    roam: [
      "افتكر تاخد نفس عميق وتفك شدة كتافك.",
      "أنا دايمًا هنا أشجعك حتى لو بتذاكر بهدوء.",
      "خطوة واحدة النهارده أفضل من الكمال المؤجل لبكره.",
      "أنت شاطر جدًا ومكانك في القمة مستنيك!"
    ]
  }
};

export function drawHomeLine(charId, category, vars = {}) {
  const id = OUTSIDE_BANKS[charId] ? charId : "loka";
  const pool = OUTSIDE_BANKS[id][category] || OUTSIDE_BANKS.loka[category] || OUTSIDE_BANKS.loka.tap;
  const key = `home:${id}:${category}`;
  let deck = _deckCache.get(key);
  if (!deck || deck.length === 0) {
    deck = _shuffleCopy(pool);
    if (deck.length > 1 && _recentLines.includes(deck[deck.length - 1])) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
    _deckCache.set(key, deck);
  }
  let raw = deck.pop();
  if (_recentLines.includes(raw) && deck.length > 0) {
    const altIdx = deck.findIndex((x) => !_recentLines.includes(x));
    if (altIdx >= 0) {
      const [alt] = deck.splice(altIdx, 1);
      deck.unshift(raw);
      raw = alt;
    }
  }
  _recentLines.push(raw);
  if (_recentLines.length > RECENT_MAX) _recentLines.shift();

  return raw.replace(/\{streak\}/g, String(vars.streak ?? ""));
}

export function getSmartGreeting(charId, { streakNow = 0, doneToday = false } = {}) {
  if (streakNow > 0 && !doneToday) {
    return { text: drawHomeLine(charId, "streakRisk", { streak: streakNow }), mood: "think" };
  }
  if (streakNow > 0 && doneToday) {
    return { text: drawHomeLine(charId, "streakHot", { streak: streakNow }), mood: "cheer" };
  }
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return { text: drawHomeLine(charId, "morning"), mood: "happy" };
  if (h >= 12 && h < 17) return { text: drawHomeLine(charId, "afternoon"), mood: "happy" };
  if (h >= 17 && h < 22) return { text: drawHomeLine(charId, "evening"), mood: "happy" };
  return { text: drawHomeLine(charId, "lateNight"), mood: "think" };
}

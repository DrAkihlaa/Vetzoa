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
      "الله عليك يا دكتور! لو الشهادة بتتوزع بالسؤال ده كنت استلمتها دلوقتي 🎓😂",
      "ضربة معلم! {disease} قال: طب أنا همشي أذاكر وأرجعلكم تاني 🎯",
      "إيه الروقان ده؟ أنت جاي تحل ولا جاي تفسّح الأسئلة؟ 😎",
      "يا سلام يا فنان! حتى الـ Stethoscope بتسقّفلك دلوقتي 👏",
      "صح الصح! دماغك دي لو تتباع بالكيلو هتجيب دهب 💰✨",
      "عاش يا وحش! {patient} بيقولك: ربنا يسترك يا دكتور فاهمني بجد 🐾",
      "بصراحة شكلك شربت كوباية شاي بلبن مظبوطة قبل ما تفتح ☕🔥",
      "تمام التمام! أنا لو مريض هتصل بيك أنت وسيبني من الباقي 😂",
      "جبتها في الجون من نص الملعب! ده تشخيص عالمي يا كابتن ⚽🎯",
      "مية مية! كل إجابة زي دي بتقصّر عمر {disease} سنتين قدام ⚡",
      "يا نهار أبيض على الدقة! ده أنت بتجيبها قبل ما السؤال يخلّص كلامه 👀",
      "أداء رايق جدًا يا صاحبي! اللي بيقولوا المنهج صعب شكلهم ميعرفوكش 😌",
      "صح يا دكتورنا! واضح إن الليالي اللي سهرتها مبتروحش على الأرض 🌟",
      "برافو عليك بجد! لو فيه جايزة أحسن إجابة النهارده فإنت كسبتها 🏆",
      "إحنا مش بنحل أسئلة إحنا بنعمل عرض مسرحي في العيادة دلوقتي 😂",
      "تسلم إيدك! حتى المعلومة نفسها فرحانة إنك افتكرتها 💚",
      "يا عم أنت جاي تتفوق ولا جاي تعمّلنا قلق في لائحة الشرف؟ 🚀",
      "يا سلام! {patient} فتح عينه وقال: أيوه هو ده الدكتور بتاعي 🐶",
      "أهلاً بالصياد المحترف! بتلقط الإجابة الصح من أول لمحة 🏹",
      "تبارك الله! أنت مش محتاج مراجعة، أنت محتاج تدي مراجعة للدفعة 😂",
      "ده شغل رايق على مية بيضا.. حتى التوتر استأذن وطلع بره!",
      "فخر العيادة يا جدع! {patient} بيقلك: هعدّيك بالعضمة النهارده 🦴",
      "لو كل الأسئلة تتحل بالسهولة دي كنت هقفل الكلية في ترمين 😂",
      "نفس الإجابة اللي في دماغ الدكتور اللي حاطط الامتحان بالمللي 🎯",
      "عاش أوي! أنت مخلي {disease} يفكر يعتزل المهنة ويسافر",
      "أيقونة يا دكتورنا! خطوة تانية وهنجيب لك كرسي دوّار في العيادة 💺",
      "سمعت صوت كوباية الشاي بتصفّقلك؟ دي إجابة تشرف والله ☕👏",
      "اللي بيجاوب كده وهو بيلعب.. أومال في اللجنة هيعمل إيه؟ 😎",
      "تمام جدًا! دماغك شغّالة Wi-Fi 6G من غير ولا تقطيع 📶"
    ],
    combo: [
      "استنى استنى! ×{combo} ورا بعض؟ أنا هتصل بالعميد يحجزلك مكتب! 😂🔥",
      "يا نهار أبيض! كومبو ×{combo} — {disease} بيلمّ شنطته وماشي 🧳💥",
      "حد يجيب مطافي بسرعة! الدماغ دي ولّعت بكومبو ×{combo} 🚒🔥",
      "×{combo} من غير ولا غلطة؟ يا ابني أنت مخبّي برشام في الشنطة ولا إيه؟ 😂",
      "لا كده أوفر أوي على {disease}! ارحموا من في الأرض يا دكتور ×{combo} 👑",
      "كومبو ×{combo}! العيادة كلها واقفة على رجليها بتصفّقلك دلوقتي 👏🚀",
      "ما شاء الله عليك! ×{combo} ده أداء يدرّس في الكورسات بفلوس 💸⚡",
      "أنت في زون تانية خالص النهارده! ×{combo} ولعهااااا 🌊🔥",
      "×{combo}! حتى بينو وقع النضارة من الخضّة 🦉😂",
      "يا عالمي! لو فضلت كده هنسمّي الكلية على اسمك — كومبو ×{combo} 🏆",
      "إلحقوني يا جماعة! كومبو ×{combo} ده كسر عدّاد الحماس بتاعي 🎚️💥",
      "×{combo}؟ أنت واكل أوميجا 3 مع المذاكرة ولا إيه السر؟ 🐟😂",
      "عشرة على عشرة وحتة فوقيها! كومبو ×{combo} في التاريخ رسمي",
      "المرض رفع الراية البيضا وطلب مفاوضات سلام من ×{combo} 🏳️😂",
      "يا سلام عليك! ×{combo} ورا بعض — حتى أنا فرحتي مش سيعاني 🐶✨"
    ],
    wrong: [
      "ولا يهمك خالص يا باشا، {disease} ده لعيب غدار بييجي من ورا الضهر 😂",
      "هاا! اتزحلقنا في سؤال خبيث.. بس الحمد لله إنها هنا مش قدام الدكتور في اللجنة 😉",
      "يا عم عادي! كلنا افتكرناها حاجة وطلعت حاجة تانية خالص.. بص الشرح وهتضحك 💡",
      "خُدها بروح رياضية: {patient} لسه بيحبك ومش هيفضحك برّه العيادة 🐾😂",
      "السؤال ده عامل نفسه بريء وهو في الحقيقة كمين! ادخل اقرا الشرح ومتعدّيهاش 👀",
      "وقعت وقعة شيك والله.. بس القومة الجاية هتبقى بأجوان 🔥",
      "متزعلش يا بطل، الغلطة دي عاملة زي مطبّ الشارع.. بتفتكره كل مرة تعدّي من هناك 🧠",
      "آه.. دي النقطة اللي بتلخبط نص الدفعة! كويس إننا قفشناها بدري هنا ✅",
      "ولا تضايق نفسك، دوسة فرامل خفيفة عشان منتقلبش قدام في الامتحان 🚗💨",
      "المعلومة دي كانت مستخبية منك بس دلوقتي اتكشفت رسمي! كمّل يا وحش 💪",
      "أنا لسه مراهن عليك بكل مصروفي! يلا عوّضها في السؤال اللي جاي 😂",
      "يا سيدي فداك، اعتبرها ضريبة إننا بنلعب من غير ما نغش من السلايدات 😌",
      "ولا تهزّ شعرة منك! ده سؤال رخم عامل نفسه سهل عشان يضحك علينا 😒",
      "حلاوة التدريب إنك تغلط هنا وتبتسم وتاخد المعلومة ببلاش 💡",
      "بص للشرح بسرعة كأنك بتشوف كواليس الفيلم.. هتعرف الحبكة الجاية! 🎬",
      "يا عم عادي، حتى الملاح التايه بيوصل في الآخر لما يبص للخريطة 🧭",
      "سؤال لئيم والله! لو شوفته في الشارع كنت هعدّي الرصيف التاني 😂",
      "مفيش خسارة طالما طلعت بمعلومة جديدة.. ده مكسب صافي 100%",
      "الغلطة دي هتحميك من غلطة في الفاينل! كده إحنا الكسبانين 😉",
      "اربطها في دماغك بموقف مضحك وهتلاقيها مستحيل تتنسي تاني!"
    ],
    comeback: [
      "أهو كده! اللي يوقع يقوم يضرب اتنين! عاش يا كابتن 🔥",
      "يا سلام على الرد السريع! {disease} مكنش لحق يفرح بالغلطة اللي فاتت 😂",
      "رجوع الملوك! قلتلك أنا مراهن عليك ومش هخسر 👑",
      "أحلى انتقام شيك ده ولا إيه؟ كده الميزان اتعدّل تاني ⚡",
      "عجبني أوي إنك متهزتش! كده عقلية الأبطال بجد 💪"
    ],
    partial: [
      "نص الجول! الكورة خبطت في العارضة بس المرة الجاية هتدخل الشبكة ⚽",
      "قريب أوي يا دكتور! فاضلك تكّة صغيرة وتاخد الدرجة كلها في جيبك ✨",
      "شغل محترم، بس لسه فيه حتّة مستخبية في الشرح روح هاتها 👀",
      "نص صح أحسن من صفر بكتير! يلا قفّلها كاملة المرة الجاية 👍"
    ],
    retryWin: [
      "أهو كده! ثبتت في دماغك بالمسامير والخرسانة المسلحة 🧠🔨",
      "يا سلام عليك! السؤال ده جالك تاني فاكر إنه هيهزمك فلبسته الجون 😂",
      "انتقام محترم جدًا! كده المعلومة دي بقت ملكية خاصة ليك رسمي ✅",
      "شوفت بقى؟ لما رجعتلها بعقل رايق حلّيتها زي السكينة في الحلاوة 🍰"
    ],
    skip: [
      "عدّيناها دلوقتي بذكاء.. خلّينا نصطادها في الآخر وانت أروق 😎",
      "تمام يا بطل، السؤال ده هنحجزله معاد في جولة الأخطاء 🗓️",
      "تكتيك الكبار! وفّر تركيزك للي جاي وهنرجعلها تاني ⚡"
    ],
    finalStretch: [
      "يا وحش فاضل {left} بس! {patient} لابس البدلة ومستني الخروج 🏁😂",
      "آخر نفس يا كابتن! {left} ونعلّق يافطة «تم القضاء على {disease}» 🔥",
      "قرّبنا نخلّص! ركّز في الـ {left} دول عشان نحتفل حفلة جامدة 🎉"
    ]
  },
  mimi: {
    correct: [
      "مياااو! بسرعة ودقة، أنت شارب إسبريسو ولا مذاكر بجد؟ ☕😼",
      "يا عيني على الشياكة! دي إجابة تتصوّر وتتحط ستوري 📸✨",
      "خطيييير! {disease} لسه بيستوعب الضربة أصلاً 😂💥",
      "برافو علييك! عجبني إنك واثق من نفسك ومش بتهبد 💖",
      "تحفة! لو في أوسكار للتركيز أنت هتطلع تاخده بالبالطو 🏆",
      "تشخيص حاد زي ضوافر القطة! يا ويل الأسئلة منك النهارده 🐾",
      "أنت مش جاي تهزر.. عظمة على عظمة يا دكتورنا 👑",
      "يا سلام! {patient} بيسقّف وبيقولك: شطور يا أنكل الدكتور 😂",
      "إجابة في المقص يا فنان! الكورة لسه بتهز الشبكة 🎯",
      "مياو! بجد أبهرتني، تركيزك عالي أوي المرة دي 😻",
      "رايق وهادي وبتضرب ضربات قاتلة.. أسلوب يعجبني أوي 😌",
      "ده شغل ناس فاهمة مش ناس بتدوس B لما تحتار 😂",
      "يا جمالك! خليّك كده عشان نطلع تريند في لائحة الشرف 🚀",
      "صح 100%! حتّى أنا مش عارفة أتلكّكلك على غلطة 😼",
      "كل ما بتجاوب صح، وداني بتقف من الفرحة! كمّل يا بطل 🐱✨",
      "إنت عامل إيه في نفسك النهارده؟ دماغك شغالة تيربو ⚡",
      "يا سيدي يا سيدي! دي إجابة بتلمع أكتر من المراية ✨",
      "مياو! أنا مبسوطة منك لدرجة إني هسامحك لو نسيت تجيبلي تونة 🐟😂",
      "تبارك الله! سرعة البديهة عندك شغالة على آخر سرعة 🏎️",
      "عاش بجد! {disease} قال: طب ممكن نوقف دقيقة أشرب مية؟ 😭",
      "أنت قمر في الشرح وأقمر في الحل! كمّل يا دكتورنا 💖",
      "إجابة زي المسطرة! لا يمين ولا شمال، في الهدف علطول 🎯",
      "هو في حد بيشخص كده؟ ده أنت جايب التايهة من أول نظرة 👀",
      "أنا رسميًا بقيت أكبر فان ليك في العيادة كلها 🐾📣",
      "ده شغل عالي أوي! شكلك ناوي على تقدير يخلي الناس تسأل بتذاكر إزاي 😌"
    ],
    combo: [
      "يا نهار أبيض! ×{combo} ورا بعض؟ أنت هكر ولا دكتور؟ 😻🔥",
      "ميااااو! كومبو ×{combo} — {disease} جاله صداع نصفي منك 💥",
      "إيه الإعصار ده؟ ×{combo} من غير ما ترمش حتى! ⚡",
      "أنا تعبت من كتر ما بسقّف! ×{combo} يا أسطورة 👏👑",
      "مش معقول! كده هتخلّص اللعبة قبل ما أخلّص كوباية اللبن 🥛😂",
      "×{combo}! ده أنت لو دخلت الامتحان دلوقتي هتقعد تعدّل للورقة 😼🔥",
      "ولعهاااا! ×{combo} صح متواصلين والمرض بيعيط في الزاوية 😭",
      "كومبو ×{combo}! محدش يوقّف البطل ده خالص 🚀",
      "يا خراشي على الجمال! ×{combo} — ده أنت عامل ريمونتادا على المنهج 😻",
      "×{combo} ورا بعض! خلاص هنطلعلك باسبور خاص لدولة العباقرة ✈️😂",
      "ارحمهم شوية يا كابتن! ×{combo} والأسئلة بدأت تستغيث 🆘🔥",
      "أنا بسقّف بيديني ورجليّني! كومبو ×{combo} مفيش زيه 👏💖"
    ],
    wrong: [
      "معلش يا بطل، السؤال ده لف ودوران.. عامل زي الفأر اللي بيستخبى 🐭😼",
      "أوبس! {disease} خطفلك نقطة بالغش! المرة الجاية هنمسكه من قفاه 😂",
      "هاا! وقعت في الفخ؟ ولا يهمك، اقرا الشرح واعرف اللعبة ماشية إزاي 👀",
      "تحدي جديد! خُد نفس سريع وارجع انتقم من السؤال ده بشراسة 🔥",
      "عادي يا صاحبي، حتى القطط ساعات بتوقع من فوق السور وتقوم عادي 😹",
      "أنا لسه في صفّك! افتكر الغلطة دي عشان متتكررش في اللجنة أبدًا 💖",
      "بص للغلطة كأنها تسريب شرعي قبل الامتحان! استفد منها 😌",
      "هممم.. واضح إن السؤال كان حاطط ماكياج تمويه! كشفناه دلوقتي 😼",
      "ولا تزعل، الغلطة دي لو كنت عدّيتها من غير ما تعرفها كانت هتضرك بجد. كمّل!",
      "فدوى للقلب يا بطل، اقرأ التفسير ويلا نكسر الدنيا في اللي جاي 🚀",
      "يا ساتر على اللؤم! السؤال ده لابس طاقية الإخفاء عشان متشوفهوش 🎩😂",
      "معلش، ده من الأسئلة اللي بتحب تتقل علينا شوية.. بس هتتروض!",
      "خُد غلطة، هاتلك معلومة جديدة! صفقة رابحة جدًا يوم الامتحان 🤝",
      "لا تشيل هم، أنا هزّق {disease} عشانك في الضربة اللي جاية 😼💥",
      "أنت قدها وزيادة! اقرأ الفكرة وارجع أورّينا وشك التاني 🔥",
      "عادي خالص، كلنا بنتلخبط في التفاصيل دي قبل ما نثبتها بجد",
      "مش مهم وقعت كام مرة، المهم إن كل مرة بتقوم أسرع وأشطر!"
    ],
    comeback: [
      "مياو! هو ده الكلام، رد فعل سريع وقوي جدًا 😼⚡",
      "أيوه كده! عاجبني إنك مبتستسلمش لغلطة واحدة 🔥",
      "يا سلام على العودة! {disease} افتكر إنك وقعت.. اتفاجئ! 😂",
      "كسبت الجولة النفسية قبل العلمية! عاش يا وحش 💖"
    ],
    partial: [
      "قريب أوي أوي! فاضلك شعرة وتقفلها بيرفكت ✨",
      "نص الإجابة في الجيب، يلا نلقط النص التاني من الشرح 👀",
      "حلو جدًا! بس ناقصة بهارات بسيطة عشان تبقى وجبة متكاملة 😹"
    ],
    retryWin: [
      "قلتلك هتجيبها لما ترجع! مياو على الشطارة والتركيز 😻",
      "انتقام شيك جدًا! السؤال ده خلاص اتربى وبقى مؤدب ✅",
      "كده التحدي اتقفل لصالحك يا دكتور 🏆",
      "فرق شاسع! دلوقتي بجد دخلت دماغك ومش هتطلع تاني ✨"
    ],
    skip: [
      "عدّيناها مؤقتًا.. بس هنرجع نصطادها في الآخر 😼",
      "تمام، خلّي الزخم بتاعك ماشي وهنجيبها في جولة الأخطاء ⚡",
      "اختيار تكتيكي ذكي! متوقفش سرعتك عشان سؤال واحد 🏃‍♂️"
    ],
    finalStretch: [
      "آخر {left}! ركّز وخلّص على {disease} بضربة قاضية 😼🔥",
      "وصلنا للحظة الحاسمة! فاضل {left} والانتصار يبقى رسمي 🏁",
      "يلا يا بطل {left} بس! خلّينا نعمل حفلة كونفيتي 🎉"
    ]
  },
  pino: {
    correct: [
      "تحليل علمي سليم جدًا! أستأذنك بس أحط اسمك في المراجع 📚🤓",
      "ممتاز يا دكتور! واضح إنك فاهم مش مجرد حافظ وبترمي إجابات 🧠",
      "دقة تشخيص مذهلة! {patient} بيقولك: ده أنت أحسن من جوجل 🦉😂",
      "دي نقطة امتحانات كلاسيكية وأنت قفشتها زي الصياد المحترف 🎯",
      "شغل احترافي! عقلك ربط المعلومات ببعض كأنك عامل Mind Map جوه 💡",
      "إجابة موزونة ودقيقة جدًا.. أنا لو دكتور المادة هدّيك بونص 😌",
      "عاش يا عبقري! المعلومة دي خلاص اتحفرت في الـ Long-term memory ✅",
      "أهو ده الفهم اللي بيعيش معاك للامتياز مش لبعد اللجنة بس 📘",
      "تشخيص صائب! واضح إنك بتقرا السؤال كامل مش أول كلمتين بس 👀",
      "برافو! استمر على الدقة دي وهتعمل أرقام تاريخية في الدفعة 📊",
      "يا سلام على الروقان العلمي! حتى الـ Neurons بتاعتك مبسوطة النهارده ⚡",
      "صحيح تمامًا! خطوة علمية موفقة جدًا نحو إنقاذ {patient} ✨",
      "يا سلام على الدقة! ده أنت تصلح تراجع ورا الكتب المرجعية نفسها 📖",
      "إجابة نموذجية تستاهل برواز وتتحط على حيطة المدرج 🖼️",
      "تحليل مظبوط بالمللي! مفيش أي عشوائية في إجابتك 🎯",
      "عاش يا زميلي! أنا واخد منك شوية نوتس على جنب بس متقولش لحد 🦉😂",
      "منطق سليم وهادي.. وده اللي بيخليك تصمد في أصعب امتحان فاينل",
      "رائع! واضح إنك مش بتفوت التفاصيل الصغيرة اللي بتفرق في الدرجة",
      "برافو! دماغك متنظمة زي رفوف المكتبة الجديدة 📚✨",
      "تشخيص ذكي جدًا! {disease} محاولش يجادل حتى من كتر ما الإجابة واضحة",
      "كل خطوة زي دي بترفع رصيدك في الفهم قبل الـ XP كمان 💡"
    ],
    combo: [
      "تسلسل منطقي عبقري! ×{combo} صح متواصلين — ده مش طبيعي 🧠⚡",
      "إحصائية مبهرة: كومبو ×{combo} بنسبة خطأ صفر! تحفة 📊",
      "عقلك شغال بأعلى Frequency النهارده! ×{combo} برافو 👑",
      "ده أداء طالب أوائل دفعة رسمي! ×{combo} — سيب شوية لباقي الناس 😂",
      "×{combo}! نضارتي اتبخر عليها بخار من كتر الحماس العلمي 🦉🔥",
      "دقة جراحية يا دكتور! ×{combo} ضربة متتالية بدون رحمة على {disease} 💥",
      "معدل دقة خارق! ×{combo} ورا بعض — أنت كده عملت Glitch في الامتحان 🤓😂",
      "يا سلام على التركيز المتواصل! ×{combo} ده مش صدفة ده مجهود 📊",
      "أرشحك رسميًا لجائزة أهدأ وأذكى دكتور في الجولة! ×{combo} 🏆",
      "مفيش أي تشويش على الإرسال! ×{combo} صافية زي الكريستال ⚡"
    ],
    wrong: [
      "توقف علمي مهم: السؤال ده فيه تريك صايعة شوية! اقرا الشرح ده بهدوء 💡",
      "ولا يهمك، الخطأ ده بالذات كنز.. أغلب الطلاب بيقعوا فيه يوم الامتحان 🤓",
      "بص يا دكتور، في الطب ساعات حرف واحد أو كلمة بتقلب المعنى 180 درجة 👀",
      "ممتاز إننا اكتشفنا الخدعة دي دلوقتي مش في اللجنة! ثبتها في دماغك ✅",
      "لو لسه شاكك فيها، قارن بين اختيارك والإجابة الصح.. هتثبت أسرع بكتير 🧠",
      "العلماء بيقولوا: الغلطة اللي بتضايقك هي أكتر معلومة بتفتكرها! 😂📘",
      "خد وقتك في قراءة السؤال، التسرع هو أكبر عدو للدرجات الكاملة 🦉",
      "ولا تزعل خالص، هنثبتها مع بعض في جولة الأخطاء لحد ما تبقى بديهية 🔁",
      "السؤال ده عامل زي حالة نادرة في العيادة.. اتعلمنا منها درس جديد ✨",
      "مفيش مشكلة، التجربة خير معلم.. بص الشرح ويلا عوّضها في الجاية 💪",
      "السؤال ده كان بيختبر قراءة الكلمات الدقيقة مش الحفظ.. درس حلو! 🔍",
      "سجّل النقطة دي في خانة «عرفتها بدري ومش هتضيع مني تاني» 📝",
      "أوقات التشخيص الغلط بيعلمنا أكتر من عشر تشخيصات صح.. استمتع بالتعلم!",
      "أنا مبسوط إنك بتحاول بصدق من غير خوف.. ده أسرع طريق للفهم 🦉",
      "ولا يهمك، هات السؤال ده تحت الميكروسكوب في الشرح وهتشوفه سهل جدًا 🔬",
      "فاصل إعلاني سريع ومكملين! ركّز بس في السطر الجاي وهتظبط"
    ],
    comeback: [
      "استعادة تركيز ممتازة! هو ده التفكير المرن اللي بيميز الدكاترة 🤓✅",
      "رائع! قدرت تفصل بين السؤال اللي فات وتحل اللي بعده بمنطق سليم 🧠",
      "عودة علمية راقية! واضح إنك مركّز جدًا ومبتسرحش 👏"
    ],
    partial: [
      "عندك الفكرة الأساسية صح! راجع الكلمات المفتاحية وهتقفلها المرة الجاية 💡",
      "تحليل جيد جدًا، ناقصك بس تفصيلة صغيرة تكمل بيها الصورة الكاملة 📘",
      "قريب من الإجابة النموذجية! خطوة كمان وتبقى 10/10 ✨"
    ],
    retryWin: [
      "تثبيت مثالي في الذاكرة طويلة المدى! برافو عليك يا دكتور 🧠✅",
      "أثبتّ إنك بتتعلم بسرعة جدًا.. ده أكبر دليل إن الشرح فرَق معاك 🦉",
      "ممتاز! السؤال ده خلاص اتشطب من قائمة نقاط الضعف رسمي 📚",
      "يا سلام على التحسن الفوري! عقلية بحثية محترمة جدًا 👏"
    ],
    skip: [
      "حكمة الامتحانات: لو محتار، أجّلها وارجعلها بعقل صافي بعدين 🦉",
      "تم تأجيلها لجولة الأخطاء عشان تراجعها بروقان ومن غير ضغط 🔁",
      "تصرف عملي سليم! حافظ على وقتك وتركيزك لباقي الأسئلة ⏱️"
    ],
    finalStretch: [
      "بقي {left} فقط! حافظ على هدوءك ودقتك العلمية للنهاية 🧠🏁",
      "المرحلة الأخيرة: {left} بس وتنتهي الحالة بنجاح بإذن الله 📊"
    ]
  },
  toto: {
    correct: [
      "يا سلام يا دكتور! إجابتك فرّحت قلب {patient} وقلبي أنا كمان 💜",
      "شطووور أوي أوي! هاتلك حتة شوكولاتة مكافأة على الإجابة الحلوة دي 🍫",
      "إجابة جميلة ورايقة زيك تمامًا! كمّل يا بطلنا الحنين 🌸",
      "برافو عليك! كل خطوة حلوة كده بتطمنّي إن {patient} هيرجع يلعب تاني 🥰",
      "يا قلبي على التركيز! أنا بسقّفلك بوداني الاتنين دلوقتي 🐰👏",
      "ممتاز أوي! أنت بتتطور بشكل يفرّح القلب والله 🌈",
      "إيه الشطارة اللطيفة دي؟ {patient} بيقولك: بحبك يا دكتور! 💖",
      "عاش يا بطل! القلوب كلها في أمان طول ما أنت مركّز كده ❤️",
      "تحفة بجد! أنا لو مكانك كنت هعمل لنفسي كوباية شاي احتفالية ☕✨",
      "ربنا يبارك في مجهودك، إجابة زي العسل والسكر 🍯",
      "يا بخت دفعتك بيك والله! شطارة وأدب وتركيز 💜",
      "كل ما بتجاوب صح، أنا بنطّ في الهوا من الفرحة! يلا اللي بعده 🐰✨",
      "ما شاء الله عليك! أنت قدها وقدود وأنا دايمًا فخور بيك 🌸",
      "الله عليك يا دكتور! ضحكتك وإنت بتحل صح تساوي الدنيا كلها 🥰",
      "شطارة لطيفة وخفيفة على القلب! كمّل بنفس الحلاوة دي 💜",
      "أهو ده الكلام اللي يفتح النفس على المذاكرة! عاش بجد ✨",
      "{patient} بيقولك: لو كان معايا جزرة كنت ادتهالك مكافأة 🥕😂",
      "إجابة مريحة للأعصاب وجميلة زيك! ربنا يوفقك دايمًا 🌈",
      "برافو يا عسل! حبيت أوي هدوءك وتركيزك في السؤال ده",
      "كل ما بتجاوب صح، بحس إني في حفلة عيد ميلاد جوه العيادة 🎉",
      "أنت دكتور شاطر وقلبك أبيض.. خليّك مكمل على الطريق الحلو ده!",
      "ممتاز أوي! خطوة بخطوة وهنوصل لأعلى تقدير بإذن الله 🌟"
    ],
    combo: [
      "يا سلااام! ×{combo} صح.. كل شوية بنقرّب لقلب زيادة على حسابي ❤️",
      "حماس ولطف ومهارة! كومبو ×{combo} ده يفرح القلب بجد 🥰",
      "أنت بطل خارق يا دكتور! ×{combo} ورا بعض من غير تعب 👑",
      "يا نهار جمال! شوف {patient} بقى بيرقص من الفرحة بـ ×{combo} 🌸😂",
      "×{combo}! ده أنا هعملك وسام اللطافة والشطارة دلوقتي 🏅💜",
      "بصراحة مفيش أحلى من كده! كومبو ×{combo} أسطوري 🌈",
      "يا سلااام! ×{combo} صح — أنا هعيط من كتر الفخر بيك دلوقتي 🥹💜",
      "أنت نجم الشلّة النهارده! كومبو ×{combo} يلمع في السما ✨",
      "ربنا يحفظك ويبارك في شطارتك! ×{combo} صح متواصلين 👑",
      "شوف القلوب بتضحكلك إزاي مع كومبو ×{combo}! عاش أوي ❤️"
    ],
    wrong: [
      "هون عليك يا دكتور 💜 ولا تزعل نفسك، {patient} لسه تمام ومش زعلان منك",
      "معلش يا حبيبي، كلنا بنغلط وإحنا بنتعلم.. أنا هنا في ضهرك دايمًا 🐰",
      "خد نفس عميق كده وفكّ شدة كتافك.. السؤال اللي جاي بتاعك بإذن الله 🌸",
      "الغلطة دي مش نهاية العالم خالص! أنت لسه ماشي هايل والله العظيم ✨",
      "بص للشرح بحب كده، وهتلاقي المعلومة بقت لطيفة وسهلة المرة الجاية 💡",
      "أنا مصدّق فيك ومستحيل أفقد الثقة فيك.. هات حضن تشجيعي وكمّل 💪💜",
      "ولا يهمك يا شاطر، المهم إنك بتحاول وبتتقدم كل دقيقة عن الأول 🌈",
      "يا عم فداك! حتى الجزر ساعات بيطلع طعمه غريب 😂 المهم نكمّل سوا 🥕",
      "عادي جدًا! القلوب بتتجدد والأهم إنك بتتعلم حاجة جديدة النهارده 🥰",
      "لا تضايق نفسك دقيقة واحدة.. إحنا فريق واحد وهنكسب {disease} سوا 💜",
      "خدها بالبساطة يا بطل، مفيش دكتور في الدنيا مش بيغلط وهو بيتدرب 🌸",
      "لو السؤال زعلك، أنا هزعقله بدالك! المهم أنت تفضل رايق ومبتسم 😂🐰",
      "مش مهم الغلطة حصلت.. المهم إنك لسه قاعد تحاول ودي شجاعة كبيرة ✨",
      "بكرة لما تقفل الامتحان هتفتكر السؤال ده وتضحك على قد إيه بقى سهل!",
      "أنا موجود جنبك عشان أقولك: كفو عليك، أنت بتتقدم حتى وانت مش حاسس 💜",
      "خُد بريك ثانيتين، ابتسم، وقول: الجاي بتاعي بإذن الله! 🌈"
    ],
    comeback: [
      "يا فرحتي بيك! رجعت تبتسم وتجاوب صح تاني زي القمر 🥰💜",
      "شوفت؟ لما بتاخد نفس وتهدى بتعمل العجب والله 🌸",
      "برافو إنك محبطتش! الرد الجميل ده يفرح القلب أوي ✨",
      "كنت متأكد إنك هترجع أقوى! عاش يا بطلنا الحنين 🐰"
    ],
    partial: [
      "مجهود جميل أوي! أنت قربت خالص، شوية مراجعة لطيفة وتبقى تمام 💜",
      "محاولة حلوة أوي! كمّل تفصيلتها وهتجيبها كاملة المرة الجاية 🌸",
      "ما شاء الله على المحاولة! أنت في الطريق الصح ومفيش قلق ✨"
    ],
    retryWin: [
      "قلتلك إنك تقدر عليها! فرحتلك من قلبي والله 🥰✅",
      "أحلى رجوع ده ولا إيه؟ ثبتت في بالك خلاص وبتضحكلك 💜",
      "يا سلام على الإصرار الحلو ده! عاش يا دكتورنا الشاطر 🐰",
      "شوفت لما رجعتلها بهدوء جبتها إزاي؟ فخور بيك أوي 🌈"
    ],
    skip: [
      "ولا يهمك إنك خطيتها، هنرجعلها تاني وانت مرتاح ومبسوط أكتر 🌸",
      "خد راحتك خالص، إحنا هنا عشان نتعلم ونستمتع مش نتضغط أبدًا 💜",
      "قرار لطيف على نفسك.. خلّينا نكمّل للي جاي بهدوء ✨"
    ],
    finalStretch: [
      "فاضل {left} بس يا بطل! {patient} مستني يفرح بيك ويعملك حفلة 🥰🏁",
      "وصلنا للآخر! {left} بس ونخلّص ونحتفل كلنا سوا 🎉💜"
    ]
  }
};

const _deckCache = new Map();
const _recentLines = [];
const RECENT_MAX = 35;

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
      "صباح الفل يا دكتور! الشمس طلعت والستريك لسه نايم في البطانة، نصحّيه؟ ☀️😂",
      "أول بق قهوة + أول محاضرة = ضميرك هيروح يصطاف بقية اليوم ☕",
      "يا صباح النشاط! يوم تقيل آه، بس إحنا أتقل منه بمراحل 💪",
      "صحيت؟ ممتاز! خطوة واحدة دلوقتي وتبقى أنجزت أكتر من ناس لسه بتقلب في الموبايل",
      "لو اليوم ده كان حالة طوارئ، فأنت أحسن دكتور يستلم الشيفت الصبح 🩺",
      "صباح الخير! فطار خفيف كده ويلا نعلّم على أول شابتر 🍳"
    ],
    afternoon: [
      "الوقت ده بالذات بتاع الكسل العالمي.. سؤالين بس وهتفوق أحسن من الشاي!",
      "عدّى نص اليوم ولسه معاك فرصة تخلي آخره يضحّكلك 😎",
      "فصلت شوية؟ حقك، بس ارجعلنا بجولة خفيفة تثبّت بيها معلومة واحدة.",
      "العيادة الإلكترونية مفتوحة يا بطل.. المريض بيسأل عليك أنت بالاسم 😂",
      "لو دماغك سخنت، خدلك 5 دقايق مشي وارجع نكمّل بقوة ⚡"
    ],
    evening: [
      "يا سلام على قعدة المغرب للمذاكرة.. الجو ده لوحده بيزوّد التركيز 20% ✨",
      "قبل ما اليوم يلفّ ويخلص، اخطفلك محاضرة أو اختبار سريع في الجيب!",
      "هدوء المسا ده مناسب جدًا تلم فيه الحاجات اللي كنت بتقول «هشوفها بعدين» 😂",
      "الساعة دي بتاعة الأبطال اللي بيخلصوا شغلهم قبل السهر!"
    ],
    lateNight: [
      "سهران يا دكتور؟ تحية ليك.. خلّص حاجة صغيرة ونم مطمّن 🌙",
      "لو عيونك بدأت تقفل، 5 دقايق مراجعة أخطاء وكفاية.. صحتك أهم من أي مادة!",
      "الهدوء بتاع الساعات المتأخرة ده يطلع منك تركيز مش طبيعي.. بس برضو متنساش تنام 😂",
      "أنت والقطط والخفافيش بس اللي صاحيين دلوقتي.. يلا خلّص خطوتك وارتاح!"
    ],
    streakHot: [
      "إيه الالتزام ده؟ {streak} يوم ورا بعض — أنت بتكتب تاريخ لنفسك يا كابتن! 🔥",
      "الستريك بتاعك واصل {streak} يوم ومنوّر المنصة كلها.. عاش بجد!",
      "{streak} يوم متواصلة من غير ما تقطع؟ بجد فخور بيك يا بطل 🏆",
      "لو الالتزام ده كان بيتوزع، كنت هفتح بيه شركة — {streak} يوم نار 😂"
    ],
    streakRisk: [
      "يا بطل! ستريك {streak} يوم واقف على شعرة النهارده.. أنقذه! ⚡",
      "مجهود {streak} يوم يستاهل 3 دقايق بس عشان ميروحش على الأرض!",
      "إنذار لطيف: حلّ سؤالين دلوقتي وشيل همّ الستريك الـ {streak} يوم من على قلبك 😂"
    ],
    streakZero: [
      "أول يوم في أي سلسلة جامدة بيبدأ بخطوة صغيرة.. يلا نبدأ النهارده؟",
      "الستريك فاضي دلوقتي، بس قرار واحد منك يولّعه من تاني 🔥",
      "مش مهم وقفت إمتى، المهم إنك رجعت النهارده. يلا بينا يا وحش!"
    ],
    tap: [
      "لو كل دكتور بيذاكر زيّك كده، الحيوانات كانت هتطلع مظاهرة حب في الشارع 😂",
      "سر صغير: أصعب محاضرة هي اللي لسه مفتحتهاش بس.. أول ما تفتحها بتكش!",
      "بتضغط عليّا؟ كده عندك طاقة تدوس في المنهج كمان، متضحكش عليّا 😎",
      "مش لازم تخلص كل حاجة النهارده، المهم تطلع من اليوم بمعلومة واحدة جديدة.",
      "الامتياز مش سحر.. هو شوية شاي + استمرار + إنك متسيبش الاختبارات!",
      "لما تزهق، ادخل وضع اللعبة وهتلاقي نفسك ذاكرت وانت بتضحك 🎮",
      "فكّر في لحظة ما تطلع النتيجة وتبص لتعبك وتقول: والله استاهلتها 🌟",
      "كل ضغطة عليّا بتديك دفعة معنويات مجانية.. عايز كمان ولا كفاية دلوقتي؟",
      "معلومة من الكواليس: بينو بيقول إنه شاطر بس أنا اللي بجمعلك الشلّة 😂",
      "أنت لما بتضحك وأنت بتذاكر بتفهم أسرع مرتين.. خليك رايق!",
      "يا عم لو المنهج تقيل، إحنا هنقسّمه حتت صغيرة وناكله حتة حتة 🍕",
      "لو حد قالك صعبة، قول له: طب تعال جرّب تحلها في وضع اللعبة!",
      "اللي بيجي يقعد 15 دقيقة كل يوم بيغلب اللي بيقعد 10 ساعات آخر يوم.",
      "أنت أقرب لهدفك مما أنت متخيل.. دوس بنزين يا كابتن 🚀",
      "لو الكتب بتتكلم كانت هتشتكي منك ومن شطارتك دلوقتي 😂",
      "حافظ على ميتك ونومك زي ما بتحافظ على الستريك بتاعك!",
      "لو الشاشة زهقت منك، غيّر مودك وجرّب تحكي ليومك على هيئة سؤال MCQ 😂",
      "بص يا صاحبي: أول 5 دقايق مذاكرة هم أصعب 5 دقايق.. بعدهم القطار بيشتغل!",
      "الامتحان مش بعبع.. هو بس شوية أسئلة لسه متعرّفتش عليهم!",
      "أنت لو حطيت دماغك في مادة، المادة هي اللي بتطلب رحمة 😎",
      "شوية ضحك، شوية قهوة، شوية حل.. وخلصت الخلطة السحرية!"
    ],
    roam: [
      "فكرة سريعة: افتح اختبار قديم وشوف مستواك فرق قد إيه من ساعتها!",
      "المكان هنا هادي أوي.. ما تيجي نشعلله بجولة أسئلة؟ 🔥",
      "لو بتذاكر دلوقتي: برافو عليك بجد، أنت بتبني نفسك خطوة خطوة.",
      "متنساش تشرب مية وتفصل عيونك عن الشاشة دقيقة واحدة 💧",
      "إحنا فريق واحد.. أنا موجود لو احتجت أي حماس في أي وقت!",
      "إيه الأخبار يا دكتور؟ المنهج عامل معاك إيه النهارده؟ 😂",
      "خدلك تمرينة تمدّد صغيرة للضهر.. القعدة الكتير بتشتكي!",
      "لو معاك 5 دقايق فاضيين، خلّص فيهم كويز سريع واقفل اليوم بطل."
    ]
  },
  mimi: {
    morning: [
      "مياو.. الناس لسه بتتثاوب وأنت تقدر تسبقهم بجولة سريعة دلوقتي! 😼",
      "صباح الخير يا بطل! قهوتك جنبك؟ أنا قاعدة هنا أراقب إنجازك.",
      "يوم جديد وتحدي جديد.. يا ترى هتكسر رقمك القياسي النهارده؟",
      "الصحصحة الصباحية دي بتفرّق أوي! يلا نبدأ بسؤال خفيف يفتح النفس 🐾"
    ],
    afternoon: [
      "الظهر ده بيجيب كسل عالمي؟ جرّب تحل 3 أسئلة بس وهتلاقي دماغك فقت!",
      "حاسة إن عندك طاقة مخبّيها.. طلّعها في تحدي سريع مع الشلّة!",
      "لو عايز تغيّر جو من الشرح، المعركة في الاختبارات مستنياك 🎮"
    ],
    evening: [
      "المسا وقت الرواق والتركيز العالي.. يلا نلمّ كام XP على الماشي!",
      "يا سلام لو تقفّل يومك بكومبو نار ينسّيك أي تعب في الدنيا 🔥",
      "الشاي اتعمل؟ يلا بقى جولة سريعة قبل ما يبرد 😼☕"
    ],
    lateNight: [
      "إيه السهر ده؟ طالما صاحي، خُدلك جولة خفيفة تكسب بيها اليوم 🌙",
      "الليل هادي بس منافسينك في لائحة الشرف لسه بيجمعوا نقاط!",
      "مياو.. أنا صاحية معاك عشان أحمسك، بس خلّص بدري وارتاح!"
    ],
    streakHot: [
      "خطييير! {streak} يوم ورا بعض؟ أنا كده بدأت أحسد التزامك 😻",
      "ما شاء الله عليك! {streak} يوم ستريك — حافظ على القمة دي.",
      "يا نهار أبيض على الاستمرارية! {streak} يوم شغّال نار 🔥",
      "{streak} يوم! واضح إننا داخلين على رقم قياسي جديد 🏆"
    ],
    streakRisk: [
      "استنى استنى! ستريك {streak} يوم في خطر.. متخلّيش اليوم يضيع 🙀",
      "مياو! فاضل شوية والـ {streak} يوم يطيروا.. ادخل أنقذهم دلوقتي!"
    ],
    streakZero: [
      "يلا نبدأ تحدي بسيط النهارده ونسجّل أول رقم في الستريك!",
      "العداد صفر؟ فرصة حلوة نصفر القلق ونبدأ بداية نضيفة 🐾"
    ],
    tap: [
      "خُد بالك.. الكومبو الجاي في اللعبة أنا اللي هعدّه بنفسي 👀",
      "بتلعب معايا؟ طيب روح العب جولة عشان أصفّقلك بجد! 😂",
      "أكتر حاجة بتهزم النسيان إنك تختبر نفسك قبل ما تفتكر إنك جاهز.",
      "ثقة في النفس + تركيز = درجة تقفل بيها المادة وتتصور جنبها.",
      "مياو! شكلك النهارده جاي تكسر الدنيا ومحدش قدّك 😼",
      "مين أذكى؟ سؤال خبيث في الامتحان ولا دكتور متدرب عليه؟ أنت طبعًا!",
      "جرّب تكسر أعلى سكور ليك في آخر مادة ذاكرتها.",
      "الدلع حلو، بس الإنجاز أحلى بكتير.. وأنت تقدر على الاتنين 💖",
      "لو فكّرت تسيب المذاكرة النهارده، هعمل نفسي زعلانة ومش هكلمك 😹",
      "بصراحة التحدي معاك ممتع أوي.. مفيش حد بياخد اللعبة بجدية زيك!",
      "كلمة سر النجاح: حل كتير، اغلط هنا، واضحك، وارجع صح في اللجنة.",
      "أنت لما بتدخل الزون مبتبانش غير في القمة يا دكتور 🚀",
      "ساعات ضحكة خفيفة وسط المذاكرة بتخلّيك تكمّل ساعتين زيادة!",
      "يلا ورّيني كومبو ×5 جديد النهارده وهعملك حفلة خاصة 🎉",
      "الامتحانات بتخاف من الناس اللي بتتدرّب قبلها مش اللي بتذاكرها يومها!",
      "لو حسيت إنك ناسى كل حاجة، اطمّن.. ده بس إحساس ما قبل الامتحان الرسمي 😂",
      "نصيحة من قطة خبيرة: اختم مذاكرتك بحاجة سهلة عشان تنام وانت مبسوط 😴",
      "حط لنفسك تحدي صغير النهارده.. وانا عليا أصفّقلك أول ما تخلصه!",
      "كل ما بتفتح المنصة، الحيوانات اللي في اللعبة بتقول: أهو جالنا البطل! 🐾"
    ],
    roam: [
      "تحدي الـ 5 دقايق: تقدر تحل اختبار قصير من غير ولا غلطة؟",
      "لائحة الشرف بتنادي على اسمك.. طلعلك خطوة كمان! 🏆",
      "أنا براقبك من هنا.. يلا أريني شطارتك يا بطل.",
      "نغمة سريعة، تركيز عالي، وXP في الجيب!",
      "مياو! حاسة إن ده أحسن وقت تجيب فيه سكور عالي.",
      "اللي بيلعب جولة واحدة دلوقتي بيرتاح نفسيًا بقية اليوم!"
    ]
  },
  pino: {
    morning: [
      "صباح المعرفة! أول ساعتين الصبح هم أحسن وقت للفهم العميق 🦉",
      "ملخص سريع قبل ما تبدأ يومك بيخلي باقي المذاكرة أسهل بمرتين.",
      "أهلاً يا دكتور! كل معلومة بتجمعها الصبح بتثبت أحسن في الذاكرة."
    ],
    afternoon: [
      "نصيحة علمية: ذاكر 25 دقيقة وارتاح 5 دقايق.. تركيزك هيفضل في القمة ⏱️",
      "لو لسه مش عارف تبدأ منين، افتح المادة اللي فيها أقل نسبة إنجاز."
    ],
    evening: [
      "مراجعة الأخطاء القديمة قبل الليل بتحوّل الذاكرة القصيرة لطويلة 🧠",
      "المسا وقت مثالي تربط فيه أفكار المحاضرات ببعض."
    ],
    lateNight: [
      "الدراسة الهادية بالليل ممتازة، بس النوم نفسه هو اللي بيثبّت المعلومات!",
      "اقفل على معلومة واحدة مهمة ونام بدري عشان تصحى مستعد 🌙"
    ],
    streakHot: [
      "إحصائية رائعة: {streak} يوم من التعلم المستمر.. ده سر التفوق الحقيقي 📊",
      "منحنى تقدمك طالع لفوق! {streak} يوم التزام متواصل."
    ],
    streakRisk: [
      "تذكير لطيف: مراجعة دقيقتين تحمي سلسلة الـ {streak} يوم بتاعتك 🦉",
      "حافظ على استمرارية الـ {streak} يوم عشان العادة تفضل ثابتة في دماغك."
    ],
    streakZero: [
      "العادات الكبيرة بتبدأ من محاضرة واحدة قصيرة.. نبدأ دلوقتي؟",
      "كل رحلة علمية بتبدأ بخطوة أولى بسيطة وواضحة 📘"
    ],
    tap: [
      "سر التفوق إنك تقرا الشرح حتى في الأسئلة اللي جاوبتها صح 💡",
      "لو نسيت معلومة النهارده، افتكر إن المراجعة التانية بتثبتها أضعاف.",
      "فهم السبب وراء الإجابة بيخليك تحل أي سؤال حتى لو اتغيّرت صيغته.",
      "في وضع اللعبة، الأشعة والتلميحات بتاعتي تحت أمرك دايمًا 🩻",
      "الامتحان مش اختبار ذكاء قد ما هو اختبار تدريب واستعداد.",
      "اكتب الفكرة اللي بتلخبطك بجملة واحدة، وهتلاقيها بقت بديهية.",
      "لو مادة شكلها كبيرة، قسّمها لمحاضرات صغيرة وخلّص واحدة واحدة.",
      "الخطأ في التدريب هو أرخص ثمن تدفعه عشان تضمن الصح في اللجنة!",
      "على فكرة نضارتي مش زينة.. أنا بشوف بيها كل فكرة مخفية في السؤال 😂",
      "الدماغ بيحب الصور والربط.. اربط كل معلومة بحالة حقيقية في العيادة.",
      "لو قرأت السطر 10 مرات من غير ما تفهمه، اسأل نفسك: ده بيحصل ليه؟",
      "أحسن طريقة تتأكد إنك فاهم موضوع إنك تشرحه في جملتين من غير كتاب.",
      "كل مرة تحل اختبار شامل وتراجع أخطاءك، مستواك بيقفز فعليًا 📈",
      "الهدوء وقت قراءة السؤال أهم من سرعة الإجابة عليه!",
      "المخ عامل زي العضلة: كل ما تحل أسئلة أكتر، كل ما بيقوى وتبقى أسرع 💪🧠",
      "ساعات الإجابة الصح بتبقى واضحة أول ما تقرأ آخر كلمة في السؤال!",
      "لو فيه سؤال رخم معقدك، اكتب له ملخص من 5 كلمات وهتستغرب قد إيه سهل.",
      "التراكم مش وحش طول ما أنت بدأت تفكّ خيوطه خيط خيط.. عاش عليك!"
    ],
    roam: [
      "جرّب تشرح آخر فكرة ذاكرتها لنفسك كأنك بتشرحها لزميلك.",
      "لو وقف قدامك سؤال، استشارة بينو دايمًا جاهزة في اللعبة 🦉",
      "البيانات بتقول: المراجعة المتباعدة بتضاعف الحفظ!",
      "ركّز في الفهم وهتلاقي الحفظ جاي لوحده.",
      "معلومة: 5 دقايق مراجعة أخطاء أنفع من ساعة قراءة عادية!"
    ]
  },
  toto: {
    morning: [
      "صباح الورد يا دكتور! خُد نفس عميق وابدأ يومك برحمة مع نفسك 🌸",
      "يا صباح اللطف! أي خطوة صغيرة النهارده هي إنجاز حقيقي يستاهل تحية.",
      "ابتسم كده، ربنا يوفقك ويفتح لك كل باب صعب النهارده 💜"
    ],
    afternoon: [
      "شربت مية النهارده؟ صحتك أهم من أي مادة وبعدها نكمّل سوا 💧",
      "مجهودك حتى لو قليل أحسن مليون مرة من إنك تقعد قلقان ومتحاولش."
    ],
    evening: [
      "مساء الخير يا شاطر! كفاية إنك فتحت المنصة وحاولت النهارده 🥰",
      "ساعة هادية ورايقة دلوقتي تكفي وتوفي.. متضغطش على نفسك زيادة."
    ],
    lateNight: [
      "يا قلبي على تعبك! لو تعبان كفاية النهارده ونكمّل بكره بنشاط 🌙",
      "ربنا يبارك في سهرك.. خلّص حاجة خفيفة وخد قسط راحة حلو."
    ],
    streakHot: [
      "يا فرحتي بيك! {streak} يوم ورا بعض.. أنا فخور بالتزامك ده أوي 💜",
      "كل يوم بتثبت إنك قدها! {streak} يوم ستريك يستاهلوا أحلى تحية 🎉"
    ],
    streakRisk: [
      "ممكن دقيقتين بس عشان نحافظ على تعبك في الـ {streak} يوم؟",
      "خايف على ستريك الـ {streak} يوم يروح منك.. طمّني ودوس خطوة صغيرة 🐰"
    ],
    streakZero: [
      "مفيش أي مشكلة لو الستريك بدأ من جديد، الأهم إنك هنا دلوقتي.",
      "كل بداية جديدة فيها خير كتير.. يلا نبدأها سوا بابتسامة! 🌸"
    ],
    tap: [
      "أنت بتبذل مجهود أكبر مما تتخيل، ادّي نفسك شوية تقدير يا بطل 💜",
      "لو اليوم تقيل عليك، قسّمه نصين وخُد خطوة واحدة دلوقتي.",
      "في اللعبة متخافش من القلوب اللي بتضيع.. أنا برجعها لك بالكومبو! ❤️",
      "مش مهم سرعتك مقارنة بغيرك، المهم إنك بتكبر وبتتقدم كل يوم.",
      "الكلام الحلو لنفسك بيخلي المذاكرة أخف بكتير والله.",
      "ربنا مش بيضيع تعب أي حد.. كمّل وإحنا معاك دايمًا 🌈",
      "لما تغلط في سؤال، ابتسم وقول: حلو، دي معلومة عرفتها بدري قبل الامتحان.",
      "أنت قد المسؤولية وقد الحلم اللي بتسعى له من أول يوم!",
      "خُد بريك صغير لو حسيت إنك فصلت.. المخ بيحتاج يتنفّس هو كمان 🥕",
      "أنا دايمًا بدعيلك تجيب التقدير اللي يفرّح قلبك وقلب أهلك 🥰",
      "لو الدنيا اتراكمت عليك، امسك أول خيط بس وهتلاقي الباقي بيسهل.",
      "أنت أحسن مما تتصور بكتير.. صدّق في نفسك زي ما أنا مصدّق فيك!",
      "النجاح مش سباق جري سريع، هو ماراثون وأنت ماشي فيه بخطى ثابتة.",
      "هاتلك مشروب دافي وخلي الدنيا رايقة حواليك.. كده تذاكر بحب ☕💜",
      "افتكر إن التعب ده مؤقت، بس الفرحة بالتقدير والنجاح بتفضل في قلبك سنين!",
      "لو اليوم عدا صعب، قول لنفسك: بكرة أروق وأنا لسه مكمل 🌈",
      "أكبر إنجاز مش إنك تخلص كل حاجة.. أكبر إنجاز إنك متبطّلش تحاول!",
      "ابعتلي ابتسامة دلوقتي ويلا ناخد خطوة صغيرة لطيفة مع بعض 🥰"
    ],
    roam: [
      "افتكر تاخد نفس عميق وتفك شدة كتافك 🌸",
      "أنا دايمًا هنا أشجعك حتى لو بتذاكر بهدوء.",
      "خطوة واحدة النهارده أفضل من الكمال المؤجل لبكره.",
      "أنت شاطر جدًا ومكانك في القمة مستنيك! 💜",
      "لو زهقت شوية، افتكر أول يوم دخلت فيه الكلية وحلمك الكبير."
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

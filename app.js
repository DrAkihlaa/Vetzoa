/**
 * AKHILLA | الأخلّاء — Complete Flagship Edition (app.js)
 * Features: Mandatory PWA Install Gate, Islamic Splash Screen, Profile Avatars,
 * Honor Roll Leaderboard, Akhilla Family Directory, Multi-Resource Cinema Player & MCQ Exams.
 */

import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAnalytics, isSupported as isAnalyticsSupported } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import {
  QUESTION_TYPES,
  SUB_QUESTION_TYPES,
  detectTextDirection,
  optionIndexToLetter,
  normalizeQuestion,
  cleanQuestionForStorage,
  getExamStats,
  gradeSingleQuestion,
  evaluateExamAttempt,
  restoreAnswersFromMap,
  buildExamAttemptPayload,
  canAiGradeEssay,
  DEFAULT_AI_CONFIG,
  buildEssayGradingPrompt,
  parseAiGradingResponse,
  parseSmartImport,
  SMART_IMPORT_EXAMPLES,
  AI_PROMPT_TEMPLATE,
  AI_PROMPT_GENERATE_TEMPLATE
} from "./exam-engine.js";

/* =========================================================
   1. Firebase Initialization
   ========================================================= */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDHcy5vcp-XXSsXCVSUMxmSPPa3kT_EJN8",
  authDomain: "akhilaa-2cdb4.firebaseapp.com",
  projectId: "akhilaa-2cdb4",
  storageBucket: "akhilaa-2cdb4.firebasestorage.app",
  messagingSenderId: "599551862332",
  appId: "1:599551862332:web:a7f2a0efc7af02eaf04539",
  measurementId: "G-7EY5SCH3PS"
};

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
isAnalyticsSupported().then((ok) => ok && getAnalytics(app)).catch(() => null);

/* =========================================================
   2. Islamic Splash Screen & Mandatory PWA Install Gate
   ========================================================= */
const ISLAMIC_PHRASES = [
  { text: "﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾", sub: "اللهم علمنا ما ينفعنا وانفعنا بما علمتنا" },
  { text: "« مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ »", sub: "حديث شريف — رواه مسلم" },
  { text: "« اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا »", sub: "دعاء طلب العلم والبركة" },
  { text: "« اللَّهُمَّ لا سَهْلَ إِلا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا »", sub: "اللهم يسّر لنا الفهم والحفظ والتوفيق" },
  { text: "﴿ يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ ﴾", sub: "سورة المجادلة" }
];

let splashMinPassed = false;
let splashHidden = false;
let splashRotateTimer = null;

function initSplashScreen() {
  const splashEl = document.getElementById("splash-screen");
  const textEl = document.getElementById("splash-dhikr-text");
  const subEl = document.getElementById("splash-dhikr-sub");
  if (!splashEl) {
    splashMinPassed = true;
    return;
  }

  let idx = Math.floor(Math.random() * ISLAMIC_PHRASES.length);
  if (textEl && subEl) {
    textEl.textContent = ISLAMIC_PHRASES[idx].text;
    subEl.textContent = ISLAMIC_PHRASES[idx].sub;
    splashRotateTimer = setInterval(() => {
      idx = (idx + 1) % ISLAMIC_PHRASES.length;
      textEl.style.opacity = "0";
      setTimeout(() => {
        textEl.textContent = ISLAMIC_PHRASES[idx].text;
        subEl.textContent = ISLAMIC_PHRASES[idx].sub;
        textEl.style.opacity = "1";
      }, 240);
    }, 2200);
  }

  setTimeout(() => {
    splashMinPassed = true;
    maybeHideSplash();
  }, 2400);
}

function maybeHideSplash() {
  if (splashHidden || !splashMinPassed || !state.authReady) return;
  splashHidden = true;
  if (splashRotateTimer) clearInterval(splashRotateTimer);
  const splashEl = document.getElementById("splash-screen");
  if (splashEl) {
    splashEl.classList.add("fade-out");
    setTimeout(() => splashEl.remove(), 520);
  }
}

let deferredInstallPrompt = null;

function isAppInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true
  );
}

function initPwaInstallGate() {
  const gate = document.getElementById("pwa-install-gate");
  const installBtn = document.getElementById("pwa-install-btn");
  const recheckBtn = document.getElementById("pwa-recheck-btn");
  if (!gate || window.location.protocol === "file:") return;

  const syncGate = () => {
    if (isAppInstalled()) {
      gate.classList.add("hidden");
    } else {
      gate.classList.remove("hidden");
    }
  };

  syncGate();

  recheckBtn?.addEventListener("click", () => {
    syncGate();
    if (!isAppInstalled()) {
      toast("لم يتم فتح التطبيق من الأيقونة المثبتة بعد — افتح تطبيق الأخلّاء من الشاشة الرئيسية.", "warning");
    }
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove("hidden");
  });

  installBtn?.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice.catch(() => null);
    if (choice?.outcome === "accepted") {
      deferredInstallPrompt = null;
      installBtn.classList.add("hidden");
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    gate.classList.add("hidden");
  });

  window.matchMedia("(display-mode: standalone)").addEventListener("change", syncGate);
}

/* =========================================================
   3. Crisp Vector Icon Library & Avatar Helper
   ========================================================= */
const ICONS = {
  logo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`,
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
  exam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  community: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  microscope: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  admin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  megaphone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="2"/><polygon points="16 10 22 7 22 17 16 14 16 10"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  note: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  audio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  zap: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  award: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
  arrowDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`
};
const ico = (name, cls = "") => `<span class="ico ${cls}">${ICONS[name] || ""}</span>`;

function safeAvatarUrl(raw) {
  const val = String(raw || "").trim();
  if (!val) return null;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/i.test(val)) return val;
  if (/^https?:\/\//i.test(val)) return val;
  return null;
}

function renderAvatar(userObj, size = 40, fontSize = "0.95rem") {
  const name = userObj?.fullName || "A";
  const initials = name.trim().slice(0, 2).toUpperCase();
  const url = safeAvatarUrl(userObj?.avatarUrl);
  if (url) {
    return `<img src="${esc(url)}" alt="${esc(name)}" class="avatar-img" style="width:${size}px;height:${size}px;" />`;
  }
  return `<div class="avatar-circle" style="width:${size}px;height:${size}px;font-size:${fontSize};">${esc(initials)}</div>`;
}

function compressAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("يرجى اختيار ملف صورة صالح"));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const size = 220;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("تعذر قراءة الصورة"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("فشل تحميل الملف"));
    reader.readAsDataURL(file);
  });
}

function progressRing(pct, size = 68, stroke = 6) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
  return `
    <div class="ring-wrap" style="width:${size}px;height:${size}px;">
      <svg width="${size}" height="${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg-subtle)" stroke-width="${stroke}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--brand-primary)" stroke-width="${stroke}"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round" />
      </svg>
      <span class="ring-label">${pct}%</span>
    </div>`;
}

/* =========================================================
   4. State & Bilingual Dictionary
   ========================================================= */
const state = {
  authReady: false,
  user: null,
  profile: null,
  theme: localStorage.getItem("akhilla_theme") === "light" ? "light" : "dark",
  lang: localStorage.getItem("akhilla_lang") === "en" ? "en" : "ar"
};

let registrationInProgress = false;
let unsubProfile = null;
let activeTimerInterval = null;
let activeKeyHandler = null;
let activeDraftCleanup = null;

/* ---- Exam draft (resume later) — stored on this device, per user + exam ---- */
const EXAM_DRAFT_PREFIX = "akhilla_exam_draft_";
function examDraftKey(uid, examId) { return `${EXAM_DRAFT_PREFIX}${uid}_${examId}`; }
function readExamDraft(uid, examId) {
  try {
    const raw = localStorage.getItem(examDraftKey(uid, examId));
    if (!raw) return null;
    const d = JSON.parse(raw);
    return d && d.v === 1 && Array.isArray(d.answers) ? d : null;
  } catch { return null; }
}
function writeExamDraft(uid, examId, data) {
  try { localStorage.setItem(examDraftKey(uid, examId), JSON.stringify(data)); return true; } catch { return false; }
}
function clearExamDraft(uid, examId) {
  try { localStorage.removeItem(examDraftKey(uid, examId)); } catch { /* ignore */ }
}
function draftHasAnswers(draft) {
  const filled = (v) => (Array.isArray(v) ? v.some(filled) : v !== null && v !== undefined && String(v).trim() !== "");
  return Boolean(draft && draft.answers.some(filled));
}
// Draft worth offering "resume" for: has answers, or a timed attempt whose clock hasn't run out
function getResumableDraft(uid, examId) {
  const d = readExamDraft(uid, examId);
  if (!d) return null;
  if (draftHasAnswers(d)) return d;
  if (d.deadlineAt && Number(d.deadlineAt) > Date.now()) return d;
  return null;
}
function examSignature(questions) {
  const s = questions.map((q) => `${q.type}|${q.q || ""}|${(q.options || []).length}|${(q.subQuestions || []).map((sq) => `${sq.type}:${sq.q || ""}`).join("~")}`).join("##");
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${questions.length}:${h}`;
}

function cleanupInteractive() {
  if (activeDraftCleanup) { const fn = activeDraftCleanup; activeDraftCleanup = null; try { fn(); } catch { /* ignore */ } }
  if (activeTimerInterval) { clearInterval(activeTimerInterval); activeTimerInterval = null; }
  if (activeKeyHandler) { window.removeEventListener("keydown", activeKeyHandler); activeKeyHandler = null; }
}

const RESOURCE_TYPES = {
  video: { ar: "فيديو شرح", en: "Video", icon: "video", badge: "badge-indigo" },
  pdf: { ar: "ملف PDF / سلايدات", en: "PDF / Slides", icon: "file", badge: "badge-info" },
  summary: { ar: "ملخص / تفريغ", en: "Summary", icon: "note", badge: "badge-gold" },
  audio: { ar: "ريكورد صوتي", en: "Audio Record", icon: "audio", badge: "badge-success" },
  link: { ar: "رابط / صور إضافية", en: "Extra Link", icon: "link", badge: "badge-neutral" }
};

const EXAM_TYPES = {
  quiz: { ar: "كويز محاضرة", en: "Lecture Quiz", badge: "badge-info" },
  midterm: { ar: "ميدتيرم", en: "Midterm", badge: "badge-gold" },
  practical: { ar: "عملي / شرائح", en: "Practical", badge: "badge-indigo" },
  final: { ar: "فاينال شامل", en: "Final Exam", badge: "badge-danger" }
};

const DICT = {
  ar: {
    shortName: "الأخلّاء",
    tagline: "نتعلم معًا، نتطور معًا، ونصل معًا.",
    faculty: "كلية الطب البيطري — جامعة القاهرة",
    save: "حفظ",
    edit: "تعديل",
    delete: "حذف",
    all: "الكل",
    actions: "إجراءات",
    noData: "لا توجد بيانات متاحة حاليًا",
    loginTitle: "مرحبًا بعودتك",
    registerTitle: "إنشاء حساب جديد",
    registerSub: "سجّل بياناتك الأكاديمية للانضمام إلى دفعتك",
    forgotTitle: "استعادة كلمة المرور",
    forgotSub: "أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    fullName: "الاسم الكامل",
    academicYear: "الفرقة الدراسية",
    selectYear: "اختر الفرقة الدراسية",
    defaultYear: "الفرقة الأولى — طب بيطري (year_1)",
    noYearsHint: "سيتم تحميل الفرق تلقائيًا بمجرد إضافتها من الإدارة.",
    studentId: "الرقم الجامعي (اختياري)",
    phone: "رقم الهاتف (اختياري)",
    loginBtn: "تسجيل الدخول",
    registerBtn: "إنشاء الحساب",
    sendResetBtn: "إرسال رابط الاستعادة",
    noAccount: "ليس لديك حساب؟",
    registerNow: "سجّل الآن",
    haveAccount: "لديك حساب بالفعل؟",
    loginNow: "تسجيل الدخول",
    forgotLink: "نسيت كلمة المرور؟",
    backToLogin: "العودة لتسجيل الدخول",
    logout: "تسجيل الخروج",
    dashboard: "الرئيسية",
    courses: "المواد",
    coursesFull: "المواد والمحاضرات",
    exams: "الاختبارات",
    examsFull: "بنك الاختبارات",
    leaderboard: "لائحة الشرف",
    family: "عائلة الأخلّاء",
    practical: "المعمل الرقمي",
    profile: "حسابي",
    adminOverview: "لوحة الإدارة",
    adminUsers: "الحسابات والموافقات",
    adminAcademic: "المواد والمحاضرات",
    adminExams: "بنك الاختبارات",
    adminAnnouncements: "الإعلانات",
    adminEncouragement: "رسائل التشجيع",
    adminAudit: "سجل التدقيق",
    welcome: "أهلاً د.",
    progress: "إنجاز المنهج",
    lastActivity: "متابعة المذاكرة",
    noActivity: "ابدأ أول محاضرة أو اختبار لتظهر هنا.",
    announcements: "الإعلانات الأكاديمية",
    noAnnouncements: "لا توجد إعلانات منشورة حاليًا.",
    availableExams: "أحدث الاختبارات",
    noExams: "لا توجد اختبارات منشورة حاليًا.",
    pendingTitle: "حسابك في انتظار موافقة الإدارة",
    pendingDesc: "تم استلام طلب تسجيلك بنجاح، وسيتم تفعيله بعد مراجعة الإدارة.",
    rejectedTitle: "تم رفض طلب التسجيل",
    suspendedTitle: "تم تعليق الحساب مؤقتًا",
    checkStatus: "تحديث حالة الحساب",
    stillPending: "لا يزال الحساب قيد المراجعة.",
    totalUsers: "إجمالي الحسابات",
    approvedStudents: "الطلاب المعتمدون",
    pendingUsers: "بانتظار الموافقة",
    approve: "موافقة",
    reject: "رفض",
    suspend: "تعليق",
    editRole: "الدور والصلاحيات",
    seedYear1: "تهيئة الفرقة الأولى افتراضيًا",
    comingSoon: "هذه الوحدة مجدولة للمرحلة القادمة.",
    openSubject: "فتح المادة",
    backToCourses: "كل المواد",
    lectures: "المحاضرات",
    lecture: "محاضرة",
    noLectures: "لم يتم إضافة محاضرات لهذه المادة بعد.",
    markCompleteBtn: "تمت المذاكرة (+50 XP)",
    completedBtn: "مكتملة",
    lectureCompletedToast: "أحسنت! تم تسجيل مذاكرة المحاضرة (+50 XP)",
    lectureUnmarkedToast: "تم إلغاء تحديد المحاضرة",
    manageLectures: "إدارة محاضرات المادة",
    addLecture: "إضافة محاضرة جديدة",
    editLecture: "تعديل المحاضرة",
    lectureOrder: "رقم المحاضرة",
    lectureTitleAr: "عنوان المحاضرة (عربي)",
    lectureTitleEn: "عنوان المحاضرة (EN - اختياري)",
    lectureSummary: "ملخص / نقاط هامة (اختياري)",
    lectureResources: "مرفقات المحاضرة (فيديوهات، PDF، ملخصات، ريكوردات)",
    addResourceBtn: "إضافة مرفق",
    playInline: "تشغيل هنا",
    openExternal: "فتح الرابط",
    closePlayer: "إغلاق المشغل",
    startExam: "ابدأ الاختبار",
    retakeExam: "إعادة الاختبار",
    questionsCount: "سؤال",
    minutes: "دقيقة",
    untimed: "بدون وقت",
    bestScore: "أعلى نتيجة",
    submitExam: "تسليم الإجابات",
    nextQ: "التالي",
    prevQ: "السابق",
    examResultTitle: "نتيجة الاختبار والمراجعة",
    backToExams: "كل الاختبارات",
    manageQuestions: "إدارة الأسئلة",
    bulkImport: "الاستيراد الذكي المتطور",
    trueLabel: "صح (True)",
    falseLabel: "خطأ (False)",
    writeTermPlaceholder: "اكتب المصطلح العلمي أو الكلمة المناسبة هنا...",
    writeEssayPlaceholder: "اكتب إجابتك المقالية بوضوح هنا...",
    modelAnswer: "الإجابة النموذجية",
    acceptedAnswersLabel: "الإجابات البديلة المقبولة",
    keywordsLabel: "النقاط / الكلمات المفتاحية",
    passageLabel: "قطعة القراءة",
    selfReviewTitle: "تقييم الأسئلة المقالية أمام الإجابة النموذجية",
    selfReviewDesc: "تم قفل إجاباتك المكتوبة. قارن كل إجابة مقالية بالإجابة النموذجية واختر التقدير المناسب لاعتماد النتيجة النهائية.",
    confirmResultBtn: "اعتماد التقييم وحفظ النتيجة",
    correctAnswer: "إجابة صحيحة",
    partialAnswer: "إجابة جزئية",
    wrongAnswer: "إجابة خاطئة",
    unanswered: "لم تتم الإجابة",
    filterAll: "الكل",
    filterWrong: "تحتاج مراجعة",
    filterCorrect: "الصحيحة",
    pointsLabel: "درجة",
    exportJson: "تصدير JSON",
    examHistory: "سجل اختباراتي",
    availableExamsTab: "الاختبارات المتاحة",
    viewGradedExam: "عرض الامتحان متصحح",
    reviewLastAttempt: "مراجعة آخر حل",
    yourChoice: "اختيارك",
    rightChoice: "الإجابة الصحيحة",
    savedToHistory: "محفوظ في سجل الاختبارات",
    viewAllQuestions: "عرض كل الأسئلة",
    stepByStep: "سؤال بسؤال",
    printExam: "طباعة / PDF",
    roles: { super_admin: "المسؤول الرئيسي", admin: "مشرف", content_contributor: "مساهم محتوى", student: "طالب" },
    statuses: { pending: "قيد المراجعة", approved: "معتمد", rejected: "مرفوض", suspended: "موقوف" }
  },
  en: {
    shortName: "AKHILLA",
    tagline: "Learn together, grow together, and achieve together.",
    faculty: "Faculty of Veterinary Medicine — Cairo University",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    all: "All",
    actions: "Actions",
    noData: "No data available right now",
    loginTitle: "Welcome Back",
    registerTitle: "Create Student Account",
    registerSub: "Register your academic profile to join your cohort",
    forgotTitle: "Reset Password",
    forgotSub: "Enter your email to receive a password reset link",
    email: "Email Address",
    password: "Password",
    confirmPassword: "Confirm Password",
    fullName: "Full Name",
    academicYear: "Academic Year",
    selectYear: "Select academic year",
    defaultYear: "Year 1 — Veterinary Medicine (year_1)",
    noYearsHint: "Academic years will load automatically once added.",
    studentId: "University ID (Optional)",
    phone: "Phone (Optional)",
    loginBtn: "Sign In",
    registerBtn: "Create Account",
    sendResetBtn: "Send Reset Link",
    noAccount: "Don't have an account?",
    registerNow: "Register now",
    haveAccount: "Already have an account?",
    loginNow: "Sign in",
    forgotLink: "Forgot password?",
    backToLogin: "Back to Sign In",
    logout: "Sign Out",
    dashboard: "Home",
    courses: "Subjects",
    coursesFull: "Subjects & Lectures",
    exams: "Exams",
    examsFull: "Exams Bank",
    leaderboard: "Honor Roll",
    family: "Akhilla Family",
    practical: "Digital Lab",
    profile: "Profile",
    adminOverview: "Admin Overview",
    adminUsers: "Users & Approvals",
    adminAcademic: "Subjects & Lectures",
    adminExams: "Exams Bank",
    adminAnnouncements: "Announcements",
    adminEncouragement: "Encouragement Messages",
    adminAudit: "Audit Logs",
    welcome: "Welcome, Dr.",
    progress: "Curriculum Progress",
    lastActivity: "Continue Studying",
    noActivity: "Start your first lecture or quiz to track activity.",
    announcements: "Academic Announcements",
    noAnnouncements: "No active announcements right now.",
    availableExams: "Latest Exams",
    noExams: "No published exams right now.",
    pendingTitle: "Account Pending Approval",
    pendingDesc: "Your registration was received and is waiting for admin review.",
    rejectedTitle: "Registration Declined",
    suspendedTitle: "Account Suspended",
    checkStatus: "Refresh Status",
    stillPending: "Your account is still under review.",
    totalUsers: "Total Accounts",
    approvedStudents: "Approved Students",
    pendingUsers: "Pending Approvals",
    approve: "Approve",
    reject: "Reject",
    suspend: "Suspend",
    editRole: "Role & Permissions",
    seedYear1: "Seed Year 1 Default",
    comingSoon: "This module is scheduled for the next phase.",
    openSubject: "Open Subject",
    backToCourses: "All Subjects",
    lectures: "Lectures",
    lecture: "Lecture",
    noLectures: "No lectures added to this subject yet.",
    markCompleteBtn: "Mark Completed (+50 XP)",
    completedBtn: "Completed",
    lectureCompletedToast: "Great job! Lecture marked completed (+50 XP)",
    lectureUnmarkedToast: "Lecture unmarked",
    manageLectures: "Manage Lectures",
    addLecture: "Add New Lecture",
    editLecture: "Edit Lecture",
    lectureOrder: "Lecture #",
    lectureTitleAr: "Lecture Title (AR)",
    lectureTitleEn: "Lecture Title (EN - Optional)",
    lectureSummary: "Summary / Key Notes (Optional)",
    lectureResources: "Lecture Attachments (Videos, PDFs, Summaries, Audios)",
    addResourceBtn: "Add Attachment",
    playInline: "Watch Inline",
    openExternal: "Open Link",
    closePlayer: "Close Player",
    startExam: "Start Exam",
    retakeExam: "Retake Exam",
    questionsCount: "Questions",
    minutes: "min",
    untimed: "Untimed",
    bestScore: "Best Score",
    submitExam: "Submit Answers",
    nextQ: "Next",
    prevQ: "Previous",
    examResultTitle: "Exam Result & Review",
    backToExams: "All Exams",
    manageQuestions: "Manage Questions",
    bulkImport: "Smart Exam Importer",
    trueLabel: "True (صح)",
    falseLabel: "False (خطأ)",
    writeTermPlaceholder: "Type the scientific term or missing word...",
    writeEssayPlaceholder: "Write your essay answer clearly here...",
    modelAnswer: "Model Answer",
    acceptedAnswersLabel: "Accepted Alternatives",
    keywordsLabel: "Key Points / Keywords",
    passageLabel: "Reading Passage",
    selfReviewTitle: "Review Essay Answers Against Model Answer",
    selfReviewDesc: "Your written answers are locked. Compare each essay answer with the model answer to confirm your final score.",
    confirmResultBtn: "Confirm & Save Final Score",
    correctAnswer: "Correct",
    partialAnswer: "Partial Credit",
    wrongAnswer: "Incorrect",
    unanswered: "Unanswered",
    filterAll: "All",
    filterWrong: "Needs Review",
    filterCorrect: "Correct",
    pointsLabel: "pts",
    exportJson: "Export JSON",
    examHistory: "Exam History",
    availableExamsTab: "Available Exams",
    viewGradedExam: "View Graded Exam",
    reviewLastAttempt: "Review Last Attempt",
    yourChoice: "Your Choice",
    rightChoice: "Correct Answer",
    savedToHistory: "Saved to Exam History",
    viewAllQuestions: "All Questions View",
    stepByStep: "Step-by-Step",
    printExam: "Print / PDF",
    roles: { super_admin: "Super Admin", admin: "Admin", content_contributor: "Contributor", student: "Student" },
    statuses: { pending: "Pending", approved: "Approved", rejected: "Rejected", suspended: "Suspended" }
  }
};

const ALL_PERMS = [
  "users.read", "users.approve", "users.manage",
  "academic.manage", "content.review", "exams.manage", "announcements.manage", "audit.read"
];

const t = (key) => DICT[state.lang][key] ?? key;
const esc = (v) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pick = (obj, base = "name") =>
  obj ? obj[state.lang === "ar" ? `${base}Ar` : `${base}En`] || obj[`${base}Ar`] || obj[`${base}En`] || "" : "";

const sortByOrder = (arr) =>
  [...arr].sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));

const toMillis = (ts) => {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.toDate === "function") return ts.toDate().getTime();
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
};

const safeUrl = (raw) => {
  const val = String(raw || "").trim();
  if (!val) return null;
  if (/^(javascript|data|vbscript):/i.test(val)) return null;
  return /^https?:\/\//i.test(val) ? val : `https://${val}`;
};

function getEmbedUrl(rawUrl) {
  const url = safeUrl(rawUrl);
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
  const gdMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (gdMatch) return `https://drive.google.com/file/d/${gdMatch[1]}/preview`;
  return null;
}

function getLectureResources(lec) {
  if (Array.isArray(lec.resources) && lec.resources.length > 0) {
    return lec.resources.filter((r) => safeUrl(r.url));
  }
  const legacy = [];
  if (safeUrl(lec.videoUrl)) legacy.push({ type: "video", title: state.lang === "ar" ? "فيديو شرح المحاضرة" : "Lecture Video", url: lec.videoUrl });
  if (safeUrl(lec.pdfUrl)) legacy.push({ type: "pdf", title: state.lang === "ar" ? "ملف المحاضرة PDF" : "Lecture PDF", url: lec.pdfUrl });
  return legacy;
}

const fmtDate = (ts) => {
  if (!ts) return "—";
  const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
  return Number.isNaN(d.getTime())
    ? "—"
    : new Intl.DateTimeFormat(state.lang === "ar" ? "ar-EG" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(d);
};

function applyTheme(theme) {
  state.theme = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("akhilla_theme", state.theme);
}

function applyLang(lang) {
  state.lang = lang === "en" ? "en" : "ar";
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  localStorage.setItem("akhilla_lang", state.lang);
}

function toast(msg, type = "info") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${esc(msg)}</span><button type="button" class="btn btn-sm btn-secondary">×</button>`;
  el.querySelector("button").onclick = () => el.remove();
  root.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function mapError(err) {
  const code = err?.code || "";
  const ar = {
    "auth/invalid-email": "صيغة البريد الإلكتروني غير صحيحة.",
    "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    "auth/user-not-found": "لا يوجد حساب مسجل بهذا البريد.",
    "auth/wrong-password": "كلمة المرور غير صحيحة.",
    "auth/email-already-in-use": "هذا البريد الإلكتروني مستخدم بالفعل.",
    "auth/weak-password": "كلمة المرور يجب أن تكون 6 أحرف على الأقل.",
    "permission-denied": "صلاحيات Firestore رفضت العملية — تأكد من نشر قواعد الأمان المحدثة."
  };
  return (state.lang === "ar" && ar[code]) || err?.message || "Error";
}

/* =========================================================
   5. RBAC & XP Engine
   ========================================================= */
const isApproved = () => state.profile?.accountStatus === "approved";
const isAdmin = () => isApproved() && (state.profile.role === "super_admin" || state.profile.role === "admin");
const hasPerm = (p) =>
  isApproved() &&
  (state.profile.role === "super_admin" ||
    (state.profile.role === "admin" && (state.profile.permissions || []).includes(p)));

async function logAudit(action, targetType, targetId, metadata = {}) {
  if (!state.user || !state.profile) return;
  await addDoc(collection(db, "auditLogs"), {
    actorUid: state.user.uid,
    actorEmail: state.profile.email || state.user.email || "",
    actorRole: state.profile.role || "unknown",
    action,
    targetType,
    targetId,
    metadata,
    createdAt: serverTimestamp()
  }).catch(() => null);
}

async function awardXp(points, activityTitle = null) {
  if (!state.user || !state.profile) return;
  const currentXp = Number(state.profile.stats?.xp || 0);
  const nextXp = Math.max(0, currentXp + points);
  const nextLevel = Math.floor(nextXp / 200) + 1;
  const updates = {
    "stats.xp": nextXp,
    "stats.level": nextLevel,
    "stats.lastActivityAt": serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  if (activityTitle) updates["stats.lastLectureTitle"] = activityTitle;

  const prevLevel = Number(state.profile.stats?.level || 1);
  const streakUp = computeStreakUpdate(state.profile.stats);
  if (streakUp) {
    updates["stats.streak"] = streakUp.streak;
    updates["stats.streakLastDay"] = streakUp.streakLastDay;
    updates["stats.bestStreak"] = streakUp.bestStreak;
    updates["stats.activeDays"] = streakUp.activeDays;
  }

  state.profile = {
    ...state.profile,
    stats: {
      ...(state.profile.stats || {}),
      xp: nextXp,
      level: nextLevel,
      ...(streakUp || {}),
      ...(activityTitle ? { lastLectureTitle: activityTitle } : {})
    }
  };
  await updateDoc(doc(db, "users", state.user.uid), updates).catch(() => null);

  if (points > 0) xpPop(points);
  if (streakUp && streakUp.streak > 1) toast(`🔥 ستريك ${streakUp.streak} أيام متواصلة — كمّل!`, "success");
  if (nextLevel > prevLevel) setTimeout(() => showLevelUp(nextLevel), 700);
}

/* =========================================================
   6. Shared UI Helpers
   ========================================================= */
/* ---- Mascot "أخيل": original vet-dog with a graduation cap ---- */
function mascot(mood = "happy", size = 110, extraClass = "") {
  const eyes = mood === "cheer"
    ? `<path d="M38 64q7-9 14 0M68 64q7-9 14 0" stroke="#2b2b2b" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="45" cy="63" rx="5.2" ry="6.8" fill="#2b2b2b"/><ellipse cx="75" cy="63" rx="5.2" ry="6.8" fill="#2b2b2b"/><circle cx="46.8" cy="60.6" r="1.9" fill="#fff"/><circle cx="76.8" cy="60.6" r="1.9" fill="#fff"/>`;
  const brows = mood === "think"
    ? `<path d="M37 51q8-6 16-2M67 48q8-3 16 2" stroke="#6b4a33" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : mood === "sad"
      ? `<path d="M38 53l14-5M68 48l14 5" stroke="#6b4a33" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : "";
  const mouth = mood === "cheer"
    ? `<path d="M50 83q10 18 20 0z" fill="#7a2e3a"/><ellipse cx="60" cy="89.5" rx="5.5" ry="3.4" fill="#ff7a8a"/>`
    : mood === "sad"
      ? `<path d="M51 90q9-8 18 0" stroke="#3b2a22" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M82 70q3.5 5 0 8.5q-3.5-3.5 0-8.5z" fill="#7fd3ff"/>`
      : `<path d="M51 84q9 9 18 0" stroke="#3b2a22" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="mascot ${esc(extraClass)}" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">
    <path d="M26 40C8 42 4 80 22 88c12 3 18-22 14-42z" fill="#8a5a3c"/>
    <path d="M94 40c18 2 22 40 4 48-12 3-18-22-14-42z" fill="#8a5a3c"/>
    <ellipse cx="60" cy="70" rx="38" ry="35" fill="#fff1d6" stroke="#e6cfa3" stroke-width="3"/>
    <ellipse cx="60" cy="84" rx="19" ry="14" fill="#fff"/>
    ${eyes}${brows}
    <ellipse cx="60" cy="76" rx="7.5" ry="5.2" fill="#3b2a22"/>
    <circle cx="58" cy="74.5" r="1.6" fill="#fff" opacity=".7"/>
    ${mouth}
    <circle cx="33" cy="76" r="5.5" fill="#ffb3b3" opacity=".65"/><circle cx="87" cy="76" r="5.5" fill="#ffb3b3" opacity=".65"/>
    <path d="M28 38L60 22l32 16-32 17z" fill="#0a8a70"/>
    <path d="M42 46v11c11 7 25 7 36 0V46L60 54z" fill="#10b595"/>
    <path d="M92 38v15" stroke="#ffc800" stroke-width="3.2" stroke-linecap="round"/><circle cx="92" cy="56" r="4" fill="#ffc800"/>
  </svg>`;
}

/* ---- Daily streak engine ---- */
function dayKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dd}`;
}
function yesterdayKey() {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return dayKey(y);
}
// Returns the new streak fields if today is a new active day, otherwise null.
function computeStreakUpdate(stats = {}) {
  const today = dayKey();
  const last = stats?.streakLastDay || null;
  if (last === today) return null;
  const next = last === yesterdayKey() ? Number(stats?.streak || 0) + 1 : 1;
  const activeDays = [...(Array.isArray(stats?.activeDays) ? stats.activeDays : []), today].slice(-30);
  return {
    streak: next,
    streakLastDay: today,
    bestStreak: Math.max(next, Number(stats?.bestStreak || 0)),
    activeDays
  };
}
// Streak that is still alive (active today or yesterday), else 0.
function activeStreak(stats = {}) {
  const last = stats?.streakLastDay;
  if (!last) return 0;
  return last === dayKey() || last === yesterdayKey() ? Number(stats?.streak || 0) : 0;
}
function streakPillHtml(stats) {
  const s = activeStreak(stats);
  return `<a href="#/dashboard" class="streak-pill ${s > 0 ? "" : "cold"}" title="الستريك — أيام المذاكرة المتواصلة"><span class="fl">🔥</span>${s}</a>`;
}
function weekStripHtml(stats) {
  const active = new Set(Array.isArray(stats?.activeDays) ? stats.activeDays : []);
  if (stats?.streakLastDay) active.add(stats.streakLastDay);
  const fmt = new Intl.DateTimeFormat(state.lang === "ar" ? "ar-EG" : "en-US", { weekday: "narrow" });
  const todayKey = dayKey();
  const cells = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dayKey(d);
    const on = active.has(k);
    cells.push(`<div class="week-day ${on ? "on" : ""} ${k === todayKey ? "today" : ""}"><span class="week-dot">${on ? "🔥" : ""}</span><span>${esc(fmt.format(d))}</span></div>`);
  }
  return cells.join("");
}

/* ---- Celebrations: confetti, floating XP, level-up ---- */
function launchConfetti(count = 140, duration = 2600) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const colors = ["#10b595", "#ffc800", "#1cb0f6", "#ce82ff", "#ff9600", "#ff4b4b", "#58cc02"];
  const parts = Array.from({ length: count }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3,
    y: H * 0.38,
    vx: (Math.random() - 0.5) * 16,
    vy: -Math.random() * 14 - 4,
    w: 6 + Math.random() * 7,
    h: 8 + Math.random() * 9,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  const start = performance.now();
  const frame = (now) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, W, H);
    const fade = Math.max(0, 1 - Math.max(0, elapsed - duration * 0.6) / (duration * 0.4));
    parts.forEach((p) => {
      p.vy += 0.38;
      p.vx *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = fade;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (elapsed < duration) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

function xpPop(points) {
  if (!points) return;
  const el = document.createElement("div");
  el.className = "xp-pop";
  el.textContent = `⚡ ${points > 0 ? "+" : ""}${points} XP`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

function showLevelUp(level) {
  launchConfetti(170, 3000);
  openModal({
    title: "🎉 مستوى جديد!",
    panelClass: "levelup-panel",
    bodyHtml: `
      <div class="levelup">
        <div class="mascot-bob">${mascot("cheer", 128)}</div>
        <div class="levelup-badge">${Number(level)}</div>
        <h2>مبروك يا دكتور! وصلت للمستوى ${Number(level)}</h2>
        <p class="text-sm text-muted">كمّل مذاكرة وجمّع XP أكتر عشان تطلع على لائحة الشرف.</p>
        <button type="button" class="btn btn-primary btn-block mt-4" id="levelup-ok">كمّل يا بطل</button>
      </div>`,
    onMount: (close) => { document.getElementById("levelup-ok").onclick = close; }
  });
}

/* ---- Achievements (computed from existing stats, no extra storage) ---- */
function buildAchievements(p, examCount) {
  const s = p?.stats || {};
  const lec = Number(s.completedLectures || 0);
  const streak = Math.max(Number(s.bestStreak || 0), activeStreak(s));
  const xp = Number(s.xp || 0);
  const lvl = Number(s.level || 1);
  return [
    { emoji: "📖", title: "أول خطوة", desc: "أكمل محاضرة واحدة", value: lec, goal: 1 },
    { emoji: "🎓", title: "طالب مجتهد", desc: "أكمل 10 محاضرات", value: lec, goal: 10 },
    { emoji: "🧠", title: "عقل موسوعي", desc: "أكمل 30 محاضرة", value: lec, goal: 30 },
    { emoji: "🔥", title: "ولّعها", desc: "3 أيام مذاكرة متواصلة", value: streak, goal: 3 },
    { emoji: "🏅", title: "أسبوع حديدي", desc: "7 أيام مذاكرة متواصلة", value: streak, goal: 7 },
    { emoji: "📝", title: "مختبِر جريء", desc: "حل أول اختبار", value: examCount, goal: 1 },
    { emoji: "🏆", title: "بطل الاختبارات", desc: "حل 10 اختبارات", value: examCount, goal: 10 },
    { emoji: "⚡", title: "شحنة طاقة", desc: "اجمع 500 XP", value: xp, goal: 500 },
    { emoji: "👑", title: "ملك المستويات", desc: "الوصول للمستوى 5", value: lvl, goal: 5 }
  ];
}
function achievementsHtml(p, examCount) {
  const list = buildAchievements(p, examCount);
  const unlocked = list.filter((a) => a.value >= a.goal).length;
  return `
    <div class="card mt-4">
      <div class="card-header">
        <h2 class="card-title">${ico("award")} الأوسمة والإنجازات</h2>
        <span class="badge badge-gold">${unlocked} / ${list.length}</span>
      </div>
      <div class="ach-grid">
        ${list.map((a) => {
          const done = a.value >= a.goal;
          const pct = Math.min(100, Math.round((a.value / a.goal) * 100));
          return `
            <div class="ach-card ${done ? "unlocked" : ""}">
              <div class="ach-emoji">${a.emoji}</div>
              <div class="ach-info">
                <div class="ach-title">${esc(a.title)}</div>
                <div class="ach-desc">${esc(a.desc)}</div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="text-xs text-muted mt-1" style="text-align:end;">${Math.min(a.value, a.goal)} / ${a.goal}</div>
              </div>
            </div>`;
        }).join("")}
      </div>
    </div>`;
}

const statusBadge = (s) => {
  const cls = s === "approved" ? "badge-success" : s === "pending" ? "badge-warning" : "badge-danger";
  return `<span class="badge ${cls}">${esc(t("statuses")[s] || s)}</span>`;
};
const roleBadge = (r) => {
  const cls = r === "super_admin" ? "badge-gold" : r === "admin" ? "badge-indigo" : r === "content_contributor" ? "badge-success" : "badge-neutral";
  return `<span class="badge ${cls}">${esc(t("roles")[r] || r)}</span>`;
};

function openModal({ title, bodyHtml, panelClass = "", onMount }) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="modal-backdrop" id="m-backdrop">
      <div class="modal-panel ${esc(panelClass)} animate-in">
        <div class="modal-header"><h3>${esc(title)}</h3><button type="button" class="btn btn-sm btn-secondary" id="m-close">×</button></div>
        <div>${bodyHtml}</div>
      </div>
    </div>`;
  const close = () => { root.innerHTML = ""; };
  document.getElementById("m-close").onclick = close;
  document.getElementById("m-backdrop").onclick = (e) => { if (e.target.id === "m-backdrop") close(); };
  onMount?.(close);
}

function themeLangHtml() {
  return `
    <button type="button" class="btn btn-secondary btn-sm" data-act="lang">${state.lang === "ar" ? "EN" : "عربي"}</button>
    <button type="button" class="btn btn-secondary btn-icon" data-act="theme" aria-label="Theme">${state.theme === "dark" ? ico("sun") : ico("moon")}</button>
  `;
}

function bindThemeLang(root) {
  root.querySelectorAll('[data-act="theme"]').forEach((b) => (b.onclick = () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
    if (state.user && state.profile) {
      updateDoc(doc(db, "users", state.user.uid), { "preferences.theme": state.theme, updatedAt: serverTimestamp() }).catch(() => null);
    }
    renderRoute();
  }));
  root.querySelectorAll('[data-act="lang"]').forEach((b) => (b.onclick = () => {
    applyLang(state.lang === "ar" ? "en" : "ar");
    if (state.user && state.profile) {
      updateDoc(doc(db, "users", state.user.uid), { "preferences.lang": state.lang, updatedAt: serverTimestamp() }).catch(() => null);
    }
    renderRoute();
  }));
}

function splitAuthLayout(title, subtitle, bodyHtml) {
  return `
    <div class="auth-split">
      <aside class="auth-showcase">
        <div class="brand-lockup">
          <div class="brand-logo-mark">${ico("logo", "ico-lg")}</div>
          <div class="brand-titles"><span class="brand-name" style="color:#fff;">AKHILLA</span><span class="brand-subtitle">${esc(t("shortName"))}</span></div>
        </div>

        <div class="stack" style="gap:1.25rem;max-width:500px;">
          <div class="showcase-mascot mascot-bob">${mascot("cheer", 132)}</div>
          <span class="showcase-pill">${ico("sparkles", "ico-sm")} ${esc(t("faculty"))}</span>
          <h2>منصتك الذكية للمذاكرة، المحاضرات، والاختبارات التفاعلية.</h2>
          <p>كل محاضرات دفعتك، الفيديوهات، التفريغات، وبنوك الأسئلة العملية والنظرية في مكان واحد مصمم لسرعة إنجازك.</p>

          <div class="stack mt-2">
            <div class="showcase-feature">
              <div class="showcase-feature-ico">${ico("video")}</div>
              <div>
                <strong style="color:#fff;display:block;">محاضرات متعددة المصادر + مشغل مدمج</strong>
                <span class="text-xs" style="color:#94a3b8;">شاهد الشرح وتصفح السلايدات والملخصات داخل نفس الصفحة.</span>
              </div>
            </div>
            <div class="showcase-feature">
              <div class="showcase-feature-ico">${ico("trophy")}</div>
              <div>
                <strong style="color:#fff;display:block;">لائحة شرف وعائلة الأخلّاء</strong>
                <span class="text-xs" style="color:#94a3b8;">نافس زملاءك بالنقاط وتواصل مع جميع أفراد دفعتك.</span>
              </div>
            </div>
          </div>
        </div>

        <p class="text-xs" style="color:#64748b;">${esc(t("tagline"))}</p>
      </aside>

      <div class="auth-form-side">
        <div class="flex-between">
          <div class="brand-lockup">
            <div class="brand-logo-mark">${ico("logo")}</div>
            <div class="brand-titles"><span class="brand-name">AKHILLA</span><span class="brand-subtitle">${esc(t("shortName"))}</span></div>
          </div>
          <div class="topbar-right">${themeLangHtml()}</div>
        </div>

        <div class="auth-card animate-in">
          <div class="mb-6"><h1 class="page-title">${esc(title)}</h1><p class="page-subtitle">${esc(subtitle)}</p></div>
          ${bodyHtml}
        </div>

        <p class="text-xs text-muted" style="text-align:center;">${esc(t("faculty"))}</p>
      </div>
    </div>`;
}

/* =========================================================
   7. Auth & Account Status Views
   ========================================================= */
function renderLogin(root) {
  root.innerHTML = splitAuthLayout(t("loginTitle"), t("faculty"), `
    <form id="login-form">
      <div class="form-group"><label class="form-label">${esc(t("email"))}</label><input id="l-email" type="email" class="form-control" placeholder="doctor@akhilla.edu" required /></div>
      <div class="form-group">
        <div class="flex-between mb-1"><label class="form-label">${esc(t("password"))}</label><a href="#/forgot-password" class="text-xs fw-semibold">${esc(t("forgotLink"))}</a></div>
        <input id="l-pass" type="password" class="form-control" placeholder="••••••••" required />
      </div>
      <div id="l-err" class="alert alert-danger hidden"></div>
      <button type="submit" id="l-btn" class="btn btn-primary btn-block">${esc(t("loginBtn"))}</button>
      <p class="text-sm text-muted mt-4" style="text-align:center;">${esc(t("noAccount"))} <a href="#/register" class="fw-bold">${esc(t("registerNow"))}</a></p>
    </form>`);
  bindThemeLang(root);
  root.querySelector("#login-form").onsubmit = async (e) => {
    e.preventDefault();
    const errBox = root.querySelector("#l-err");
    const btn = root.querySelector("#l-btn");
    errBox.classList.add("hidden");
    btn.disabled = true;
    try {
      await signInWithEmailAndPassword(auth, root.querySelector("#l-email").value.trim(), root.querySelector("#l-pass").value);
    } catch (err) {
      errBox.textContent = mapError(err);
      errBox.classList.remove("hidden");
      btn.disabled = false;
    }
  };
}

function renderRegister(root) {
  const buildOpts = (years) =>
    years.length > 0
      ? years.map((y) => `<option value="${esc(y.id)}">${esc(pick(y, "name"))}</option>`).join("")
      : `<option value="year_1">${esc(t("defaultYear"))}</option>`;

  root.innerHTML = splitAuthLayout(t("registerTitle"), t("registerSub"), `
    <form id="reg-form" novalidate>
      <div class="form-group"><label class="form-label">${esc(t("fullName"))}</label><input id="r-name" class="form-control" required minlength="3" /></div>
      <div class="form-group"><label class="form-label">${esc(t("email"))}</label><input id="r-email" type="email" class="form-control" required /></div>
      <div class="form-group">
        <label class="form-label">${esc(t("academicYear"))}</label>
        <select id="r-year" class="form-control" required><option value="">${esc(t("selectYear"))}</option>${buildOpts([])}</select>
        <span class="form-hint" id="r-hint">${esc(t("noYearsHint"))}</span>
      </div>
      <div class="grid grid-cols-2">
        <div class="form-group"><label class="form-label">${esc(t("studentId"))}</label><input id="r-sid" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(t("phone"))}</label><input id="r-phone" type="tel" class="form-control" /></div>
      </div>
      <div class="grid grid-cols-2">
        <div class="form-group"><label class="form-label">${esc(t("password"))}</label><input id="r-pass" type="password" class="form-control" required minlength="6" /></div>
        <div class="form-group"><label class="form-label">${esc(t("confirmPassword"))}</label><input id="r-pass2" type="password" class="form-control" required minlength="6" /></div>
      </div>
      <div id="r-err" class="alert alert-danger hidden"></div>
      <button type="submit" id="r-btn" class="btn btn-primary btn-block">${esc(t("registerBtn"))}</button>
      <p class="text-sm text-muted mt-4" style="text-align:center;">${esc(t("haveAccount"))} <a href="#/login" class="fw-bold">${esc(t("loginNow"))}</a></p>
    </form>`);
  bindThemeLang(root);

  getDocs(collection(db, "academicYears")).then((snap) => {
    const years = sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((y) => y.isActive !== false));
    const sel = root.querySelector("#r-year");
    if (!sel || years.length === 0) return;
    sel.innerHTML = `<option value="">${esc(t("selectYear"))}</option>${buildOpts(years)}`;
    root.querySelector("#r-hint")?.classList.add("hidden");
  }).catch(() => null);

  root.querySelector("#reg-form").onsubmit = async (e) => {
    e.preventDefault();
    const errBox = root.querySelector("#r-err");
    const btn = root.querySelector("#r-btn");
    const showErr = (m) => { errBox.textContent = m; errBox.classList.remove("hidden"); };
    errBox.classList.add("hidden");

    const fullName = root.querySelector("#r-name").value.trim();
    const email = root.querySelector("#r-email").value.trim();
    const academicYearId = root.querySelector("#r-year").value;
    const studentIdNumber = root.querySelector("#r-sid").value.trim() || null;
    const phone = root.querySelector("#r-phone").value.trim() || null;
    const password = root.querySelector("#r-pass").value;
    const pass2 = root.querySelector("#r-pass2").value;

    if (fullName.length < 3) return showErr(state.lang === "ar" ? "الاسم الكامل 3 أحرف على الأقل." : "Full name min 3 characters.");
    if (!academicYearId) return showErr(t("selectYear"));
    if (password.length < 6) return showErr(state.lang === "ar" ? "كلمة المرور 6 أحرف على الأقل." : "Password min 6 characters.");
    if (password !== pass2) return showErr(state.lang === "ar" ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");

    btn.disabled = true;
    registrationInProgress = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: fullName });
      const payload = {
        uid: cred.user.uid,
        fullName,
        email: (cred.user.email || email).toLowerCase(),
        academicYearId,
        studentIdNumber,
        phone,
        avatarUrl: null,
        role: "student",
        permissions: [],
        accountStatus: "pending",
        rejectionReason: null,
        completedLectureIds: [],
        preferences: { theme: state.theme, lang: state.lang },
        stats: { xp: 0, level: 1, completedLectures: 0, lastActivityAt: null, lastLectureTitle: null },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await setDoc(doc(db, "users", cred.user.uid), payload);
      state.user = cred.user;
      state.profile = { id: cred.user.uid, ...payload };
      toast(t("pendingTitle"), "success");
      registrationInProgress = false;
      window.location.hash = "#/pending-approval";
    } catch (err) {
      registrationInProgress = false;
      showErr(mapError(err));
      btn.disabled = false;
    }
  };
}

function renderForgot(root) {
  root.innerHTML = splitAuthLayout(t("forgotTitle"), t("forgotSub"), `
    <form id="f-form">
      <div class="form-group"><label class="form-label">${esc(t("email"))}</label><input id="f-email" type="email" class="form-control" required /></div>
      <div id="f-msg" class="hidden"></div>
      <button type="submit" class="btn btn-primary btn-block">${esc(t("sendResetBtn"))}</button>
      <p class="text-sm text-muted mt-4" style="text-align:center;"><a href="#/login" class="fw-bold">${esc(t("backToLogin"))}</a></p>
    </form>`);
  bindThemeLang(root);
  root.querySelector("#f-form").onsubmit = async (e) => {
    e.preventDefault();
    const box = root.querySelector("#f-msg");
    try {
      await sendPasswordResetEmail(auth, root.querySelector("#f-email").value.trim());
      box.className = "alert alert-success";
      box.textContent = state.lang === "ar" ? "تم إرسال رابط استعادة كلمة المرور." : "Password reset email sent.";
    } catch (err) {
      box.className = "alert alert-danger";
      box.textContent = mapError(err);
    }
  };
}

function renderStatusGate(root) {
  const status = state.profile?.accountStatus || "pending";
  const title = status === "rejected" ? t("rejectedTitle") : status === "suspended" ? t("suspendedTitle") : t("pendingTitle");
  const alertCls = status === "pending" ? "alert-warning" : "alert-danger";

  root.innerHTML = `
    <div class="auth-single">
      <div class="auth-card animate-in">
        <div class="flex-between mb-6">
          <div class="brand-lockup">
            <div class="brand-logo-mark">${ico("logo")}</div>
            <div class="brand-titles"><span class="brand-name">AKHILLA</span><span class="brand-subtitle">${esc(t("shortName"))}</span></div>
          </div>
          <div class="topbar-right">${themeLangHtml()}</div>
        </div>
        <h1 class="page-title mb-1">${esc(title)}</h1>
        <p class="page-subtitle mb-4">${esc(state.user?.email || "")}</p>
        <div class="alert ${alertCls}">
          <div>
            <div class="mb-2">${statusBadge(status)}</div>
            <p class="text-sm">${esc(t("pendingDesc"))}</p>
            ${state.profile?.rejectionReason ? `<p class="text-sm mt-2"><strong>Reason:</strong> ${esc(state.profile.rejectionReason)}</p>` : ""}
          </div>
        </div>
        <div class="stack">
          <button type="button" class="btn btn-primary btn-block" id="st-refresh">${esc(t("checkStatus"))}</button>
          <button type="button" class="btn btn-outline btn-block" id="st-logout">${ico("logout")} ${esc(t("logout"))}</button>
        </div>
      </div>
    </div>`;
  bindThemeLang(root);
  root.querySelector("#st-refresh").onclick = () => isApproved() ? renderRoute() : toast(t("stillPending"));
  root.querySelector("#st-logout").onclick = () => signOut(auth);
}

/* =========================================================
   8. Authenticated App Shell + Mobile Bottom Dock
   ========================================================= */
function renderAppShell(root, path, viewFn) {
  const p = state.profile || {};
  const xp = Number(p.stats?.xp || 0);
  const lvl = Number(p.stats?.level || 1);

  const adminLinks = isAdmin() ? `
    <div class="nav-section-label">${esc(t("adminOverview"))}</div>
    <a href="#/admin" class="nav-item ${path === "/admin" ? "active" : ""}">${ico("admin")} ${esc(t("adminOverview"))}</a>
    ${hasPerm("users.read") || hasPerm("users.approve") || hasPerm("users.manage") ? `<a href="#/admin/users" class="nav-item ${path === "/admin/users" ? "active" : ""}">${ico("users")} ${esc(t("adminUsers"))}</a>` : ""}
    ${hasPerm("academic.manage") ? `<a href="#/admin/academic" class="nav-item ${path === "/admin/academic" ? "active" : ""}">${ico("layers")} ${esc(t("adminAcademic"))}</a>` : ""}
    ${hasPerm("exams.manage") || hasPerm("academic.manage") ? `<a href="#/admin/exams" class="nav-item ${path === "/admin/exams" ? "active" : ""}">${ico("exam")} ${esc(t("adminExams"))}</a>` : ""}
    ${hasPerm("announcements.manage") ? `<a href="#/admin/announcements" class="nav-item ${path === "/admin/announcements" ? "active" : ""}">${ico("megaphone")} ${esc(t("adminAnnouncements"))}</a>` : ""}
    ${hasPerm("announcements.manage") ? `<a href="#/admin/encouragements" class="nav-item ${path === "/admin/encouragements" ? "active" : ""}">${ico("heart")} ${esc(t("adminEncouragement"))}</a>` : ""}
    ${hasPerm("audit.read") ? `<a href="#/admin/audit-logs" class="nav-item ${path === "/admin/audit-logs" ? "active" : ""}">${ico("shield")} ${esc(t("adminAudit"))}</a>` : ""}
  ` : "";

  root.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop" id="s-back"></div>
      <aside class="app-sidebar" id="sidebar">
        <div class="sidebar-brand">
          <a href="#${isAdmin() ? "/admin" : "/dashboard"}" class="brand-lockup">
            <div class="brand-logo-mark">${ico("logo")}</div>
            <div class="brand-titles"><span class="brand-name">AKHILLA</span><span class="brand-subtitle">${esc(t("shortName"))}</span></div>
          </a>
          <button type="button" class="btn btn-secondary btn-icon mobile-menu-btn" id="close-menu-btn">×</button>
        </div>

        <nav class="sidebar-nav">
          ${adminLinks}
          <div class="nav-section-label">${esc(t("dashboard"))}</div>
          <a href="#/dashboard" class="nav-item ${path === "/dashboard" ? "active" : ""}">${ico("dashboard")} ${esc(t("dashboard"))}</a>
          <a href="#/courses" class="nav-item ${path === "/courses" ? "active" : ""}">${ico("book")} ${esc(t("coursesFull"))}</a>
          <a href="#/exams" class="nav-item ${path === "/exams" ? "active" : ""}">${ico("exam")} ${esc(t("examsFull"))}</a>
          <a href="#/leaderboard" class="nav-item ${path === "/leaderboard" ? "active" : ""}">${ico("trophy")} ${esc(t("leaderboard"))}</a>
          <a href="#/family" class="nav-item ${path === "/family" ? "active" : ""}">${ico("community")} ${esc(t("family"))}</a>
          <a href="#/practical" class="nav-item ${path === "/practical" ? "active" : ""}">${ico("microscope")} ${esc(t("practical"))} <span class="nav-badge">Soon</span></a>
          <a href="#/profile" class="nav-item ${path === "/profile" ? "active" : ""}">${ico("user")} ${esc(t("profile"))}</a>
        </nav>

        <div class="sidebar-user-card">
          <a href="#/profile" class="flex-row" style="min-width:0;">
            ${renderAvatar(p, 38, "0.9rem")}
            <div style="min-width:0;">
              <div class="text-sm fw-bold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary);">${esc(p.fullName || "")}</div>
              <div class="text-xs text-muted">Lv. ${lvl} • ${xp} XP</div>
            </div>
          </a>
          <button type="button" class="btn btn-danger btn-icon" id="logout-btn" title="${esc(t("logout"))}">${ico("logout", "ico-sm")}</button>
        </div>
      </aside>

      <div class="app-main-wrap">
        <header class="app-topbar">
          <div class="topbar-left">
            <button type="button" class="btn btn-secondary btn-icon mobile-menu-btn" id="menu-btn">${ico("menu")}</button>
            <span class="text-xs fw-bold text-muted">${esc(t("faculty"))}</span>
          </div>
          <div class="topbar-right">
            ${streakPillHtml(p.stats)}
            <a href="#/leaderboard" class="xp-pill-live" title="لائحة الشرف">${ico("zap", "ico-sm")} Lv.${lvl} • ${xp} XP</a>
            <button type="button" class="btn btn-secondary btn-icon inbox-btn" data-inbox-btn aria-label="رسائل التشجيع" title="رسائل التشجيع">${ico("bell")}<span class="inbox-badge hidden" data-inbox-badge></span></button>
            ${themeLangHtml()}
            <a href="#/profile" title="${esc(t("profile"))}" style="display:inline-flex;">${renderAvatar(p, 34, "0.82rem")}</a>
          </div>
        </header>
        <main class="page-content animate-in" id="page-content"><div class="loading-screen"><div class="mascot-bob">${mascot("happy", 92)}</div><div class="loading-dots"><span></span><span></span><span></span></div></div></main>
      </div>

      <nav class="mobile-dock" aria-label="Quick Navigation">
        <a href="#/dashboard" class="dock-item ${path === "/dashboard" ? "active" : ""}">${ico("dashboard")}<span>${esc(t("dashboard"))}</span></a>
        <a href="#/courses" class="dock-item ${path === "/courses" ? "active" : ""}">${ico("book")}<span>${esc(t("courses"))}</span></a>
        <a href="#/exams" class="dock-item ${path === "/exams" ? "active" : ""}">${ico("exam")}<span>${esc(t("exams"))}</span></a>
        <a href="#/leaderboard" class="dock-item ${path === "/leaderboard" ? "active" : ""}">${ico("trophy")}<span>الشرف</span></a>
        <a href="#/family" class="dock-item ${path === "/family" ? "active" : ""}">${ico("community")}<span>العائلة</span></a>
      </nav>
    </div>`;

  bindThemeLang(root);
  root.querySelector("[data-inbox-btn]")?.addEventListener("click", openInboxModal);
  updateInboxBadge();
  const toggleDrawer = (open) => {
    root.querySelector("#sidebar")?.classList.toggle("open", open);
    root.querySelector("#s-back")?.classList.toggle("open", open);
  };
  root.querySelector("#menu-btn").onclick = () => toggleDrawer(true);
  root.querySelector("#close-menu-btn").onclick = () => toggleDrawer(false);
  root.querySelector("#s-back").onclick = () => toggleDrawer(false);
  root.querySelectorAll("#sidebar a").forEach((l) => l.addEventListener("click", () => toggleDrawer(false)));
  root.querySelector("#logout-btn").onclick = () => signOut(auth);

  viewFn(document.getElementById("page-content"));
}

/* =========================================================
   9. Student Bento Dashboard
   ========================================================= */
async function renderStudentDash(container) {
  const p = state.profile;
  const [yearsSnap, subjSnap, lecsSnap, annSnap, examsSnap] = await Promise.all([
    getDocs(collection(db, "academicYears")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "lectures")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "announcements")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "exams")).catch(() => ({ docs: [] }))
  ]);

  const years = sortByOrder(yearsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  const allSubjects = sortByOrder(subjSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((s) => s.isActive !== false));
  const subjects = p.academicYearId ? allSubjects.filter((s) => s.academicYearId === p.academicYearId) : allSubjects;
  const subIds = new Set(subjects.map((s) => s.id));
  const lectures = lecsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((l) => l.isActive !== false && subIds.has(l.subjectId));

  const announcements = annSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((a) => a.isActive !== false)
    .sort((a, b) => toMillis(b.publishedAt) - toMillis(a.publishedAt))
    .slice(0, 4);

  const exams = examsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((ex) => ex.isPublished === true)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    .slice(0, 4);

  const yr = years.find((y) => y.id === p.academicYearId);
  const completedIds = Array.isArray(p.completedLectureIds) ? p.completedLectureIds : [];
  const totalLec = lectures.length;
  const doneLec = lectures.filter((l) => completedIds.includes(l.id)).length;
  const pct = totalLec > 0 ? Math.min(100, Math.round((doneLec / totalLec) * 100)) : 0;

  const xp = Number(p.stats?.xp || 0);
  const lvl = Number(p.stats?.level || 1);
  const xpInLevel = xp % 200;
  const lvlPct = Math.round((xpInLevel / 200) * 100);

  const streakNow = activeStreak(p.stats);
  const doneToday = p.stats?.streakLastDay === dayKey();
  const nextLec = sortByOrder(lectures).find((l) => !completedIds.includes(l.id));
  const sayMsg = streakNow === 0
    ? "ابدأ مذاكرة النهارده وولّع الستريك! 🔥"
    : doneToday
      ? `برافو يا دكتور! خلصت هدف النهارده — ${streakNow} ${streakNow === 1 ? "يوم" : "أيام"} متواصلة 💪`
      : `ستريك ${streakNow} ${streakNow === 1 ? "يوم" : "أيام"} في خطر! ذاكر محاضرة النهارده وحافظ عليه.`;
  const sayMood = streakNow > 0 && !doneToday ? "think" : doneToday ? "cheer" : "happy";

  container.innerHTML = `
    <section class="hero-banner">
      <div class="hero-orb"></div>
      <div class="flex-row" style="flex:1;min-width:260px;align-items:flex-start;">
        <a href="#/profile" title="تغيير الصورة الشخصية">${renderAvatar(p, 64, "1.35rem")}</a>
        <div>
          <div class="flex-row flex-wrap mb-2">
            ${roleBadge(p.role)}
            <span class="badge badge-cyan">${esc(yr ? pick(yr, "name") : p.academicYearId)}</span>
          </div>
          <h1 class="page-title">${esc(t("welcome"))} ${esc(p.fullName)}</h1>
          <p class="page-subtitle">${esc(t("tagline"))}</p>
          <div class="flex-row flex-wrap mt-4">
            <a href="#/courses" class="btn btn-primary btn-sm">${ico("book", "ico-sm")} ${esc(t("coursesFull"))}</a>
            <a href="#/exams" class="btn btn-outline btn-sm">${ico("exam", "ico-sm")} ${esc(t("examsFull"))}</a>
            <a href="#/leaderboard" class="btn btn-secondary btn-sm">${ico("trophy", "ico-sm")} ${esc(t("leaderboard"))}</a>
          </div>
        </div>
      </div>

      <div class="flex-row flex-wrap">
        <div class="card" style="display:flex;align-items:center;gap:14px;padding:1rem 1.25rem;">
          ${progressRing(pct, 66, 6)}
          <div>
            <span class="text-xs text-muted fw-bold">${esc(t("progress"))}</span>
            <div class="fw-extrabold" style="font-size:1.1rem;">${doneLec} / ${totalLec} ${esc(t("lecture"))}</div>
          </div>
        </div>
        <div class="card" style="min-width:175px;padding:1rem 1.25rem;">
          <div class="flex-between mb-1">
            <span class="badge badge-gold">${ico("award", "ico-sm")} Lv. ${lvl}</span>
            <span class="text-xs fw-bold text-gold">${xp} XP</span>
          </div>
          <div class="progress-track mt-2 mb-1"><div class="progress-fill" style="width:${lvlPct}%"></div></div>
          <span class="text-xs text-muted">${200 - xpInLevel} XP للمستوى ${lvl + 1}</span>
        </div>
      </div>
    </section>

    <section class="card streak-card">
      <div class="streak-left">
        <div class="streak-main">
          <div class="streak-flame ${streakNow > 0 ? "" : "cold"}">🔥</div>
          <div>
            <div class="streak-num">${streakNow}</div>
            <div class="streak-label">${streakNow === 1 ? "يوم متواصل" : "أيام متواصلة"}${Number(p.stats?.bestStreak || 0) > 0 ? ` • أفضل ستريك ${Number(p.stats.bestStreak)}` : ""}</div>
          </div>
        </div>
        <div class="week-strip">${weekStripHtml(p.stats)}</div>
      </div>
      <div class="streak-right">
        <div class="mascot-say">
          <div class="mascot-bob">${mascot(sayMood, 92)}</div>
          <div class="speech">${esc(sayMsg)}</div>
        </div>
        ${nextLec ? `<a href="#/courses/${encodeURIComponent(nextLec.subjectId)}" class="btn btn-primary btn-block">${ico("play", "ico-sm")} كمّل من حيث وقفت: ${esc(pick(nextLec, "title"))}</a>` : `<a href="#/courses" class="btn btn-primary btn-block">${ico("book", "ico-sm")} ${esc(t("coursesFull"))}</a>`}
      </div>
    </section>

    <section class="bento">
      <div class="card stat-card">
        <div>
          <span class="text-xs text-muted fw-bold">${esc(t("courses"))}</span>
          <div class="stat-value">${subjects.length}</div>
        </div>
        <div class="stat-icon">${ico("book", "ico-lg")}</div>
      </div>
      <div class="card stat-card">
        <div>
          <span class="text-xs text-muted fw-bold">${esc(t("availableExams"))}</span>
          <div class="stat-value text-indigo">${exams.length}</div>
        </div>
        <div class="stat-icon" style="background:var(--accent-indigo-soft);color:var(--accent-indigo);">${ico("exam", "ico-lg")}</div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;justify-content:center;">
        <span class="text-xs text-muted fw-bold mb-1">${esc(t("lastActivity"))}</span>
        <div class="text-sm fw-bold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${p.stats?.lastLectureTitle ? esc(p.stats.lastLectureTitle) : esc(t("noActivity"))}
        </div>
        ${p.stats?.lastActivityAt ? `<span class="text-xs text-muted mt-1">${fmtDate(p.stats.lastActivityAt)}</span>` : ""}
      </div>
    </section>

    <section class="dashboard-split">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${ico("exam")} ${esc(t("availableExams"))}</h2>
          <a href="#/exams" class="text-xs fw-bold">${esc(t("all"))} →</a>
        </div>
        ${exams.length === 0 ? `<div class="empty-state">${esc(t("noExams"))}</div>` : `
          <div class="stack">
            ${exams.map((ex) => {
              const sub = allSubjects.find((s) => s.id === ex.subjectId);
              const qCount = getExamStats(ex).itemCount;
              return `
                <div class="resource-item">
                  <div>
                    <div class="flex-row flex-wrap mb-1">
                      ${sub ? `<span class="badge badge-info mono">${esc(sub.code)}</span>` : ""}
                      <span class="badge badge-gold">${qCount} ${esc(t("questionsCount"))}</span>
                    </div>
                    <strong class="text-sm">${esc(pick(ex, "title"))}</strong>
                  </div>
                  <a href="#/exams/${encodeURIComponent(ex.id)}" class="btn btn-primary btn-sm">${ico("play", "ico-sm")} ${esc(t("startExam"))}</a>
                </div>`;
            }).join("")}
          </div>`}
      </div>

      <div class="card">
        <div class="card-header"><h2 class="card-title">${ico("megaphone")} ${esc(t("announcements"))}</h2></div>
        ${announcements.length === 0 ? `<div class="empty-state">${esc(t("noAnnouncements"))}</div>` : `
          <div class="stack">
            ${announcements.map((a) => `
              <div class="card" style="background:var(--bg-canvas);padding:var(--space-4);">
                <strong class="text-sm">${esc(pick(a, "title"))}</strong>
                <p class="text-xs mt-1">${esc(pick(a, "body"))}</p>
                <span class="text-xs text-muted mt-2" style="display:block;">${fmtDate(a.publishedAt)}</span>
              </div>`).join("")}
          </div>`}
      </div>
    </section>`;
}

/* =========================================================
   10. Honor Roll Leaderboard (#/leaderboard)
   ========================================================= */
async function renderLeaderboard(container) {
  const [usersSnap, yearsSnap] = await Promise.all([
    getDocs(collection(db, "users")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "academicYears")).catch(() => ({ docs: [] }))
  ]);

  const years = yearsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const ranked = usersSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((u) => u.accountStatus === "approved")
    .sort((a, b) => {
      const xpDiff = Number(b.stats?.xp || 0) - Number(a.stats?.xp || 0);
      if (xpDiff !== 0) return xpDiff;
      return Number(b.stats?.completedLectures || 0) - Number(a.stats?.completedLectures || 0);
    });

  const myIndex = ranked.findIndex((u) => u.id === state.user.uid);
  const myRank = myIndex >= 0 ? myIndex + 1 : "—";
  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  const podiumOrder = [
    top3[1] ? { user: top3[1], rank: 2 } : null,
    top3[0] ? { user: top3[0], rank: 1 } : null,
    top3[2] ? { user: top3[2], rank: 3 } : null
  ].filter(Boolean);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ico("trophy", "ico-lg")} ${esc(t("leaderboard"))}</h1>
        <p class="page-subtitle">أوائل الدفعة والأكثر تفاعلاً وإنجازًا حسب نقاط الـ XP</p>
      </div>
      <div class="card" style="padding:0.75rem 1.25rem;border-color:var(--border-strong);">
        <span class="text-xs text-muted fw-bold">ترتيبك الحالي:</span>
        <strong class="text-gold" style="font-size:1.1rem;margin-inline-start:6px;">#${myRank}</strong>
        <span class="text-xs text-muted">من ${ranked.length}</span>
      </div>
    </div>

    ${podiumOrder.length > 0 ? `
      <div class="podium-grid">
        ${podiumOrder.map(({ user, rank }) => {
          const yr = years.find((y) => y.id === user.academicYearId);
          const xp = Number(user.stats?.xp || 0);
          const lvl = Number(user.stats?.level || 1);
          const isMe = user.id === state.user.uid;
          return `
            <div class="podium-card podium-${rank}">
              <div style="display:flex;justify-content:center;">
                ${renderAvatar(user, rank === 1 ? 84 : 68, rank === 1 ? "1.6rem" : "1.3rem")}
              </div>
              <div class="rank-medal medal-${rank}">#${rank}</div>
              <h3 class="mb-1">${esc(user.fullName)} ${isMe ? `<span class="badge badge-info">أنت</span>` : ""}</h3>
              <p class="text-xs text-muted mb-3">${esc(yr ? pick(yr, "name") : user.academicYearId || "")}</p>
              <div class="flex-row" style="justify-content:center;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-gold">${ico("zap", "ico-sm")} ${xp} XP</span>
                <span class="badge badge-neutral">Lv. ${lvl}</span>
              </div>
            </div>`;
        }).join("")}
      </div>` : ""}

    ${rest.length > 0 ? `
      <div class="card" style="padding:0;">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:70px;">الترتيب</th>
                <th>العضو</th>
                <th>الفرقة</th>
                <th>المحاضرات المنجزة</th>
                <th>المستوى</th>
                <th>النقاط (XP)</th>
              </tr>
            </thead>
            <tbody>
              ${rest.map((u, idx) => {
                const rank = idx + 4;
                const yr = years.find((y) => y.id === u.academicYearId);
                const isMe = u.id === state.user.uid;
                return `
                  <tr style="${isMe ? "background:var(--brand-primary-soft);" : ""}">
                    <td><span class="badge badge-neutral mono">#${rank}</span></td>
                    <td>
                      <div class="flex-row">
                        ${renderAvatar(u, 36, "0.85rem")}
                        <div>
                          <strong>${esc(u.fullName)}</strong>
                          ${isMe ? `<span class="badge badge-success" style="margin-inline-start:6px;">أنت</span>` : ""}
                        </div>
                      </div>
                    </td>
                    <td class="text-xs text-muted">${esc(yr ? pick(yr, "name") : u.academicYearId || "—")}</td>
                    <td class="fw-bold">${Number(u.stats?.completedLectures || 0)}</td>
                    <td><span class="badge badge-indigo">Lv. ${Number(u.stats?.level || 1)}</span></td>
                    <td><span class="badge badge-gold">${ico("zap", "ico-sm")} ${Number(u.stats?.xp || 0)} XP</span></td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>` : ranked.length === 0 ? `<div class="empty-state">${esc(t("noData"))}</div>` : ""}`;
}

/* =========================================================
   11. Akhilla Family Directory (#/family)
   ========================================================= */
async function renderFamily(container) {
  const [usersSnap, yearsSnap] = await Promise.all([
    getDocs(collection(db, "users")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "academicYears")).catch(() => ({ docs: [] }))
  ]);

  const years = yearsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const members = usersSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((u) => u.accountStatus === "approved")
    .sort((a, b) => Number(b.stats?.xp || 0) - Number(a.stats?.xp || 0));

  let roleFilter = "all";
  let searchQuery = "";

  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    const list = members.filter((m) => {
      if (roleFilter === "students" && m.role !== "student") return false;
      if (roleFilter === "staff" && m.role === "student") return false;
      if (q && !(m.fullName || "").toLowerCase().includes(q) && !(m.studentIdNumber || "").toLowerCase().includes(q)) return false;
      return true;
    });

    const gridEl = document.getElementById("family-grid-wrap");
    if (!gridEl) return;

    if (list.length === 0) {
      gridEl.innerHTML = `<div class="empty-state">لا يوجد أعضاء مطابقون لبحثك.</div>`;
      return;
    }

    gridEl.innerHTML = `
      <div class="grid grid-cols-4">
        ${list.map((m) => {
          const yr = years.find((y) => y.id === m.academicYearId);
          const isMe = m.id === state.user.uid;
          return `
            <div class="card card-hover member-card" style="${isMe ? "border-color:var(--border-strong);" : ""}">
              <div style="width:100%;">
                <div style="display:flex;justify-content:center;margin-bottom:12px;">
                  ${renderAvatar(m, 68, "1.35rem")}
                </div>
                <h3 class="text-sm mb-1">${esc(m.fullName)} ${isMe ? `<span class="badge badge-success">أنت</span>` : ""}</h3>
                <div class="mb-2">${roleBadge(m.role)}</div>
                <p class="text-xs text-muted mb-3">${esc(yr ? pick(yr, "name") : m.academicYearId || "")}</p>
              </div>
              <div class="flex-row flex-wrap" style="justify-content:center;gap:6px;width:100%;padding-top:10px;border-top:1px solid var(--border-subtle);">
                <span class="badge badge-gold">${ico("zap", "ico-sm")} ${Number(m.stats?.xp || 0)} XP</span>
                <span class="badge badge-neutral">Lv. ${Number(m.stats?.level || 1)}</span>
                <span class="badge badge-info">${Number(m.stats?.completedLectures || 0)} محاضرة</span>
              </div>
            </div>`;
        }).join("")}
      </div>`;
  }

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ico("community", "ico-lg")} ${esc(t("family"))}</h1>
        <p class="page-subtitle">جميع أعضاء منصة الأخلّاء المعتمدين (${members.length} عضو)</p>
      </div>
      <div class="pill-tabs" id="fam-tabs">
        <button type="button" class="pill-tab active" data-frole="all">الكل (${members.length})</button>
        <button type="button" class="pill-tab" data-frole="students">الطلاب (${members.filter((m) => m.role === "student").length})</button>
        <button type="button" class="pill-tab" data-frole="staff">الإدارة والمساهمون (${members.filter((m) => m.role !== "student").length})</button>
      </div>
    </div>

    <div class="card mb-6" style="padding:var(--space-4);">
      <input id="fam-search" class="form-control" placeholder="ابحث بالاسم أو الرقم الجامعي..." />
    </div>

    <div id="family-grid-wrap"></div>`;

  renderGrid();

  container.querySelector("#fam-search").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  container.querySelectorAll("[data-frole]").forEach((btn) => {
    btn.onclick = () => {
      roleFilter = btn.dataset.frole;
      container.querySelectorAll("[data-frole]").forEach((b) => b.classList.toggle("active", b === btn));
      renderGrid();
    };
  });
}

/* =========================================================
   12. Subjects & Multi-Resource Lectures
   ========================================================= */
async function renderCourses(container, filterMode = "my") {
  const [subjSnap, lecsSnap, examsSnap] = await Promise.all([
    getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "lectures")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "exams")).catch(() => ({ docs: [] }))
  ]);

  const subjects = sortByOrder(subjSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((s) => s.isActive !== false));
  const lectures = lecsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((l) => l.isActive !== false);
  const exams = examsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((ex) => ex.isPublished === true);
  const completedIds = Array.isArray(state.profile?.completedLectureIds) ? state.profile.completedLectureIds : [];

  const yearId = state.profile?.academicYearId || "";
  const list = filterMode === "all" || !yearId ? subjects : subjects.filter((s) => s.academicYearId === yearId);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${esc(t("coursesFull"))}</h1>
        <p class="page-subtitle">${esc(t("faculty"))}</p>
      </div>
      ${subjects.length > list.length || filterMode === "all" ? `
        <div class="pill-tabs">
          <button type="button" class="pill-tab ${filterMode === "my" ? "active" : ""}" id="f-my">مواد فرقتي</button>
          <button type="button" class="pill-tab ${filterMode === "all" ? "active" : ""}" id="f-all">${esc(t("all"))}</button>
        </div>` : ""}
    </div>

    ${list.length === 0 ? `<div class="empty-state">${esc(t("noData"))}</div>` : `
      <div class="grid grid-cols-3">
        ${list.map((s, idx) => {
          const subLecs = lectures.filter((l) => l.subjectId === s.id);
          const subExams = exams.filter((ex) => ex.subjectId === s.id);
          const doneCount = subLecs.filter((l) => completedIds.includes(l.id)).length;
          const pct = subLecs.length > 0 ? Math.round((doneCount / subLecs.length) * 100) : 0;

          return `
            <a href="#/courses/${encodeURIComponent(s.id)}" class="card card-hover course-card">
              <div class="course-cover course-theme-${idx % 6}">
                <div class="flex-between" style="position:relative;z-index:1;">
                  <span class="badge badge-glass mono">${esc(s.code)}</span>
                  <div class="flex-row" style="gap:6px;">
                    <span class="badge badge-glass">${subLecs.length} ${esc(t("lecture"))}</span>
                    ${subExams.length > 0 ? `<span class="badge badge-glass">${subExams.length} اختبار</span>` : ""}
                  </div>
                </div>
                <div style="position:relative;z-index:1;display:flex;justify-content:flex-end;">
                  ${ico("book", "ico-lg")}
                </div>
              </div>

              <div class="course-body">
                <div>
                  <h3 class="mb-1">${esc(pick(s, "name"))}</h3>
                  <p class="text-xs text-muted mb-4">${esc(pick(s, "description") || t("faculty"))}</p>
                </div>
                <div>
                  <div class="flex-between text-xs mb-1">
                    <span class="text-muted">${doneCount} / ${subLecs.length} ${esc(t("lecture"))}</span>
                    <span class="fw-extrabold text-primary-brand">${pct}%</span>
                  </div>
                  <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <span class="btn btn-outline btn-sm btn-block">${esc(t("openSubject"))} →</span>
                </div>
              </div>
            </a>`;
        }).join("")}
      </div>`}`;

  container.querySelector("#f-my")?.addEventListener("click", () => renderCourses(container, "my"));
  container.querySelector("#f-all")?.addEventListener("click", () => renderCourses(container, "all"));
}

async function toggleLectureComplete(lecture) {
  if (!state.user || !state.profile) return;
  const currentIds = Array.isArray(state.profile.completedLectureIds) ? [...state.profile.completedLectureIds] : [];
  const exists = currentIds.includes(lecture.id);
  const nextIds = exists ? currentIds.filter((id) => id !== lecture.id) : [...currentIds, lecture.id];
  const currentXp = Number(state.profile.stats?.xp || 0);
  const nextXp = Math.max(0, exists ? currentXp - 50 : currentXp + 50);
  const nextLevel = Math.floor(nextXp / 200) + 1;
  const lecTitle = pick(lecture, "title");

  const prevLevel = Number(state.profile.stats?.level || 1);
  const streakUp = exists ? null : computeStreakUpdate(state.profile.stats);

  state.profile = {
    ...state.profile,
    completedLectureIds: nextIds,
    stats: {
      ...(state.profile.stats || {}),
      completedLectures: nextIds.length,
      xp: nextXp,
      level: nextLevel,
      lastLectureTitle: lecTitle,
      ...(streakUp || {})
    }
  };

  const lectureUpdates = {
    completedLectureIds: nextIds,
    "stats.completedLectures": nextIds.length,
    "stats.xp": nextXp,
    "stats.level": nextLevel,
    "stats.lastActivityAt": serverTimestamp(),
    "stats.lastLectureTitle": lecTitle,
    updatedAt: serverTimestamp()
  };
  if (streakUp) {
    lectureUpdates["stats.streak"] = streakUp.streak;
    lectureUpdates["stats.streakLastDay"] = streakUp.streakLastDay;
    lectureUpdates["stats.bestStreak"] = streakUp.bestStreak;
    lectureUpdates["stats.activeDays"] = streakUp.activeDays;
  }
  await updateDoc(doc(db, "users", state.user.uid), lectureUpdates);

  toast(exists ? t("lectureUnmarkedToast") : t("lectureCompletedToast"), exists ? "info" : "success");
  if (!exists) {
    xpPop(50);
    launchConfetti(70, 1900);
    if (streakUp && streakUp.streak > 1) setTimeout(() => toast(`🔥 ستريك ${streakUp.streak} أيام متواصلة — كمّل!`, "success"), 500);
    if (nextLevel > prevLevel) setTimeout(() => showLevelUp(nextLevel), 900);
  }
}

async function renderSubjectDetail(container, subjectId) {
  const [subSnap, lecsSnap, examsSnap] = await Promise.all([
    getDoc(doc(db, "subjects", subjectId)).catch(() => null),
    getDocs(query(collection(db, "lectures"), where("subjectId", "==", subjectId))).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "exams"), where("subjectId", "==", subjectId))).catch(() => ({ docs: [] }))
  ]);

  if (!subSnap || !subSnap.exists()) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">${esc(t("noData"))}</p><a href="#/courses" class="btn btn-primary">${esc(t("backToCourses"))}</a></div>`;
    return;
  }

  const subject = { id: subSnap.id, ...subSnap.data() };
  const lectures = sortByOrder(lecsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((l) => l.isActive !== false));
  const exams = examsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((ex) => ex.isPublished === true);
  const completedIds = Array.isArray(state.profile?.completedLectureIds) ? state.profile.completedLectureIds : [];
  const doneCount = lectures.filter((l) => completedIds.includes(l.id)).length;
  const pct = lectures.length > 0 ? Math.round((doneCount / lectures.length) * 100) : 0;

  const PATH_OFFSETS = [0, 44, 74, 44, 0, -44, -74, -44];
  const firstTodoIdx = lectures.findIndex((l) => !completedIds.includes(l.id));
  const pathHtml = lectures.length === 0 ? "" : `
    <section class="path-map">
      <div class="path-map-head">
        <span class="badge badge-indigo">${ico("layers", "ico-sm")} مسار المادة</span>
        <span class="text-xs text-muted fw-bold">${doneCount} / ${lectures.length}</span>
      </div>
      ${lectures.map((lec, i) => {
        const isDone = completedIds.includes(lec.id);
        const isCurrent = i === firstTodoIdx;
        const cls = isDone ? "done" : isCurrent ? "current" : "todo";
        return `
          <button type="button" class="path-node ${cls}" style="--x:${PATH_OFFSETS[i % PATH_OFFSETS.length]}px" data-path-lec="${esc(lec.id)}">
            ${isCurrent ? `<span class="path-start">ابدأ</span>` : ""}
            <span class="path-btn">${isDone ? ico("check", "ico-lg") : Number(lec.order || i + 1)}</span>
            <span class="path-label">${esc(pick(lec, "title"))}</span>
          </button>`;
      }).join("")}
      ${exams.length > 0 ? `
        <a href="#/exams" class="path-node path-final" style="--x:${PATH_OFFSETS[lectures.length % PATH_OFFSETS.length]}px">
          <span class="path-btn">🏆</span>
          <span class="path-label">اختبارات المادة (${exams.length})</span>
        </a>` : ""}
    </section>`;

  container.innerHTML = `
    <div class="flex-between mb-4">
      <a href="#/courses" class="btn btn-secondary btn-sm">← ${esc(t("backToCourses"))}</a>
      ${exams.length > 0 ? `<a href="#/exams" class="btn btn-outline btn-sm">${ico("exam", "ico-sm")} اختبارات المادة (${exams.length})</a>` : ""}
    </div>

    <section class="hero-banner">
      <div style="flex:1;min-width:250px;">
        <div class="flex-row mb-2">
          <span class="badge badge-info mono">${esc(subject.code)}</span>
          <span class="badge badge-gold">${doneCount} / ${lectures.length} ${esc(t("lecture"))}</span>
        </div>
        <h1 class="page-title">${esc(pick(subject, "name"))}</h1>
        ${pick(subject, "description") ? `<p class="page-subtitle">${esc(pick(subject, "description"))}</p>` : ""}
      </div>
      ${progressRing(pct, 76, 7)}
    </section>

    ${pathHtml}

    <div class="page-header"><h2 class="card-title">${ico("layers")} ${esc(t("lectures"))} (${lectures.length})</h2></div>

    ${lectures.length === 0 ? `<div class="empty-state">${esc(t("noLectures"))}</div>` : `
      <div class="stack">
        ${lectures.map((lec, idx) => {
          const isDone = completedIds.includes(lec.id);
          const resources = getLectureResources(lec);
          const summary = pick(lec, "summary");
          return `
            <div class="card" id="lec-card-${esc(lec.id)}" style="${isDone ? "border-color:var(--border-strong);" : ""}">
              <div class="flex-between mb-3">
                <div class="flex-row" style="align-items:flex-start;">
                  <div class="stat-icon">${Number(lec.order || idx + 1)}</div>
                  <div>
                    <div class="flex-row flex-wrap">
                      <h3>${esc(pick(lec, "title"))}</h3>
                      ${isDone ? `<span class="badge badge-success">${ico("check", "ico-sm")} ${esc(t("completedBtn"))}</span>` : ""}
                      <span class="badge badge-neutral">${resources.length} مرفقات</span>
                    </div>
                    ${summary ? `<p class="text-sm mt-2" style="white-space:pre-line;">${esc(summary)}</p>` : ""}
                  </div>
                </div>
                <button type="button" class="btn ${isDone ? "btn-success" : "btn-primary"} btn-sm" data-toggle-lec="${esc(lec.id)}">
                  ${isDone ? `${ico("check", "ico-sm")} ${esc(t("completedBtn"))}` : esc(t("markCompleteBtn"))}
                </button>
              </div>

              <div id="player-box-${esc(lec.id)}" class="hidden"></div>

              ${resources.length > 0 ? `
                <div class="stack mt-3">
                  ${resources.map((res) => {
                    const meta = RESOURCE_TYPES[res.type] || RESOURCE_TYPES.link;
                    const embedUrl = getEmbedUrl(res.url);
                    return `
                      <div class="resource-item">
                        <div class="flex-row flex-wrap">
                          <span class="badge ${meta.badge}">${ico(meta.icon, "ico-sm")} ${esc(state.lang === "ar" ? meta.ar : meta.en)}</span>
                          <strong class="text-sm">${esc(res.title || (state.lang === "ar" ? meta.ar : meta.en))}</strong>
                        </div>
                        <div class="flex-row">
                          ${embedUrl ? `<button type="button" class="btn btn-primary btn-sm" data-play-lec="${esc(lec.id)}" data-embed="${esc(embedUrl)}" data-rtitle="${esc(res.title || "")}">${ico("play", "ico-sm")} ${esc(t("playInline"))}</button>` : ""}
                          <a href="${esc(safeUrl(res.url))}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${ico("link", "ico-sm")} ${esc(t("openExternal"))}</a>
                        </div>
                      </div>`;
                  }).join("")}
                </div>` : ""}
            </div>`;
        }).join("")}
      </div>`}`;

  container.querySelectorAll("[data-path-lec]").forEach((btn) => {
    btn.onclick = () => {
      const card = document.getElementById(`lec-card-${btn.dataset.pathLec}`);
      if (!card) return;
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.remove("flash-highlight");
      void card.offsetWidth;
      card.classList.add("flash-highlight");
    };
  });

  container.querySelectorAll("[data-play-lec]").forEach((btn) => {
    btn.onclick = () => {
      const box = document.getElementById(`player-box-${btn.dataset.playLec}`);
      if (!box) return;
      box.classList.remove("hidden");
      box.innerHTML = `
        <div class="cinema-card animate-in">
          <div class="flex-between mb-3">
            <span class="badge badge-indigo">${ico("video", "ico-sm")} ${esc(btn.dataset.rtitle || "Cinema Study Player")}</span>
            <button type="button" class="btn btn-danger btn-sm" id="close-pl-${btn.dataset.playLec}">✕ ${esc(t("closePlayer"))}</button>
          </div>
          <div class="media-player-wrap">
            <iframe src="${esc(btn.dataset.embed)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        </div>`;
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      box.querySelector(`#close-pl-${btn.dataset.playLec}`).onclick = () => {
        box.innerHTML = "";
        box.classList.add("hidden");
      };
    };
  });

  container.querySelectorAll("[data-toggle-lec]").forEach((btn) => {
    btn.onclick = async () => {
      const lec = lectures.find((x) => x.id === btn.dataset.toggleLec);
      if (!lec) return;
      btn.disabled = true;
      try {
        await toggleLectureComplete(lec);
        renderSubjectDetail(container, subjectId);
      } catch (err) {
        toast(mapError(err), "error");
        btn.disabled = false;
      }
    };
  });
}

/* =========================================================
   13. Interactive Exams, AI Essay Grader & Keyboard Runner
   ========================================================= */
async function loadAiConfig() {
  try {
    const snap = await getDoc(doc(db, "appSettings", "ai"));
    if (snap.exists()) {
      return { ...DEFAULT_AI_CONFIG, ...snap.data() };
    }
  } catch {
    // Fallback to local cache or default config when Firestore doc/rules aren't deployed yet
  }
  try {
    const localRaw = localStorage.getItem("akhilla_ai_cfg");
    if (localRaw) {
      return { ...DEFAULT_AI_CONFIG, ...JSON.parse(localRaw) };
    }
  } catch {}
  return { ...DEFAULT_AI_CONFIG };
}

async function callSingleAiProvider(providerName, promptText, cfg, signal) {
  if (providerName === "gemini_studio") {
    if (!cfg.geminiKey) throw new Error("لم يتم إدخال مفتاح Google AI Studio (Gemini API Key)");
    const primaryModel = cfg.model || "gemini-2.5-flash";
    const staticCandidates = [...new Set([primaryModel, "gemini-2.5-flash", "gemini-3.5-flash", "gemini-flash-latest", "gemini-2.5-flash-lite"])];

    const tryGeminiModel = async (modelName) => {
      const cleanName = String(modelName).replace(/^models\//, "");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanName)}:generateContent?key=${encodeURIComponent(cfg.geminiKey)}`,
        {
          method: "POST",
          signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: promptText }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
          })
        }
      );
      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        return { ok: true, rawText, modelUsed: cleanName };
      }
      const errTxt = await res.text().catch(() => "");
      return { ok: false, status: res.status, msg: `${cleanName} (HTTP ${res.status}): ${errTxt.slice(0, 160)}` };
    };

    const errors = [];
    for (const m of staticCandidates) {
      const attempt = await tryGeminiModel(m);
      if (attempt.ok) return { rawText: attempt.rawText, modelUsed: attempt.modelUsed };
      errors.push(attempt);
      if (attempt.status !== 404 && attempt.status !== 429) {
        throw new Error(`Gemini API — ${attempt.msg}`);
      }
    }

    try {
      const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cfg.geminiKey)}`, { signal });
      if (listRes.ok) {
        const listData = await listRes.json();
        const available = (listData.models || [])
          .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent") && /gemini/i.test(m.name || ""))
          .map((m) => String(m.name).replace(/^models\//, ""))
          .filter((name) => !staticCandidates.includes(name) && !/embedding|imagen|veo|tts|audio/i.test(name))
          .sort((a, b) => (/flash/i.test(b) ? 1 : 0) - (/flash/i.test(a) ? 1 : 0));
        for (const m of available.slice(0, 3)) {
          const attempt = await tryGeminiModel(m);
          if (attempt.ok) return { rawText: attempt.rawText, modelUsed: attempt.modelUsed };
          errors.push(attempt);
        }
      }
    } catch {}

    const quotaErr = errors.find((e) => e.status === 429);
    throw new Error(`Gemini API — ${(quotaErr || errors[0])?.msg || "تعذر الوصول لأي نموذج متاح"}`);
  }

  if (providerName === "groq") {
    if (!cfg.groqKey) throw new Error("لم يتم إدخال مفتاح Groq API Key في إعدادات الذكاء الاصطناعي");
    const RETIRED_GROQ = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
    const savedGroq = RETIRED_GROQ.includes(cfg.groqModel) ? "" : cfg.groqModel;
    const groqCandidates = [...new Set([savedGroq || "openai/gpt-oss-120b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"])];
    let lastGroqErr = null;
    for (const modelName of groqCandidates) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal,
        headers: {
          "Authorization": `Bearer ${cfg.groqKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: modelName,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "You are a precise academic exam grader. Always respond with valid JSON only." },
            { role: "user", content: promptText }
          ]
        })
      });
      if (res.ok) {
        const data = await res.json();
        return { rawText: data?.choices?.[0]?.message?.content || "", modelUsed: `Groq/${modelName}` };
      }
      const errTxt = await res.text().catch(() => "");
      lastGroqErr = new Error(`Groq HTTP ${res.status}: ${errTxt.slice(0, 140)}`);
      if (res.status === 404 || res.status === 429) continue;
      throw lastGroqErr;
    }
    throw lastGroqErr || new Error("Groq failed");
  }

  if (providerName === "openrouter") {
    if (!cfg.openrouterKey) throw new Error("لم يتم إدخال مفتاح OpenRouter في إعدادات الذكاء الاصطناعي");
    const modelName = cfg.openrouterModel || "meta-llama/llama-3.3-70b-instruct:free";
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal,
      headers: {
        "Authorization": `Bearer ${cfg.openrouterKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title": "AKHILLA Platform"
      },
      body: JSON.stringify({
        model: modelName,
        temperature: 0.2,
        messages: [
          { role: "system", content: "You are a precise academic exam grader. Always respond with valid JSON only." },
          { role: "user", content: promptText }
        ]
      })
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => "");
      throw new Error(`OpenRouter HTTP ${res.status}: ${errTxt.slice(0, 120)}`);
    }
    const data = await res.json();
    return { rawText: data?.choices?.[0]?.message?.content || "", modelUsed: modelName };
  }

  if (providerName === "custom") {
    if (!cfg.customEndpoint) throw new Error("لم يتم تحديد رابط الـ Proxy في إعدادات الذكاء الاصطناعي");
    const headers = { "Content-Type": "application/json" };
    if (cfg.customKey) headers["Authorization"] = `Bearer ${cfg.customKey}`;
    const res = await fetch(cfg.customEndpoint, {
      method: "POST",
      signal,
      headers,
      body: JSON.stringify({
        model: cfg.customModel || "default",
        temperature: 0.2,
        messages: [
          { role: "system", content: "You are a precise academic exam grader. Always respond with valid JSON only." },
          { role: "user", content: promptText }
        ]
      })
    });
    if (!res.ok) throw new Error(`Custom AI HTTP ${res.status}`);
    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content || data?.text || data?.output || "";
    return { rawText, modelUsed: cfg.customModel || "Custom AI" };
  }

  // Firebase AI Logic (Gemini Developer API Free Tier)
  if (cfg.appCheckSiteKey && !window.__akhillaAppCheckInited) {
    const { initializeAppCheck, ReCaptchaV3Provider } = await import("https://www.gstatic.com/firebasejs/13.5.0/firebase-app-check.js");
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(cfg.appCheckSiteKey),
      isTokenAutoRefreshEnabled: true
    });
    window.__akhillaAppCheckInited = true;
  }
  const { getAI, GoogleAIBackend, getGenerativeModel } = await import("https://www.gstatic.com/firebasejs/13.5.0/firebase-ai.js");
  const aiInstance = getAI(app, { backend: new GoogleAIBackend() });
  const primaryModel = cfg.model || "gemini-2.5-flash";
  const candidates = [...new Set([primaryModel, "gemini-2.5-flash-lite", "gemini-flash-latest"])];
  let lastErr = null;
  for (const modelName of candidates) {
    try {
      const model = getGenerativeModel(aiInstance, {
        model: modelName,
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
      });
      const result = await model.generateContent(promptText);
      return { rawText: result.response.text(), modelUsed: modelName };
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || "").toLowerCase();
      if (msg.includes("not found") || msg.includes("429") || msg.includes("quota")) continue;
      throw err;
    }
  }
  throw lastErr || new Error("Firebase AI failed");
}

async function callAiProvider(promptText, aiConfig, timeoutMs = 28000) {
  const cfg = { ...DEFAULT_AI_CONFIG, ...(aiConfig || {}) };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  // Build resilient fallback order: chosen provider first, then any other configured provider with a key
  const chain = [cfg.provider];
  if (cfg.groqKey && !chain.includes("groq")) chain.push("groq");
  if (cfg.geminiKey && !chain.includes("gemini_studio")) chain.push("gemini_studio");
  if (cfg.openrouterKey && !chain.includes("openrouter")) chain.push("openrouter");
  if (cfg.customEndpoint && !chain.includes("custom")) chain.push("custom");

  try {
    let firstErr = null;
    for (const prov of chain) {
      try {
        return await callSingleAiProvider(prov, promptText, cfg, ctrl.signal);
      } catch (err) {
        if (!firstErr) firstErr = err;
        if (err?.name === "AbortError") throw err;
      }
    }
    throw firstErr || new Error("فشل الاتصال بجميع مزودي الذكاء الاصطناعي");
  } finally {
    clearTimeout(timer);
  }
}

async function gradeExamEssaysWithAi(questions, answers, aiConfig, { subjectName = "", examTitle = "" } = {}) {
  const itemsToGrade = [];
  questions.forEach((q, qIdx) => {
    if (q.type === "essay") {
      const ansText = String(answers[qIdx] || "").trim();
      if (ansText && canAiGradeEssay(q)) {
        itemsToGrade.push({
          key: String(qIdx),
          question: q.q,
          modelAnswer: q.answer,
          keywords: q.keywords || [],
          studentAnswer: ansText,
          maxPoints: q.points || 1,
          passageContext: ""
        });
      }
    } else if (q.type === "passage") {
      const subArr = Array.isArray(answers[qIdx]) ? answers[qIdx] : [];
      q.subQuestions.forEach((sq, sIdx) => {
        if (sq.type === "essay") {
          const ansText = String(subArr[sIdx] || "").trim();
          if (ansText && canAiGradeEssay(sq)) {
            itemsToGrade.push({
              key: `${qIdx}:${sIdx}`,
              question: sq.q,
              modelAnswer: sq.answer,
              keywords: sq.keywords || [],
              studentAnswer: ansText,
              maxPoints: sq.points || 1,
              passageContext: q.passage || ""
            });
          }
        }
      });
    }
  });

  if (itemsToGrade.length === 0) return { grades: {}, modelUsed: "", skipped: true };

  const promptText = buildEssayGradingPrompt(itemsToGrade, {
    strictness: aiConfig?.strictness || "balanced",
    subjectName,
    examTitle
  });
  const { rawText, modelUsed } = await callAiProvider(promptText, aiConfig);
  const grades = parseAiGradingResponse(rawText, itemsToGrade);
  Object.values(grades).forEach((g) => { g.model = modelUsed; });
  return { grades, modelUsed, skipped: false };
}

function openAiSettingsModal() {
  openModal({
    title: "✨ إعدادات تصحيح المقالي بالذكاء الاصطناعي (AI)",
    panelClass: "modal-xl",
    bodyHtml: `<div class="loading-screen" style="min-height:180px;"><div class="spinner"></div><span>جاري تحميل الإعدادات...</span></div>`,
    onMount: async (close) => {
      const cfg = await loadAiConfig();
      const panel = document.querySelector(".modal-panel > div:last-child");
      if (!panel) return;

      panel.innerHTML = `
        <div class="alert alert-success text-xs mb-4">
          <div>
            <strong>الأكثر استقرارًا مجانًا:</strong> <strong>Groq (Llama 3.3 70B)</strong> يعطيك حتى <strong>14,400 طلب مجاني يوميًا</strong> بدون توقف سريع مثل Gemini المجاني. كما يمكنك إدخال مفتاح <strong>Groq</strong> ومفتاح <strong>Gemini</strong> معًا، وسيبدّل الموقع بينهما تلقائيًا إذا امتلأت حصة أحدهما!
          </div>
        </div>

        <form id="ai-settings-form">
          <label class="flex-row mb-4" style="cursor:pointer;">
            <input type="checkbox" id="ai-enabled" ${cfg.enabled !== false ? "checked" : ""} />
            <strong>تفعيل تصحيح الأسئلة المقالية تلقائيًا بالذكاء الاصطناعي</strong>
          </label>

          <div class="grid grid-cols-2 mb-3">
            <div class="form-group">
              <label class="form-label">مزود الذكاء الاصطناعي</label>
              <select id="ai-provider" class="form-control">
                <option value="gemini_studio" ${cfg.provider === "gemini_studio" ? "selected" : ""}>Google AI Studio — Gemini مجاني ومباشر (موصى به)</option>
                <option value="groq" ${cfg.provider === "groq" ? "selected" : ""}>Groq — Llama 3.3 70B مجاني وسريع جداً</option>
                <option value="openrouter" ${cfg.provider === "openrouter" ? "selected" : ""}>OpenRouter — نماذج مجانية (:free) عبر المتصفح</option>
                <option value="firebase_ai" ${cfg.provider === "firebase_ai" ? "selected" : ""}>Firebase AI Logic — Google Gemini (يتطلب App Check)</option>
                <option value="custom" ${cfg.provider === "custom" ? "selected" : ""}>رابط Proxy / Cloudflare Worker مخصص</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">دقة التصحيح</label>
              <select id="ai-strictness" class="form-control">
                <option value="lenient" ${cfg.strictness === "lenient" ? "selected" : ""}>مرن ومشجع للطالب</option>
                <option value="balanced" ${cfg.strictness === "balanced" ? "selected" : ""}>متوازن (الموصى به)</option>
                <option value="strict" ${cfg.strictness === "strict" ? "selected" : ""}>دقيق وصارم علميًا</option>
              </select>
            </div>
          </div>

          <div id="ai-box-gemini-studio" class="card mb-4 hidden" style="background:var(--bg-canvas);padding:var(--space-4);">
            <div class="grid grid-cols-2">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">نموذج Gemini المجاني</label>
                <select id="ai-gs-model" class="form-control">
                  <option value="gemini-2.5-flash" ${cfg.model === "gemini-2.5-flash" ? "selected" : ""}>gemini-2.5-flash (الأفضل والأذكى — موصى به)</option>
                  <option value="gemini-2.5-flash-lite" ${cfg.model === "gemini-2.5-flash-lite" ? "selected" : ""}>gemini-2.5-flash-lite (أسرع وبحدود مجانية أعلى)</option>
                  <option value="gemini-flash-latest" ${cfg.model === "gemini-flash-latest" ? "selected" : ""}>gemini-flash-latest (تلقائي لأحدث نسخة)</option>
                </select>
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">مفتاح Google AI Studio (مجاني)</label>
                <input id="ai-gs-key" type="password" class="form-control mono text-xs" value="${esc(cfg.geminiKey || "")}" placeholder="AIzaSy..." />
              </div>
            </div>
            <span class="form-hint mt-2">احصل على مفتاح مجاني في ثوانٍ بدون بطاقة بنكية من <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--primary-light);text-decoration:underline;">aistudio.google.com/apikey</a> ثم الصقه هنا — يعمل مباشرة من المتصفح بدون App Check.</span>
          </div>

          <div id="ai-box-groq" class="card mb-4 hidden" style="background:var(--bg-canvas);padding:var(--space-4);">
            <div class="grid grid-cols-2">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">نموذج Groq المجاني</label>
                <select id="ai-groq-model" class="form-control">
                  <option value="openai/gpt-oss-120b" ${cfg.groqModel === "openai/gpt-oss-120b" ? "selected" : ""}>openai/gpt-oss-120b (الأقوى — موصى به)</option>
                  <option value="openai/gpt-oss-20b" ${cfg.groqModel === "openai/gpt-oss-20b" ? "selected" : ""}>openai/gpt-oss-20b (أسرع)</option>
                </select>
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">مفتاح Groq API Key (مجاني)</label>
                <input id="ai-groq-key" type="password" class="form-control mono text-xs" value="${esc(cfg.groqKey || "")}" placeholder="gsk_..." />
              </div>
            </div>
            <span class="form-hint mt-2">احصل على مفتاح مجاني من <a href="https://console.groq.com/keys" target="_blank" rel="noopener" style="color:var(--primary-light);text-decoration:underline;">console.groq.com/keys</a> بدون بطاقة بنكية — يعمل مباشرة من المتصفح.</span>
          </div>

          <div id="ai-box-firebase" class="card mb-4" style="background:var(--bg-canvas);padding:var(--space-4);">
            <div class="grid grid-cols-2">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">نموذج Gemini المجاني</label>
                <select id="ai-fb-model" class="form-control">
                  <option value="gemini-2.5-flash" ${cfg.model === "gemini-2.5-flash" ? "selected" : ""}>gemini-2.5-flash (الأفضل والأذكى — موصى به)</option>
                  <option value="gemini-2.5-flash-lite" ${cfg.model === "gemini-2.5-flash-lite" ? "selected" : ""}>gemini-2.5-flash-lite (أسرع وبحدود مجانية أعلى)</option>
                  <option value="gemini-flash-latest" ${cfg.model === "gemini-flash-latest" ? "selected" : ""}>gemini-flash-latest (تلقائي لأحدث نسخة)</option>
                </select>
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">مفتاح App Check reCAPTCHA v3 (اختياري)</label>
                <input id="ai-fb-appcheck" class="form-control mono text-xs" value="${esc(cfg.appCheckSiteKey || "")}" placeholder="اتركه فارغًا إذا كان App Check غير مُلزم (Unenforced)" />
              </div>
            </div>
            <span class="form-hint mt-2">إذا ظهر خطأ 401 App Check: افتح Firebase Console ← App Check ← APIs ← Firebase AI Logic واضغط <strong>Unenforce</strong> (أو ضع مفتاح reCAPTCHA v3 هنا).</span>
          </div>

          <div id="ai-box-openrouter" class="card mb-4 hidden" style="background:var(--bg-canvas);padding:var(--space-4);">
            <div class="grid grid-cols-2">
              <div class="form-group">
                <label class="form-label">النموذج المجاني على OpenRouter</label>
                <input id="ai-or-model" class="form-control mono text-xs" value="${esc(cfg.openrouterModel || "meta-llama/llama-3.3-70b-instruct:free")}" placeholder="meta-llama/llama-3.3-70b-instruct:free" />
                <span class="form-hint">أمثلة مجانية: <code>meta-llama/llama-3.3-70b-instruct:free</code> أو <code>deepseek/deepseek-chat-v3-0324:free</code></span>
              </div>
              <div class="form-group">
                <label class="form-label">مفتاح OpenRouter API Key</label>
                <input id="ai-or-key" type="password" class="form-control mono text-xs" value="${esc(cfg.openrouterKey || "")}" placeholder="sk-or-v1-..." />
              </div>
            </div>
          </div>

          <div id="ai-box-custom" class="card mb-4 hidden" style="background:var(--bg-canvas);padding:var(--space-4);">
            <div class="grid grid-cols-3">
              <div class="form-group">
                <label class="form-label">رابط الـ Endpoint (OpenAI Format)</label>
                <input id="ai-cu-url" class="form-control mono text-xs" value="${esc(cfg.customEndpoint || "")}" placeholder="https://your-worker.workers.dev/v1/chat/completions" />
              </div>
              <div class="form-group">
                <label class="form-label">اسم النموذج</label>
                <input id="ai-cu-model" class="form-control mono text-xs" value="${esc(cfg.customModel || "")}" placeholder="llama-3.3-70b-versatile" />
              </div>
              <div class="form-group">
                <label class="form-label">مفتاح اختياري (Bearer)</label>
                <input id="ai-cu-key" type="password" class="form-control mono text-xs" value="${esc(cfg.customKey || "")}" />
              </div>
            </div>
          </div>

          <div id="ai-test-result" class="hidden mb-4"></div>

          <div class="modal-footer" style="justify-content:space-between;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline" id="ai-test-btn">${ico("sparkles", "ico-sm")} اختبار الاتصال الآن</button>
            <button type="submit" class="btn btn-primary" id="ai-save-btn">${esc(t("save"))}</button>
          </div>
        </form>`;

      const provSel = document.getElementById("ai-provider");
      const syncBoxes = () => {
        document.getElementById("ai-box-gemini-studio").classList.toggle("hidden", provSel.value !== "gemini_studio");
        document.getElementById("ai-box-groq").classList.toggle("hidden", provSel.value !== "groq");
        document.getElementById("ai-box-firebase").classList.toggle("hidden", provSel.value !== "firebase_ai");
        document.getElementById("ai-box-openrouter").classList.toggle("hidden", provSel.value !== "openrouter");
        document.getElementById("ai-box-custom").classList.toggle("hidden", provSel.value !== "custom");
      };
      provSel.onchange = syncBoxes;
      syncBoxes();

      const readFormCfg = () => ({
        enabled: document.getElementById("ai-enabled").checked,
        provider: provSel.value,
        model: provSel.value === "gemini_studio"
          ? document.getElementById("ai-gs-model").value
          : document.getElementById("ai-fb-model").value,
        geminiKey: document.getElementById("ai-gs-key").value.trim(),
        groqModel: document.getElementById("ai-groq-model").value,
        groqKey: document.getElementById("ai-groq-key").value.trim(),
        appCheckSiteKey: document.getElementById("ai-fb-appcheck").value.trim(),
        openrouterModel: document.getElementById("ai-or-model").value.trim() || "meta-llama/llama-3.3-70b-instruct:free",
        openrouterKey: document.getElementById("ai-or-key").value.trim(),
        customEndpoint: document.getElementById("ai-cu-url").value.trim(),
        customModel: document.getElementById("ai-cu-model").value.trim(),
        customKey: document.getElementById("ai-cu-key").value.trim(),
        strictness: document.getElementById("ai-strictness").value
      });

      document.getElementById("ai-test-btn").onclick = async () => {
        const testBtn = document.getElementById("ai-test-btn");
        const box = document.getElementById("ai-test-result");
        const tempCfg = readFormCfg();
        testBtn.disabled = true;
        box.className = "alert alert-warning text-xs mb-4";
        box.textContent = "جاري إرسال سؤال تجريبي لنموذج الذكاء الاصطناعي...";
        const t0 = performance.now();
        try {
          const samplePrompt = buildEssayGradingPrompt([{
            key: "test",
            question: "Why does the urinary bladder have transitional epithelium?",
            modelAnswer: "Because it allows the bladder to stretch without tearing and prevents urine leakage.",
            keywords: ["stretch", "leakage"],
            studentAnswer: "It helps the bladder expand when full and stops urine from leaking out.",
            maxPoints: 2
          }], { strictness: tempCfg.strictness });
          const { rawText, modelUsed } = await callAiProvider(samplePrompt, tempCfg, 18000);
          const parsed = parseAiGradingResponse(rawText, [{ key: "test" }]);
          const dt = ((performance.now() - t0) / 1000).toFixed(1);
          box.className = "alert alert-success text-xs mb-4";
          box.innerHTML = `<strong>✓ نجح الاتصال! (${esc(modelUsed)} في ${dt} ثانية)</strong><br/>النتيجة التجريبية: ${Math.round((parsed.test?.ratio || 0) * 100)}% — ${esc(parsed.test?.feedbackAr || "")}`;
        } catch (err) {
          const msg = String(err?.message || "Unknown error");
          const isAppCheck = /app\s*check|401/i.test(msg);
          box.className = "alert alert-danger text-xs mb-4";
          box.innerHTML = isAppCheck
            ? `<strong>✕ خطأ App Check (401):</strong> مشروع Firebase يفرض App Check على Firebase AI Logic.<br/><strong>الحل السريع:</strong> افتح Firebase Console ← <strong>App Check</strong> ← <strong>APIs</strong> ← <strong>Firebase AI Logic</strong> واضغط <strong>Unenforce</strong> (أو أضف مفتاح reCAPTCHA v3 في الخانة أعلاه).`
            : `<strong>✕ تعذر الاتصال بالنموذج:</strong> ${esc(msg)}<br/><span class="text-muted">إذا اخترت Firebase AI Logic، تأكد من تفعيل <strong>AI Logic ← Gemini Developer API</strong> من Firebase Console.</span>`;
        } finally {
          testBtn.disabled = false;
        }
      };

      document.getElementById("ai-settings-form").onsubmit = async (e) => {
        e.preventDefault();
        const saveBtn = document.getElementById("ai-save-btn");
        saveBtn.disabled = true;
        const plainCfg = readFormCfg();
        try {
          localStorage.setItem("akhilla_ai_cfg", JSON.stringify(plainCfg));
        } catch {}
        try {
          await setDoc(doc(db, "appSettings", "ai"), {
            ...plainCfg,
            updatedAt: serverTimestamp(),
            updatedBy: state.user.uid
          });
          await logAudit("AI_SETTINGS_UPDATED", "appSettings", "ai", { provider: provSel.value });
          toast("تم حفظ إعدادات الذكاء الاصطناعي بنجاح!", "success");
          close();
        } catch (err) {
          if (err?.code === "permission-denied") {
            toast("تم حفظ الإعدادات محليًا على هذا الجهاز (ارفع firestore.rules للمزامنة مع كل المستخدمين).", "warning");
            close();
            return;
          }
          toast(mapError(err), "error");
          saveBtn.disabled = false;
        }
      };
    }
  });
}

function renderReviewItemCard(res, labelNum, { legacyNoAnswers = false } = {}) {
  const q = res.question;
  const statusMap = {
    correct: { cls: "badge-success", border: "rgba(34,197,94,0.4)", label: t("correctAnswer") },
    partial: { cls: "badge-warning", border: "rgba(251,191,36,0.45)", label: t("partialAnswer") },
    wrong: { cls: "badge-danger", border: "rgba(251,113,133,0.4)", label: t("wrongAnswer") },
    unanswered: { cls: "badge-danger", border: "rgba(251,113,133,0.4)", label: t("unanswered") }
  };
  const st = legacyNoAnswers
    ? { cls: "badge-neutral", border: "var(--border-subtle)", label: `سؤال ${labelNum}` }
    : (statusMap[res.status] || statusMap.wrong);
  const img = safeUrl(q.imageUrl);
  let body = "";

  if (q.type === "mcq") {
    const rightAns = Number(q.answer);
    const userAns = legacyNoAnswers || res.userAnswer === null || res.userAnswer === undefined ? null : Number(res.userAnswer);
    body = `
      <div class="stack mb-3">
        ${(q.options || []).map((opt, oIdx) => {
          const isRight = oIdx === rightAns;
          const isPicked = oIdx === userAns;
          const cls = isRight ? "correct" : isPicked ? "wrong" : "";
          let tag = "";
          if (isPicked && isRight) tag = `<span class="badge badge-success quiz-opt-tag">✓ ${esc(t("yourChoice"))} (${esc(t("correctAnswer"))})</span>`;
          else if (isPicked && !isRight) tag = `<span class="badge badge-danger quiz-opt-tag">✕ ${esc(t("yourChoice"))}</span>`;
          else if (isRight) tag = `<span class="badge badge-success quiz-opt-tag">✓ ${esc(t("rightChoice"))}</span>`;
          return `
            <div class="quiz-option ${cls}" style="cursor:default;" dir="${detectTextDirection(opt)}">
              <span class="quiz-opt-letter">${esc(optionIndexToLetter(oIdx, "en"))}</span>
              <span>${esc(opt)}</span>
              ${tag}
            </div>`;
        }).join("")}
      </div>`;
  } else if (q.type === "tf") {
    const rightBool = Boolean(q.answer);
    const userBool = !legacyNoAnswers && (res.userAnswer === true || res.userAnswer === false) ? res.userAnswer : null;
    const renderTfBox = (val, label, iconName) => {
      const isRight = rightBool === val;
      const isPicked = userBool === val;
      const cls = isRight ? "correct" : isPicked ? "wrong" : "";
      let tag = "";
      if (isPicked && isRight) tag = `<span class="badge badge-success quiz-opt-tag">✓ ${esc(t("yourChoice"))}</span>`;
      else if (isPicked && !isRight) tag = `<span class="badge badge-danger quiz-opt-tag">✕ ${esc(t("yourChoice"))}</span>`;
      else if (isRight) tag = `<span class="badge badge-success quiz-opt-tag">✓ ${esc(t("rightChoice"))}</span>`;
      return `
        <div class="quiz-option tf-option ${cls}" style="cursor:default;justify-content:flex-start;">
          <span class="quiz-opt-letter">${ico(iconName, "ico-sm")}</span>
          <span>${esc(label)}</span>
          ${tag}
        </div>`;
    };
    body = `
      <div class="tf-grid mb-3">
        ${renderTfBox(true, t("trueLabel"), "check")}
        ${renderTfBox(false, t("falseLabel"), "x")}
      </div>`;
  } else if (q.type === "term") {
    const userText = legacyNoAnswers ? "" : String(res.userAnswer || "").trim();
    body = `
      <div class="grid ${legacyNoAnswers ? "grid-cols-1" : "grid-cols-2"} mb-3">
        ${!legacyNoAnswers ? `
          <div>
            <span class="text-xs text-muted fw-bold mb-1" style="display:block;">إجابتك:</span>
            <div class="review-answer-box ${res.status === "correct" ? "is-model" : "is-wrong"}" dir="auto">
              ${userText ? esc(userText) : `<span class="text-muted">${esc(t("unanswered"))}</span>`}
            </div>
          </div>` : ""}
        <div>
          <span class="text-xs text-muted fw-bold mb-1" style="display:block;">المصطلح الصحيح:</span>
          <div class="review-answer-box is-model" dir="auto">
            <strong>${esc(q.answer || "—")}</strong>
            ${(q.acceptedAnswers || []).length > 0 ? `<div class="text-xs text-muted mt-1">${esc(t("acceptedAnswersLabel"))}: ${q.acceptedAnswers.map((a) => esc(a)).join(" • ")}</div>` : ""}
          </div>
        </div>
      </div>
      ${res.feedbackNote ? `<p class="text-xs text-warning mb-2 fw-bold">• ${esc(res.feedbackNote)}</p>` : ""}`;
  } else if (q.type === "essay") {
    const userText = legacyNoAnswers ? "" : String(res.userAnswer || "").trim();
    body = `
      <div class="grid ${legacyNoAnswers ? "grid-cols-1" : "grid-cols-2"} mb-3">
        ${!legacyNoAnswers ? `
          <div>
            <span class="text-xs text-muted fw-bold mb-1" style="display:block;">إجابتك المكتوبة:</span>
            <div class="review-answer-box ${res.status === "correct" ? "is-model" : res.status === "partial" ? "" : "is-wrong"}" dir="auto">
              ${userText ? esc(userText) : `<span class="text-muted">${esc(t("unanswered"))}</span>`}
            </div>
          </div>` : ""}
        <div>
          <span class="text-xs text-muted fw-bold mb-1" style="display:block;">${esc(t("modelAnswer"))}:</span>
          <div class="review-answer-box is-model" dir="auto">
            ${q.answer ? esc(q.answer) : `<span class="text-muted">لم تُضف إجابة نموذجية</span>`}
          </div>
        </div>
      </div>
      ${res.aiFeedback ? `
        <div class="alert alert-success mb-3" style="background:rgba(20,184,166,0.1);border-color:var(--border-strong);">
          <div>
            <div class="flex-row flex-wrap mb-1">
              <span class="badge badge-info">${ico("sparkles", "ico-sm")} تصحيح الذكاء الاصطناعي${res.aiModel ? ` (${esc(res.aiModel)})` : ""}</span>
            </div>
            <p class="text-sm" dir="auto">${esc(res.aiFeedback)}</p>
          </div>
        </div>` : ""}
      ${(res.matchedKeywords.length > 0 || res.missedKeywords.length > 0) ? `
        <div class="flex-row flex-wrap mb-3" style="gap:6px;">
          ${res.matchedKeywords.map((kw) => `<span class="kw-chip hit">${ico("check", "ico-sm")} ${esc(kw)}</span>`).join("")}
          ${res.missedKeywords.map((kw) => `<span class="kw-chip miss">${ico("x", "ico-sm")} ${esc(kw)}</span>`).join("")}
        </div>` : ""}`;
  }

  return `
    <div class="card" style="border-color:${st.border};">
      <div class="flex-between mb-3">
        <div class="flex-row flex-wrap">
          <span class="badge ${st.cls}">${legacyNoAnswers ? esc(st.label) : `${esc(st.label)} — سؤال ${esc(labelNum)}`}</span>
          ${qTypeBadge(q.type)}
        </div>
        <span class="badge badge-neutral mono">${legacyNoAnswers ? `${res.maxPoints}` : `${res.earnedPoints} / ${res.maxPoints}`} ${esc(t("pointsLabel"))}</span>
      </div>
      <h3 class="mb-3" style="white-space:pre-line;" dir="${detectTextDirection(q.q)}">${esc(q.q)}</h3>
      ${img ? `<img src="${esc(img)}" alt="Question visual" style="max-width:100%;max-height:280px;border-radius:12px;margin-bottom:1rem;border:1px solid var(--border-subtle);" />` : ""}
      ${body}
      ${q.explanation ? `
        <div class="alert alert-success" style="margin-bottom:0;">
          <div><strong>التفسير:</strong> <span class="text-sm" dir="${detectTextDirection(q.explanation)}">${esc(q.explanation)}</span></div>
        </div>` : ""}
    </div>`;
}

function renderGradedExamView(container, {
  examTitle,
  examId = "",
  evalRes,
  earnedXp = 0,
  createdAt = null,
  savedOk = true,
  celebrate = false,
  legacyNoAnswers = false,
  legacyNote = "",
  backHref = "#/exams",
  backLabel = t("backToExams")
}, filterMode = "all") {
  const { blocks, earnedPoints, totalPoints, percentage, correctCount, partialCount, wrongCount, unansweredCount } = evalRes;
  const totalItems = blocks.reduce((acc, blk) => acc + (blk.type === "passage" ? blk.subResults.length : 1), 0);
  const passed = percentage >= 60;
  const resultMascot = legacyNoAnswers ? "think" : percentage >= 85 ? "cheer" : passed ? "happy" : "sad";

  const matchesFilter = (status) => {
    if (legacyNoAnswers) return true;
    if (filterMode === "wrong") return status !== "correct";
    if (filterMode === "correct") return status === "correct";
    return true;
  };

  const reviewHtml = blocks.map((blk) => {
    if (blk.type === "passage") {
      const visibleSubs = blk.subResults.filter((sr) => matchesFilter(sr.status));
      if (visibleSubs.length === 0) return "";
      const pImg = safeUrl(blk.question.imageUrl);
      return `
        <div class="card" style="border-color:var(--border-strong);">
          <div class="flex-between mb-3">
            <div class="flex-row flex-wrap">
              ${qTypeBadge("passage")}
              <strong>${esc(blk.question.title || `${t("passageLabel")} (${blk.qIdx + 1})`)}</strong>
            </div>
            <span class="badge badge-neutral">${blk.subResults.length} أسئلة</span>
          </div>
          <details open class="mb-4">
            <summary class="text-xs fw-bold text-primary-brand mb-2" style="cursor:pointer;">عرض / إخفاء نص القطعة</summary>
            ${pImg ? `<img src="${esc(pImg)}" alt="Passage visual" style="max-width:100%;max-height:280px;border-radius:12px;margin-bottom:0.8rem;" />` : ""}
            <div class="passage-body" dir="${detectTextDirection(blk.question.passage)}">${esc(blk.question.passage)}</div>
          </details>
          <div class="stack">
            ${blk.subResults.map((sr, sIdx) => matchesFilter(sr.status) ? renderReviewItemCard(sr, `${blk.qIdx + 1}.${sIdx + 1}`, { legacyNoAnswers }) : "").join("")}
          </div>
        </div>`;
    }
    return matchesFilter(blk.status) ? renderReviewItemCard(blk, `${blk.qIdx + 1}`, { legacyNoAnswers }) : "";
  }).join("");

  container.innerHTML = `
    <div class="flex-between mb-4 no-print">
      <a href="${esc(backHref)}" class="btn btn-secondary btn-sm">← ${esc(backLabel)}</a>
      <div class="flex-row flex-wrap">
        <a href="#/exams/history" class="btn btn-outline btn-sm">${ico("award", "ico-sm")} ${esc(t("examHistory"))}</a>
        ${examId ? `<a href="#/exams/${encodeURIComponent(examId)}" class="btn btn-secondary btn-sm">${ico("play", "ico-sm")} ${esc(t("retakeExam"))}</a>` : ""}
        <button type="button" class="btn btn-secondary btn-sm" id="print-graded-btn">${ico("printer", "ico-sm")} ${esc(t("printExam"))}</button>
      </div>
    </div>

    <section class="hero-banner">
      <div class="hero-mascot ${passed ? "mascot-bob" : ""}">${mascot(resultMascot, 112)}</div>
      <div style="flex:1;min-width:230px;">
        <div class="flex-row flex-wrap mb-2">
          <span class="badge ${percentage >= 60 ? "badge-success" : "badge-warning"}">${percentage >= 60 ? "ممتاز — ناجح" : "يحتاج مراجعة"}</span>
          ${savedOk ? `<span class="badge badge-info">${ico("check", "ico-sm")} ${esc(t("savedToHistory"))}</span>` : ""}
        </div>
        <h1 class="page-title">${esc(t("examResultTitle"))}</h1>
        <p class="page-subtitle">${esc(examTitle)} ${createdAt ? `• ${fmtDate(createdAt)}` : ""}</p>
        ${!legacyNoAnswers ? `
          <div class="flex-row flex-wrap mt-3">
            <span class="badge badge-success">صحيحة: ${correctCount}</span>
            ${partialCount > 0 ? `<span class="badge badge-warning">جزئية: ${partialCount}</span>` : ""}
            <span class="badge badge-danger">خاطئة / متروكة: ${wrongCount + unansweredCount}</span>
          </div>` : ""}
      </div>
      <div class="flex-row flex-wrap">
        ${progressRing(percentage, 76, 7)}
        <div class="card" style="text-align:center;min-width:120px;">
          <span class="text-xs text-muted fw-bold">الدرجة النهائية</span>
          <div class="stat-value">${earnedPoints} / ${totalPoints}</div>
        </div>
        ${Number(earnedXp) > 0 ? `
          <div class="card" style="text-align:center;min-width:110px;">
            <span class="text-xs text-muted fw-bold">مكافأة XP</span>
            <div class="stat-value text-gold">+${earnedXp}</div>
          </div>` : ""}
      </div>
    </section>

    ${legacyNote ? `<div class="alert alert-warning text-sm mb-4">${esc(legacyNote)}</div>` : ""}

    ${!legacyNoAnswers ? `
      <div class="pill-tabs mb-4 no-print">
        <button type="button" class="pill-tab ${filterMode === "all" ? "active" : ""}" data-rev-filter="all">الامتحان كامل متصحح (${totalItems})</button>
        <button type="button" class="pill-tab ${filterMode === "wrong" ? "active" : ""}" data-rev-filter="wrong">${esc(t("filterWrong"))} (${partialCount + wrongCount + unansweredCount})</button>
        <button type="button" class="pill-tab ${filterMode === "correct" ? "active" : ""}" data-rev-filter="correct">${esc(t("filterCorrect"))} (${correctCount})</button>
      </div>` : ""}

    <div class="stack">${reviewHtml || `<div class="empty-state">لا توجد أسئلة مطابقة لهذا الفلتر.</div>`}</div>`;

  if (celebrate && passed && !legacyNoAnswers) launchConfetti(percentage >= 85 ? 200 : 130, 2800);
  container.querySelector("#print-graded-btn")?.addEventListener("click", () => window.print());
  container.querySelectorAll("[data-rev-filter]").forEach((b) => {
    b.onclick = () => renderGradedExamView(container, {
      examTitle,
      examId,
      evalRes,
      earnedXp,
      createdAt,
      savedOk,
      legacyNoAnswers,
      legacyNote,
      backHref,
      backLabel
    }, b.dataset.revFilter);
  });
}

async function renderExamAttemptReview(container, attemptId) {
  cleanupInteractive();
  const snap = await getDoc(doc(db, "examAttempts", attemptId)).catch(() => null);
  if (!snap || !snap.exists()) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">${esc(t("noData"))}</p><a href="#/exams/history" class="btn btn-primary">${esc(t("examHistory"))}</a></div>`;
    return;
  }

  const attempt = { id: snap.id, ...snap.data() };
  if (attempt.uid !== state.user.uid && !isAdmin()) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">غير مصرح بعرض هذه المحاولة.</p><a href="#/exams" class="btn btn-primary">${esc(t("backToExams"))}</a></div>`;
    return;
  }

  if (Array.isArray(attempt.questionsSnapshot) && attempt.questionsSnapshot.length > 0) {
    const questions = attempt.questionsSnapshot.map((q) => normalizeQuestion(q));
    const restoredAnswers = restoreAnswersFromMap(questions, attempt.answersMap);
    const evalRes = evaluateExamAttempt(questions, restoredAnswers, attempt.selfRatingsMap || {}, attempt.aiGradesMap || {});
    renderGradedExamView(container, {
      examTitle: attempt.examTitle || "اختبار",
      examId: attempt.examId || "",
      evalRes,
      earnedXp: Number(attempt.earnedXp || 0),
      createdAt: attempt.createdAt,
      savedOk: true,
      backHref: "#/exams/history",
      backLabel: t("examHistory")
    }, "all");
    return;
  }

  // Fallback for older attempts saved before full-snapshot recording
  const examSnap = attempt.examId ? await getDoc(doc(db, "exams", attempt.examId)).catch(() => null) : null;
  if (examSnap && examSnap.exists()) {
    const examData = examSnap.data();
    const questions = (Array.isArray(examData.questions) ? examData.questions : []).map((q) => normalizeQuestion(q));
    const evalRes = evaluateExamAttempt(questions, new Array(questions.length).fill(null), {});
    evalRes.earnedPoints = Number(attempt.score || 0);
    evalRes.totalPoints = Number(attempt.total || evalRes.totalPoints);
    evalRes.percentage = Number(attempt.percentage || 0);
    renderGradedExamView(container, {
      examTitle: attempt.examTitle || pick(examData, "title"),
      examId: attempt.examId || "",
      evalRes,
      earnedXp: Number(attempt.earnedXp || 0),
      createdAt: attempt.createdAt,
      savedOk: true,
      legacyNoAnswers: true,
      legacyNote: "هذه المحاولة مسجلة قبل تفعيل حفظ اختياراتك داخل السجل — يتم عرض كامل أسئلة الاختبار بإجاباتها الصحيحة للمراجعة.",
      backHref: "#/exams/history",
      backLabel: t("examHistory")
    }, "all");
    return;
  }

  container.innerHTML = `
    <div class="mb-4"><a href="#/exams/history" class="btn btn-secondary btn-sm">← ${esc(t("examHistory"))}</a></div>
    <div class="card">
      <h1 class="page-title mb-2">${esc(attempt.examTitle || "اختبار")}</h1>
      <p class="page-subtitle mb-4">${fmtDate(attempt.createdAt)}</p>
      <div class="flex-row flex-wrap">
        <span class="badge ${Number(attempt.percentage) >= 60 ? "badge-success" : "badge-warning"}">${attempt.score}/${attempt.total} (${attempt.percentage}%)</span>
      </div>
      <p class="text-sm text-muted mt-4">لم تعد أسئلة هذا الاختبار متاحة، وهذه المحاولة سُجّلت قبل تفعيل الحفظ الكامل للتفاصيل.</p>
    </div>`;
}

async function renderExamsList(container, selectedSubjectId = "all", activeTab = "exams") {
  const [subjSnap, examsSnap, attemptsSnap] = await Promise.all([
    getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "exams")).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "examAttempts"), where("uid", "==", state.user.uid))).catch(() => ({ docs: [] }))
  ]);

  const subjects = sortByOrder(subjSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((s) => s.isActive !== false));
  const allExams = examsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((ex) => ex.isPublished === true)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));

  const attempts = attemptsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));

  const filteredExams = selectedSubjectId === "all" ? allExams : allExams.filter((ex) => ex.subjectId === selectedSubjectId);
  const filteredAttempts = selectedSubjectId === "all" ? attempts : attempts.filter((a) => a.subjectId === selectedSubjectId);

  const avgPct = attempts.length > 0
    ? Math.round(attempts.reduce((s, a) => s + Number(a.percentage || 0), 0) / attempts.length)
    : 0;
  const bestOverall = attempts.length > 0
    ? Math.max(...attempts.map((a) => Number(a.percentage || 0)))
    : 0;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${esc(t("examsFull"))}</h1>
        <p class="page-subtitle">اختبر فهمك عبر جميع أنواع الأسئلة، مع حفظ كل محاولة ومراجعتها متصححة بالكامل</p>
      </div>
      <div class="pill-tabs">
        <button type="button" class="pill-tab ${activeTab === "exams" ? "active" : ""}" data-ex-tab="exams">${esc(t("availableExamsTab"))} (${allExams.length})</button>
        <button type="button" class="pill-tab ${activeTab === "history" ? "active" : ""}" data-ex-tab="history">${esc(t("examHistory"))} (${attempts.length})</button>
      </div>
    </div>

    ${subjects.length > 0 ? `
      <div class="pill-tabs mb-6">
        <button type="button" class="pill-tab ${selectedSubjectId === "all" ? "active" : ""}" data-ex-sub="all">${esc(t("all"))} (${activeTab === "history" ? attempts.length : allExams.length})</button>
        ${subjects.map((s) => {
          const cnt = (activeTab === "history" ? attempts : allExams).filter((e) => e.subjectId === s.id).length;
          return `<button type="button" class="pill-tab ${selectedSubjectId === s.id ? "active" : ""}" data-ex-sub="${esc(s.id)}">${esc(s.code)} — ${esc(pick(s, "name"))} (${cnt})</button>`;
        }).join("")}
      </div>` : ""}

    ${activeTab === "history" ? `
      ${attempts.length > 0 ? `
        <section class="grid grid-cols-3 mb-6">
          <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">الاختبارات المحلولة</span><div class="stat-value">${attempts.length}</div></div><div class="stat-icon">${ico("exam", "ico-lg")}</div></div>
          <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">متوسط النسبة</span><div class="stat-value text-primary-brand">${avgPct}%</div></div><div class="stat-icon">${ico("zap", "ico-lg")}</div></div>
          <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">أعلى نتيجة</span><div class="stat-value text-gold">${bestOverall}%</div></div><div class="stat-icon">${ico("award", "ico-lg")}</div></div>
        </section>` : ""}

      ${filteredAttempts.length === 0 ? `<div class="empty-state">لا توجد اختبارات محلولة في السجل بعد — ابدأ أول اختبار ليُحفظ هنا بإجاباته وتصحيحه.</div>` : `
        <div class="stack">
          ${filteredAttempts.map((a) => {
            const sub = subjects.find((s) => s.id === a.subjectId);
            const typeMeta = EXAM_TYPES[a.examType] || null;
            return `
              <div class="resource-item">
                <div style="flex:1;min-width:220px;">
                  <div class="flex-row flex-wrap mb-1">
                    ${sub ? `<span class="badge badge-info mono">${esc(sub.code)}</span>` : ""}
                    ${typeMeta ? `<span class="badge ${typeMeta.badge}">${esc(state.lang === "ar" ? typeMeta.ar : typeMeta.en)}</span>` : ""}
                    <span class="badge ${Number(a.percentage) >= 60 ? "badge-success" : "badge-warning"}">${a.score}/${a.total} (${a.percentage}%)</span>
                    ${a.hasFullSnapshot ? `<span class="badge badge-info">${ico("check", "ico-sm")} محفوظ بالكامل</span>` : ""}
                  </div>
                  <strong class="text-sm">${esc(a.examTitle || "اختبار")}</strong>
                  <div class="text-xs text-muted mt-1">
                    ${fmtDate(a.createdAt)}
                    ${a.correctCount !== undefined ? ` • صحيحة: ${a.correctCount}${a.partialCount ? ` • جزئية: ${a.partialCount}` : ""} • خاطئة: ${a.wrongCount || 0}` : ""}
                  </div>
                </div>
                <div class="flex-row flex-wrap">
                  <a href="#/exams/review/${encodeURIComponent(a.id)}" class="btn btn-primary btn-sm">${ico("eye", "ico-sm")} ${esc(t("viewGradedExam"))}</a>
                  ${a.examId ? `<a href="#/exams/${encodeURIComponent(a.examId)}" class="btn btn-secondary btn-sm">${ico("play", "ico-sm")} ${esc(t("retakeExam"))}</a>` : ""}
                </div>
              </div>`;
          }).join("")}
        </div>`}`
    : `${filteredExams.length === 0 ? `<div class="empty-state">${esc(t("noExams"))}</div>` : `
      <div class="grid grid-cols-3">
        ${filteredExams.map((ex) => {
          const sub = subjects.find((s) => s.id === ex.subjectId);
          const typeMeta = EXAM_TYPES[ex.examType] || EXAM_TYPES.quiz;
          const exStats = getExamStats(ex);
          const qCount = exStats.itemCount;
          const myAttempts = attempts.filter((a) => a.examId === ex.id);
          const latestAttempt = myAttempts[0] || null;
          const savedDraftForCard = getResumableDraft(state.user.uid, ex.id);
          const bestPct = myAttempts.length > 0 ? Math.max(...myAttempts.map((a) => Number(a.percentage || 0))) : null;
          const activeTypePills = Object.entries(exStats.byType)
            .filter(([, cnt]) => cnt > 0)
            .map(([k]) => {
              const qt = QUESTION_TYPES[k];
              return qt ? `<span class="badge ${qt.badge}">${esc(state.lang === "ar" ? qt.shortAr : qt.en)}</span>` : "";
            })
            .join("");

          return `
            <div class="card card-hover exam-card-pro">
              <div>
                <div class="flex-between mb-3">
                  ${sub ? `<span class="badge badge-info mono">${esc(sub.code)}</span>` : "<span></span>"}
                  <span class="badge ${typeMeta.badge}">${esc(state.lang === "ar" ? typeMeta.ar : typeMeta.en)}</span>
                </div>
                <h3 class="mb-2">${esc(pick(ex, "title"))}</h3>
                <div class="flex-row flex-wrap text-xs text-muted mb-3">
                  <span class="flex-row" style="gap:4px;">${ico("file", "ico-sm")} ${qCount} ${esc(t("questionsCount"))}</span>
                  ${exStats.totalPoints !== qCount ? `<span class="flex-row" style="gap:4px;">• ${exStats.totalPoints} ${esc(t("pointsLabel"))}</span>` : ""}
                  <span class="flex-row" style="gap:4px;">${ico("clock", "ico-sm")} ${Number(ex.durationMinutes || 0) > 0 ? `${ex.durationMinutes} ${esc(t("minutes"))}` : esc(t("untimed"))}</span>
                  <span class="flex-row text-gold fw-bold" style="gap:3px;">${ico("zap", "ico-sm")} ${ex.xpReward !== undefined && ex.xpReward !== null ? Number(ex.xpReward) : 80} XP</span>
                </div>
                ${activeTypePills ? `<div class="flex-row flex-wrap mb-4" style="gap:6px;">${activeTypePills}</div>` : ""}
              </div>
              <div>
                ${bestPct !== null ? `
                  <div class="mb-3">
                    <div class="flex-between text-xs mb-1">
                      <span class="text-muted">${esc(t("bestScore"))} (${myAttempts.length} محاولة)</span>
                      <span class="badge ${bestPct >= 60 ? "badge-success" : "badge-warning"}">${bestPct}%</span>
                    </div>
                    <div class="progress-track" style="height:6px;"><div class="progress-fill" style="width:${bestPct}%"></div></div>
                  </div>` : ""}
                ${savedDraftForCard ? `<div class="text-xs mb-2"><span class="badge badge-warning">محاولة محفوظة</span> ${savedDraftForCard.deadlineAt ? `<span class="text-muted">الوقت شغّال — ينتهي ${new Date(Number(savedDraftForCard.deadlineAt)).toLocaleTimeString(state.lang === "ar" ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>` : ""}</div>` : ""}
                <div class="stack" style="gap:8px;">
                  <div class="flex-row" style="gap:8px;">
                    <a href="#/exams/${encodeURIComponent(ex.id)}" class="btn btn-primary ${qCount === 0 ? "disabled" : ""}" style="flex:1;">
                      ${ico("play", "ico-sm")} ${savedDraftForCard ? "استكمال المحاولة" : bestPct !== null ? esc(t("retakeExam")) : esc(t("startExam"))}
                    </a>
                    ${savedDraftForCard ? `<button type="button" class="btn btn-outline" data-discard-draft="${esc(ex.id)}" title="حذف التقدم المحفوظ">✕</button>` : ""}
                    ${latestAttempt ? `<a href="#/exams/review/${encodeURIComponent(latestAttempt.id)}" class="btn btn-outline" title="${esc(t("reviewLastAttempt"))}">${ico("eye", "ico-sm")}</a>` : ""}
                  </div>
                  <a href="#/exams/study/${encodeURIComponent(ex.id)}" class="btn study-launch-btn ${qCount === 0 ? "disabled" : ""}">
                    <span class="study-launch-ico">🎮</span> وضع المذاكرة <small>تصحيح فوري</small>
                  </a>
                </div>
              </div>
            </div>`;
        }).join("")}
      </div>`}`}`;

  container.querySelectorAll("[data-ex-tab]").forEach((btn) => {
    btn.onclick = () => renderExamsList(container, selectedSubjectId, btn.dataset.exTab);
  });
  container.querySelectorAll("[data-ex-sub]").forEach((btn) => {
    btn.onclick = () => renderExamsList(container, btn.dataset.exSub, activeTab);
  });
  container.querySelectorAll("[data-discard-draft]").forEach((btn) => {
    btn.onclick = () => {
      if (!window.confirm("حذف الإجابات المحفوظة لهذا الاختبار؟")) return;
      clearExamDraft(state.user.uid, btn.dataset.discardDraft);
      renderExamsList(container, selectedSubjectId, activeTab);
    };
  });
}

function qTypeBadge(type) {
  const qt = QUESTION_TYPES[type] || QUESTION_TYPES.mcq;
  return `<span class="badge ${qt.badge}">${esc(state.lang === "ar" ? qt.ar : qt.en)}</span>`;
}

async function renderExamRunner(container, examId) {
  cleanupInteractive();
  const snap = await getDoc(doc(db, "exams", examId)).catch(() => null);
  if (!snap || !snap.exists()) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">${esc(t("noData"))}</p><a href="#/exams" class="btn btn-primary">${esc(t("backToExams"))}</a></div>`;
    return;
  }

  const exam = { id: snap.id, ...snap.data() };
  const subSnap = exam.subjectId ? await getDoc(doc(db, "subjects", exam.subjectId)).catch(() => null) : null;
  const subjectObj = subSnap && subSnap.exists() ? subSnap.data() : null;
  const subjectLabel = subjectObj
    ? [subjectObj.code, subjectObj.nameAr, subjectObj.nameEn].filter(Boolean).join(" — ")
    : "";
  const rawQuestions = Array.isArray(exam.questions) ? exam.questions : [];
  const questions = rawQuestions.map((q) => normalizeQuestion(q));
  const examStats = getExamStats({ questions });

  if (questions.length === 0 || examStats.itemCount === 0) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">لا توجد أسئلة مضافة في هذا الاختبار بعد.</p><a href="#/exams" class="btn btn-primary">${esc(t("backToExams"))}</a></div>`;
    return;
  }

  let currentIdx = 0;
  let viewMode = "single"; // "single" | "all"
  const answers = questions.map((q) =>
    q.type === "passage" ? new Array(q.subQuestions.length).fill(null) : null
  );
  const selfRatings = {};
  let aiGrades = {};
  let remainingSec = Number(exam.durationMinutes || 0) > 0 ? Number(exam.durationMinutes) * 60 : null;
  let deadlineAt = remainingSec !== null ? Date.now() + remainingSec * 1000 : null;
  let submitted = false;
  let passageFontSize = 1.02;

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const isItemAnswered = (q, ans) => {
    if (q.type === "mcq") return ans !== null && ans !== undefined;
    if (q.type === "tf") return ans === true || ans === false;
    return String(ans ?? "").trim().length > 0;
  };

  const getBlockCompletion = (q, ans) => {
    if (q.type !== "passage") {
      return { done: isItemAnswered(q, ans) ? 1 : 0, total: 1 };
    }
    const arr = Array.isArray(ans) ? ans : [];
    const done = q.subQuestions.reduce((acc, sq, i) => acc + (isItemAnswered(sq, arr[i]) ? 1 : 0), 0);
    return { done, total: q.subQuestions.length };
  };

  const getOverallProgress = () => {
    let done = 0;
    let total = 0;
    questions.forEach((q, idx) => {
      const c = getBlockCompletion(q, answers[idx]);
      done += c.done;
      total += c.total;
    });
    return { done, total };
  };

  function updateProgressHudOnly() {
    const prog = getOverallProgress();
    const badge = document.getElementById("exam-answered-badge");
    if (badge) badge.textContent = `تم حل ${prog.done} / ${prog.total}`;
    const dots = container.querySelectorAll("[data-jump]");
    dots.forEach((dot) => {
      const idx = Number(dot.dataset.jump);
      const q = questions[idx];
      const comp = getBlockCompletion(q, answers[idx]);
      dot.classList.remove("current", "answered", "partial");
      if (viewMode === "single" && idx === currentIdx) dot.classList.add("current");
      else if (comp.total > 0 && comp.done === comp.total) dot.classList.add("answered");
      else if (comp.done > 0) dot.classList.add("partial");
      if (q.type === "passage") {
        dot.textContent = `${idx + 1} (${comp.done}/${comp.total})`;
      }
    });
  }

  function renderInteractiveControl(q, ans, qIdx, subIdx = null) {
    const qAttr = `data-q="${qIdx}"`;
    const subAttr = subIdx !== null ? `data-sub="${subIdx}"` : "";
    if (q.type === "mcq") {
      return `
        <div class="stack">
          ${(q.options || []).map((opt, oIdx) => `
            <button type="button" class="quiz-option ${ans === oIdx ? "selected" : ""}" data-opt="${oIdx}" ${qAttr} ${subAttr} dir="${detectTextDirection(opt)}">
              <span class="quiz-opt-letter">${esc(optionIndexToLetter(oIdx, "en"))}</span>
              <span>${esc(opt)}</span>
            </button>
          `).join("")}
        </div>`;
    }
    if (q.type === "tf") {
      return `
        <div class="tf-grid">
          <button type="button" class="quiz-option tf-option ${ans === true ? "selected" : ""}" data-tf="true" ${qAttr} ${subAttr}>
            <span class="quiz-opt-letter">${ico("check", "ico-sm")}</span>
            <span>${esc(t("trueLabel"))}</span>
          </button>
          <button type="button" class="quiz-option tf-option ${ans === false ? "selected" : ""}" data-tf="false" ${qAttr} ${subAttr}>
            <span class="quiz-opt-letter">${ico("x", "ico-sm")}</span>
            <span>${esc(t("falseLabel"))}</span>
          </button>
        </div>`;
    }
    if (q.type === "term") {
      return `
        <div>
          <input type="text" class="exam-text-input" dir="auto" data-term-input="1" ${qAttr} ${subAttr}
            value="${esc(ans || "")}" placeholder="${esc(t("writeTermPlaceholder"))}" autocomplete="off" />
          <span class="form-hint">اكتب المصطلح العلمي بدقة (يتم تجاهل حالة الأحرف والفروق الإملائية الطفيفة تلقائيًا).</span>
        </div>`;
    }
    const textVal = String(ans || "");
    const wordCount = textVal.trim() ? textVal.trim().split(/\s+/).length : 0;
    return `
      <div>
        <textarea class="exam-text-input exam-essay-input" dir="auto" data-essay-input="1" ${qAttr} ${subAttr}
          placeholder="${esc(t("writeEssayPlaceholder"))}">${esc(textVal)}</textarea>
        <div class="flex-between text-xs text-muted mt-1">
          <span>${q.keywords?.length > 0 ? `يتم التقييم الذكي بناءً على ${q.keywords.length} نقاط أساسية` : "سيتم عرض الإجابة النموذجية ومقارنة إجابتك عند التسليم"}</span>
          <span data-word-count>${wordCount} كلمة</span>
        </div>
      </div>`;
  }

  function renderBlockHtml(q, qIdx, showNumberBadge = false) {
    const img = safeUrl(q.imageUrl);
    if (q.type === "passage") {
      return `
        <div class="passage-workspace animate-in" id="exam-q-block-${qIdx}">
          <div class="card passage-pane">
            <div class="flex-between mb-3">
              <div class="flex-row flex-wrap">
                ${showNumberBadge ? `<span class="badge badge-indigo">قسم ${qIdx + 1}</span>` : ""}
                ${qTypeBadge("passage")}
                <span class="badge badge-neutral">${q.subQuestions.length} أسئلة فرعية</span>
              </div>
              <div class="flex-row" style="gap:4px;">
                <button type="button" class="btn btn-secondary btn-sm" data-pfont="-0.08" title="تصغير الخط">A-</button>
                <button type="button" class="btn btn-secondary btn-sm" data-pfont="0.08" title="تكبير الخط">A+</button>
              </div>
            </div>
            ${q.title ? `<p class="text-sm fw-bold text-primary-brand mb-3" dir="${detectTextDirection(q.title)}">${esc(q.title)}</p>` : ""}
            ${img ? `<img src="${esc(img)}" alt="Passage visual" style="max-width:100%;max-height:260px;border-radius:12px;margin-bottom:1rem;border:1px solid var(--border-subtle);" />` : ""}
            <div class="passage-body" dir="${detectTextDirection(q.passage)}" style="--passage-fs:${passageFontSize}rem;">${esc(q.passage)}</div>
          </div>

          <div class="stack">
            ${q.subQuestions.map((sq, sIdx) => {
              const subAns = Array.isArray(answers[qIdx]) ? answers[qIdx][sIdx] : null;
              const sImg = safeUrl(sq.imageUrl);
              const isDone = isItemAnswered(sq, subAns);
              return `
                <div class="passage-subcard ${isDone ? "is-answered" : ""}" data-subcard="${qIdx}:${sIdx}">
                  <div class="flex-between mb-3">
                    <div class="flex-row flex-wrap">
                      <span class="badge badge-indigo">سؤال ${qIdx + 1}.${sIdx + 1}</span>
                      ${qTypeBadge(sq.type)}
                    </div>
                    ${sq.points !== 1 ? `<span class="badge badge-neutral">${sq.points} ${esc(t("pointsLabel"))}</span>` : ""}
                  </div>
                  <h3 class="mb-3" style="font-size:1.05rem;white-space:pre-line;" dir="${detectTextDirection(sq.q)}">${esc(sq.q)}</h3>
                  ${sImg ? `<img src="${esc(sImg)}" alt="Sub-question visual" style="max-width:100%;max-height:240px;border-radius:12px;margin-bottom:1rem;border:1px solid var(--border-subtle);" />` : ""}
                  ${renderInteractiveControl(sq, subAns, qIdx, sIdx)}
                </div>`;
            }).join("")}
          </div>
        </div>`;
    }

    return `
      <div class="card mb-4 animate-in" id="exam-q-block-${qIdx}">
        <div class="flex-between mb-3">
          <div class="flex-row flex-wrap">
            ${showNumberBadge ? `<span class="badge badge-indigo">سؤال ${qIdx + 1}</span>` : ""}
            ${qTypeBadge(q.type)}
          </div>
          <span class="badge badge-neutral">${q.points} ${esc(t("pointsLabel"))}</span>
        </div>
        <h2 class="mb-4" style="font-size:1.18rem;white-space:pre-line;" dir="${detectTextDirection(q.q)}">${esc(q.q)}</h2>
        ${img ? `<img src="${esc(img)}" alt="Question visual" style="max-width:100%;max-height:320px;border-radius:14px;margin-bottom:1.25rem;border:1px solid var(--border-subtle);" />` : ""}
        ${renderInteractiveControl(q, answers[qIdx], qIdx, null)}
      </div>`;
  }

  async function finalizeAndSaveExam() {
    const finalEval = evaluateExamAttempt(questions, answers, selfRatings, aiGrades);
    const maxXp = exam.xpReward !== undefined && exam.xpReward !== null ? Math.max(0, Number(exam.xpReward)) : 80;
    const earnedXp = maxXp > 0 ? Math.max(Math.min(10, maxXp), Math.round((finalEval.percentage / 100) * maxXp)) : 0;
    const examTitle = pick(exam, "title");

    const attemptPayload = {
      uid: state.user.uid,
      userName: state.profile?.fullName || "",
      ...buildExamAttemptPayload({
        exam,
        examTitle,
        questions,
        answers,
        selfRatings,
        aiGrades,
        evalRes: finalEval,
        earnedXp
      }),
      createdAt: serverTimestamp()
    };

    let savedOk = true;
    try {
      const attemptRef = await addDoc(collection(db, "examAttempts"), attemptPayload);
      clearExamDraft(draftUid, exam.id);
      // نغيّر الرابط إلى صفحة مراجعة المحاولة (بدون إعادة رسم): أي تحديث للصفحة يعرض النموذج المتصحح،
      // وزر "إعادة الاختبار" يشتغل لأن رابطه أصبح مختلفًا عن الرابط الحالي.
      if (container.isConnected) {
        window.history.replaceState(null, "", `#/exams/review/${encodeURIComponent(attemptRef.id)}`);
      }
    } catch (err) {
      savedOk = false;
      toast(`تعذر حفظ المحاولة في السجل: ${mapError(err)}`, "warning");
    }

    await awardXp(earnedXp, `اختبار: ${examTitle} (${finalEval.percentage}%)`);
    toast(`تم تسليم الاختبار! حصلت على +${earnedXp} XP`, "success");

    renderGradedExamView(container, {
      examTitle,
      examId: exam.id,
      evalRes: finalEval,
      earnedXp,
      savedOk,
      celebrate: true,
      backHref: "#/exams",
      backLabel: t("backToExams")
    }, "all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSelfReviewScreen(evalRes) {
    evalRes.pendingSelfReviewItems.forEach((item) => {
      if (selfRatings[item.key] === undefined) {
        selfRatings[item.key] = item.suggestedRatio ?? 0.5;
      }
    });

    container.innerHTML = `
      <div class="card mb-6" style="border-color:var(--border-strong);">
        <span class="badge badge-gold mb-2">الخطوة الأخيرة قبل حفظ النتيجة وعرض الامتحان متصحح</span>
        <h1 class="page-title">${esc(t("selfReviewTitle"))}</h1>
        <p class="page-subtitle mt-1">${esc(t("selfReviewDesc"))}</p>
      </div>

      <div class="stack mb-6">
        ${evalRes.pendingSelfReviewItems.map((item) => {
          const curVal = selfRatings[item.key];
          const sugLabel = item.suggestedRatio === 1 ? "مطابقة عالية" : item.suggestedRatio === 0.5 ? "مطابقة جزئية" : "تحتاج مراجعة";
          return `
            <div class="card">
              <div class="flex-between mb-3">
                <div class="flex-row flex-wrap">
                  <span class="badge badge-warning">سؤال مقالي ${esc(item.label)}</span>
                  <span class="badge badge-neutral">${item.question.points} ${esc(t("pointsLabel"))}</span>
                </div>
                <span class="badge badge-info">تقدير مقترح مبدئيًا: ${esc(sugLabel)}</span>
              </div>
              <h3 class="mb-3" style="white-space:pre-line;" dir="${detectTextDirection(item.question.q)}">${esc(item.question.q)}</h3>
              <div class="grid grid-cols-2 mb-4">
                <div>
                  <span class="text-xs text-muted fw-bold mb-1" style="display:block;">إجابتك المكتوبة (مقفلة):</span>
                  <div class="review-answer-box" dir="auto">${esc(item.userAnswer)}</div>
                </div>
                <div>
                  <span class="text-xs text-muted fw-bold mb-1" style="display:block;">${esc(t("modelAnswer"))}:</span>
                  <div class="review-answer-box is-model" dir="auto">${esc(item.question.answer || "—")}</div>
                </div>
              </div>
              <div class="self-grade-group" data-self-key="${esc(item.key)}">
                <button type="button" class="self-grade-btn ${curVal === 1 ? "active-full" : ""}" data-rate="1">✓ صحيحة كاملة (100%)</button>
                <button type="button" class="self-grade-btn ${curVal === 0.5 ? "active-partial" : ""}" data-rate="0.5">◐ إجابة جزئية (50%)</button>
                <button type="button" class="self-grade-btn ${curVal === 0 ? "active-zero" : ""}" data-rate="0">✕ غير مطابقة (0%)</button>
              </div>
            </div>`;
        }).join("")}
      </div>

      <button type="button" class="btn btn-primary btn-block" id="confirm-self-review-btn">
        ${ico("check", "ico-sm")} ${esc(t("confirmResultBtn"))}
      </button>`;

    container.querySelectorAll("[data-self-key]").forEach((grp) => {
      const key = grp.dataset.selfKey;
      grp.querySelectorAll("[data-rate]").forEach((btn) => {
        btn.onclick = () => {
          const val = Number(btn.dataset.rate);
          selfRatings[key] = val;
          grp.querySelectorAll("[data-rate]").forEach((b) => b.classList.remove("active-full", "active-partial", "active-zero"));
          btn.classList.add(val === 1 ? "active-full" : val === 0.5 ? "active-partial" : "active-zero");
        };
      });
    });

    const confirmBtn = container.querySelector("#confirm-self-review-btn");
    confirmBtn.onclick = async () => {
      confirmBtn.disabled = true;
      await finalizeAndSaveExam();
    };
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function finishExam() {
    if (submitted) return;
    submitted = true;
    cleanupInteractive();
    const mRoot = document.getElementById("modal-root");
    if (mRoot) mRoot.innerHTML = "";

    const aiConfig = await loadAiConfig();
    const hasAiEssayCandidate = aiConfig.enabled !== false && questions.some((q, qIdx) => {
      if (q.type === "essay") return String(answers[qIdx] || "").trim() && canAiGradeEssay(q);
      if (q.type === "passage") {
        const subArr = Array.isArray(answers[qIdx]) ? answers[qIdx] : [];
        return q.subQuestions.some((sq, sIdx) => sq.type === "essay" && String(subArr[sIdx] || "").trim() && canAiGradeEssay(sq));
      }
      return false;
    });

    if (hasAiEssayCandidate) {
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:3rem 1.5rem;border-color:var(--border-strong);">
          <div class="spinner" style="margin:0 auto 1.25rem;width:42px;height:42px;"></div>
          <h2 class="mb-2">${ico("sparkles")} جاري تصحيح الأسئلة المقالية بالذكاء الاصطناعي...</h2>
          <p class="text-sm text-muted">يقوم النموذج الذكي (${esc(aiConfig.provider === "openrouter" ? aiConfig.openrouterModel : aiConfig.model || "Gemini 2.5 Flash")}) بتقييم إجاباتك ومقارنتها بالإجابة النموذجية، لحظات قليلة وتظهر النتيجة كاملة.</p>
        </div>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
      try {
        const aiRes = await gradeExamEssaysWithAi(questions, answers, aiConfig, {
          subjectName: subjectLabel,
          examTitle: pick(exam, "title")
        });
        aiGrades = aiRes.grades || {};
      } catch (err) {
        console.error("AI grading failed:", err);
        toast(`تعذر التصحيح بالذكاء الاصطناعي (${String(err?.message || err).slice(0, 120)}) — تم التحويل للتقييم الذاتي.`, "warning");
      }
    }

    const initialEval = evaluateExamAttempt(questions, answers, selfRatings, aiGrades);
    if (initialEval.pendingSelfReviewItems.length > 0) {
      renderSelfReviewScreen(initialEval);
      return;
    }
    await finalizeAndSaveExam();
  }

  function requestFinishExam() {
    const prog = getOverallProgress();
    const missing = prog.total - prog.done;
    if (missing <= 0) {
      finishExam();
      return;
    }
    openModal({
      title: "تأكيد تسليم الاختبار",
      bodyHtml: `
        <p class="text-sm mb-4">تم حل <strong>${prog.done}</strong> من أصل <strong>${prog.total}</strong> سؤال (متبقي <strong>${missing}</strong> أسئلة بدون إجابة).</p>
        <p class="text-xs text-muted mb-4">عند التسليم سيتم تصحيح الامتحان بالكامل وحفظه في سجل اختباراتك.</p>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" id="cancel-submit-modal">العودة للحل</button>
          <button type="button" class="btn btn-primary" id="confirm-submit-modal">${ico("check", "ico-sm")} تسليم وعرض التصحيح</button>
        </div>`,
      onMount: (close) => {
        document.getElementById("cancel-submit-modal").onclick = close;
        document.getElementById("confirm-submit-modal").onclick = () => {
          close();
          finishExam();
        };
      }
    });
  }

  function renderQuestion() {
    const q = questions[currentIdx];
    const prog = getOverallProgress();
    const pct = viewMode === "all" ? 100 : Math.round(((currentIdx + 1) / questions.length) * 100);

    const mainBodyHtml = viewMode === "all"
      ? `<div class="stack">${questions.map((item, idx) => renderBlockHtml(item, idx, true)).join("")}</div>`
      : renderBlockHtml(q, currentIdx, false);

    const shortcutHint = viewMode === "all"
      ? "تم عرض جميع أسئلة الاختبار مع اختياراتها — راجع إجاباتك ثم اضغط تسليم بالأسفل"
      : q.type === "mcq"
        ? `اختصار الكيبورد: A-${optionIndexToLetter(Math.max(0, (q.options?.length || 4) - 1), "en")} أو 1-${q.options?.length || 4}`
        : q.type === "tf"
          ? "اختصار الكيبورد: 1 / T (صح) • 2 / F (خطأ)"
          : q.type === "passage"
            ? "اقرأ القطعة وأجب عن الأسئلة الفرعية بجانبها"
            : "اكتب إجابتك ثم انتقل للسؤال التالي";

    container.innerHTML = `
      <div class="flex-between mb-4">
        <div class="flex-row flex-wrap">
          <a href="#/exams" class="btn btn-secondary btn-sm">✕ خروج</a>
          <button type="button" class="btn btn-outline btn-sm" id="btn-save-exit" title="${remainingSec !== null ? "الوقت يستمر في العد أثناء غيابك" : "تكمل لاحقًا من نفس المكان"}">حفظ وإكمال لاحقًا</button>
          ${resumedFromDraft ? `<button type="button" class="btn btn-outline btn-sm" id="btn-restart-exam">بدء من جديد</button>` : ""}
          <button type="button" class="btn btn-outline btn-sm" id="toggle-view-mode">
            ${viewMode === "all" ? esc(t("stepByStep")) : esc(t("viewAllQuestions"))}
          </button>
        </div>
        <div class="flex-row flex-wrap">
          <span class="badge badge-info" id="exam-answered-badge">تم حل ${prog.done} / ${prog.total}</span>
          ${remainingSec !== null ? `<span class="badge ${remainingSec < 60 ? "badge-danger" : "badge-gold"} mono" id="exam-timer">${ico("clock", "ico-sm")} ${formatTimer(remainingSec)}</span>` : ""}
          <button type="button" class="btn btn-primary btn-sm" id="btn-submit-top">${ico("check", "ico-sm")} ${esc(t("submitExam"))}</button>
        </div>
      </div>

      <div class="card mb-4" style="padding:var(--space-4);">
        <div class="flex-between mb-2">
          <strong class="text-sm">${esc(pick(exam, "title"))}</strong>
          <span class="text-xs text-muted fw-bold">${viewMode === "all" ? `كل الأقسام (${questions.length}) • ${prog.total} سؤال` : `القسم ${currentIdx + 1} من ${questions.length} (${prog.total} سؤال)`}</span>
        </div>
        <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="flex-row flex-wrap" id="q-dots-bar" style="gap:6px;">
          ${questions.map((item, i) => {
            const comp = getBlockCompletion(item, answers[i]);
            const statusCls = viewMode === "single" && i === currentIdx
              ? "current"
              : comp.total > 0 && comp.done === comp.total
                ? "answered"
                : comp.done > 0
                  ? "partial"
                  : "";
            const label = item.type === "passage" ? `${i + 1} (${comp.done}/${comp.total})` : `${i + 1}`;
            return `<button type="button" class="q-dot ${item.type === "passage" ? "q-dot-passage" : ""} ${statusCls}" data-jump="${i}">${label}</button>`;
          }).join("")}
        </div>
      </div>

      ${mainBodyHtml}

      ${viewMode === "all" ? `
        <div class="card mt-4" style="border-color:var(--border-strong);text-align:center;">
          <p class="text-sm text-muted mb-3">${esc(shortcutHint)}</p>
          <button type="button" class="btn btn-primary btn-block" id="btn-submit">${ico("check", "ico-sm")} ${esc(t("submitExam"))}</button>
        </div>`
      : `
        <div class="flex-between mt-4 exam-footer">
          <button type="button" class="btn btn-secondary" id="btn-prev" ${currentIdx === 0 ? "disabled" : ""}>→ ${esc(t("prevQ"))}</button>
          <span class="text-xs text-muted">${esc(shortcutHint)}</span>
          <div class="flex-row">
            ${currentIdx < questions.length - 1
              ? `<button type="button" class="btn btn-primary" id="btn-next">${esc(t("nextQ"))} ←</button>`
              : `<button type="button" class="btn btn-primary" id="btn-submit">${ico("check", "ico-sm")} ${esc(t("submitExam"))}</button>`}
          </div>
        </div>`}`;

    container.querySelector("#btn-save-exit")?.addEventListener("click", () => {
      persistDraft();
      toast(remainingSec !== null ? "تم حفظ تقدّمك. تنبيه: وقت الاختبار يستمر في العد حتى لو خرجت." : "تم حفظ تقدّمك — تقدر تكمّل لاحقًا من نفس المكان.", "success");
      window.location.hash = "#/exams";
    });
    container.querySelector("#btn-restart-exam")?.addEventListener("click", () => {
      if (!window.confirm("سيتم حذف إجاباتك المحفوظة وبدء الاختبار من الأول. متأكد؟")) return;
      cleanupInteractive();
      clearExamDraft(draftUid, exam.id);
      renderExamRunner(container, exam.id);
    });

    container.querySelector("#toggle-view-mode")?.addEventListener("click", () => {
      viewMode = viewMode === "single" ? "all" : "single";
      renderQuestion();
    });

    container.querySelectorAll("[data-pfont]").forEach((btn) => {
      btn.addEventListener("click", () => {
        passageFontSize = Math.max(0.86, Math.min(1.36, Math.round((passageFontSize + Number(btn.dataset.pfont)) * 100) / 100));
        container.querySelectorAll(".passage-body").forEach((box) => box.style.setProperty("--passage-fs", `${passageFontSize}rem`));
      });
    });

    container.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.onclick = () => {
        const qIdx = Number(btn.dataset.q);
        const optIdx = Number(btn.dataset.opt);
        if (btn.dataset.sub !== undefined) {
          const sIdx = Number(btn.dataset.sub);
          answers[qIdx][sIdx] = optIdx;
          const card = container.querySelector(`[data-subcard="${qIdx}:${sIdx}"]`);
          card?.classList.add("is-answered");
          card?.querySelectorAll("[data-opt]").forEach((b) => b.classList.toggle("selected", Number(b.dataset.opt) === optIdx));
        } else {
          answers[qIdx] = optIdx;
          const block = document.getElementById(`exam-q-block-${qIdx}`);
          block?.querySelectorAll("[data-opt]").forEach((b) => b.classList.toggle("selected", Number(b.dataset.opt) === optIdx));
        }
        updateProgressHudOnly();
      };
    });

    container.querySelectorAll("[data-tf]").forEach((btn) => {
      btn.onclick = () => {
        const qIdx = Number(btn.dataset.q);
        const val = btn.dataset.tf === "true";
        if (btn.dataset.sub !== undefined) {
          const sIdx = Number(btn.dataset.sub);
          answers[qIdx][sIdx] = val;
          const card = container.querySelector(`[data-subcard="${qIdx}:${sIdx}"]`);
          card?.classList.add("is-answered");
          card?.querySelectorAll("[data-tf]").forEach((b) => b.classList.toggle("selected", (b.dataset.tf === "true") === val));
        } else {
          answers[qIdx] = val;
          const block = document.getElementById(`exam-q-block-${qIdx}`);
          block?.querySelectorAll("[data-tf]").forEach((b) => b.classList.toggle("selected", (b.dataset.tf === "true") === val));
        }
        updateProgressHudOnly();
      };
    });

    container.querySelectorAll("[data-term-input]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const qIdx = Number(inp.dataset.q);
        if (inp.dataset.sub !== undefined) {
          const sIdx = Number(inp.dataset.sub);
          answers[qIdx][sIdx] = inp.value;
          container.querySelector(`[data-subcard="${qIdx}:${sIdx}"]`)?.classList.toggle("is-answered", inp.value.trim().length > 0);
        } else {
          answers[qIdx] = inp.value;
        }
        updateProgressHudOnly();
      });
    });

    container.querySelectorAll("[data-essay-input]").forEach((ta) => {
      ta.addEventListener("input", () => {
        const qIdx = Number(ta.dataset.q);
        const wc = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        const wcEl = ta.parentElement?.querySelector("[data-word-count]");
        if (wcEl) wcEl.textContent = `${wc} كلمة`;
        if (ta.dataset.sub !== undefined) {
          const sIdx = Number(ta.dataset.sub);
          answers[qIdx][sIdx] = ta.value;
          container.querySelector(`[data-subcard="${qIdx}:${sIdx}"]`)?.classList.toggle("is-answered", ta.value.trim().length > 0);
        } else {
          answers[qIdx] = ta.value;
        }
        updateProgressHudOnly();
      });
    });

    container.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.jump);
        if (viewMode === "all") {
          document.getElementById(`exam-q-block-${idx}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          currentIdx = idx;
          renderQuestion();
        }
      };
    });
    container.querySelector("#btn-prev")?.addEventListener("click", () => {
      if (currentIdx > 0) { currentIdx--; renderQuestion(); }
    });
    container.querySelector("#btn-next")?.addEventListener("click", () => {
      if (currentIdx < questions.length - 1) { currentIdx++; renderQuestion(); }
    });
    container.querySelector("#btn-submit")?.addEventListener("click", requestFinishExam);
    container.querySelector("#btn-submit-top")?.addEventListener("click", requestFinishExam);
  }

  activeKeyHandler = (e) => {
    if (submitted || viewMode !== "single") return;
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    const curQ = questions[currentIdx];
    const key = e.key.toLowerCase();

    if (curQ?.type === "mcq") {
      const map = { "1": 0, a: 0, "2": 1, b: 1, "3": 2, c: 2, "4": 3, d: 3, "5": 4, e: 4, "6": 5, f: 5 };
      if (key in map && map[key] < (curQ.options?.length || 0)) {
        answers[currentIdx] = map[key];
        renderQuestion();
        return;
      }
    } else if (curQ?.type === "tf") {
      if (key === "1" || key === "t" || key === "a") {
        answers[currentIdx] = true;
        renderQuestion();
        return;
      }
      if (key === "2" || key === "f" || key === "b") {
        answers[currentIdx] = false;
        renderQuestion();
        return;
      }
    }

    if (e.key === "ArrowLeft" && currentIdx < questions.length - 1) {
      currentIdx++; renderQuestion();
    } else if (e.key === "ArrowRight" && currentIdx > 0) {
      currentIdx--; renderQuestion();
    }
  };
  window.addEventListener("keydown", activeKeyHandler);

  /* ---- Resume later: restore saved progress, then autosave ---- */
  const draftUid = state.user.uid;
  const examSig = examSignature(questions);
  let resumedFromDraft = false;
  let expiredWhileAway = false;

  const sanitizeAnswer = (q, v) => {
    if (q.type === "mcq") return Number.isInteger(v) && v >= 0 && v < (q.options || []).length ? v : null;
    if (q.type === "tf") return typeof v === "boolean" ? v : null;
    return typeof v === "string" ? v : null;
  };

  const savedDraft = readExamDraft(draftUid, exam.id);
  if (savedDraft && savedDraft.sig === examSig && savedDraft.answers.length === questions.length) {
    const restored = questions.map((q, i) => {
      const v = savedDraft.answers[i];
      if (q.type === "passage") {
        const arr = Array.isArray(v) && v.length === q.subQuestions.length ? v : new Array(q.subQuestions.length).fill(null);
        return arr.map((x, j) => sanitizeAnswer(q.subQuestions[j], x));
      }
      return sanitizeAnswer(q, v);
    });
    const draftHasAny = restored.some((v) => (Array.isArray(v) ? v.some((x) => isItemAnswered({ type: "essay" }, x === true || x === false || typeof x === "number" ? String(x) : x)) : isItemAnswered({ type: "essay" }, v === true || v === false || typeof v === "number" ? String(v) : v)));
    const draftDeadline = Number(savedDraft.deadlineAt) || null;
    const timeIsUp = remainingSec !== null && draftDeadline !== null && draftDeadline <= Date.now();

    if (timeIsUp && !draftHasAny) {
      clearExamDraft(draftUid, exam.id); // abandoned timed attempt with nothing answered: start fresh
    } else {
      restored.forEach((v, i) => { answers[i] = v; });
      currentIdx = Math.max(0, Math.min(questions.length - 1, Number(savedDraft.currentIdx) || 0));
      viewMode = savedDraft.viewMode === "all" ? "all" : "single";
      if (remainingSec !== null && draftDeadline !== null) {
        deadlineAt = draftDeadline;
        remainingSec = Math.max(0, Math.round((deadlineAt - Date.now()) / 1000));
      }
      resumedFromDraft = true;
      expiredWhileAway = timeIsUp;
    }
  }

  const persistDraft = () => {
    if (submitted) return;
    const hasAny = getOverallProgress().done > 0;
    if (!hasAny && deadlineAt === null) return; // untimed + nothing answered: nothing to save
    writeExamDraft(draftUid, exam.id, { v: 1, sig: examSig, answers, currentIdx, viewMode, deadlineAt, savedAt: Date.now() });
  };
  const onVisibility = () => { if (document.visibilityState === "hidden") persistDraft(); };
  const draftInterval = setInterval(persistDraft, 3000);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", persistDraft);
  activeDraftCleanup = () => {
    persistDraft(); // final save when leaving the page (no-op once submitted)
    clearInterval(draftInterval);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", persistDraft);
  };

  renderQuestion();
  persistDraft();

  if (resumedFromDraft) {
    if (expiredWhileAway) {
      toast("انتهى وقت الاختبار أثناء غيابك — جاري تسليم إجاباتك المحفوظة.", "warning");
      finishExam();
      return;
    }
    toast(remainingSec !== null ? "تم استرجاع تقدّمك السابق — الوقت كان محسوبًا أثناء غيابك." : "تم استرجاع تقدّمك السابق — كمّل من حيث توقفت.", "success");
  }

  if (remainingSec !== null) {
    activeTimerInterval = setInterval(() => {
      remainingSec = Math.round((deadlineAt - Date.now()) / 1000);
      const timerEl = document.getElementById("exam-timer");
      if (timerEl) {
        timerEl.innerHTML = `${ico("clock", "ico-sm")} ${formatTimer(Math.max(0, remainingSec))}`;
        if (remainingSec < 60) timerEl.className = "badge badge-danger mono";
      }
      if (remainingSec <= 0) finishExam();
    }, 1000);
  }
}

/* =========================================================
   14. Profile with Photo Upload & Exam History
   ========================================================= */

let studySoundEnabled = localStorage.getItem("akhilla_study_sound") !== "off";
let studyAudioCtx = null;

function playStudySound(kind) {
  if (!studySoundEnabled) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!studyAudioCtx) studyAudioCtx = new AudioCtor();
    if (studyAudioCtx.state === "suspended") studyAudioCtx.resume().catch(() => null);
    const ctx = studyAudioCtx;
    const now = ctx.currentTime;
    const playTone = (freq, startOffset, duration, type = "triangle", gainPeak = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };
    if (kind === "correct") {
      playTone(523.25, 0, 0.12, "triangle", 0.13);
      playTone(659.25, 0.08, 0.14, "triangle", 0.13);
      playTone(783.99, 0.16, 0.22, "triangle", 0.15);
    } else if (kind === "combo") {
      playTone(587.33, 0, 0.1, "triangle", 0.14);
      playTone(739.99, 0.07, 0.1, "triangle", 0.14);
      playTone(880, 0.14, 0.12, "triangle", 0.15);
      playTone(1174.66, 0.22, 0.28, "sine", 0.14);
    } else if (kind === "partial") {
      playTone(440, 0, 0.14, "triangle", 0.1);
      playTone(523.25, 0.12, 0.2, "triangle", 0.1);
    } else if (kind === "wrong") {
      playTone(230, 0, 0.16, "sawtooth", 0.08);
      playTone(175, 0.14, 0.26, "sawtooth", 0.08);
    } else if (kind === "win") {
      playTone(523.25, 0, 0.14, "triangle", 0.15);
      playTone(659.25, 0.11, 0.14, "triangle", 0.15);
      playTone(783.99, 0.22, 0.14, "triangle", 0.15);
      playTone(1046.5, 0.34, 0.42, "triangle", 0.17);
    }
  } catch { /* ignore */ }
}

const STUDY_PRAISE_OK = [
  "عاش يا دكتور! إجابة في الجون 🎯",
  "ممتاز! تركيزك عالي النهارده 💪",
  "برافو عليك! جبتها صح من أول مرة ⚡",
  "أسطورة! كمّل بنفس الحماس ده 🌟"
];
const STUDY_PRAISE_COMBO = [
  "ولّعت الدنيا! سلسلة صح نار 🔥",
  "مش معقول يا دكتور! مفيش غلطات 🚀",
  "كومبو عالمي — دماغك شغالة ألماني 👑"
];
const STUDY_PRAISE_RETRY = [
  "يا سلام! المرة دي ثبتت في دماغك 🧠",
  "أهو ده الكلام! اتعلّمت من الغلطة وجبتها صح ✅"
];
const STUDY_PRAISE_WRONG = [
  "ولا يهمك، اقرأ الشرح تحت وهتجيبها المرة الجاية!",
  "الغلطة دي هي اللي هتثبتلك المعلومة في الامتحان 💡",
  "قريبة! ركّز في الإجابة الصح وهتظهرلك تاني عشان تتأكد."
];
function pickRand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function flattenStudyItems(questions) {
  const items = [];
  questions.forEach((q, blockIdx) => {
    if (q.type === "passage") {
      (q.subQuestions || []).forEach((sq, subIdx) => {
        items.push({
          key: `${blockIdx}:${subIdx}`, blockIdx, subIdx, question: sq,
          label: `${blockIdx + 1}.${subIdx + 1}`,
          passage: q.passage || "", passageTitle: q.title || t("passageLabel"),
          passageImageUrl: q.imageUrl || "", isRetry: false
        });
      });
    } else {
      items.push({
        key: String(blockIdx), blockIdx, subIdx: null, question: q,
        label: String(blockIdx + 1), passage: "", passageTitle: "", passageImageUrl: "", isRetry: false
      });
    }
  });
  return items;
}

function openStudyHelp({ maxHearts = 5, lifelines = 2 } = {}) {
  const heartsOff = maxHearts === 0;
  const item = (icon, title, body) => `<div class="study-help-item"><div class="study-help-ico">${icon}</div><div><h4>${title}</h4><p>${body}</p></div></div>`;
  openModal({
    title: "إزاي بتلعب؟",
    panelClass: "study-help-panel",
    bodyHtml: `<div class="study-help">
      <p class="study-help-lead">وضع المذاكرة <b>تدريب مش امتحان</b>: بعد كل سؤال بتعرف إجابتك صح ولا غلط وتقرا الشرح فورًا. الهدف إنك تثبّت المعلومة، مش إنك تنجح أو تسقط.</p>
      ${item("1️⃣", "كل سؤال", "اختار إجابتك (أو اكتبها)، اضغط <b>تحقق من الإجابة</b>، وبعدها هتشوف الإجابة الصح والشرح. اضغط <b>السؤال التالي</b> وكمّل.")}
      ${heartsOff
        ? item("🧘", "من غير قلوب", "الاختبار ده متضبط من غير قلوب، يعني الغلط مش بيخصم حاجة. ذاكر على راحتك.")
        : item("❤️", `القلوب (${maxHearts})`, `كل إجابة غلط أو تخطّي بتخصم قلب. لو القلوب خلصت مفيش مشكلة: تقدر تكمّل بدون قلوب أو تبدأ من أول. وكل <b>5 إجابات صح ورا بعض</b> بتكسب قلب هدية.`)}
      ${item("🔥", "الكومبو", "الكومبو هو عدد الإجابات الصح ورا بعض من غير غلطة. من <b>٣ صح ورا بعض</b> كل إجابة صح بتديك نقاط مضاعفة. أي غلطة أو تخطّي بتصفّر الكومبو.")}
      ${item("½", `50:50 (${lifelines} مرات)`, "في أسئلة الاختيار من متعدد بس: بتشيل اختيارين غلط وتسيب اختيارين. السؤال اللي بتستخدمها فيه مش بيزوّد الكومبو، وبياخد نقاط أقل، وبيرجعلك تاني للمراجعة.")}
      ${item("⚔️", "جولة تثبيت الأخطاء", "الأسئلة اللي غلطت فيها أو تخطيتها أو جاوبتها جزئي بترجعلك في الآخر مرة كمان. دي مش بتغيّر دقتك، دي بس عشان المعلومة تثبت.")}
      ${item("⚡", "إزاي بتتحسب النقاط؟", "الرقم اللي فوق <b>🎯 نقاط الجولة</b> بيتحرك معاك للحماس بس. الـ <b>XP الحقيقي</b> بيتحسب في الآخر: <b>دقتك من أول محاولة</b> × XP الاختبار، ومعاهم مكافأة كومبو (لحد 30 XP).")}
      ${item("✍️", "الأسئلة المقالية", "لو التصحيح بالذكاء الاصطناعي شغال هيقيّم إجابتك، ولو لأ هتقارن إجابتك بالنموذجية وتقيّم نفسك.")}
      ${item("⌨️", "على الكمبيوتر", "اضغط 1-4 أو A-D لاختيار الإجابة، و<b>Enter</b> للتحقق وللسؤال التالي.")}
      <button type="button" class="btn btn-primary btn-block mt-3" id="study-help-ok">فهمت، يلا نلعب</button>
    </div>`,
    onMount: (close) => { document.getElementById("study-help-ok").onclick = close; }
  });
}

function getStudyHearts(exam) {
  const raw = exam?.studyHearts;
  if (raw === undefined || raw === null || raw === "") return 5;
  const n = Math.trunc(Number(raw));
  return Number.isFinite(n) ? Math.min(10, Math.max(0, n)) : 5;
}

function showStudyBanner(emoji, text, tone = "hot") {
  document.querySelectorAll(".study-banner").forEach((n) => n.remove());
  const el = document.createElement("div");
  el.className = `study-banner tone-${tone}`;
  el.innerHTML = `<span class="study-banner-emoji">${emoji}</span><strong>${esc(text)}</strong>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}

function countUp(el, to, { duration = 900, prefix = "", suffix = "" } = {}) {
  if (!el) return;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = `${prefix}${Math.round(to * eased)}${suffix}`;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function studyRank(pct) {
  if (pct >= 90) return { stars: 3, title: "أسطورة الطب البيطري", line: "مستواك عالي جدًا — الامتحان ده بتاعك بإذن الله 👑" };
  if (pct >= 75) return { stars: 3, title: "دكتور شاطر", line: "أداء قوي! شوية تثبيت للأخطاء وتبقى في القمة 🌟" };
  if (pct >= 55) return { stars: 2, title: "ماشي صح", line: "أساس كويس — جولة تانية وهتتحسن بشكل ملحوظ 💪" };
  if (pct >= 30) return { stars: 1, title: "بداية موفقة", line: "كل جولة بتثبّت معلومة جديدة، كمّل ومتقلقش 🌱" };
  return { stars: 1, title: "أول خطوة", line: "الأهم إنك بدأت — الغلطات هي أسرع طريق للفهم 🐾" };
}

async function renderStudyQuizRunner(container, examId, opts = {}) {
  cleanupInteractive();
  const snap = await getDoc(doc(db, "exams", examId)).catch(() => null);
  if (!snap || !snap.exists()) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">${esc(t("noData"))}</p><a href="#/exams" class="btn btn-primary">${esc(t("backToExams"))}</a></div>`;
    return;
  }
  const exam = { id: snap.id, ...snap.data() };
  const subSnap = exam.subjectId ? await getDoc(doc(db, "subjects", exam.subjectId)).catch(() => null) : null;
  const subjectObj = subSnap && subSnap.exists() ? subSnap.data() : null;
  const subjectLabel = subjectObj ? [subjectObj.code, subjectObj.nameAr, subjectObj.nameEn].filter(Boolean).join(" — ") : "";
  const rawQuestions = Array.isArray(exam.questions) ? exam.questions : [];
  const questions = rawQuestions.map((q) => normalizeQuestion(q));
  const allItems = flattenStudyItems(questions);
  if (allItems.length === 0) {
    container.innerHTML = `<div class="empty-state"><p class="mb-4">لا توجد أسئلة مضافة في هذا الاختبار بعد.</p><a href="#/exams" class="btn btn-primary">${esc(t("backToExams"))}</a></div>`;
    return;
  }

  const firstAnswers = questions.map((q) => q.type === "passage" ? new Array(q.subQuestions.length).fill(null) : null);
  const firstSelfRatings = {};
  const firstAiGrades = {};
  let aiConfigCache = null;
  let queue = allItems.map((it) => ({ ...it }));
  let retryQueue = [];
  let seenRetryKeys = new Set();
  let masteredCount = 0;
  const totalTargetCount = allItems.length;
  let curIndex = 0, curAnswer = null, curGrade = null, curState = "answering";
  let combo = 0, bestCombo = 0, maxHearts = getStudyHearts(exam), hearts = maxHearts, unlimitedHearts = false;
  const heartsOff = maxHearts === 0; // الأدمن قفل القلوب لهذا الاختبار
  let inRetryRound = false, gameFinished = false, startedAt = Date.now(), passageOpen = true;
  // --- جديد: عناصر اللعبة ---
  const MAX_LIFELINES = 2;
  let lifelines = MAX_LIFELINES;
  const eliminatedByKey = new Map();   // key -> Set(optionIdx) تم حذفها بـ 50:50
  const assistedKeys = new Set();      // أسئلة اتحلت بمساعدة 50:50
  let sessionXp = 0, freshQ = true, halfwayShown = false, started = Boolean(opts.skipIntro);

  const setFirstAnswer = (item, ans) => {
    if (item.isRetry) return;
    if (item.subIdx !== null) firstAnswers[item.blockIdx][item.subIdx] = ans;
    else firstAnswers[item.blockIdx] = ans;
  };
  const hasCurrentInput = (q) => {
    if (q.type === "mcq") return curAnswer !== null && curAnswer !== undefined;
    if (q.type === "tf") return curAnswer === true || curAnswer === false;
    return String(curAnswer ?? "").trim().length > 0;
  };
  const formatDuration = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  function getHeartsHtml() {
    if (heartsOff) return "";
    if (unlimitedHearts) return `<span class="study-hearts unlimited">∞ ❤️</span>`;
    let out = "";
    for (let i = 0; i < maxHearts; i++) out += `<span class="study-heart ${i < hearts ? "full" : "lost"}">${i < hearts ? "❤️" : "🖤"}</span>`;
    return `<div class="study-hearts" aria-label="القلوب المتبقية ${hearts}">${out}</div>`;
  }

  function comboTier() { return combo >= 10 ? "legend" : combo >= 5 ? "blaze" : combo >= 3 ? "hot" : "warm"; }

  function renderCorrectAnswerBlock(q, grade) {
    if (q.type === "mcq") {
      const rightIdx = Number(q.answer);
      const rightOpt = q.options?.[rightIdx] ?? "—";
      return `<div class="study-fb-answer" dir="${detectTextDirection(rightOpt)}"><span class="study-fb-label">الإجابة الصحيحة:</span><strong>${esc(optionIndexToLetter(rightIdx, "en"))} — ${esc(rightOpt)}</strong></div>`;
    }
    if (q.type === "tf") {
      return `<div class="study-fb-answer"><span class="study-fb-label">الإجابة الصحيحة:</span><strong>${esc(Boolean(q.answer) ? t("trueLabel") : t("falseLabel"))}</strong></div>`;
    }
    if (q.type === "term") {
      const alts = (q.acceptedAnswers || []).length > 0 ? `<div class="text-xs text-muted mt-1">${esc(t("acceptedAnswersLabel"))}: ${q.acceptedAnswers.map((a) => esc(a)).join(" • ")}</div>` : "";
      return `<div class="study-fb-answer" dir="auto"><span class="study-fb-label">المصطلح الصحيح:</span><strong>${esc(q.answer || "—")}</strong>${grade?.feedbackNote ? `<div class="text-xs mt-1 text-gold fw-bold">• ${esc(grade.feedbackNote)}</div>` : ""}${alts}</div>`;
    }
    return `<div class="study-fb-answer" dir="auto"><span class="study-fb-label">${esc(t("modelAnswer"))}:</span><div style="white-space:pre-line;">${esc(q.answer || "لم تُضف إجابة نموذجية")}</div>${grade?.aiFeedback ? `<div class="study-ai-note mt-2"><span class="badge badge-info mb-1">${ico("sparkles", "ico-sm")} تعليق AI</span><div class="text-sm">${esc(grade.aiFeedback)}</div></div>` : ""}</div>`;
  }

  function applyOutcome(item, grade, { wasSkipped = false } = {}) {
    const assisted = assistedKeys.has(item.key) && !item.isRetry;
    grade._assisted = assisted;
    if (grade.status === "correct") {
      masteredCount++;
      if (assisted) {
        // صح بمساعدة 50:50: مفيش كومبو، نقاط أقل، وبيرجع تاني للمراجعة
        sessionXp += 2; playStudySound("partial"); xpPop(2);
        if (!seenRetryKeys.has(item.key)) { seenRetryKeys.add(item.key); retryQueue.push({ ...item, isRetry: true }); }
      } else {
        combo++; if (combo > bestCombo) bestCombo = combo;
        const gain = combo >= 3 ? 10 : 5;
        sessionXp += gain; playStudySound(combo >= 3 ? "combo" : "correct"); xpPop(gain);
        if (combo === 3) showStudyBanner("🔥", "كومبو ×3 — بدأت تولّع!", "hot");
        else if (combo === 5) showStudyBanner("⚡", "كومبو ×5 — مفيش حد يوقفك!", "blaze");
        else if (combo === 10) showStudyBanner("👑", "كومبو ×10 — أسطورة!", "legend");
        if (!heartsOff && combo > 0 && combo % 5 === 0 && !unlimitedHearts && hearts < maxHearts) {
          hearts++; toast("❤️ كسبت قلب جديد بسبب الكومبو!", "success");
        }
      }
    } else if (grade.status === "partial") {
      masteredCount++; combo = 0; sessionXp += 1; playStudySound("partial");
      if (!item.isRetry && !seenRetryKeys.has(item.key)) { seenRetryKeys.add(item.key); retryQueue.push({ ...item, isRetry: true }); }
    } else {
      combo = 0; if (!heartsOff && !unlimitedHearts && hearts > 0) hearts--; playStudySound("wrong");
      navigator.vibrate?.([30, 40, 30]);
      if (!item.isRetry && !seenRetryKeys.has(item.key)) { seenRetryKeys.add(item.key); retryQueue.push({ ...item, isRetry: true }); }
    }
    grade._wasSkipped = wasSkipped;
    curGrade = grade; curState = "feedback"; renderStep();
    if (!halfwayShown && !inRetryRound && totalTargetCount >= 6 && masteredCount >= Math.ceil(totalTargetCount / 2)) {
      halfwayShown = true; showStudyBanner("🚀", "نص الطريق خلص — كمّل يا بطل!", "calm");
    }
  }

  async function checkCurrentAnswer({ skip = false } = {}) {
    if (curState !== "answering" || gameFinished) return;
    const item = queue[curIndex], q = item.question;
    if (!skip && !hasCurrentInput(q)) { toast("اختار أو اكتب إجابتك الأول — أو اضغط تخطي", "warning"); return; }
    const submittedAns = skip ? null : curAnswer;
    setFirstAnswer(item, submittedAns);
    if (skip) { applyOutcome(item, gradeSingleQuestion(q, null), { wasSkipped: true }); return; }
    if (q.type === "essay" && canAiGradeEssay(q)) {
      if (!aiConfigCache) aiConfigCache = await loadAiConfig();
      if (aiConfigCache.enabled !== false) {
        curState = "checking"; renderStep();
        try {
          const singleItem = [{ key: item.key, question: q.q, modelAnswer: q.answer, keywords: q.keywords || [], studentAnswer: String(submittedAns || "").trim(), maxPoints: q.points || 1, passageContext: item.passage || "" }];
          const promptText = buildEssayGradingPrompt(singleItem, { strictness: aiConfigCache.strictness || "balanced", subjectName: subjectLabel, examTitle: pick(exam, "title") });
          const { rawText, modelUsed } = await callAiProvider(promptText, aiConfigCache, 20000);
          const aiG = parseAiGradingResponse(rawText, singleItem)[item.key];
          if (aiG) {
            aiG.model = modelUsed;
            if (!item.isRetry) firstAiGrades[item.key] = aiG;
            applyOutcome(item, gradeSingleQuestion(q, submittedAns, null, aiG));
            return;
          }
        } catch { toast("تعذر تصحيح AI — قيّم إجابتك ذاتيًا بالأسفل", "warning"); }
      }
    }
    const grade = gradeSingleQuestion(q, submittedAns);
    if (grade.status === "needs_self_review") { curGrade = grade; curState = "await_self"; renderStep(); return; }
    applyOutcome(item, grade);
  }

  function useLifeline() {
    if (curState !== "answering" || lifelines <= 0) return;
    const item = queue[curIndex], q = item.question;
    if (q.type !== "mcq" || eliminatedByKey.has(item.key + (item.isRetry ? "r" : ""))) return;
    const rightIdx = Number(q.answer);
    const wrong = (q.options || []).map((_, i) => i).filter((i) => i !== rightIdx);
    if (wrong.length < 3) { toast("50:50 بتشتغل بس لو في 4 اختيارات أو أكتر", "warning"); return; }
    const shuffled = wrong.sort(() => Math.random() - 0.5);
    const removed = new Set(shuffled.slice(0, 2));
    eliminatedByKey.set(item.key + (item.isRetry ? "r" : ""), removed);
    if (!item.isRetry) assistedKeys.add(item.key);
    if (curAnswer !== null && removed.has(curAnswer)) curAnswer = null;
    lifelines--; playStudySound("partial"); renderStep();
  }

  function advanceToNext() {
    if (curState !== "feedback" || gameFinished) return;
    if (!heartsOff && !unlimitedHearts && hearts === 0) {
      openModal({
        title: "💔 خلصت قلوبك في الجولة!",
        panelClass: "levelup-panel",
        bodyHtml: `<div class="levelup"><div class="mascot-bob">${mascot("sad", 118)}</div><h2>ولا يهمك يا بطل!</h2><p class="text-sm text-muted">الغلطة بتعلّم أكتر من الصح — اختار تكمّل إزاي:</p><div class="stack mt-4"><button type="button" class="btn btn-primary btn-block" id="study-continue-free">∞ كمّل بدون قلوب</button><button type="button" class="btn btn-secondary btn-block" id="study-restart-fresh">🔁 ابدأ الجولة من جديد</button><button type="button" class="btn btn-outline btn-block" id="study-end-now">إنهاء وحفظ النتيجة</button></div></div>`,
        onMount: (close) => {
          document.getElementById("study-continue-free").onclick = () => { unlimitedHearts = true; close(); proceedIndex(); };
          document.getElementById("study-restart-fresh").onclick = () => { close(); renderStudyQuizRunner(container, exam.id, { skipIntro: true }); };
          document.getElementById("study-end-now").onclick = () => { close(); finishStudyMode(); };
        }
      });
      return;
    }
    proceedIndex();
  }

  function proceedIndex() {
    if (curIndex < queue.length - 1) { curIndex++; curAnswer = null; curGrade = null; curState = "answering"; freshQ = true; renderStep(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (!inRetryRound && retryQueue.length > 0) { renderRetryInterstitial(); return; }
    finishStudyMode();
  }

  function renderRetryInterstitial() {
    cleanupInteractive();
    container.innerHTML = `<div class="study-wrap"><div class="card study-interstitial animate-in"><div class="mascot-bob mb-3">${mascot("think", 128)}</div><span class="badge badge-warning mb-2">⚔️ جولة تثبيت الأخطاء</span><h1 class="page-title mb-2" style="justify-content:center;">يلا نصلّح الـ ${retryQueue.length} أسئلة اللي فلتوا منك!</h1><p class="page-subtitle">كل سؤال هنا هتشوفه مرة كمان — لما تجيبه صح بيتثبت في دماغك.</p><div class="flex-row flex-wrap mt-5" style="justify-content:center;gap:12px;"><button type="button" class="btn btn-primary" id="start-retry-round">🔥 يلا نبدأ تصحيح الأخطاء</button><button type="button" class="btn btn-secondary" id="skip-retry-round">إنهاء وعرض النتيجة الآن</button></div></div></div>`;
    container.querySelector("#start-retry-round").onclick = () => { inRetryRound = true; queue = [...retryQueue]; retryQueue = []; curIndex = 0; curAnswer = null; curGrade = null; curState = "answering"; freshQ = true; attachKeyHandler(); renderStep(); };
    container.querySelector("#skip-retry-round").onclick = () => finishStudyMode();
  }

  async function finishStudyMode() {
    if (gameFinished) return;
    gameFinished = true; cleanupInteractive();
    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const finalEval = evaluateExamAttempt(questions, firstAnswers, firstSelfRatings, firstAiGrades);
    const maxXp = exam.xpReward !== undefined && exam.xpReward !== null ? Math.max(0, Number(exam.xpReward)) : 80;
    const baseXp = maxXp > 0 ? Math.max(Math.min(10, maxXp), Math.round((finalEval.percentage / 100) * maxXp)) : 0;
    const comboBonus = bestCombo >= 3 ? Math.min(30, bestCombo * 3) : 0;
    const earnedXp = baseXp + comboBonus;
    const examTitle = pick(exam, "title");
    const rank = studyRank(finalEval.percentage);
    const weakCount = seenRetryKeys.size;
    let savedAttemptId = null;
    try {
      const ref = await addDoc(collection(db, "examAttempts"), {
        uid: state.user.uid, userName: state.profile?.fullName || "", mode: "study", bestCombo,
        ...buildExamAttemptPayload({ exam, examTitle: `[مذاكرة] ${examTitle}`, questions, answers: firstAnswers, selfRatings: firstSelfRatings, aiGrades: firstAiGrades, evalRes: finalEval, earnedXp }),
        createdAt: serverTimestamp()
      });
      savedAttemptId = ref.id;
    } catch (err) { toast(`تعذر حفظ الجولة: ${mapError(err)}`, "warning"); }
    await awardXp(earnedXp, `وضع المذاكرة: ${examTitle} (${finalEval.percentage}%)`);
    playStudySound("win"); launchConfetti(rank.stars === 3 ? 220 : rank.stars === 2 ? 140 : 80, 2900);
    const weakItems = allItems.filter((it) => seenRetryKeys.has(it.key)).slice(0, 6);
    const weakHtml = weakItems.length ? `<div class="study-weak-list"><h3>🎯 راجع الأسئلة دي قبل الامتحان</h3>${weakItems.map((it) => `<div class="study-weak-item" dir="auto"><span class="study-q-num">${esc(it.label)}</span><span>${esc(String(it.question.q || "").slice(0, 110))}</span></div>`).join("")}${seenRetryKeys.size > weakItems.length ? `<p class="text-xs text-muted">+ ${seenRetryKeys.size - weakItems.length} أسئلة تانية في "عرض الامتحان متصحح"</p>` : ""}</div>` : `<p class="study-weak-none">🎉 مفيش ولا سؤال محتاج مراجعة!</p>`;
    const firstName = String(state.profile?.fullName || "").trim().split(/\s+/)[0] || "يا دكتور";
    const starsHtml = [1, 2, 3].map((n) => `<span class="study-star ${n <= rank.stars ? "on" : ""}" style="--d:${n * 260}ms">★</span>`).join("");
    container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-summary animate-in">
      <div class="study-summary-hero"><div class="mascot-bob">${mascot(rank.stars >= 2 ? "cheer" : "happy", 124)}</div>
        <div class="study-stars" aria-label="${rank.stars} من 3 نجوم">${starsHtml}</div>
        <h1 class="study-rank-title">${esc(rank.title)}</h1>
        <p class="study-rank-line">${esc(firstName)}، ${esc(rank.line)}</p></div>
      <div class="study-ring" style="--pct:${finalEval.percentage}"><div class="study-ring-inner"><strong id="sum-acc">0%</strong><span>دقة أول محاولة</span></div></div>
      <p class="page-subtitle mb-2">${esc(examTitle)}</p>
      <div class="study-summary-stats">
        <div class="study-stat-tile combo"><span class="text-xs fw-bold">أعلى كومبو</span><strong>🔥 ×${bestCombo}</strong></div>
        <div class="study-stat-tile time"><span class="text-xs fw-bold">الوقت</span><strong>${formatDuration(elapsedSec)}</strong></div>
        <div class="study-stat-tile weak"><span class="text-xs fw-bold">محتاجة مراجعة</span><strong>${weakCount}</strong></div>
        <div class="study-stat-tile xp"><span class="text-xs fw-bold">نقاط XP</span><strong id="sum-xp">+0</strong></div>
      </div>
      ${weakHtml}
      <p class="study-xp-breakdown">${baseXp} XP على الدقة${comboBonus ? ` + ${comboBonus} XP مكافأة الكومبو` : ""}</p>
      <div class="flex-row flex-wrap mt-5" style="justify-content:center;gap:10px;">
        <button type="button" class="btn btn-primary" id="study-replay-btn">🔁 العب تاني</button>
        ${savedAttemptId ? `<a href="#/exams/review/${encodeURIComponent(savedAttemptId)}" class="btn btn-outline">${ico("eye", "ico-sm")} عرض الامتحان متصحح</a>` : ""}
        <a href="#/exams" class="btn btn-secondary">← ${esc(t("backToExams"))}</a>
      </div></div></div>`;
    countUp(container.querySelector("#sum-acc"), finalEval.percentage, { suffix: "%" });
    countUp(container.querySelector("#sum-xp"), earnedXp, { prefix: "+" });
    container.querySelector("#study-replay-btn")?.addEventListener("click", () => renderStudyQuizRunner(container, exam.id, { skipIntro: true }));
  }

  function renderControl(q, item) {
    const locked = curState !== "answering";
    if (q.type === "mcq") {
      const rightIdx = Number(q.answer);
      const gone = eliminatedByKey.get(item.key + (item.isRetry ? "r" : "")) || new Set();
      return `<div class="stack st-options">${(q.options || []).map((opt, oIdx) => {
        const isPicked = curAnswer === oIdx, isRight = oIdx === rightIdx;
        let cls = curState === "feedback" ? (isRight ? "correct" : (isPicked ? "wrong" : "")) : (isPicked ? "selected" : "");
        if (gone.has(oIdx)) cls += " eliminated";
        return `<button type="button" class="quiz-option ${cls}" style="--i:${oIdx}" data-st-opt="${oIdx}" ${locked || gone.has(oIdx) ? "disabled" : ""} dir="${detectTextDirection(opt)}"><span class="quiz-opt-letter">${esc(optionIndexToLetter(oIdx, "en"))}</span><span>${esc(opt)}</span></button>`;
      }).join("")}</div>`;
    }
    if (q.type === "tf") {
      const rightBool = Boolean(q.answer);
      const box = (val, label, iconName) => {
        const isPicked = curAnswer === val, isRight = rightBool === val;
        let cls = curState === "feedback" ? (isRight ? "correct" : (isPicked ? "wrong" : "")) : (isPicked ? "selected" : "");
        return `<button type="button" class="quiz-option tf-option ${cls}" style="--i:${val ? 0 : 1}" data-st-tf="${val}" ${locked ? "disabled" : ""}><span class="quiz-opt-letter">${ico(iconName, "ico-sm")}</span><span>${esc(label)}</span></button>`;
      };
      return `<div class="tf-grid">${box(true, t("trueLabel"), "check")}${box(false, t("falseLabel"), "x")}</div>`;
    }
    if (q.type === "term") return `<input type="text" id="st-term-inp" class="exam-text-input" dir="auto" value="${esc(curAnswer || "")}" ${locked ? "disabled" : ""} placeholder="${esc(t("writeTermPlaceholder"))}" autocomplete="off" />`;
    return `<textarea id="st-essay-inp" class="exam-text-input exam-essay-input" dir="auto" ${locked ? "disabled" : ""} placeholder="${esc(t("writeEssayPlaceholder"))}">${esc(curAnswer || "")}</textarea>`;
  }

  function renderDrawerHtml(item) {
    const q = item.question;
    if (curState === "answering") return `<div class="study-drawer state-idle"><div class="study-drawer-inner"><button type="button" class="btn btn-secondary" id="st-skip-btn">تخطي السؤال</button><button type="button" class="btn btn-primary study-cta" id="st-check-btn" ${hasCurrentInput(q) ? "" : "disabled"}>${ico("check", "ico-sm")} تحقق من الإجابة</button></div></div>`;
    if (curState === "checking") return `<div class="study-drawer state-checking"><div class="study-drawer-inner" style="justify-content:center;gap:14px;"><div class="spinner" style="width:28px;height:28px;"></div><strong>جاري تصحيح AI...</strong></div></div>`;
    if (curState === "await_self") return `<div class="study-drawer state-partial"><div class="study-drawer-inner study-drawer-col"><div class="study-fb-head"><div class="study-fb-badge">?</div><strong>قارن إجابتك بالإجابة النموذجية</strong></div>${renderCorrectAnswerBlock(q, curGrade)}${q.explanation ? `<div class="study-fb-exp"><strong>💡 الشرح:</strong> ${esc(q.explanation)}</div>` : ""}<div class="self-grade-group mt-3"><button type="button" class="self-grade-btn active-full" data-st-rate="1">✓ صح كاملة</button><button type="button" class="self-grade-btn active-partial" data-st-rate="0.5">◐ صح جزئي</button><button type="button" class="self-grade-btn active-zero" data-st-rate="0">✕ غلط — هعيدها</button></div></div></div>`;
    const st = curGrade?.status || "wrong";
    const assisted = Boolean(curGrade?._assisted);
    const drawerCls = st === "correct" ? "state-correct" : st === "partial" ? "state-partial" : "state-wrong";
    const title = st === "correct"
      ? (assisted ? "صح بمساعدة 50:50 — هتراجعها تاني 👀" : item.isRetry ? pickRand(STUDY_PRAISE_RETRY) : combo >= 3 ? `${pickRand(STUDY_PRAISE_COMBO)} (×${combo})` : pickRand(STUDY_PRAISE_OK))
      : (st === "partial" ? "إجابة جزئية" : (curGrade?._wasSkipped ? "تم التخطي" : pickRand(STUDY_PRAISE_WRONG)));
    const gainChip = st === "correct" ? `<span class="study-gain-chip">+${assisted ? 2 : combo >= 3 ? 10 : 5} XP</span>` : st === "wrong" && !heartsOff && !unlimitedHearts ? `<span class="study-gain-chip loss">−1 ❤️</span>` : "";
    const nextLabel = curIndex >= queue.length - 1 ? (!inRetryRound && retryQueue.length > 0 ? `جولة الأخطاء (${retryQueue.length}) ←` : "عرض النتيجة النهائية ←") : "السؤال التالي ←";
    return `<div class="study-drawer ${drawerCls} animate-drawer"><div class="study-drawer-inner study-drawer-fb"><div class="study-fb-body"><div class="study-fb-head"><div class="study-fb-badge">${st === "correct" ? "✓" : st === "partial" ? "◐" : "✕"}</div><div class="study-fb-mascot">${mascot(st === "correct" ? "cheer" : st === "partial" ? "think" : "sad", 54)}</div><h3 class="study-fb-title">${esc(title)}</h3>${gainChip}</div>${renderCorrectAnswerBlock(q, curGrade)}${q.explanation ? `<div class="study-fb-exp"><strong>💡 الشرح:</strong> ${esc(q.explanation)}</div>` : ""}</div><button type="button" class="btn ${st === "correct" ? "btn-success" : "btn-primary"} study-cta" id="st-next-btn">${esc(nextLabel)}</button></div></div>`;
  }

  function renderIntro() {
    const qCount = totalTargetCount;
    container.innerHTML = `<div class="study-wrap study-wrap-end"><div class="card study-intro animate-in">
      <a href="#/exams" class="btn btn-secondary btn-icon study-intro-close" aria-label="رجوع">${ico("x", "ico-sm")}</a>
      <div class="mascot-bob">${mascot("happy", 132)}</div>
      <span class="badge badge-gold">🎮 وضع المذاكرة</span>
      <h1 class="study-intro-title">${esc(pick(exam, "title"))}</h1>
      ${subjectLabel ? `<p class="page-subtitle">${esc(subjectLabel)}</p>` : ""}
      <div class="study-steps">
        <div class="study-step"><b>1</b><span>اختار إجابتك</span></div>
        <div class="study-step"><b>2</b><span>اضغط "تحقق"</span></div>
        <div class="study-step"><b>3</b><span>اقرا الشرح وكمّل</span></div>
      </div>
      <p class="study-intro-note">مفيش وقت ومفيش رسوب — ده تدريب. ${qCount} سؤال${heartsOff ? "، من غير قلوب" : `، و${maxHearts} قلوب`}، وأي سؤال تغلط فيه هيرجعلك في الآخر عشان يثبت.</p>
      <div class="study-chips">
        ${heartsOff ? "" : `<span class="study-chip">❤️ ${maxHearts} قلوب</span>`}
        <span class="study-chip">🔥 كومبو = نقاط أكتر</span>
        <span class="study-chip">½ 50:50 × ${MAX_LIFELINES}</span>
      </div>
      <button type="button" class="btn btn-secondary study-help-link" id="study-help-open">❓ اشرحلي اللعبة بالتفصيل</button>
      <button type="button" class="btn btn-primary btn-block study-cta study-start-btn" id="study-start">يلا نبدأ</button>
    </div></div>`;
    container.querySelector("#study-help-open").onclick = () => openStudyHelp({ maxHearts, lifelines: MAX_LIFELINES });
    container.querySelector("#study-start").onclick = () => { started = true; startedAt = Date.now(); freshQ = true; renderStep(); };
  }

  function renderStep() {
    if (!started) { renderIntro(); return; }
    const item = queue[curIndex], q = item.question;
    const progressPct = inRetryRound ? Math.round(((curIndex + (curState === "feedback" ? 1 : 0)) / Math.max(1, queue.length)) * 100) : Math.min(100, Math.round((masteredCount / Math.max(1, totalTargetCount)) * 100));
    const img = safeUrl(q.imageUrl), pImg = safeUrl(item.passageImageUrl);
    const isFresh = freshQ; freshQ = false;
    const fx = curState === "feedback" ? (curGrade?.status === "correct" ? "fx-correct" : curGrade?.status === "wrong" ? "fx-wrong" : "fx-partial") : "";
    const canLifeline = q.type === "mcq" && curState === "answering" && lifelines > 0 && !eliminatedByKey.has(item.key + (item.isRetry ? "r" : "")) && (q.options || []).length >= 4;
    container.innerHTML = `<div class="study-wrap"><div class="study-topbar"><a href="#/exams" class="btn btn-secondary btn-icon" aria-label="خروج">${ico("x", "ico-sm")}</a><div class="study-progress-shell"><div class="progress-track study-progress-track"><div class="progress-fill ${inRetryRound ? "is-retry" : ""}" style="width:${progressPct}%"></div></div><span class="text-xs fw-bold text-muted">${inRetryRound ? `أخطاء ${curIndex + 1}/${queue.length}` : `${curIndex + 1}/${queue.length}`}</span></div>${combo >= 2 ? `<span class="study-combo-pill tier-${comboTier()}">🔥 ×${combo}</span>` : ""}<span class="study-xp-chip" title="نقاط الجولة — للحماس بس، الـ XP الحقيقي بيتحسب في الآخر">🎯 ${sessionXp}</span>${getHeartsHtml()}<button type="button" class="btn btn-secondary btn-icon" id="st-help-btn" aria-label="شرح اللعبة">؟</button><button type="button" class="btn btn-secondary btn-icon" id="st-sound-btn" aria-label="الصوت">${studySoundEnabled ? "🔊" : "🔇"}</button></div><div class="study-stage ${isFresh ? "stagger" : ""}">${item.isRetry ? `<div class="study-retry-banner">🔁 سؤال للمراجعة</div>` : ""}${item.passage ? `<details class="card study-passage-box" ${passageOpen ? "open" : ""}><summary class="study-passage-summary">${esc(item.passageTitle)}</summary>${pImg ? `<img src="${esc(pImg)}" style="max-width:100%;max-height:220px;border-radius:12px;margin:0.75rem 0;" />` : ""}<div class="passage-body mt-2">${esc(item.passage)}</div></details>` : ""}<div class="card study-q-card ${isFresh ? "animate-in" : ""} ${fx}"><div class="flex-between mb-3"><div class="flex-row flex-wrap"><span class="study-q-num">${esc(item.label)}</span>${qTypeBadge(q.type)}</div><div class="flex-row" style="gap:8px;">${canLifeline ? `<button type="button" class="study-lifeline" id="st-lifeline" title="يشيل اختيارين غلط">½ <small>×${lifelines}</small></button>` : ""}<span class="badge badge-neutral">${q.points} ${esc(t("pointsLabel"))}</span></div></div><h2 class="study-q-title" dir="${detectTextDirection(q.q)}">${esc(q.q)}</h2>${img ? `<img src="${esc(img)}" class="study-q-img" />` : ""}${renderControl(q, item)}</div></div>${renderDrawerHtml(item)}</div>`;
    const detailsEl = container.querySelector(".study-passage-box");
    detailsEl?.addEventListener("toggle", () => { passageOpen = detailsEl.open; });
    container.querySelector("#st-sound-btn")?.addEventListener("click", () => { studySoundEnabled = !studySoundEnabled; localStorage.setItem("akhilla_study_sound", studySoundEnabled ? "on" : "off"); renderStep(); });
    container.querySelector("#st-help-btn")?.addEventListener("click", () => openStudyHelp({ maxHearts, lifelines: MAX_LIFELINES }));
    container.querySelector("#st-lifeline")?.addEventListener("click", useLifeline);
    container.querySelectorAll("[data-st-opt]").forEach((btn) => { btn.onclick = () => { if (curState !== "answering") return; curAnswer = Number(btn.dataset.stOpt); container.querySelectorAll("[data-st-opt]").forEach((b) => b.classList.toggle("selected", Number(b.dataset.stOpt) === curAnswer)); const chk = document.getElementById("st-check-btn"); if (chk) chk.disabled = false; }; });
    container.querySelectorAll("[data-st-tf]").forEach((btn) => { btn.onclick = () => { if (curState !== "answering") return; curAnswer = btn.dataset.stTf === "true"; container.querySelectorAll("[data-st-tf]").forEach((b) => b.classList.toggle("selected", (b.dataset.stTf === "true") === curAnswer)); const chk = document.getElementById("st-check-btn"); if (chk) chk.disabled = false; }; });
    const termInp = container.querySelector("#st-term-inp");
    if (termInp) { termInp.addEventListener("input", () => { curAnswer = termInp.value; const chk = document.getElementById("st-check-btn"); if (chk) chk.disabled = !termInp.value.trim(); }); if (curState === "answering") termInp.focus(); }
    const essayInp = container.querySelector("#st-essay-inp");
    if (essayInp) { essayInp.addEventListener("input", () => { curAnswer = essayInp.value; const chk = document.getElementById("st-check-btn"); if (chk) chk.disabled = !essayInp.value.trim(); }); }
    container.querySelector("#st-skip-btn")?.addEventListener("click", () => checkCurrentAnswer({ skip: true }));
    container.querySelector("#st-check-btn")?.addEventListener("click", () => checkCurrentAnswer({ skip: false }));
    container.querySelector("#st-next-btn")?.addEventListener("click", advanceToNext);
    container.querySelectorAll("[data-st-rate]").forEach((btn) => { btn.onclick = () => { const ratio = Number(btn.dataset.stRate); if (!item.isRetry) firstSelfRatings[item.key] = ratio; applyOutcome(item, gradeSingleQuestion(q, curAnswer, ratio)); }; });
  }

  function attachKeyHandler() {
    if (activeKeyHandler) window.removeEventListener("keydown", activeKeyHandler);
    activeKeyHandler = (e) => {
      if (gameFinished || document.getElementById("m-backdrop")) return;
      if (!started) { if (e.key === "Enter") { e.preventDefault(); started = true; startedAt = Date.now(); freshQ = true; renderStep(); } return; }
      const tag = document.activeElement?.tagName, key = e.key.toLowerCase();
      if (e.key === "Enter") {
        if (tag === "TEXTAREA" && !e.ctrlKey && !e.metaKey) return;
        if (curState === "answering" && hasCurrentInput(queue[curIndex].question)) { e.preventDefault(); checkCurrentAnswer({ skip: false }); }
        else if (curState === "feedback") { e.preventDefault(); advanceToNext(); }
        return;
      }
      if (curState !== "answering" || ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      const q = queue[curIndex]?.question;
      if (q?.type === "mcq") {
        const map = { "1":0,a:0,"2":1,b:1,"3":2,c:2,"4":3,d:3,"5":4,e:4,"6":5,f:5 };
        const gone = eliminatedByKey.get(queue[curIndex].key + (queue[curIndex].isRetry ? "r" : "")) || new Set();
        if (key in map && map[key] < (q.options?.length || 0) && !gone.has(map[key])) { curAnswer = map[key]; renderStep(); }
      } else if (q?.type === "tf") { if (key==="1"||key==="t"||key==="a") { curAnswer = true; renderStep(); } if (key==="2"||key==="f"||key==="b") { curAnswer = false; renderStep(); } }
    };
    window.addEventListener("keydown", activeKeyHandler);
  }
  attachKeyHandler();
  renderStep();
}

async function renderProfile(container) {
  const p = state.profile;
  const attemptsSnap = await getDocs(query(collection(db, "examAttempts"), where("uid", "==", state.user.uid))).catch(() => ({ docs: [] }));
  const attempts = attemptsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    .slice(0, 10);

  const hasPhoto = Boolean(safeAvatarUrl(p.avatarUrl));

  container.innerHTML = `
    <div class="page-header"><h1 class="page-title">${esc(t("profile"))}</h1></div>

    <div class="dashboard-split">
      <div class="card">
        <div class="flex-row flex-wrap mb-6">
          <label class="avatar-upload-box" title="اضغط لتغيير الصورة الشخصية">
            ${renderAvatar(p, 96, "1.8rem")}
            <div class="avatar-upload-overlay">
              ${ico("camera")}
              <span>تغيير</span>
            </div>
            <input type="file" id="avatar-file-input" accept="image/*" class="hidden" />
          </label>
          <div>
            <h3>${esc(p.fullName)}</h3>
            <div class="flex-row mt-1 mb-2">${roleBadge(p.role)} ${statusBadge(p.accountStatus)}</div>
            <div class="flex-row flex-wrap">
              <button type="button" class="btn btn-outline btn-sm" id="pick-avatar-btn">${ico("camera", "ico-sm")} رفع صورة شخصية</button>
              ${hasPhoto ? `<button type="button" class="btn btn-danger btn-sm" id="remove-avatar-btn">حذف الصورة</button>` : ""}
            </div>
          </div>
        </div>

        <form id="prof-form">
          <div class="form-group"><label class="form-label">${esc(t("fullName"))}</label><input id="p-name" class="form-control" required minlength="3" value="${esc(p.fullName)}" /></div>
          <div class="form-group"><label class="form-label">${esc(t("email"))}</label><input class="form-control" disabled value="${esc(p.email)}" /></div>
          <div class="form-group"><label class="form-label">${esc(t("phone"))}</label><input id="p-phone" class="form-control" value="${esc(p.phone || "")}" /></div>
          <button type="submit" class="btn btn-primary">${esc(t("save"))}</button>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${ico("award")} سجل محاولات الاختبارات</h2>
          ${attempts.length > 0 ? `<a href="#/exams/history" class="text-xs fw-bold">عرض السجل الكامل →</a>` : ""}
        </div>
        ${attempts.length === 0 ? `<div class="empty-state">لم تقم بحل أي اختبار بعد.</div>` : `
          <div class="stack">
            ${attempts.map((a) => `
              <div class="resource-item">
                <div>
                  <strong class="text-sm">${esc(a.examTitle || "اختبار")}</strong>
                  <div class="text-xs text-muted">${fmtDate(a.createdAt)}</div>
                </div>
                <div class="flex-row flex-wrap">
                  <span class="badge ${Number(a.percentage) >= 60 ? "badge-success" : "badge-warning"}">${a.score}/${a.total} (${a.percentage}%)</span>
                  <a href="#/exams/review/${encodeURIComponent(a.id)}" class="btn btn-outline btn-sm">${ico("eye", "ico-sm")} ${esc(t("viewGradedExam"))}</a>
                </div>
              </div>`).join("")}
          </div>`}
      </div>
    </div>`;

  container.insertAdjacentHTML("beforeend", achievementsHtml(p, attemptsSnap.docs.length));

  const fileInput = container.querySelector("#avatar-file-input");
  container.querySelector("#pick-avatar-btn")?.addEventListener("click", () => fileInput?.click());

  fileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressAvatarFile(file);
      await updateDoc(doc(db, "users", state.user.uid), {
        avatarUrl: compressedDataUrl,
        updatedAt: serverTimestamp()
      });
      toast("تم تحديث الصورة الشخصية بنجاح!", "success");
    } catch (err) {
      toast(mapError(err), "error");
    }
  });

  container.querySelector("#remove-avatar-btn")?.addEventListener("click", async () => {
    await updateDoc(doc(db, "users", state.user.uid), {
      avatarUrl: null,
      updatedAt: serverTimestamp()
    });
    toast("تم حذف الصورة الشخصية", "info");
  });

  container.querySelector("#prof-form").onsubmit = async (e) => {
    e.preventDefault();
    await updateDoc(doc(db, "users", state.user.uid), {
      fullName: container.querySelector("#p-name").value.trim(),
      phone: container.querySelector("#p-phone").value.trim() || null,
      updatedAt: serverTimestamp()
    });
    toast(t("save"), "success");
  };
}

/* =========================================================
   15. Admin Views
   ========================================================= */
async function renderAdminOverview(container) {
  const [usersSnap, subjSnap, lecsSnap, examsSnap] = await Promise.all([
    getDocs(collection(db, "users")).catch(() => null),
    getDocs(collection(db, "subjects")).catch(() => null),
    getDocs(collection(db, "lectures")).catch(() => null),
    getDocs(collection(db, "exams")).catch(() => null)
  ]);

  const users = usersSnap ? usersSnap.docs.map((d) => d.data()) : [];
  container.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">${esc(t("adminOverview"))}</h1>
      <div class="flex-row flex-wrap">
        <a href="#/admin/users" class="btn btn-primary btn-sm">${ico("users", "ico-sm")} ${esc(t("adminUsers"))}</a>
        <a href="#/admin/academic" class="btn btn-secondary btn-sm">${ico("layers", "ico-sm")} ${esc(t("adminAcademic"))}</a>
        <a href="#/admin/exams" class="btn btn-outline btn-sm">${ico("exam", "ico-sm")} ${esc(t("adminExams"))}</a>
        <button type="button" class="btn btn-secondary btn-sm" id="overview-ai-btn">${ico("sparkles", "ico-sm")} إعدادات الذكاء الاصطناعي</button>
      </div>
    </div>
    <section class="grid grid-cols-4">
      <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">${esc(t("totalUsers"))}</span><div class="stat-value">${usersSnap ? users.length : "—"}</div></div><div class="stat-icon">${ico("community", "ico-lg")}</div></div>
      <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">${esc(t("approvedStudents"))}</span><div class="stat-value text-success">${usersSnap ? users.filter((u) => u.role === "student" && u.accountStatus === "approved").length : "—"}</div></div><div class="stat-icon">${ico("award", "ico-lg")}</div></div>
      <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">${esc(t("pendingUsers"))}</span><div class="stat-value text-warning">${usersSnap ? users.filter((u) => u.accountStatus === "pending").length : "—"}</div></div><div class="stat-icon">${ico("clock", "ico-lg")}</div></div>
      <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">المواد / المحاضرات / الاختبارات</span><div class="stat-value text-primary-brand">${subjSnap ? subjSnap.size : 0} / ${lecsSnap ? lecsSnap.size : 0} / ${examsSnap ? examsSnap.size : 0}</div></div><div class="stat-icon">${ico("layers", "ico-lg")}</div></div>
    </section>`;
  container.querySelector("#overview-ai-btn")?.addEventListener("click", openAiSettingsModal);
}

async function renderAdminUsers(container) {
  const [snap, yearsSnap] = await Promise.all([
    getDocs(collection(db, "users")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "academicYears")).catch(() => ({ docs: [] }))
  ]);

  const users = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  const years = sortByOrder(yearsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((y) => y.isActive !== false));
  const isSuper = state.profile.role === "super_admin";
  const canManageUsers = isSuper || hasPerm("users.manage");
  const canApproveUsers = isSuper || hasPerm("users.approve") || hasPerm("users.manage");

  let searchTerm = "";
  let statusFilter = "all";

  const totalXpSum = users.reduce((sum, u) => sum + Number(u.stats?.xp || 0), 0);
  const approvedCount = users.filter((u) => u.accountStatus === "approved").length;
  const pendingCount = users.filter((u) => u.accountStatus === "pending").length;

  function renderView() {
    const qLower = searchTerm.trim().toLowerCase();
    const filtered = users.filter((u) => {
      if (statusFilter === "admins") {
        if (u.role !== "admin" && u.role !== "super_admin") return false;
      } else if (statusFilter !== "all" && u.accountStatus !== statusFilter) {
        return false;
      }
      if (!qLower) return true;
      return (u.fullName || "").toLowerCase().includes(qLower) || (u.email || "").toLowerCase().includes(qLower);
    });

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${esc(t("adminUsers"))}</h1>
          <p class="page-subtitle">إدارة الحسابات، الموافقات، الصلاحيات، والتحكم الكامل في نقاط المستخدمين (XP)</p>
        </div>
        ${canManageUsers ? `
          <button type="button" class="btn btn-primary" id="admin-add-user-btn">${ico("users", "ico-sm")} + إضافة مستخدم جديد</button>
        ` : ""}
      </div>

      <section class="grid grid-cols-4 mb-6">
        <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">${esc(t("totalUsers"))}</span><div class="stat-value">${users.length}</div></div><div class="stat-icon">${ico("community", "ico-lg")}</div></div>
        <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">الحسابات المعتمدة</span><div class="stat-value text-success">${approvedCount}</div></div><div class="stat-icon">${ico("check", "ico-lg")}</div></div>
        <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">${esc(t("pendingUsers"))}</span><div class="stat-value text-warning">${pendingCount}</div></div><div class="stat-icon">${ico("clock", "ico-lg")}</div></div>
        <div class="card stat-card"><div><span class="text-xs text-muted fw-bold">إجمالي نقاط الدفعة</span><div class="stat-value text-gold">${totalXpSum} XP</div></div><div class="stat-icon" style="background:var(--accent-gold-soft);color:var(--accent-gold);">${ico("zap", "ico-lg")}</div></div>
      </section>

      <div class="card mb-4" style="padding:var(--space-4);">
        <div class="admin-toolbar">
          <div class="pill-tabs">
            <button type="button" class="pill-tab ${statusFilter === "all" ? "active" : ""}" data-uf="all">${esc(t("all"))} (${users.length})</button>
            <button type="button" class="pill-tab ${statusFilter === "pending" ? "active" : ""}" data-uf="pending">بانتظار الموافقة (${pendingCount})</button>
            <button type="button" class="pill-tab ${statusFilter === "approved" ? "active" : ""}" data-uf="approved">معتمد (${approvedCount})</button>
            <button type="button" class="pill-tab ${statusFilter === "suspended" ? "active" : ""}" data-uf="suspended">موقوف</button>
            <button type="button" class="pill-tab ${statusFilter === "admins" ? "active" : ""}" data-uf="admins">الإدارة</button>
          </div>
          <div class="search-input-wrap">
            <input type="search" id="users-search-inp" class="form-control" placeholder="ابحث بالاسم أو البريد الإلكتروني..." value="${esc(searchTerm)}" />
          </div>
        </div>
      </div>

      <div class="card" style="padding:0;"><div class="table-wrap"><table class="data-table">
        <thead><tr>
          <th>${esc(t("fullName"))}</th>
          <th>${esc(t("email"))}</th>
          <th>النقط (XP)</th>
          <th>الدور</th>
          <th>الحالة</th>
          <th>${esc(t("actions"))}</th>
        </tr></thead>
        <tbody>${filtered.length === 0 ? `<tr><td colspan="6" style="text-align:center;padding:2rem;" class="text-muted">لا يوجد مستخدمون مطابقون للبحث.</td></tr>` : filtered.map((u) => {
          const uXp = Number(u.stats?.xp || 0);
          const uLvl = Number(u.stats?.level || Math.floor(uXp / 200) + 1);
          const canDeleteThis = canManageUsers && u.id !== state.user.uid && u.role !== "super_admin";
          return `
            <tr>
              <td>
                <div class="flex-row">
                  ${renderAvatar(u, 36, "0.84rem")}
                  <div>
                    <strong class="text-sm">${esc(u.fullName)}</strong>
                    ${u.academicYearId ? `<div class="text-xs text-muted mono">${esc(u.academicYearId)}</div>` : ""}
                  </div>
                </div>
              </td>
              <td class="mono text-xs">${esc(u.email)}</td>
              <td>
                <span class="xp-pill-live">${ico("zap", "ico-sm")} ${uXp} XP • Lv.${uLvl}</span>
              </td>
              <td>${roleBadge(u.role)}</td>
              <td>${statusBadge(u.accountStatus)}</td>
              <td><div class="flex-row flex-wrap" style="gap:6px;">
                ${canManageUsers ? `<button type="button" class="btn btn-outline btn-sm" data-xp-uid="${esc(u.id)}">${ico("zap", "ico-sm")} النقط</button>` : ""}
                ${canApproveUsers && u.id !== state.user.uid && u.accountStatus !== "approved" ? `<button type="button" class="btn btn-success btn-sm" data-st="approved" data-uid="${esc(u.id)}">${esc(u.accountStatus === "pending" ? t("approve") : "تفعيل")}</button>` : ""}
                ${canApproveUsers && u.id !== state.user.uid && u.accountStatus === "pending" ? `<button type="button" class="btn btn-danger btn-sm" data-st="rejected" data-uid="${esc(u.id)}">${esc(t("reject"))}</button>` : ""}
                ${canApproveUsers && u.id !== state.user.uid && u.accountStatus === "approved" && u.role !== "super_admin" ? `<button type="button" class="btn btn-danger btn-sm" data-st="suspended" data-uid="${esc(u.id)}">${esc(t("suspend"))}</button>` : ""}
                ${isSuper && u.id !== state.user.uid ? `<button type="button" class="btn btn-secondary btn-sm" data-role="${esc(u.id)}">${esc(t("editRole"))}</button>` : ""}
                ${canDeleteThis ? `<button type="button" class="btn btn-danger btn-sm" data-del-uid="${esc(u.id)}" title="حذف المستخدم">${esc(t("delete"))}</button>` : ""}
              </div></td>
            </tr>`;
        }).join("")}
        </tbody>
      </table></div></div>`;

    container.querySelectorAll("[data-uf]").forEach((btn) => {
      btn.onclick = () => { statusFilter = btn.dataset.uf; renderView(); };
    });

    const searchInp = container.querySelector("#users-search-inp");
    searchInp?.addEventListener("input", () => {
      searchTerm = searchInp.value;
      const pos = searchInp.selectionStart;
      renderView();
      const nextInp = container.querySelector("#users-search-inp");
      if (nextInp) {
        nextInp.focus();
        if (pos !== null) nextInp.setSelectionRange(pos, pos);
      }
    });

    // Add New User Modal (via secondary Firebase App so current admin stays signed in)
    container.querySelector("#admin-add-user-btn")?.addEventListener("click", () => {
      const yearOpts = years.length > 0
        ? years.map((y) => `<option value="${esc(y.id)}">${esc(pick(y, "name"))}</option>`).join("")
        : `<option value="year_1">${esc(t("defaultYear"))}</option>`;

      openModal({
        title: "إضافة مستخدم جديد للمنصة",
        bodyHtml: `
          <form id="admin-create-user-form">
            <div class="form-group">
              <label class="form-label">${esc(t("fullName"))}</label>
              <input name="fullName" class="form-control" required minlength="3" placeholder="الاسم الثلاثي للطالب أو المشرف" />
            </div>
            <div class="grid grid-cols-2">
              <div class="form-group">
                <label class="form-label">${esc(t("email"))}</label>
                <input name="email" type="email" class="form-control" required placeholder="student@akhilla.edu" />
              </div>
              <div class="form-group">
                <label class="form-label">${esc(t("password"))}</label>
                <input name="password" type="password" class="form-control" required minlength="6" placeholder="6 أحرف على الأقل" />
              </div>
            </div>
            <div class="grid grid-cols-2">
              <div class="form-group">
                <label class="form-label">${esc(t("academicYear"))}</label>
                <select name="academicYearId" class="form-control" required>${yearOpts}</select>
              </div>
              <div class="form-group">
                <label class="form-label">نقاط بداية (XP)</label>
                <input name="initialXp" type="number" min="0" class="form-control" value="0" />
              </div>
            </div>
            <div class="grid grid-cols-2">
              <div class="form-group">
                <label class="form-label">الحالة المبدئية</label>
                <select name="accountStatus" class="form-control">
                  <option value="approved" selected>معتمد فورًا (يدخل مباشرة)</option>
                  <option value="pending">قيد المراجعة</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">الدور</label>
                <select name="role" class="form-control" ${isSuper ? "" : "disabled"}>
                  <option value="student" selected>طالب (student)</option>
                  ${isSuper ? `<option value="content_contributor">مساهم محتوى</option><option value="admin">مشرف (admin)</option>` : ""}
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="submit" class="btn btn-primary" id="admin-create-user-submit">إنشاء الحساب</button>
            </div>
          </form>`,
        onMount: (close) => {
          document.getElementById("admin-create-user-form").onsubmit = async (e) => {
            e.preventDefault();
            const d = Object.fromEntries(new FormData(e.target));
            const submitBtn = document.getElementById("admin-create-user-submit");
            submitBtn.disabled = true;
            let secApp = null;
            try {
              secApp = initializeApp(FIREBASE_CONFIG, `adminCreator_${Date.now()}`);
              const secAuth = getAuth(secApp);
              const secDb = getFirestore(secApp);
              const email = d.email.trim().toLowerCase();
              const fullName = d.fullName.trim();
              const initXp = Math.max(0, Number(d.initialXp || 0));
              const initLvl = Math.floor(initXp / 200) + 1;

              const cred = await createUserWithEmailAndPassword(secAuth, email, d.password);
              await updateProfile(cred.user, { displayName: fullName });

              const basePayload = {
                uid: cred.user.uid,
                fullName,
                email,
                academicYearId: d.academicYearId || "year_1",
                studentIdNumber: null,
                phone: null,
                avatarUrl: null,
                role: "student",
                permissions: [],
                accountStatus: "pending",
                rejectionReason: null,
                completedLectureIds: [],
                preferences: { theme: "dark", lang: "ar" },
                stats: { xp: 0, level: 1, completedLectures: 0, lastActivityAt: null, lastLectureTitle: null },
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
              };
              await setDoc(doc(secDb, "users", cred.user.uid), basePayload);
              await signOut(secAuth);
              await deleteApp(secApp);
              secApp = null;

              const adminUpdates = {
                accountStatus: d.accountStatus || "approved",
                approvedBy: state.user.uid,
                approvedAt: d.accountStatus === "pending" ? null : serverTimestamp(),
                "stats.xp": initXp,
                "stats.level": initLvl,
                updatedAt: serverTimestamp()
              };
              if (isSuper && d.role && d.role !== "student") {
                adminUpdates.role = d.role;
              }
              await updateDoc(doc(db, "users", cred.user.uid), adminUpdates);
              await logAudit("USER_CREATED_BY_ADMIN", "user", cred.user.uid, { email, fullName, initXp });

              close();
              toast(`تم إنشاء حساب ${fullName} بنجاح!`, "success");
              renderAdminUsers(container);
            } catch (err) {
              if (secApp) await deleteApp(secApp).catch(() => null);
              toast(mapError(err), "error");
              submitBtn.disabled = false;
            }
          };
        }
      });
    });

    // Manage XP Points Modal
    container.querySelectorAll("[data-xp-uid]").forEach((btn) => (btn.onclick = () => {
      const u = users.find((x) => x.id === btn.dataset.xpUid);
      if (!u) return;
      const curXp = Number(u.stats?.xp || 0);
      const curLvl = Number(u.stats?.level || Math.floor(curXp / 200) + 1);
      let mode = "add"; // "add" | "sub" | "set"

      openModal({
        title: `التحكم في النقط (XP) — ${u.fullName}`,
        bodyHtml: `
          <div class="card mb-4" style="background:var(--bg-canvas);padding:var(--space-4);">
            <div class="flex-between">
              <div class="flex-row">
                ${renderAvatar(u, 42, "0.95rem")}
                <div>
                  <strong>${esc(u.fullName)}</strong>
                  <div class="text-xs text-muted mono">${esc(u.email)}</div>
                </div>
              </div>
              <span class="xp-pill-live">${ico("zap", "ico-sm")} ${curXp} XP • Lv.${curLvl}</span>
            </div>
          </div>

          <div class="qtype-tabs mb-3">
            <button type="button" class="qtype-tab active" data-xp-mode="add">+ إضافة نقط</button>
            <button type="button" class="qtype-tab" data-xp-mode="sub">− خصم نقط</button>
            <button type="button" class="qtype-tab" data-xp-mode="set">= تعيين رصيد محدد</button>
          </div>

          <div class="xp-preset-grid mb-4" id="xp-presets">
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="10">+10 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="25">+25 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="50">+50 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="100">+100 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="-10">-10 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="-25">-25 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="-50">-50 XP</button>
            <button type="button" class="btn btn-secondary btn-sm" data-xp-preset="-100">-100 XP</button>
          </div>

          <form id="xp-adjust-form">
            <div class="grid grid-cols-2">
              <div class="form-group">
                <label class="form-label" id="xp-amount-label">مقدار النقاط المضافة</label>
                <input id="xp-amount-inp" type="number" min="0" class="form-control" value="50" required />
              </div>
              <div class="form-group">
                <label class="form-label">السبب (اختياري)</label>
                <input id="xp-reason-inp" class="form-control" placeholder="مثال: مكافأة تفاعل / تصحيح" />
              </div>
            </div>

            <div class="alert alert-success flex-between mb-4" id="xp-preview-box">
              <span class="text-sm fw-bold">الرصيد الجديد المتوقع:</span>
              <strong class="mono" id="xp-preview-val">${curXp + 50} XP (Lv.${Math.floor((curXp + 50) / 200) + 1})</strong>
            </div>

            <div class="modal-footer">
              <button type="submit" class="btn btn-primary" id="xp-save-btn">حفظ تعديل النقط</button>
            </div>
          </form>`,
        onMount: (close) => {
          const amtInp = document.getElementById("xp-amount-inp");
          const lbl = document.getElementById("xp-amount-label");
          const prevVal = document.getElementById("xp-preview-val");

          const computeNext = () => {
            const val = Math.max(0, Number(amtInp.value || 0));
            if (mode === "add") return curXp + val;
            if (mode === "sub") return Math.max(0, curXp - val);
            return val;
          };

          const syncPreview = () => {
            const nextXp = computeNext();
            const nextLvl = Math.floor(nextXp / 200) + 1;
            prevVal.textContent = `${nextXp} XP (Lv.${nextLvl})`;
          };

          const setMode = (nextMode) => {
            mode = nextMode;
            document.querySelectorAll("[data-xp-mode]").forEach((b) => b.classList.toggle("active", b.dataset.xpMode === mode));
            lbl.textContent = mode === "add" ? "مقدار النقاط المضافة" : mode === "sub" ? "مقدار النقاط المخصومة" : "الرصيد الجديد الكامل (XP)";
            syncPreview();
          };

          document.querySelectorAll("[data-xp-mode]").forEach((b) => (b.onclick = () => setMode(b.dataset.xpMode)));
          document.querySelectorAll("[data-xp-preset]").forEach((b) => (b.onclick = () => {
            const delta = Number(b.dataset.xpPreset);
            setMode(delta >= 0 ? "add" : "sub");
            amtInp.value = Math.abs(delta);
            syncPreview();
          }));
          amtInp.addEventListener("input", syncPreview);

          document.getElementById("xp-adjust-form").onsubmit = async (e) => {
            e.preventDefault();
            const nextXp = computeNext();
            const nextLvl = Math.floor(nextXp / 200) + 1;
            const reason = document.getElementById("xp-reason-inp").value.trim();
            const saveBtn = document.getElementById("xp-save-btn");
            saveBtn.disabled = true;
            try {
              const updates = {
                "stats.xp": nextXp,
                "stats.level": nextLvl,
                "stats.lastActivityAt": serverTimestamp(),
                updatedAt: serverTimestamp()
              };
              if (reason) updates["stats.lastLectureTitle"] = `تعديل إداري: ${reason}`;
              await updateDoc(doc(db, "users", u.id), updates);
              if (u.id === state.user.uid && state.profile) {
                state.profile = { ...state.profile, stats: { ...(state.profile.stats || {}), xp: nextXp, level: nextLvl } };
              }
              await logAudit("USER_XP_UPDATED", "user", u.id, { beforeXp: curXp, afterXp: nextXp, mode, reason });
              close();
              toast(`تم تحديث نقاط ${u.fullName} إلى ${nextXp} XP`, "success");
              renderAdminUsers(container);
            } catch (err) {
              toast(mapError(err), "error");
              saveBtn.disabled = false;
            }
          };
        }
      });
    }));

    // Delete User Modal
    container.querySelectorAll("[data-del-uid]").forEach((btn) => (btn.onclick = () => {
      const u = users.find((x) => x.id === btn.dataset.delUid);
      if (!u) return;
      openModal({
        title: "تأكيد حذف المستخدم",
        bodyHtml: `
          <div class="alert alert-danger mb-4">
            <div>
              <strong>تنبيه:</strong> سيتم حذف حساب <strong>${esc(u.fullName)}</strong> (${esc(u.email)}) نهائيًا من قاعدة بيانات المنصة ولائحة الشرف.
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" id="cancel-del-u">إلغاء</button>
            <button type="button" class="btn btn-danger" id="confirm-del-u">${esc(t("delete"))} نهائيًا</button>
          </div>`,
        onMount: (close) => {
          document.getElementById("cancel-del-u").onclick = close;
          document.getElementById("confirm-del-u").onclick = async () => {
            const delBtn = document.getElementById("confirm-del-u");
            delBtn.disabled = true;
            try {
              await deleteDoc(doc(db, "users", u.id));
              await logAudit("USER_DELETED", "user", u.id, { email: u.email, fullName: u.fullName });
              close();
              toast(`تم حذف حساب ${u.fullName}`, "info");
              renderAdminUsers(container);
            } catch (err) {
              toast(mapError(err), "error");
              delBtn.disabled = false;
            }
          };
        }
      });
    }));

    // Approve / Reject / Suspend
    container.querySelectorAll("[data-st]").forEach((btn) => (btn.onclick = async () => {
      const uid = btn.dataset.uid;
      const status = btn.dataset.st;
      let reason = null;
      if (status === "rejected" || status === "suspended") {
        reason = prompt(state.lang === "ar" ? "اذكر سبب القرار:" : "Enter reason:");
        if (!reason?.trim()) return;
      }
      try {
        await updateDoc(doc(db, "users", uid), {
          accountStatus: status,
          rejectionReason: status === "approved" ? null : reason,
          approvedBy: state.user.uid,
          approvedAt: status === "approved" ? serverTimestamp() : null,
          updatedAt: serverTimestamp()
        });
        await logAudit(`USER_STATUS_${status.toUpperCase()}`, "user", uid, { status, reason });
        toast(t("save"), "success");
        renderAdminUsers(container);
      } catch (err) {
        toast(mapError(err), "error");
      }
    }));

    // Edit Role & Permissions
    container.querySelectorAll("[data-role]").forEach((btn) => (btn.onclick = () => {
      const u = users.find((x) => x.id === btn.dataset.role);
      if (!u) return;
      openModal({
        title: `${t("editRole")} — ${u.fullName}`,
        bodyHtml: `
          <form id="rm-form">
            <div class="form-group">
              <label class="form-label">Role</label>
              <select id="rm-role" class="form-control">
                ${["student", "content_contributor", "admin", "super_admin"].map((r) => `<option value="${r}" ${u.role === r ? "selected" : ""}>${r}</option>`).join("")}
              </select>
            </div>
            <div class="form-group" id="rm-perms" style="${u.role === "admin" ? "" : "display:none;"}">
              ${ALL_PERMS.map((p) => `<label class="flex-row text-sm"><input type="checkbox" name="perm" value="${p}" ${(u.permissions || []).includes(p) ? "checked" : ""}/><span class="mono">${p}</span></label>`).join("")}
            </div>
            <div class="modal-footer"><button type="submit" class="btn btn-primary">${esc(t("save"))}</button></div>
          </form>`,
        onMount: (close) => {
          const sel = document.getElementById("rm-role");
          const box = document.getElementById("rm-perms");
          sel.onchange = () => { box.style.display = sel.value === "admin" ? "block" : "none"; };
          document.getElementById("rm-form").onsubmit = async (e) => {
            e.preventDefault();
            const role = sel.value;
            const permissions = role === "admin" ? Array.from(document.querySelectorAll('input[name="perm"]:checked')).map((i) => i.value) : [];
            close();
            await updateDoc(doc(db, "users", u.id), { role, permissions, updatedAt: serverTimestamp() });
            await logAudit("USER_ROLE_UPDATED", "user", u.id, { role, permissions });
            toast(t("save"), "success");
            renderAdminUsers(container);
          };
        }
      });
    }));
  }

  renderView();
}

function buildResourceRowHtml(res = { type: "video", title: "", url: "" }) {
  return `
    <div class="resource-row grid grid-cols-3" style="gap:8px;align-items:center;background:var(--bg-surface);padding:10px;border-radius:12px;border:1px solid var(--border-subtle);">
      <select class="form-control res-type">
        ${Object.entries(RESOURCE_TYPES).map(([k, v]) => `<option value="${k}" ${res.type === k ? "selected" : ""}>${esc(state.lang === "ar" ? v.ar : v.en)}</option>`).join("")}
      </select>
      <input class="form-control res-title" placeholder="عنوان المرفق (مثال: فيديو الشرح / تفريغ)" value="${esc(res.title || "")}" />
      <div class="flex-row" style="gap:6px;">
        <input class="form-control mono text-xs res-url" placeholder="https://..." value="${esc(res.url || "")}" required />
        <button type="button" class="btn btn-danger btn-icon remove-res-btn">×</button>
      </div>
    </div>`;
}

function collectResourcesFrom(rootEl) {
  return Array.from(rootEl.querySelectorAll(".resource-row"))
    .map((row) => {
      const type = row.querySelector(".res-type")?.value || "link";
      const title = row.querySelector(".res-title")?.value.trim() || "";
      const url = safeUrl(row.querySelector(".res-url")?.value);
      return url ? { type, title, url } : null;
    })
    .filter(Boolean);
}

async function renderAdminAcademic(container, selectedSubjectId = null) {
  const [ySnap, sSnap, subSnap, lecSnap] = await Promise.all([
    getDocs(collection(db, "academicYears")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "semesters")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "lectures")).catch(() => ({ docs: [] }))
  ]);

  const years = sortByOrder(ySnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  const semesters = sortByOrder(sSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  const subjects = sortByOrder(subSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  const allLectures = sortByOrder(lecSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

  const activeSubjectId =
    selectedSubjectId && subjects.some((s) => s.id === selectedSubjectId)
      ? selectedSubjectId
      : subjects[0]?.id || "";
  const activeSubject = subjects.find((s) => s.id === activeSubjectId) || null;
  const activeLectures = allLectures.filter((l) => l.subjectId === activeSubjectId);

  container.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">${esc(t("adminAcademic"))}</h1>
      ${years.length === 0 ? `<button id="seed-y1" class="btn btn-primary">${esc(t("seedYear1"))}</button>` : ""}
    </div>

    <div class="card mb-6">
      <div class="card-header"><h2 class="card-title">${ico("book")} المواد الدراسية</h2></div>
      <form id="add-sub" class="grid grid-cols-3 mb-4">
        <select name="academicYearId" class="form-control" required>${years.map((y) => `<option value="${esc(y.id)}">${esc(pick(y, "name"))}</option>`).join("")}</select>
        <select name="semesterId" class="form-control" required>${semesters.map((s) => `<option value="${esc(s.id)}">${esc(pick(s, "name"))}</option>`).join("")}</select>
        <input name="code" class="form-control" placeholder="كود المادة (مثال: HIST-101)" required />
        <input name="nameAr" class="form-control" placeholder="اسم المادة بالعربي" required />
        <input name="nameEn" class="form-control" placeholder="Subject Name (EN - اختياري)" />
        <button type="submit" class="btn btn-primary" ${semesters.length === 0 ? "disabled" : ""}>+ إضافة مادة</button>
      </form>
      <div class="stack">
        ${subjects.map((s) => {
          const count = allLectures.filter((l) => l.subjectId === s.id).length;
          return `
            <div class="resource-item" style="${s.id === activeSubjectId ? "border-color:var(--brand-primary);" : ""}">
              <div class="flex-row flex-wrap">
                <strong class="mono">${esc(s.code)}</strong>
                <span>— ${esc(pick(s, "name"))}</span>
                <span class="badge badge-info">${count} ${esc(t("lecture"))}</span>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-outline btn-sm" data-manage-sub="${esc(s.id)}">${esc(t("manageLectures"))}</button>
                <button type="button" class="btn btn-danger btn-sm" data-del-sub="${esc(s.id)}">${esc(t("delete"))}</button>
              </div>
            </div>`;
        }).join("") || `<div class="empty-state">${esc(t("noData"))}</div>`}
      </div>
    </div>

    <div class="card" id="lectures-admin-card">
      <div class="card-header">
        <h2 class="card-title">${ico("layers")} ${esc(t("manageLectures"))} ${activeSubject ? `— ${esc(pick(activeSubject, "name"))}` : ""}</h2>
        ${subjects.length > 0 ? `
          <select id="lec-subject-select" class="form-control" style="max-width:290px;">
            ${subjects.map((s) => `<option value="${esc(s.id)}" ${s.id === activeSubjectId ? "selected" : ""}>${esc(s.code)} — ${esc(pick(s, "name"))}</option>`).join("")}
          </select>` : ""}
      </div>

      ${!activeSubject ? `<div class="empty-state">${esc(t("noData"))}</div>` : `
        <form id="add-lec-form" class="mb-6" style="background:var(--bg-canvas);padding:var(--space-5);border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
          <h3 class="text-sm fw-extrabold mb-3">+ ${esc(t("addLecture"))}</h3>
          <div class="grid grid-cols-3">
            <div class="form-group">
              <label class="form-label">${esc(t("lectureOrder"))}</label>
              <input name="order" type="number" min="1" class="form-control" value="${activeLectures.length + 1}" required />
            </div>
            <div class="form-group">
              <label class="form-label">${esc(t("lectureTitleAr"))}</label>
              <input name="titleAr" class="form-control" placeholder="مثال: المحاضرة الأولى — Epithelial Tissue" required />
            </div>
            <div class="form-group">
              <label class="form-label">${esc(t("lectureTitleEn"))}</label>
              <input name="titleEn" class="form-control" placeholder="Lecture 1 — Epithelial Tissue" />
            </div>
          </div>

          <div class="form-group">
            <div class="flex-between mb-2">
              <label class="form-label">${esc(t("lectureResources"))}</label>
              <button type="button" class="btn btn-outline btn-sm" id="add-res-row-btn">+ ${esc(t("addResourceBtn"))}</button>
            </div>
            <div id="res-rows-list" class="stack">
              ${buildResourceRowHtml({ type: "video", title: "فيديو الشرح", url: "" })}
              ${buildResourceRowHtml({ type: "pdf", title: "ملف المحاضرة PDF", url: "" })}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">${esc(t("lectureSummary"))}</label>
            <textarea name="summaryAr" class="form-control" placeholder="اكتب أهم نقاط المحاضرة أو ملاحظات للطلاب..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary">${ico("check", "ico-sm")} حفظ المحاضرة ومرفقاتها</button>
        </form>

        <div class="stack">
          ${activeLectures.map((l) => {
            const resList = getLectureResources(l);
            return `
              <div class="resource-item">
                <div>
                  <div class="flex-row flex-wrap">
                    <span class="badge badge-gold">#${Number(l.order || 1)}</span>
                    <strong>${esc(pick(l, "title"))}</strong>
                    <span class="badge badge-indigo">${resList.length} مرفقات</span>
                  </div>
                  ${pick(l, "summary") ? `<p class="text-xs text-muted mt-1">${esc(pick(l, "summary"))}</p>` : ""}
                </div>
                <div class="flex-row">
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-lec="${esc(l.id)}">${esc(t("edit"))}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-lec="${esc(l.id)}">${esc(t("delete"))}</button>
                </div>
              </div>`;
          }).join("") || `<div class="empty-state">${esc(t("noLectures"))}</div>`}
        </div>
      `}
    </div>`;

  const resListContainer = container.querySelector("#res-rows-list");
  resListContainer?.addEventListener("click", (e) => {
    if (e.target.closest(".remove-res-btn")) e.target.closest(".resource-row")?.remove();
  });
  container.querySelector("#add-res-row-btn")?.addEventListener("click", () => {
    resListContainer?.insertAdjacentHTML("beforeend", buildResourceRowHtml({ type: "summary", title: "", url: "" }));
  });

  container.querySelector("#seed-y1")?.addEventListener("click", async () => {
    await setDoc(doc(db, "academicYears", "year_1"), { code: "year_1", nameAr: "الفرقة الأولى", nameEn: "Year 1", order: 1, isActive: true, createdBy: state.user.uid, createdAt: serverTimestamp() });
    await addDoc(collection(db, "semesters"), { academicYearId: "year_1", nameAr: "الفصل الأول", nameEn: "Semester 1", order: 1, isActive: true, createdAt: serverTimestamp() });
    await addDoc(collection(db, "semesters"), { academicYearId: "year_1", nameAr: "الفصل الثاني", nameEn: "Semester 2", order: 2, isActive: true, createdAt: serverTimestamp() });
    toast(t("save"), "success");
    renderAdminAcademic(container);
  });

  container.querySelector("#add-sub")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const ref = await addDoc(collection(db, "subjects"), {
      academicYearId: d.academicYearId,
      semesterId: d.semesterId,
      code: d.code.trim().toUpperCase(),
      nameAr: d.nameAr.trim(),
      nameEn: (d.nameEn || d.nameAr).trim(),
      order: subjects.length + 1,
      isActive: true,
      lectureCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await logAudit("SUBJECT_CREATED", "subject", ref.id, { code: d.code.toUpperCase() });
    toast(t("save"), "success");
    renderAdminAcademic(container, ref.id);
  });

  container.querySelectorAll("[data-manage-sub]").forEach((b) => (b.onclick = () => {
    renderAdminAcademic(container, b.dataset.manageSub).then(() => {
      document.getElementById("lectures-admin-card")?.scrollIntoView({ behavior: "smooth" });
    });
  }));

  container.querySelector("#lec-subject-select")?.addEventListener("change", (e) => renderAdminAcademic(container, e.target.value));

  container.querySelectorAll("[data-del-sub]").forEach((b) => (b.onclick = async () => {
    await deleteDoc(doc(db, "subjects", b.dataset.delSub));
    toast(t("save"), "success");
    renderAdminAcademic(container);
  }));

  container.querySelector("#add-lec-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeSubject) return;
    const d = Object.fromEntries(new FormData(e.target));
    const titleAr = d.titleAr.trim();
    const summaryAr = (d.summaryAr || "").trim();
    const resources = collectResourcesFrom(e.target);

    const ref = await addDoc(collection(db, "lectures"), {
      subjectId: activeSubject.id,
      academicYearId: activeSubject.academicYearId || "",
      order: Number(d.order || activeLectures.length + 1),
      titleAr,
      titleEn: (d.titleEn || titleAr).trim(),
      summaryAr,
      summaryEn: summaryAr,
      resources,
      isActive: true,
      createdBy: state.user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await logAudit("LECTURE_CREATED", "lecture", ref.id, { titleAr, resourcesCount: resources.length });
    toast(t("save"), "success");
    renderAdminAcademic(container, activeSubject.id);
  });

  container.querySelectorAll("[data-edit-lec]").forEach((b) => (b.onclick = () => {
    const lec = activeLectures.find((x) => x.id === b.dataset.editLec);
    if (!lec) return;
    const existingRes = getLectureResources(lec);
    openModal({
      title: `${t("editLecture")} — #${lec.order}`,
      bodyHtml: `
        <form id="edit-lec-form">
          <div class="grid grid-cols-2">
            <div class="form-group"><label class="form-label">${esc(t("lectureOrder"))}</label><input name="order" type="number" min="1" class="form-control" value="${Number(lec.order || 1)}" required /></div>
            <div class="form-group"><label class="form-label">${esc(t("lectureTitleAr"))}</label><input name="titleAr" class="form-control" value="${esc(lec.titleAr || "")}" required /></div>
          </div>
          <div class="form-group">
            <div class="flex-between mb-2">
              <label class="form-label">${esc(t("lectureResources"))}</label>
              <button type="button" class="btn btn-outline btn-sm" id="modal-add-res">+ ${esc(t("addResourceBtn"))}</button>
            </div>
            <div id="modal-res-list" class="stack">
              ${existingRes.map((r) => buildResourceRowHtml(r)).join("")}
            </div>
          </div>
          <div class="form-group"><label class="form-label">${esc(t("lectureSummary"))}</label><textarea name="summaryAr" class="form-control">${esc(lec.summaryAr || "")}</textarea></div>
          <div class="modal-footer"><button type="submit" class="btn btn-primary">${esc(t("save"))}</button></div>
        </form>`,
      onMount: (close) => {
        const listEl = document.getElementById("modal-res-list");
        listEl.addEventListener("click", (ev) => {
          if (ev.target.closest(".remove-res-btn")) ev.target.closest(".resource-row")?.remove();
        });
        document.getElementById("modal-add-res").onclick = () => {
          listEl.insertAdjacentHTML("beforeend", buildResourceRowHtml({ type: "video", title: "", url: "" }));
        };
        document.getElementById("edit-lec-form").onsubmit = async (ev) => {
          ev.preventDefault();
          const d = Object.fromEntries(new FormData(ev.target));
          const titleAr = d.titleAr.trim();
          const summaryAr = (d.summaryAr || "").trim();
          const resources = collectResourcesFrom(ev.target);
          close();
          await updateDoc(doc(db, "lectures", lec.id), {
            order: Number(d.order || 1),
            titleAr,
            titleEn: titleAr,
            summaryAr,
            summaryEn: summaryAr,
            resources,
            updatedAt: serverTimestamp()
          });
          toast(t("save"), "success");
          renderAdminAcademic(container, activeSubject?.id);
        };
      }
    });
  }));

  container.querySelectorAll("[data-del-lec]").forEach((b) => (b.onclick = async () => {
    await deleteDoc(doc(db, "lectures", b.dataset.delLec));
    toast(t("save"), "success");
    renderAdminAcademic(container, activeSubject?.id);
  }));
}

function createEmptyQuestionDraft(type = "mcq") {
  if (type === "tf") return { type: "tf", q: "", imageUrl: "", answer: true, points: 1, explanation: "" };
  if (type === "term") return { type: "term", q: "", imageUrl: "", answer: "", acceptedAnswers: [], fuzzyMatch: true, caseSensitive: false, points: 1, explanation: "" };
  if (type === "essay") return { type: "essay", q: "", imageUrl: "", answer: "", keywords: [], gradingMode: "ai", points: 2, explanation: "" };
  if (type === "passage") return { type: "passage", title: "Read the following passage carefully and answer the questions below:", passage: "", imageUrl: "", subQuestions: [createEmptyQuestionDraft("mcq")] };
  return { type: "mcq", q: "", imageUrl: "", options: ["", "", "", ""], answer: 0, points: 1, explanation: "" };
}

function renderSingleBuilderFieldsHtml(draft, prefix = "main", isSub = false, subIdx = null) {
  const tVal = draft.type || "mcq";
  const subAttr = isSub ? `data-sub-idx="${subIdx}"` : "";
  let specificHtml = "";

  if (tVal === "mcq") {
    const opts = Array.isArray(draft.options) && draft.options.length >= 2 ? draft.options : ["", "", "", ""];
    specificHtml = `
      <div class="grid grid-cols-2 mb-3">
        ${opts.map((opt, oIdx) => `
          <div class="form-group" style="margin-bottom:var(--space-2);">
            <div class="flex-between mb-1">
              <label class="form-label" style="margin:0;">الاختيار ${esc(optionIndexToLetter(oIdx, "en"))}</label>
              ${opts.length > 2 ? `<button type="button" class="btn btn-danger btn-sm" style="padding:2px 7px;font-size:0.72rem;" data-rem-opt="${oIdx}" ${subAttr}>×</button>` : ""}
            </div>
            <input class="form-control" dir="auto" data-b-opt="${oIdx}" ${subAttr} value="${esc(opt)}" placeholder="اكتب الاختيار ${esc(optionIndexToLetter(oIdx, "en"))}..." required />
          </div>`).join("")}
      </div>
      <div class="flex-between flex-wrap mb-3" style="gap:10px;">
        <div class="flex-row">
          <label class="form-label" style="margin:0;">الإجابة الصحيحة:</label>
          <select class="form-control" style="width:150px;" data-b-field="answer" ${subAttr}>
            ${opts.map((_, oIdx) => `<option value="${oIdx}" ${Number(draft.answer) === oIdx ? "selected" : ""}>الاختيار ${esc(optionIndexToLetter(oIdx, "en"))}</option>`).join("")}
          </select>
        </div>
        ${opts.length < 6 ? `<button type="button" class="btn btn-secondary btn-sm" data-add-opt="1" ${subAttr}>+ إضافة اختيار</button>` : ""}
      </div>`;
  } else if (tVal === "tf") {
    const isTrue = draft.answer !== false;
    specificHtml = `
      <div class="form-group">
        <label class="form-label">الإجابة الصحيحة</label>
        <div class="tf-grid">
          <label class="quiz-option tf-option ${isTrue ? "selected" : ""}" style="padding:0.7rem;">
            <input type="radio" name="${esc(prefix)}-tf-${subIdx ?? "m"}" value="true" data-b-tf="true" ${subAttr} ${isTrue ? "checked" : ""} style="accent-color:var(--brand-primary);" />
            <span>${esc(t("trueLabel"))}</span>
          </label>
          <label class="quiz-option tf-option ${!isTrue ? "selected" : ""}" style="padding:0.7rem;">
            <input type="radio" name="${esc(prefix)}-tf-${subIdx ?? "m"}" value="false" data-b-tf="false" ${subAttr} ${!isTrue ? "checked" : ""} style="accent-color:var(--brand-primary);" />
            <span>${esc(t("falseLabel"))}</span>
          </label>
        </div>
      </div>`;
  } else if (tVal === "term") {
    const accStr = Array.isArray(draft.acceptedAnswers) ? draft.acceptedAnswers.join(" | ") : "";
    specificHtml = `
      <div class="grid grid-cols-2">
        <div class="form-group">
          <label class="form-label">المصطلح / الإجابة الصحيحة الأساسية</label>
          <input class="form-control" dir="auto" data-b-field="answer" ${subAttr} value="${esc(draft.answer || "")}" placeholder="مثال: Transitional epithelium" required />
        </div>
        <div class="form-group">
          <label class="form-label">إجابات بديلة مقبولة (افصل بـ | اختياري)</label>
          <input class="form-control" dir="auto" data-b-field="acceptedAnswers" ${subAttr} value="${esc(accStr)}" placeholder="مثال: Urothelium | النسيج الانتقالي" />
        </div>
      </div>
      <label class="flex-row text-xs mb-3" style="cursor:pointer;">
        <input type="checkbox" data-b-check="fuzzyMatch" ${subAttr} ${draft.fuzzyMatch !== false ? "checked" : ""} />
        <span>السماح بالتصحيح الذكي للفروق الإملائية الطفيفة (حرف واحد) وتطبيع الهمزات والـ (ال)</span>
      </label>`;
  } else if (tVal === "essay") {
    const kwStr = Array.isArray(draft.keywords) ? draft.keywords.join(" | ") : "";
    specificHtml = `
      <div class="form-group">
        <label class="form-label">${esc(t("modelAnswer"))}</label>
        <textarea class="form-control" dir="auto" data-b-field="answer" ${subAttr} placeholder="اكتب الإجابة النموذجية الكاملة..." required>${esc(draft.answer || "")}</textarea>
      </div>
      <div class="grid grid-cols-2">
        <div class="form-group">
          <label class="form-label">كلمات/نقاط مفتاحية للتصحيح التلقائي (اختياري — افصل بـ | أو فاصلة)</label>
          <input class="form-control" dir="auto" data-b-field="keywords" ${subAttr} value="${esc(kwStr)}" placeholder="مثال: stretch | umbrella cells | tight junctions" />
          <span class="form-hint">إذا تُركت فارغة، يقارن الطالب إجابته المقفلة بالإجابة النموذجية قبل الحفظ.</span>
        </div>
        <div class="form-group">
          <label class="form-label">نظام تقييم السؤال المقالي</label>
          <select class="form-control" data-b-field="gradingMode" ${subAttr}>
            <option value="ai" ${!draft.gradingMode || draft.gradingMode === "ai" ? "selected" : ""}>✨ تصحيح ذكي بالـ AI (تلقائي)</option>
            <option value="keywords" ${draft.gradingMode === "keywords" ? "selected" : ""}>تلقائي بالكلمات المفتاحية فقط</option>
            <option value="self" ${draft.gradingMode === "self" ? "selected" : ""}>مقارنة ذاتية مقفلة أمام النموذج</option>
            <option value="auto" ${draft.gradingMode === "auto" ? "selected" : ""}>تلقائي بالتطابق المعنوي مع النموذج</option>
          </select>
        </div>
      </div>`;
  }

  return `
    <div class="grid grid-cols-2">
      <div class="form-group">
        <label class="form-label">نص السؤال</label>
        <textarea class="form-control" dir="auto" data-b-field="q" ${subAttr} placeholder="اكتب نص السؤال هنا..." required>${esc(draft.q || "")}</textarea>
      </div>
      <div class="form-group">
        <div class="grid grid-cols-2">
          <div>
            <label class="form-label">الدرجة (Points)</label>
            <input type="number" step="0.5" min="0.5" class="form-control" data-b-field="points" ${subAttr} value="${esc(draft.points ?? 1)}" />
          </div>
          <div>
            <label class="form-label">رابط صورة (اختياري)</label>
            <input class="form-control mono text-xs" data-b-field="imageUrl" ${subAttr} value="${esc(draft.imageUrl || "")}" placeholder="https://..." />
          </div>
        </div>
        <label class="form-label mt-2">تفسير الإجابة (اختياري)</label>
        <input class="form-control" dir="auto" data-b-field="explanation" ${subAttr} value="${esc(draft.explanation || "")}" placeholder="يظهر للطالب بعد التسليم..." />
      </div>
    </div>
    ${specificHtml}`;
}

async function renderAdminExams(container, selectedExamId = null) {
  const [subSnap, examSnap] = await Promise.all([
    getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "exams")).catch(() => ({ docs: [] }))
  ]);

  const subjects = sortByOrder(subSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  const exams = examSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));

  const activeExamId =
    selectedExamId && exams.some((e) => e.id === selectedExamId)
      ? selectedExamId
      : exams[0]?.id || "";
  const activeExam = exams.find((e) => e.id === activeExamId) || null;
  const rawQuestions = Array.isArray(activeExam?.questions) ? activeExam.questions : [];
  const questions = rawQuestions.map((q) => normalizeQuestion(q));
  const activeStats = getExamStats({ questions });

  let editingIdx = null;
  let filterQType = "all";
  let draft = createEmptyQuestionDraft("mcq");

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${esc(t("adminExams"))}</h1>
        <p class="page-subtitle">أنشئ اختبارات متكاملة (اختيار، صح وغلط، مصطلح، مقالي بالـ AI، وقطع إنجليزي) يدويًا أو بالاستيراد الذكي</p>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="ai-settings-open-btn">${ico("sparkles", "ico-sm")} إعدادات تصحيح المقالي بالـ AI</button>
    </div>

    <div class="card mb-6">
      <div class="card-header"><h2 class="card-title">+ إنشاء اختبار جديد</h2></div>
      <form id="create-exam-form" class="grid grid-cols-4">
        <select name="subjectId" class="form-control" required>
          ${subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.code)} — ${esc(pick(s, "name"))}</option>`).join("")}
        </select>
        <select name="examType" class="form-control">
          ${Object.entries(EXAM_TYPES).map(([k, v]) => `<option value="${k}">${esc(v.ar)}</option>`).join("")}
        </select>
        <input name="titleAr" class="form-control" placeholder="عنوان الاختبار (مثال: ميدتيرم الإنجليزي / الهستولوجي)" required />
        <div class="flex-row">
          <input name="durationMinutes" type="number" min="0" class="form-control" placeholder="المدة (د)" value="15" title="المدة بالدقائق (0=مفتوح)" />
          <input name="xpReward" type="number" min="0" class="form-control" placeholder="XP" value="80" title="أقصى نقاط XP للاختبار" />
          <input name="studyHearts" type="number" min="0" max="10" class="form-control" placeholder="❤️" value="5" title="عدد قلوب وضع المذاكرة (0 = بدون قلوب)" />
          <button type="submit" class="btn btn-primary" ${subjects.length === 0 ? "disabled" : ""}>إنشاء</button>
        </div>
      </form>

      <div class="stack mt-4">
        ${exams.map((ex) => {
          const sub = subjects.find((s) => s.id === ex.subjectId);
          const st = getExamStats(ex);
          return `
            <div class="resource-item" style="${ex.id === activeExamId ? "border-color:var(--brand-primary);" : ""}">
              <div class="flex-row flex-wrap">
                ${sub ? `<span class="badge badge-info mono">${esc(sub.code)}</span>` : ""}
                <strong>${esc(pick(ex, "title"))}</strong>
                <span class="badge badge-gold">${st.itemCount} سؤال</span>
                <span class="badge badge-neutral">${ex.xpReward !== undefined && ex.xpReward !== null ? Number(ex.xpReward) : 80} XP</span>
                <span class="badge ${ex.isPublished ? "badge-success" : "badge-warning"}">${ex.isPublished ? "منشور للطلاب" : "مسودة مخفية"}</span>
              </div>
              <div class="flex-row flex-wrap">
                <button type="button" class="btn btn-outline btn-sm" data-sel-exam="${esc(ex.id)}">${esc(t("manageQuestions"))}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-edit-exam="${esc(ex.id)}">${ico("edit", "ico-sm")} ${esc(t("edit"))}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-pub-exam="${esc(ex.id)}">${ex.isPublished ? "إخفاء" : "نشر للطلاب"}</button>
                <button type="button" class="btn btn-danger btn-sm" data-del-exam="${esc(ex.id)}">${esc(t("delete"))}</button>
              </div>
            </div>`;
        }).join("") || `<div class="empty-state">لم يتم إنشاء أي اختبار بعد.</div>`}
      </div>
    </div>

    ${activeExam ? `
      <div class="card" id="exam-questions-box">
        <div class="card-header">
          <div>
            <h2 class="card-title">${ico("exam")} أسئلة: ${esc(pick(activeExam, "title"))}</h2>
            <span class="text-xs text-muted">${questions.length} قسم • ${activeStats.itemCount} سؤال إجمالي • ${activeStats.totalPoints} ${esc(t("pointsLabel"))}</span>
          </div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" id="bulk-import-btn">${ico("sparkles", "ico-sm")} ${esc(t("bulkImport"))}</button>
            ${questions.length > 0 ? `<button type="button" class="btn btn-secondary btn-sm" id="export-exam-btn">${ico("download", "ico-sm")} ${esc(t("exportJson"))}</button>` : ""}
          </div>
        </div>

        <div id="question-builder-wrap" class="mb-6"></div>
        <div id="questions-list-wrap"></div>
      </div>` : ""}`;

  function syncDraftFromDom() {
    const form = container.querySelector("#add-q-form");
    if (!form) return;

    const readTarget = (targetObj, subFilter) => {
      const matchSelector = (attr) =>
        subFilter === null
          ? `[${attr}]:not([data-sub-idx])`
          : `[${attr}][data-sub-idx="${subFilter}"]`;

      form.querySelectorAll(matchSelector("data-b-field")).forEach((el) => {
        const key = el.dataset.bField;
        if (key === "points") targetObj.points = Number(el.value || 1);
        else if (key === "answer" && targetObj.type === "mcq") targetObj.answer = Number(el.value || 0);
        else if (key === "acceptedAnswers") targetObj.acceptedAnswers = el.value.split("|").map((s) => s.trim()).filter(Boolean);
        else if (key === "keywords") targetObj.keywords = el.value.split(/[,،\|\n]/).map((s) => s.trim()).filter(Boolean);
        else targetObj[key] = el.value;
      });

      if (targetObj.type === "mcq") {
        const opts = [];
        form.querySelectorAll(matchSelector("data-b-opt")).forEach((el) => {
          opts[Number(el.dataset.bOpt)] = el.value;
        });
        if (opts.length >= 2) targetObj.options = opts;
      } else if (targetObj.type === "tf") {
        const checked = form.querySelector(`${matchSelector("data-b-tf")}:checked`);
        if (checked) targetObj.answer = checked.value === "true";
      } else if (targetObj.type === "term") {
        const chk = form.querySelector(matchSelector("data-b-check"));
        if (chk) targetObj.fuzzyMatch = chk.checked;
      }
    };

    if (draft.type === "passage") {
      const pTitleEl = form.querySelector("[data-p-field='title']");
      const pTextEl = form.querySelector("[data-p-field='passage']");
      const pImgEl = form.querySelector("[data-p-field='imageUrl']");
      if (pTitleEl) draft.title = pTitleEl.value;
      if (pTextEl) draft.passage = pTextEl.value;
      if (pImgEl) draft.imageUrl = pImgEl.value;
      draft.subQuestions.forEach((sq, sIdx) => readTarget(sq, sIdx));
    } else {
      readTarget(draft, null);
    }
  }

  function renderBuilder() {
    const wrap = container.querySelector("#question-builder-wrap");
    if (!wrap) return;

    const builderBody = draft.type === "passage"
      ? `
        <div class="grid grid-cols-2 mb-3">
          <div class="form-group">
            <label class="form-label">عنوان / توجيه القطعة (اختياري)</label>
            <input class="form-control" dir="auto" data-p-field="title" value="${esc(draft.title || "")}" placeholder="Read the following passage carefully and answer the questions below:" />
          </div>
          <div class="form-group">
            <label class="form-label">رابط صورة للقطعة (اختياري)</label>
            <input class="form-control mono text-xs" data-p-field="imageUrl" value="${esc(draft.imageUrl || "")}" placeholder="https://..." />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">نص القطعة (إنجليزي أو عربي — يدعم الاتجاه التلقائي)</label>
          <textarea class="form-control" style="min-height:150px;" dir="auto" data-p-field="passage" placeholder="الصق نص القطعة الإنجليزية أو حالة الدراسة هنا..." required>${esc(draft.passage || "")}</textarea>
        </div>
        <div class="flex-between mb-3">
          <strong class="text-sm">الأسئلة الفرعية على القطعة (${draft.subQuestions.length})</strong>
          <div class="flex-row flex-wrap" style="gap:6px;">
            ${SUB_QUESTION_TYPES.map((st) => `
              <button type="button" class="btn btn-outline btn-sm" data-add-sub="${st}">+ ${esc(QUESTION_TYPES[st].shortAr)}</button>
            `).join("")}
          </div>
        </div>
        <div class="stack mb-4">
          ${draft.subQuestions.map((sq, sIdx) => `
            <div class="subq-builder-card">
              <div class="flex-between mb-3">
                <div class="flex-row">
                  <span class="badge badge-indigo">سؤال فرعي ${sIdx + 1}</span>
                  ${qTypeBadge(sq.type)}
                </div>
                <div class="flex-row" style="gap:4px;">
                  ${sIdx > 0 ? `<button type="button" class="btn btn-secondary btn-sm" data-move-sub="${sIdx}:-1">${ico("arrowUp", "ico-sm")}</button>` : ""}
                  ${sIdx < draft.subQuestions.length - 1 ? `<button type="button" class="btn btn-secondary btn-sm" data-move-sub="${sIdx}:1">${ico("arrowDown", "ico-sm")}</button>` : ""}
                  ${draft.subQuestions.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" data-del-sub="${sIdx}">${esc(t("delete"))}</button>` : ""}
                </div>
              </div>
              ${renderSingleBuilderFieldsHtml(sq, "sub", true, sIdx)}
            </div>`).join("")}
        </div>`
      : renderSingleBuilderFieldsHtml(draft, "main", false, null);

    wrap.innerHTML = `
      <form id="add-q-form" style="background:var(--bg-canvas);padding:var(--space-5);border-radius:var(--radius-md);border:1px solid ${editingIdx !== null ? "var(--brand-primary)" : "var(--border-subtle)"};">
        <div class="flex-between mb-3">
          <strong class="text-sm">${editingIdx !== null ? `تعديل السؤال رقم ${editingIdx + 1}` : "إضافة سؤال جديد"}</strong>
          ${editingIdx !== null ? `<button type="button" class="btn btn-secondary btn-sm" id="cancel-edit-q-btn">إلغاء التعديل</button>` : ""}
        </div>

        <div class="qtype-tabs">
          ${Object.entries(QUESTION_TYPES).map(([k, meta]) => `
            <button type="button" class="qtype-tab ${draft.type === k ? "active" : ""}" data-qtype-tab="${k}">
              ${esc(state.lang === "ar" ? meta.ar : meta.en)}
            </button>`).join("")}
        </div>

        ${builderBody}

        <div class="flex-between mt-3">
          <span class="text-xs text-muted">${draft.type === "passage" ? "تظهر القطعة بجانب أسئلتها الفرعية للطالب تلقائيًا." : "اختر نوع السؤال من التبويبات بالأعلى."}</span>
          <button type="submit" class="btn btn-primary">
            ${editingIdx !== null ? "حفظ تعديلات السؤال" : "+ إضافة السؤال للاختبار"}
          </button>
        </div>
      </form>`;

    wrap.querySelectorAll("[data-qtype-tab]").forEach((btn) => {
      btn.onclick = () => {
        syncDraftFromDom();
        const nextType = btn.dataset.qtypeTab;
        if (nextType === draft.type) return;
        const preservedQ = draft.type === "passage" ? "" : (draft.q || "");
        const preservedImg = draft.imageUrl || "";
        const preservedExp = draft.explanation || "";
        const preservedPts = draft.points || 1;
        draft = createEmptyQuestionDraft(nextType);
        if (nextType !== "passage") {
          draft.q = preservedQ;
          draft.imageUrl = preservedImg;
          draft.explanation = preservedExp;
          draft.points = preservedPts;
        } else if (preservedQ) {
          draft.passage = preservedQ;
        }
        renderBuilder();
      };
    });

    wrap.querySelector("#cancel-edit-q-btn")?.addEventListener("click", () => {
      editingIdx = null;
      draft = createEmptyQuestionDraft("mcq");
      renderBuilder();
    });

    wrap.querySelectorAll("[data-add-opt]").forEach((btn) => {
      btn.onclick = () => {
        syncDraftFromDom();
        const target = btn.dataset.subIdx !== undefined ? draft.subQuestions[Number(btn.dataset.subIdx)] : draft;
        if (target && target.options.length < 6) {
          target.options.push("");
          renderBuilder();
        }
      };
    });

    wrap.querySelectorAll("[data-rem-opt]").forEach((btn) => {
      btn.onclick = () => {
        syncDraftFromDom();
        const oIdx = Number(btn.dataset.remOpt);
        const target = btn.dataset.subIdx !== undefined ? draft.subQuestions[Number(btn.dataset.subIdx)] : draft;
        if (target && target.options.length > 2) {
          target.options.splice(oIdx, 1);
          if (Number(target.answer) >= target.options.length) target.answer = 0;
          renderBuilder();
        }
      };
    });

    wrap.querySelectorAll("[data-b-tf]").forEach((rad) => {
      rad.addEventListener("change", () => {
        syncDraftFromDom();
        renderBuilder();
      });
    });

    wrap.querySelectorAll("[data-add-sub]").forEach((btn) => {
      btn.onclick = () => {
        syncDraftFromDom();
        draft.subQuestions.push(createEmptyQuestionDraft(btn.dataset.addSub));
        renderBuilder();
      };
    });

    wrap.querySelectorAll("[data-del-sub]").forEach((btn) => {
      btn.onclick = () => {
        syncDraftFromDom();
        const sIdx = Number(btn.dataset.delSub);
        if (draft.subQuestions.length > 1) {
          draft.subQuestions.splice(sIdx, 1);
          renderBuilder();
        }
      };
    });

    wrap.querySelectorAll("[data-move-sub]").forEach((btn) => {
      btn.onclick = () => {
        syncDraftFromDom();
        const [idxStr, dirStr] = btn.dataset.moveSub.split(":");
        const idx = Number(idxStr);
        const next = idx + Number(dirStr);
        if (next >= 0 && next < draft.subQuestions.length) {
          const tmp = draft.subQuestions[idx];
          draft.subQuestions[idx] = draft.subQuestions[next];
          draft.subQuestions[next] = tmp;
          renderBuilder();
        }
      };
    });

    wrap.querySelector("#add-q-form").onsubmit = async (e) => {
      e.preventDefault();
      if (!activeExam) return;
      syncDraftFromDom();
      const cleaned = cleanQuestionForStorage(draft);

      if (cleaned.type === "passage") {
        if (!cleaned.passage) return toast("يرجى كتابة نص القطعة.", "warning");
        if (!cleaned.subQuestions || cleaned.subQuestions.length === 0) return toast("أضف سؤالاً فرعيًا واحدًا على الأقل للقطعة.", "warning");
        const badSub = cleaned.subQuestions.find((sq) => !sq.q || (sq.type === "mcq" && sq.options.some((o) => !o)) || (sq.type === "term" && !sq.answer));
        if (badSub) return toast("يرجى استكمال نصوص وإجابات جميع الأسئلة الفرعية.", "warning");
      } else {
        if (!cleaned.q) return toast("يرجى كتابة نص السؤال.", "warning");
        if (cleaned.type === "mcq" && cleaned.options.some((o) => !o)) return toast("يرجى ملء جميع الاختيارات.", "warning");
        if (cleaned.type === "term" && !cleaned.answer) return toast("يرجى كتابة المصطلح الصحيح.", "warning");
      }

      const nextQuestions = editingIdx !== null
        ? rawQuestions.map((item, i) => (i === editingIdx ? cleaned : item))
        : [...rawQuestions, cleaned];

      await updateDoc(doc(db, "exams", activeExam.id), { questions: nextQuestions });
      toast(editingIdx !== null ? "تم تحديث السؤال بنجاح!" : "تمت إضافة السؤال!", "success");
      renderAdminExams(container, activeExam.id);
    };
  }

  function renderQuestionsList() {
    const listWrap = container.querySelector("#questions-list-wrap");
    if (!listWrap) return;

    const visibleItems = questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => filterQType === "all" || q.type === filterQType);

    const summarizeAnswer = (q) => {
      if (q.type === "mcq") {
        return `<div class="flex-row flex-wrap text-xs mt-2">${(q.options || []).map((o, oIdx) => `
          <span class="badge ${oIdx === Number(q.answer) ? "badge-success" : "badge-neutral"}">${esc(optionIndexToLetter(oIdx, "en"))}: ${esc(o)}</span>`).join("")}</div>`;
      }
      if (q.type === "tf") {
        return `<div class="mt-2"><span class="badge badge-success">الإجابة: ${q.answer ? t("trueLabel") : t("falseLabel")}</span></div>`;
      }
      if (q.type === "term") {
        const alts = (q.acceptedAnswers || []).length > 0 ? ` • البدائل: ${q.acceptedAnswers.join(" | ")}` : "";
        return `<div class="mt-2 text-xs"><span class="badge badge-success">المصطلح: ${esc(q.answer)}${esc(alts)}</span></div>`;
      }
      if (q.type === "essay") {
        return `
          <div class="mt-2 text-xs text-muted" dir="auto"><strong>النموذج:</strong> ${esc((q.answer || "—").slice(0, 180))}${(q.answer || "").length > 180 ? "..." : ""}</div>
          ${(q.keywords || []).length > 0 ? `<div class="flex-row flex-wrap mt-1" style="gap:4px;">${q.keywords.map((k) => `<span class="badge badge-gold">${esc(k)}</span>`).join("")}</div>` : ""}`;
      }
      if (q.type === "passage") {
        return `
          <div class="text-xs text-muted mt-2" dir="auto" style="max-height:70px;overflow:hidden;">${esc(q.passage.slice(0, 220))}${q.passage.length > 220 ? "..." : ""}</div>
          <div class="flex-row flex-wrap mt-2" style="gap:5px;">
            <span class="badge badge-success">${q.subQuestions.length} أسئلة فرعية:</span>
            ${q.subQuestions.map((sq, i) => `<span class="badge badge-neutral">${i + 1}. ${esc(QUESTION_TYPES[sq.type]?.shortAr || sq.type)}</span>`).join("")}
          </div>`;
      }
      return "";
    };

    listWrap.innerHTML = `
      ${questions.length > 0 ? `
        <div class="pill-tabs mb-4">
          <button type="button" class="pill-tab ${filterQType === "all" ? "active" : ""}" data-qfilter="all">${esc(t("all"))} (${questions.length})</button>
          ${Object.entries(QUESTION_TYPES).map(([k, meta]) => {
            const cnt = activeStats.byType[k] || 0;
            return cnt > 0 ? `<button type="button" class="pill-tab ${filterQType === k ? "active" : ""}" data-qfilter="${k}">${esc(meta.shortAr)} (${cnt})</button>` : "";
          }).join("")}
        </div>` : ""}

      <div class="stack">
        ${visibleItems.map(({ q, idx }) => `
          <div class="resource-item" style="align-items:flex-start;">
            <div style="flex:1;min-width:220px;">
              <div class="flex-row flex-wrap mb-1">
                <span class="badge badge-indigo">سؤال ${idx + 1}</span>
                ${qTypeBadge(q.type)}
                ${q.type !== "passage" ? `<span class="badge badge-neutral">${q.points} ${esc(t("pointsLabel"))}</span>` : ""}
              </div>
              <strong dir="${detectTextDirection(q.type === "passage" ? (q.title || q.passage) : q.q)}">
                ${esc(q.type === "passage" ? (q.title || t("passageLabel")) : q.q)}
              </strong>
              ${summarizeAnswer(q)}
            </div>
            <div class="flex-row flex-wrap" style="gap:5px;">
              ${idx > 0 ? `<button type="button" class="btn btn-secondary btn-sm" data-move-q="${idx}:-1" title="لأعلى">${ico("arrowUp", "ico-sm")}</button>` : ""}
              ${idx < questions.length - 1 ? `<button type="button" class="btn btn-secondary btn-sm" data-move-q="${idx}:1" title="لأسفل">${ico("arrowDown", "ico-sm")}</button>` : ""}
              <button type="button" class="btn btn-outline btn-sm" data-edit-q="${idx}">${ico("edit", "ico-sm")} ${esc(t("edit"))}</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-q="${idx}">${esc(t("delete"))}</button>
            </div>
          </div>`).join("") || `<div class="empty-state">أضف أول سؤال أعلاه أو استخدم الاستيراد الذكي المتطور.</div>`}
      </div>`;

    listWrap.querySelectorAll("[data-qfilter]").forEach((b) => {
      b.onclick = () => {
        filterQType = b.dataset.qfilter;
        renderQuestionsList();
      };
    });

    listWrap.querySelectorAll("[data-edit-q]").forEach((b) => {
      b.onclick = () => {
        editingIdx = Number(b.dataset.editQ);
        draft = structuredClone(normalizeQuestion(questions[editingIdx]));
        renderBuilder();
        container.querySelector("#question-builder-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });

    listWrap.querySelectorAll("[data-move-q]").forEach((b) => {
      b.onclick = async () => {
        const [idxStr, dirStr] = b.dataset.moveQ.split(":");
        const idx = Number(idxStr);
        const next = idx + Number(dirStr);
        if (next < 0 || next >= rawQuestions.length) return;
        const nextQuestions = [...rawQuestions];
        const tmp = nextQuestions[idx];
        nextQuestions[idx] = nextQuestions[next];
        nextQuestions[next] = tmp;
        await updateDoc(doc(db, "exams", activeExam.id), { questions: nextQuestions });
        renderAdminExams(container, activeExam.id);
      };
    });

    listWrap.querySelectorAll("[data-del-q]").forEach((b) => {
      b.onclick = async () => {
        const idx = Number(b.dataset.delQ);
        const nextQuestions = rawQuestions.filter((_, i) => i !== idx);
        await updateDoc(doc(db, "exams", activeExam.id), { questions: nextQuestions });
        toast(t("save"), "success");
        renderAdminExams(container, activeExam.id);
      };
    });
  }

  if (activeExam) {
    renderBuilder();
    renderQuestionsList();
  }

  container.querySelector("#ai-settings-open-btn")?.addEventListener("click", openAiSettingsModal);

  container.querySelector("#create-exam-form").onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const sub = subjects.find((s) => s.id === d.subjectId);
    const ref = await addDoc(collection(db, "exams"), {
      subjectId: d.subjectId,
      academicYearId: sub?.academicYearId || "",
      examType: d.examType || "quiz",
      titleAr: d.titleAr.trim(),
      titleEn: d.titleAr.trim(),
      durationMinutes: Number(d.durationMinutes || 0),
      xpReward: Math.max(0, Number(d.xpReward ?? 80)),
      studyHearts: getStudyHearts({ studyHearts: d.studyHearts }),
      isPublished: true,
      questions: [],
      createdBy: state.user.uid,
      createdAt: serverTimestamp()
    });
    toast("تم إنشاء الاختبار!", "success");
    renderAdminExams(container, ref.id);
  };

  container.querySelectorAll("[data-sel-exam]").forEach((b) => (b.onclick = () => renderAdminExams(container, b.dataset.selExam)));

  container.querySelectorAll("[data-edit-exam]").forEach((b) => {
    b.onclick = () => {
      const ex = exams.find((x) => x.id === b.dataset.editExam);
      if (!ex) return;
      openModal({
        title: "تعديل بيانات الاختبار",
        bodyHtml: `
          <form id="edit-exam-meta-form">
            <div class="form-group">
              <label class="form-label">المادة</label>
              <select name="subjectId" class="form-control" required>
                ${subjects.map((s) => `<option value="${esc(s.id)}" ${s.id === ex.subjectId ? "selected" : ""}>${esc(s.code)} — ${esc(pick(s, "name"))}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">نوع الاختبار</label>
              <select name="examType" class="form-control">
                ${Object.entries(EXAM_TYPES).map(([k, v]) => `<option value="${k}" ${k === ex.examType ? "selected" : ""}>${esc(v.ar)}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">عنوان الاختبار</label>
              <input name="titleAr" class="form-control" value="${esc(ex.titleAr || "")}" required />
            </div>
            <div class="grid grid-cols-2">
              <div class="form-group">
                <label class="form-label">المدة بالدقائق (0 = بدون وقت)</label>
                <input name="durationMinutes" type="number" min="0" class="form-control" value="${esc(ex.durationMinutes || 0)}" />
              </div>
              <div class="form-group">
                <label class="form-label">مكافأة نقاط XP القصوى</label>
                <input name="xpReward" type="number" min="0" class="form-control" value="${esc(ex.xpReward !== undefined && ex.xpReward !== null ? ex.xpReward : 80)}" />
              </div>
              <div class="form-group">
                <label class="form-label">❤️ قلوب وضع المذاكرة (0 = بدون قلوب)</label>
                <input name="studyHearts" type="number" min="0" max="10" class="form-control" value="${esc(getStudyHearts(ex))}" />
              </div>
            </div>
            <div class="modal-footer">
              <button type="submit" class="btn btn-primary">${esc(t("save"))}</button>
            </div>
          </form>`,
        onMount: (close) => {
          document.getElementById("edit-exam-meta-form").onsubmit = async (e) => {
            e.preventDefault();
            const d = Object.fromEntries(new FormData(e.target));
            const sub = subjects.find((s) => s.id === d.subjectId);
            await updateDoc(doc(db, "exams", ex.id), {
              subjectId: d.subjectId,
              academicYearId: sub?.academicYearId || ex.academicYearId || "",
              examType: d.examType || "quiz",
              titleAr: d.titleAr.trim(),
              titleEn: d.titleAr.trim(),
              durationMinutes: Number(d.durationMinutes || 0),
              xpReward: Math.max(0, Number(d.xpReward ?? 80)),
              studyHearts: getStudyHearts({ studyHearts: d.studyHearts })
            });
            close();
            toast(t("save"), "success");
            renderAdminExams(container, ex.id);
          };
        }
      });
    };
  });

  container.querySelectorAll("[data-pub-exam]").forEach((b) => (b.onclick = async () => {
    const ex = exams.find((x) => x.id === b.dataset.pubExam);
    if (!ex) return;
    await updateDoc(doc(db, "exams", ex.id), { isPublished: !ex.isPublished });
    toast(t("save"), "success");
    renderAdminExams(container, ex.id);
  }));

  container.querySelectorAll("[data-del-exam]").forEach((b) => (b.onclick = async () => {
    await deleteDoc(doc(db, "exams", b.dataset.delExam));
    toast(t("save"), "success");
    renderAdminExams(container);
  }));

  container.querySelector("#export-exam-btn")?.addEventListener("click", () => {
    if (!activeExam) return;
    const payload = JSON.stringify(questions.map((q) => cleanQuestionForStorage(q)), null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(activeExam.titleAr || "exam").replace(/[^\w\u0600-\u06FF-]+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  container.querySelector("#bulk-import-btn")?.addEventListener("click", () => {
    if (!activeExam) return;
    let parsedResult = null;
    let previewItems = [];

    openModal({
      title: t("bulkImport"),
      panelClass: "modal-xl",
      bodyHtml: `
        <p class="text-xs text-muted mb-3">
          الصق الأسئلة بأي صيغة (نص عادي من Word/PDF/تيليجرام، أو JSON، أو CSV) — يكتشف المحلل الذكي تلقائيًا:
          <strong>الاختيار من متعدد، صح وغلط، المصطلح العلمي، المقالي، وقطع القراءة الإنجليزية</strong> مع معاينة وتعديل مباشر قبل الحفظ.
        </p>

        <div class="flex-row flex-wrap mb-3" style="gap:8px;">
          <input type="file" id="smart-file-input" accept=".txt,.json,.csv,.tsv,.md" class="hidden" />
          <button type="button" class="btn btn-outline btn-sm" id="smart-upload-btn">${ico("upload", "ico-sm")} رفع ملف (TXT/JSON/CSV)</button>
          <button type="button" class="btn btn-secondary btn-sm" id="smart-ex-text">مثال نصي شامل</button>
          <button type="button" class="btn btn-secondary btn-sm" id="smart-ex-json">مثال JSON</button>
          <button type="button" class="btn btn-secondary btn-sm" id="smart-ex-csv">مثال CSV</button>
          <button type="button" class="btn btn-secondary btn-sm" id="smart-copy-prompt">${ico("copy", "ico-sm")} برومبت تحويل أسئلة موجودة</button>
          <button type="button" class="btn btn-secondary btn-sm" id="smart-copy-prompt-gen">${ico("copy", "ico-sm")} برومبت توليد أسئلة من مادة</button>
        </div>

        <textarea id="smart-raw-input" class="form-control mono text-xs" dir="auto" style="min-height:190px;" placeholder="الصق الأسئلة هنا (يدعم الترقيم، الخيارات A-D أو أ-د، مفتاح الإجابات بالأسفل، وقطع القراءة الإنجليزية)..."></textarea>

        <div class="flex-between mt-3 mb-4">
          <span class="text-xs text-muted">تلميح: اضغط تحليل ذكي للمعاينة والتعديل قبل الاعتماد.</span>
          <button type="button" class="btn btn-primary btn-sm" id="smart-parse-btn">${ico("sparkles", "ico-sm")} تحليل ذكي ومعاينة</button>
        </div>

        <div id="smart-preview-area"></div>

        <div class="modal-footer" style="justify-content:space-between;flex-wrap:wrap;">
          <div class="flex-row">
            <label class="text-xs fw-bold">وضع الاستيراد:</label>
            <select id="smart-import-mode" class="form-control" style="width:auto;padding:0.4rem 0.75rem;font-size:0.84rem;">
              <option value="append">إضافة للأسئلة الحالية (${rawQuestions.length})</option>
              <option value="replace">استبدال جميع الأسئلة الحالية</option>
            </select>
          </div>
          <button type="button" class="btn btn-primary" id="run-smart-import-btn" disabled>اعتماد واستيراد للامتحان</button>
        </div>`,
      onMount: (close) => {
        const rawArea = document.getElementById("smart-raw-input");
        const previewArea = document.getElementById("smart-preview-area");
        const saveBtn = document.getElementById("run-smart-import-btn");

        const renderPreview = () => {
          const stats = getExamStats({ questions: previewItems });
          saveBtn.disabled = previewItems.length === 0;
          saveBtn.textContent = previewItems.length > 0
            ? `اعتماد واستيراد (${previewItems.length} قسم / ${stats.itemCount} سؤال)`
            : "اعتماد واستيراد للامتحان";

          if (!parsedResult) {
            previewArea.innerHTML = "";
            return;
          }
          if (previewItems.length === 0) {
            previewArea.innerHTML = `<div class="alert alert-warning">لم يتم اكتشاف أسئلة صالحة بعد — تأكد من تنسيق النص أو جرّب مثالاً من الأزرار بالأعلى.</div>`;
            return;
          }

          const fmtLabel = parsedResult.format === "json" ? "JSON" : parsedResult.format === "csv" ? "CSV / جدول" : "تحليل نص ذكي";
          const typeBadges = Object.entries(stats.byType)
            .filter(([, cnt]) => cnt > 0)
            .map(([k, cnt]) => `<span class="badge ${QUESTION_TYPES[k].badge}">${esc(QUESTION_TYPES[k].shortAr)}: ${cnt}</span>`)
            .join("");

          const renderPreviewFields = (item, idx, subIdx = null) => {
            const attr = subIdx !== null ? `data-p-idx="${idx}" data-p-sub="${subIdx}"` : `data-p-idx="${idx}"`;
            if (item.type === "mcq") {
              return `
                <div class="grid grid-cols-2 mt-2">
                  ${(item.options || []).map((opt, oIdx) => `
                    <input class="form-control text-xs" dir="auto" ${attr} data-p-opt="${oIdx}" value="${esc(opt)}" />
                  `).join("")}
                </div>
                <div class="flex-row mt-2">
                  <span class="text-xs text-muted">الإجابة:</span>
                  <select class="form-control text-xs" style="width:140px;padding:0.35rem 0.6rem;" ${attr} data-p-ans>
                    ${(item.options || []).map((_, oIdx) => `<option value="${oIdx}" ${Number(item.answer) === oIdx ? "selected" : ""}>${esc(optionIndexToLetter(oIdx, "en"))}</option>`).join("")}
                  </select>
                </div>`;
            }
            if (item.type === "tf") {
              return `
                <div class="flex-row mt-2">
                  <span class="text-xs text-muted">الإجابة:</span>
                  <select class="form-control text-xs" style="width:150px;padding:0.35rem 0.6rem;" ${attr} data-p-tf>
                    <option value="true" ${item.answer !== false ? "selected" : ""}>${esc(t("trueLabel"))}</option>
                    <option value="false" ${item.answer === false ? "selected" : ""}>${esc(t("falseLabel"))}</option>
                  </select>
                </div>`;
            }
            if (item.type === "term") {
              return `
                <div class="grid grid-cols-2 mt-2">
                  <input class="form-control text-xs" dir="auto" ${attr} data-p-ans value="${esc(item.answer || "")}" placeholder="المصطلح الصحيح..." />
                  <input class="form-control text-xs" dir="auto" ${attr} data-p-acc value="${esc((item.acceptedAnswers || []).join(" | "))}" placeholder="بدائل مقبولة (|)" />
                </div>`;
            }
            return `
              <div class="grid grid-cols-2 mt-2">
                <input class="form-control text-xs" dir="auto" ${attr} data-p-ans value="${esc(item.answer || "")}" placeholder="الإجابة النموذجية..." />
                <input class="form-control text-xs" dir="auto" ${attr} data-p-kw value="${esc((item.keywords || []).join(" | "))}" placeholder="كلمات مفتاحية (|)" />
              </div>`;
          };

          previewArea.innerHTML = `
            <div class="card mb-4" style="padding:var(--space-4);border-color:var(--border-strong);">
              <div class="flex-between mb-2">
                <div class="flex-row flex-wrap">
                  <span class="badge badge-info">${esc(fmtLabel)}</span>
                  <strong class="text-sm">تم تجهيز ${previewItems.length} قسم (${stats.itemCount} سؤال)</strong>
                </div>
                <div class="flex-row flex-wrap" style="gap:5px;">${typeBadges}</div>
              </div>
              ${parsedResult.warnings?.length > 0 ? `<div class="alert alert-warning text-xs" style="margin-bottom:0;">${parsedResult.warnings.map((w) => esc(w)).join("<br/>")}</div>` : ""}
            </div>

            <div class="stack" style="max-height:360px;overflow-y:auto;padding-inline-end:4px;">
              ${previewItems.map((item, idx) => {
                const hasWarn = Array.isArray(item._warnings) && item._warnings.length > 0;
                if (item.type === "passage") {
                  return `
                    <div class="smart-preview-card ${hasWarn ? "has-warn" : ""}">
                      <div class="flex-between mb-2">
                        <div class="flex-row">
                          <span class="badge badge-indigo">#${idx + 1}</span>
                          ${qTypeBadge("passage")}
                          <span class="badge badge-neutral">${item.subQuestions.length} أسئلة فرعية</span>
                        </div>
                        <button type="button" class="btn btn-danger btn-sm" data-p-del="${idx}">حذف القطعة</button>
                      </div>
                      <input class="form-control text-xs mb-2" dir="auto" data-p-idx="${idx}" data-p-ptitle value="${esc(item.title || "")}" placeholder="عنوان / توجيه القطعة" />
                      <textarea class="form-control text-xs mb-3" style="min-height:74px;" dir="auto" data-p-idx="${idx}" data-p-ptext>${esc(item.passage || "")}</textarea>
                      <div class="stack">
                        ${item.subQuestions.map((sq, sIdx) => {
                          const subWarn = Array.isArray(sq._warnings) && sq._warnings.length > 0;
                          return `
                          <div class="subq-builder-card" style="padding:var(--space-3);">
                            <div class="flex-between mb-2">
                              <div class="flex-row">
                                <span class="badge badge-neutral">${idx + 1}.${sIdx + 1}</span>
                                <select class="form-control text-xs" style="width:auto;padding:0.25rem 0.5rem;" data-p-idx="${idx}" data-p-sub="${sIdx}" data-p-type>
                                  ${SUB_QUESTION_TYPES.map((st) => `<option value="${st}" ${sq.type === st ? "selected" : ""}>${esc(QUESTION_TYPES[st].shortAr)}</option>`).join("")}
                                </select>
                                <input type="number" step="0.5" min="0.5" class="form-control text-xs" style="width:74px;padding:0.25rem 0.45rem;" data-p-idx="${idx}" data-p-sub="${sIdx}" data-p-pts value="${esc(sq.points ?? 1)}" title="درجة السؤال" />
                                ${subWarn ? `<span class="badge badge-warning">راجع الإجابة</span>` : ""}
                              </div>
                              <button type="button" class="btn btn-danger btn-sm" style="padding:2px 8px;" data-p-del-sub="${idx}:${sIdx}">×</button>
                            </div>
                            <input class="form-control text-xs" dir="auto" data-p-idx="${idx}" data-p-sub="${sIdx}" data-p-q value="${esc(sq.q || "")}" placeholder="نص السؤال الفرعي..." />
                            ${renderPreviewFields(sq, idx, sIdx)}
                          </div>`;
                        }).join("")}
                      </div>
                    </div>`;
                }

                return `
                  <div class="smart-preview-card ${hasWarn ? "has-warn" : ""}">
                    <div class="flex-between mb-2">
                      <div class="flex-row">
                        <span class="badge badge-indigo">#${idx + 1}</span>
                        <select class="form-control text-xs" style="width:auto;padding:0.25rem 0.55rem;" data-p-idx="${idx}" data-p-type>
                          ${SUB_QUESTION_TYPES.map((st) => `<option value="${st}" ${item.type === st ? "selected" : ""}>${esc(QUESTION_TYPES[st].shortAr)}</option>`).join("")}
                        </select>
                        <input type="number" step="0.5" min="0.5" class="form-control text-xs" style="width:78px;padding:0.25rem 0.45rem;" data-p-idx="${idx}" data-p-pts value="${esc(item.points ?? 1)}" title="درجة السؤال" />
                        ${hasWarn ? `<span class="badge badge-warning">راجع الإجابة</span>` : ""}
                      </div>
                      <button type="button" class="btn btn-danger btn-sm" data-p-del="${idx}">حذف</button>
                    </div>
                    <input class="form-control text-xs" dir="auto" data-p-idx="${idx}" data-p-q value="${esc(item.q || "")}" placeholder="نص السؤال..." />
                    ${renderPreviewFields(item, idx, null)}
                  </div>`;
              }).join("")}
            </div>`;

          const getTarget = (el) => {
            const idx = Number(el.dataset.pIdx);
            return el.dataset.pSub !== undefined
              ? previewItems[idx]?.subQuestions?.[Number(el.dataset.pSub)]
              : previewItems[idx];
          };

          previewArea.querySelectorAll("[data-p-type]").forEach((sel) => {
            sel.onchange = () => {
              const idx = Number(sel.dataset.pIdx);
              if (sel.dataset.pSub !== undefined) {
                const sIdx = Number(sel.dataset.pSub);
                const cur = previewItems[idx].subQuestions[sIdx];
                previewItems[idx].subQuestions[sIdx] = normalizeQuestion({ ...cur, type: sel.value }, { allowPassage: false });
              } else {
                const cur = previewItems[idx];
                previewItems[idx] = normalizeQuestion({ ...cur, type: sel.value });
              }
              renderPreview();
            };
          });

          previewArea.querySelectorAll("[data-p-q]").forEach((inp) => {
            inp.oninput = () => { const tObj = getTarget(inp); if (tObj) tObj.q = inp.value; };
          });
          previewArea.querySelectorAll("[data-p-opt]").forEach((inp) => {
            inp.oninput = () => {
              const tObj = getTarget(inp);
              if (tObj && Array.isArray(tObj.options)) tObj.options[Number(inp.dataset.pOpt)] = inp.value;
            };
          });
          previewArea.querySelectorAll("[data-p-ans]").forEach((el) => {
            const ev = el.tagName === "SELECT" ? "change" : "input";
            el.addEventListener(ev, () => {
              const tObj = getTarget(el);
              if (!tObj) return;
              tObj.answer = tObj.type === "mcq" ? Number(el.value) : el.value;
            });
          });
          previewArea.querySelectorAll("[data-p-tf]").forEach((sel) => {
            sel.onchange = () => { const tObj = getTarget(sel); if (tObj) tObj.answer = sel.value === "true"; };
          });
          previewArea.querySelectorAll("[data-p-acc]").forEach((inp) => {
            inp.oninput = () => {
              const tObj = getTarget(inp);
              if (tObj) tObj.acceptedAnswers = inp.value.split("|").map((s) => s.trim()).filter(Boolean);
            };
          });
          previewArea.querySelectorAll("[data-p-kw]").forEach((inp) => {
            inp.oninput = () => {
              const tObj = getTarget(inp);
              if (tObj) tObj.keywords = inp.value.split(/[,،\|\n]/).map((s) => s.trim()).filter(Boolean);
            };
          });
          previewArea.querySelectorAll("[data-p-pts]").forEach((inp) => {
            inp.oninput = () => {
              const tObj = getTarget(inp);
              if (tObj) tObj.points = Math.max(0.5, Number(inp.value || 1));
            };
          });
          previewArea.querySelectorAll("[data-p-ptitle]").forEach((inp) => {
            inp.oninput = () => { previewItems[Number(inp.dataset.pIdx)].title = inp.value; };
          });
          previewArea.querySelectorAll("[data-p-ptext]").forEach((ta) => {
            ta.oninput = () => { previewItems[Number(ta.dataset.pIdx)].passage = ta.value; };
          });
          previewArea.querySelectorAll("[data-p-del]").forEach((btn) => {
            btn.onclick = () => {
              previewItems.splice(Number(btn.dataset.pDel), 1);
              renderPreview();
            };
          });
          previewArea.querySelectorAll("[data-p-del-sub]").forEach((btn) => {
            btn.onclick = () => {
              const [i, s] = btn.dataset.pDelSub.split(":").map(Number);
              previewItems[i]?.subQuestions?.splice(s, 1);
              renderPreview();
            };
          });
        };

        const runParse = () => {
          parsedResult = parseSmartImport(rawArea.value);
          previewItems = parsedResult.questions.map((q) => structuredClone(q));
          renderPreview();
        };

        document.getElementById("smart-parse-btn").onclick = runParse;
        document.getElementById("smart-ex-text").onclick = () => { rawArea.value = SMART_IMPORT_EXAMPLES.mixedText; runParse(); };
        document.getElementById("smart-ex-json").onclick = () => { rawArea.value = SMART_IMPORT_EXAMPLES.json; runParse(); };
        document.getElementById("smart-ex-csv").onclick = () => { rawArea.value = SMART_IMPORT_EXAMPLES.csv; runParse(); };

        const bindPromptCopy = (btnId, promptText, okMsg) => {
          document.getElementById(btnId).onclick = async () => {
            try {
              await navigator.clipboard.writeText(promptText);
              toast(okMsg, "success");
            } catch {
              rawArea.value = promptText;
              toast("تم عرض البرومبت في الصندوق لنسخه يدويًا.", "info");
            }
          };
        };
        bindPromptCopy("smart-copy-prompt", AI_PROMPT_TEMPLATE, "تم نسخ برومبت التحويل — الصقه في ChatGPT/Gemini ثم الصق أسئلتك تحت سطر المصدر.");
        bindPromptCopy("smart-copy-prompt-gen", AI_PROMPT_GENERATE_TEMPLATE, "تم نسخ برومبت التوليد — اكتب العدد المطلوب والصق المادة العلمية تحت السطر الأخير.");

        const fileInput = document.getElementById("smart-file-input");
        document.getElementById("smart-upload-btn").onclick = () => fileInput.click();
        fileInput.onchange = async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          rawArea.value = await f.text();
          runParse();
          fileInput.value = "";
        };

        let parseTimer = null;
        rawArea.addEventListener("paste", () => {
          clearTimeout(parseTimer);
          parseTimer = setTimeout(runParse, 180);
        });

        saveBtn.onclick = async () => {
          if (previewItems.length === 0) return;
          const cleanBatch = previewItems
            .map((item) => cleanQuestionForStorage(item))
            .filter((q) => q.type === "passage" ? (q.passage && q.subQuestions.length > 0) : Boolean(q.q));
          if (cleanBatch.length === 0) {
            toast("لا توجد أسئلة مكتملة للاستيراد.", "warning");
            return;
          }
          const mode = document.getElementById("smart-import-mode").value;
          const nextQuestions = mode === "replace" ? cleanBatch : [...rawQuestions, ...cleanBatch];
          saveBtn.disabled = true;
          try {
            await updateDoc(doc(db, "exams", activeExam.id), { questions: nextQuestions });
            close();
            const importedStats = getExamStats({ questions: cleanBatch });
            toast(`تم استيراد ${importedStats.itemCount} سؤال بنجاح!`, "success");
            renderAdminExams(container, activeExam.id);
          } catch (err) {
            toast(mapError(err), "error");
            saveBtn.disabled = false;
          }
        };
      }
    });
  });
}

/* =========================================================
   Encouragements — رسائل تشجيع من الإدارة لكل طالب
   ========================================================= */
const ENC_TEMPLATES = [
  "يا {name}، شايفين مجهودك وفخورين بيك. كمّل، إحنا معاك خطوة بخطوة 💚",
  "{name}، كل محاضرة بتخلّصها بتقرّبك من حلمك تبقى دكتور بيطري شاطر 🐾",
  "مفيش حد بيوصل لوحده يا {name} — والأخلّاء كلهم وراك. ذاكر وانت مطمّن 🤍",
  "الاستمرارية أهم من الحماس يا {name}. ولو تعبت، خد استراحة وارجع أقوى 💪",
  "اسمك على لائحة الشرف قريب يا {name} — حاسين إنك هتوصل 🏆"
];
const ENC_EMOJIS = ["💚", "🌟", "💪", "🔥", "🐾", "🏆", "📚", "🤍"];

let unsubInbox = null;
let inboxUid = null;
state.inbox = [];

const firstNameOf = (full) => String(full || "").trim().split(/\s+/)[0] || "يا دكتور";
const unreadCount = () => state.inbox.filter((m) => !m.isRead).length;

function startInboxListener() {
  if (!state.user || !isApproved()) { stopInboxListener(); return; }
  if (inboxUid === state.user.uid && unsubInbox) return;
  stopInboxListener();
  inboxUid = state.user.uid;
  unsubInbox = onSnapshot(
    query(collection(db, "encouragements"), where("toUid", "==", inboxUid)),
    (snap) => {
      state.inbox = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      updateInboxBadge();
      maybeShowInboxPopup();
    },
    () => { state.inbox = []; updateInboxBadge(); }
  );
}

function stopInboxListener() {
  if (unsubInbox) { unsubInbox(); unsubInbox = null; }
  inboxUid = null;
  state.inbox = [];
}

function updateInboxBadge() {
  const n = unreadCount();
  document.querySelectorAll("[data-inbox-badge]").forEach((el) => {
    el.textContent = n > 9 ? "9+" : String(n);
    el.classList.toggle("hidden", n === 0);
  });
  document.querySelectorAll("[data-inbox-btn]").forEach((b) => b.classList.toggle("has-unread", n > 0));
}

function markEncouragementsRead(ids) {
  ids.forEach((id) => {
    updateDoc(doc(db, "encouragements", id), { isRead: true, readAt: serverTimestamp() }).catch(() => null);
  });
}

function maybeShowInboxPopup() {
  if (!state.user || !isApproved() || !state.inbox.length) return;
  if (document.getElementById("m-backdrop")) return;
  const hash = window.location.hash;
  if (hash.startsWith("#/exams/") && hash !== "#/exams/history") return; // متقاطعش الطالب وهو بيحل
  let shown;
  try { shown = new Set(JSON.parse(sessionStorage.getItem("akhilla_enc_shown") || "[]")); } catch { shown = new Set(); }
  const fresh = state.inbox.find((m) => !m.isRead && !shown.has(m.id));
  if (!fresh) return;
  shown.add(fresh.id);
  try { sessionStorage.setItem("akhilla_enc_shown", JSON.stringify([...shown])); } catch { /* ignore */ }
  showEncouragementModal(fresh);
}

function showEncouragementModal(msg) {
  markEncouragementsRead([msg.id]);
  playStudySound("win");
  const others = state.inbox.filter((m) => m.id !== msg.id && !m.isRead).length;
  openModal({
    title: "رسالة ليك من فريق الأخلّاء",
    panelClass: "levelup-panel encourage-panel",
    bodyHtml: `<div class="encourage-card">
      <div class="mascot-bob">${mascot("cheer", 118)}</div>
      <div class="encourage-emoji">${esc(msg.emoji || "💚")}</div>
      <p class="encourage-text" dir="auto">${esc(msg.message || "")}</p>
      <span class="text-xs text-muted">— ${esc(msg.fromName || "إدارة الأخلّاء")}</span>
      <div class="stack mt-4">
        <button type="button" class="btn btn-primary btn-block" id="enc-thanks">شكرًا، يلا نذاكر 💪</button>
        ${others > 0 ? `<button type="button" class="btn btn-outline btn-block" id="enc-more">شوف الرسائل التانية (${others})</button>` : ""}
      </div></div>`,
    onMount: (close) => {
      launchConfetti(60, 1800);
      document.getElementById("enc-thanks").onclick = close;
      document.getElementById("enc-more")?.addEventListener("click", () => { close(); openInboxModal(); });
    }
  });
}

function openInboxModal() {
  const items = state.inbox.slice(0, 30);
  const unreadIds = items.filter((m) => !m.isRead).map((m) => m.id);
  openModal({
    title: "رسائل التشجيع",
    panelClass: "encourage-panel",
    bodyHtml: items.length === 0
      ? `<div class="empty-state"><div class="mascot-bob mb-3">${mascot("happy", 96)}</div><p>مفيش رسائل لسه — بس إحنا بنراقب مجهودك 👀</p></div>`
      : `<div class="inbox-list">${items.map((m) => `
          <article class="inbox-item ${m.isRead ? "" : "unread"}">
            <div class="inbox-item-emoji">${esc(m.emoji || "💚")}</div>
            <div class="inbox-item-body">
              <p dir="auto">${esc(m.message || "")}</p>
              <span class="text-xs text-muted">${esc(m.fromName || "إدارة الأخلّاء")} • ${fmtDate(m.createdAt)}</span>
            </div>
            ${m.isRead ? "" : `<span class="inbox-new">جديدة</span>`}
          </article>`).join("")}</div>`,
    onMount: () => { if (unreadIds.length) markEncouragementsRead(unreadIds); }
  });
}

async function renderAdminEncouragements(container) {
  if (!hasPerm("announcements.manage")) {
    container.innerHTML = `<div class="empty-state">ليس لديك صلاحية إرسال رسائل التشجيع.</div>`;
    return;
  }
  const [usersSnap, yearsSnap, encSnap] = await Promise.all([
    getDocs(collection(db, "users")).catch(() => ({ docs: [] })),
    getDocs(collection(db, "academicYears")).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "encouragements"), orderBy("createdAt", "desc"), limit(400))).catch(() => ({ docs: [] }))
  ]);
  const users = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((u) => u.accountStatus === "approved");
  const students = users.filter((u) => u.role === "student");
  const years = sortByOrder(yearsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((y) => y.isActive !== false));
  const history = new Map();
  encSnap.docs.forEach((d) => {
    const m = d.data();
    const key = m.batchId || d.id;
    const g = history.get(key) || { batchId: key, rawMessage: m.rawMessage || m.message, emoji: m.emoji, targetLabel: m.targetLabel || "", createdAt: m.createdAt, total: 0, read: 0 };
    g.total++; if (m.isRead) g.read++;
    history.set(key, g);
  });

  let emoji = ENC_EMOJIS[0];

  container.innerHTML = `
    <div class="page-header"><div>
      <h1 class="page-title">${ico("heart")} رسائل التشجيع</h1>
      <p class="page-subtitle">ابعت رسالة شخصية لكل طالب — بتظهرله في الأيقونة اللي فوق وبتفتحله أول ما يدخل.</p>
    </div></div>
    <div class="dashboard-split">
      <form id="enc-form" class="card">
        <div class="form-group"><label class="form-label">مين هيستلم؟</label>
          <select name="target" class="form-control" id="enc-target">
            <option value="all">كل الطلاب المعتمدين</option>
            <option value="year">طلاب فرقة معينة</option>
            <option value="top10">أعلى 10 في لائحة الشرف</option>
            <option value="inactive">اللي غايبين من 7 أيام أو أكتر</option>
            <option value="one">طالب واحد</option>
          </select></div>
        <div class="form-group hidden" id="enc-year-wrap"><label class="form-label">الفرقة</label>
          <select name="yearId" class="form-control">${years.map((y) => `<option value="${esc(y.id)}">${esc(pick(y, "name") || y.id)}</option>`).join("")}</select></div>
        <div class="form-group hidden" id="enc-one-wrap"><label class="form-label">الطالب</label>
          <select name="uid" class="form-control">${users.sort((a, b) => String(a.fullName).localeCompare(String(b.fullName), "ar")).map((u) => `<option value="${esc(u.id)}">${esc(u.fullName || u.email || u.id)}</option>`).join("")}</select></div>
        <div class="form-group"><label class="form-label">اختار إيموجي</label>
          <div class="enc-chips" id="enc-emojis">${ENC_EMOJIS.map((e, i) => `<button type="button" class="enc-chip ${i === 0 ? "active" : ""}" data-emoji="${e}">${e}</button>`).join("")}</div></div>
        <div class="form-group"><label class="form-label">الرسالة <span class="text-xs text-muted">(اكتب {name} وهتتبدل باسم الطالب)</span></label>
          <textarea name="message" id="enc-msg" class="form-control" maxlength="400" required placeholder="مثال: يا {name}، فخورين بيك ومجهودك باين 💚"></textarea>
          <div class="text-xs text-muted mt-1"><span id="enc-count">0</span>/400</div></div>
        <div class="form-group"><label class="form-label">أو استخدم رسالة جاهزة</label>
          <div class="stack" style="gap:6px;">${ENC_TEMPLATES.map((tpl, i) => `<button type="button" class="enc-template" data-tpl="${i}" dir="auto">${esc(tpl)}</button>`).join("")}</div></div>
        <button type="submit" class="btn btn-primary btn-block" id="enc-send">${ico("heart", "ico-sm")} <span id="enc-send-label">ابعت الرسالة</span></button>
      </form>
      <div class="stack">
        <div class="card enc-preview-card"><div class="card-header"><h2 class="card-title">معاينة</h2><span class="badge badge-info" id="enc-recipients">0 مستلم</span></div>
          <div class="encourage-card enc-preview"><div class="encourage-emoji" id="enc-prev-emoji">${emoji}</div><p class="encourage-text" id="enc-prev-text" dir="auto">اكتب رسالتك وهتظهر هنا…</p><span class="text-xs text-muted">— ${esc(state.profile?.fullName || "إدارة الأخلّاء")}</span></div></div>
        <div class="card"><div class="card-header"><h2 class="card-title">آخر الرسائل المبعوتة</h2></div>
          ${history.size === 0 ? `<div class="empty-state text-sm">لسه مبعتّش رسائل.</div>` : `<div class="stack">${[...history.values()].slice(0, 12).map((g) => `
            <div class="resource-item"><div style="min-width:0;"><strong dir="auto">${esc(g.emoji || "💚")} ${esc(String(g.rawMessage || "").slice(0, 90))}</strong>
              <p class="text-xs text-muted">${esc(g.targetLabel)} • ${fmtDate(g.createdAt)} • اتفتحت ${g.read}/${g.total}</p></div>
              <button type="button" class="btn btn-danger btn-sm" data-del-enc="${esc(g.batchId)}">${esc(t("delete"))}</button></div>`).join("")}</div>`}
        </div>
      </div>
    </div>`;

  const form = container.querySelector("#enc-form");
  const targetSel = container.querySelector("#enc-target");
  const msgEl = container.querySelector("#enc-msg");

  function targetInfo() {
    const d = Object.fromEntries(new FormData(form));
    let list = [], label = "";
    if (d.target === "all") { list = students; label = "كل الطلاب"; }
    else if (d.target === "year") { list = students.filter((u) => u.academicYearId === d.yearId); label = `فرقة: ${pick(years.find((y) => y.id === d.yearId) || {}, "name") || ""}`; }
    else if (d.target === "top10") { list = [...students].sort((a, b) => Number(b.stats?.xp || 0) - Number(a.stats?.xp || 0)).slice(0, 10); label = "أعلى 10 XP"; }
    else if (d.target === "inactive") {
      const cutoff = Date.now() - 7 * 86400000;
      list = students.filter((u) => { const last = toMillis(u.stats?.lastActivityAt); return !last || last < cutoff; });
      label = "غايبين 7 أيام+";
    } else { const u = users.find((x) => x.id === d.uid); list = u ? [u] : []; label = u ? `طالب: ${u.fullName || u.email}` : ""; }
    return { list, label };
  }

  function refreshPreview() {
    const { list } = targetInfo();
    container.querySelector("#enc-recipients").textContent = `${list.length} مستلم`;
    const sample = firstNameOf(list[0]?.fullName || "أحمد");
    const txt = msgEl.value.trim().replace(/\{name\}/g, sample);
    container.querySelector("#enc-prev-text").textContent = txt || "اكتب رسالتك وهتظهر هنا…";
    container.querySelector("#enc-prev-emoji").textContent = emoji;
    container.querySelector("#enc-count").textContent = String(msgEl.value.length);
    container.querySelector("#enc-send-label").textContent = list.length ? `ابعت لـ ${list.length}` : "ابعت الرسالة";
  }

  targetSel.onchange = () => {
    container.querySelector("#enc-year-wrap").classList.toggle("hidden", targetSel.value !== "year");
    container.querySelector("#enc-one-wrap").classList.toggle("hidden", targetSel.value !== "one");
    refreshPreview();
  };
  form.querySelectorAll("select").forEach((s) => s.addEventListener("change", refreshPreview));
  msgEl.addEventListener("input", refreshPreview);
  container.querySelectorAll("[data-emoji]").forEach((b) => b.onclick = () => {
    emoji = b.dataset.emoji;
    container.querySelectorAll("[data-emoji]").forEach((x) => x.classList.toggle("active", x === b));
    refreshPreview();
  });
  container.querySelectorAll("[data-tpl]").forEach((b) => b.onclick = () => { msgEl.value = ENC_TEMPLATES[Number(b.dataset.tpl)]; refreshPreview(); msgEl.focus(); });
  refreshPreview();

  form.onsubmit = async (e) => {
    e.preventDefault();
    const raw = msgEl.value.trim();
    const { list, label } = targetInfo();
    if (!raw) return;
    if (list.length === 0) { toast("مفيش مستلمين مطابقين للاختيار ده", "warning"); return; }
    if (!window.confirm(`هتبعت الرسالة دي لـ ${list.length} مستخدم. تكمّل؟`)) return;
    const btn = container.querySelector("#enc-send");
    btn.disabled = true;
    const batchId = `b_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    try {
      for (let i = 0; i < list.length; i += 400) {
        const wb = writeBatch(db);
        list.slice(i, i + 400).forEach((u) => {
          wb.set(doc(collection(db, "encouragements")), {
            toUid: u.id, toName: u.fullName || "",
            message: raw.replace(/\{name\}/g, firstNameOf(u.fullName)),
            rawMessage: raw, emoji, batchId, targetLabel: label,
            fromUid: state.user.uid, fromName: state.profile?.fullName || "إدارة الأخلّاء",
            isRead: false, createdAt: serverTimestamp()
          });
        });
        await wb.commit();
      }
      await logAudit("encouragement.send", "encouragement", batchId, { count: list.length, target: label });
      toast(`تم إرسال الرسالة إلى ${list.length} مستخدم 💚`, "success");
      renderAdminEncouragements(container);
    } catch (err) {
      toast(mapError(err), "error");
      btn.disabled = false;
    }
  };

  container.querySelectorAll("[data-del-enc]").forEach((b) => b.onclick = async () => {
    if (!window.confirm("حذف الرسالة دي من عند كل المستلمين؟")) return;
    b.disabled = true;
    try {
      const snap = await getDocs(query(collection(db, "encouragements"), where("batchId", "==", b.dataset.delEnc)));
      for (let i = 0; i < snap.docs.length; i += 400) {
        const wb = writeBatch(db);
        snap.docs.slice(i, i + 400).forEach((d) => wb.delete(d.ref));
        await wb.commit();
      }
      renderAdminEncouragements(container);
    } catch (err) { toast(mapError(err), "error"); b.disabled = false; }
  });
}

async function renderAdminAnnouncements(container) {
  const snap = await getDocs(collection(db, "announcements")).catch(() => ({ docs: [] }));
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => toMillis(b.publishedAt) - toMillis(a.publishedAt));

  container.innerHTML = `
    <div class="page-header"><h1 class="page-title">${esc(t("adminAnnouncements"))}</h1></div>
    <form id="ann-form" class="card mb-6">
      <div class="grid grid-cols-2">
        <div class="form-group"><label class="form-label">العنوان</label><input name="titleAr" class="form-control" required /></div>
        <div class="form-group"><label class="form-label">النص</label><input name="bodyAr" class="form-control" required /></div>
      </div>
      <button type="submit" class="btn btn-primary">نشر الإعلان</button>
    </form>
    <div class="stack">${items.map((a) => `<div class="resource-item"><div><strong>${esc(pick(a, "title"))}</strong><p class="text-sm">${esc(pick(a, "body"))}</p></div><button class="btn btn-danger btn-sm" data-del-ann="${esc(a.id)}">${esc(t("delete"))}</button></div>`).join("")}</div>`;

  container.querySelector("#ann-form").onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    await addDoc(collection(db, "announcements"), {
      titleAr: d.titleAr.trim(),
      titleEn: d.titleAr.trim(),
      bodyAr: d.bodyAr.trim(),
      bodyEn: d.bodyAr.trim(),
      isActive: true,
      createdBy: state.user.uid,
      publishedAt: serverTimestamp()
    });
    toast(t("save"), "success");
    renderAdminAnnouncements(container);
  };
  container.querySelectorAll("[data-del-ann]").forEach((b) => (b.onclick = async () => {
    await deleteDoc(doc(db, "announcements", b.dataset.delAnn));
    renderAdminAnnouncements(container);
  }));
}

async function renderAdminAudit(container) {
  const snap = await getDocs(collection(db, "auditLogs")).catch(() => ({ docs: [] }));
  const logs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)).slice(0, 40);

  container.innerHTML = `
    <div class="page-header"><h1 class="page-title">${esc(t("adminAudit"))}</h1></div>
    <div class="card" style="padding:0;"><div class="table-wrap"><table class="data-table">
      <thead><tr><th>Action</th><th>Actor</th><th>Target</th><th>Time</th></tr></thead>
      <tbody>${logs.map((l) => `<tr><td class="mono">${esc(l.action)}</td><td class="mono text-xs">${esc(l.actorEmail)}</td><td class="mono text-xs">${esc(l.targetType)}:${esc(l.targetId)}</td><td class="text-xs text-muted">${fmtDate(l.createdAt)}</td></tr>`).join("")}</tbody>
    </table></div></div>`;
}

/* =========================================================
   16. Router & Bootstrap
   ========================================================= */
function renderRoute() {
  cleanupInteractive();
  if (!state.authReady) return;
  const root = document.getElementById("app");
  if (!root || window.location.protocol === "file:") return;

  const raw = (window.location.hash || "#/login").replace(/^#/, "").split("?")[0];
  let path = raw || "/login";

  if (!state.user) {
    if (!["/login", "/register", "/forgot-password"].includes(path)) {
      window.location.hash = "#/login";
      return;
    }
  } else if (!isApproved()) {
    const gate = { pending: "/pending-approval", rejected: "/account-rejected", suspended: "/account-suspended" }[state.profile?.accountStatus] || "/pending-approval";
    if (path !== gate) {
      window.location.hash = `#${gate}`;
      return;
    }
  } else if (["/login", "/register", "/forgot-password", "/pending-approval", "/account-rejected", "/account-suspended"].includes(path)) {
    window.location.hash = isAdmin() ? "#/admin" : "#/dashboard";
    return;
  } else if (path.startsWith("/admin") && !isAdmin()) {
    window.location.hash = "#/dashboard";
    return;
  }

  if (path === "/login") renderLogin(root);
  else if (path === "/register") renderRegister(root);
  else if (path === "/forgot-password") renderForgot(root);
  else if (["/pending-approval", "/account-rejected", "/account-suspended"].includes(path)) renderStatusGate(root);
  else if (path === "/dashboard") renderAppShell(root, path, renderStudentDash);
  else if (path === "/courses") renderAppShell(root, path, (c) => renderCourses(c, "my"));
  else if (path.startsWith("/courses/")) {
    const subjectId = decodeURIComponent(path.slice("/courses/".length));
    renderAppShell(root, "/courses", (c) => renderSubjectDetail(c, subjectId));
  } else if (path === "/exams") renderAppShell(root, path, (c) => renderExamsList(c, "all", "exams"));
  else if (path === "/exams/history") renderAppShell(root, "/exams", (c) => renderExamsList(c, "all", "history"));
  else if (path.startsWith("/exams/review/")) {
    const attemptId = decodeURIComponent(path.slice("/exams/review/".length));
    renderAppShell(root, "/exams", (c) => renderExamAttemptReview(c, attemptId));
  } else if (path.startsWith("/exams/study/")) {
    const examId = decodeURIComponent(path.slice("/exams/study/".length));
    renderAppShell(root, "/exams", (c) => renderStudyQuizRunner(c, examId));
  } else if (path.startsWith("/exams/")) {
    const examId = decodeURIComponent(path.slice("/exams/".length));
    renderAppShell(root, "/exams", (c) => renderExamRunner(c, examId));
  } else if (path === "/leaderboard") renderAppShell(root, path, renderLeaderboard);
  else if (path === "/family" || path === "/community") renderAppShell(root, "/family", renderFamily);
  else if (path === "/profile") renderAppShell(root, path, renderProfile);
  else if (path === "/admin") renderAppShell(root, path, renderAdminOverview);
  else if (path === "/admin/users") renderAppShell(root, path, renderAdminUsers);
  else if (path === "/admin/academic") renderAppShell(root, path, renderAdminAcademic);
  else if (path === "/admin/exams") renderAppShell(root, path, renderAdminExams);
  else if (path === "/admin/announcements") renderAppShell(root, path, renderAdminAnnouncements);
  else if (path === "/admin/encouragements") renderAppShell(root, path, renderAdminEncouragements);
  else if (path === "/admin/audit-logs") renderAppShell(root, path, renderAdminAudit);
  else renderAppShell(root, path, (c) => { c.innerHTML = `<div class="empty-state">${esc(t("comingSoon"))}</div>`; });

  window.scrollTo(0, 0);
  setTimeout(maybeShowInboxPopup, 600);
}

applyTheme(state.theme);
applyLang(state.lang);
initSplashScreen();
initPwaInstallGate();
window.addEventListener("hashchange", renderRoute);
// لمسة هابتك خفيفة على الأزرار وخيارات الاختبار (على الأجهزة اللي بتدعمها)
document.addEventListener("click", (e) => {
  if (e.target.closest?.(".quiz-option, .btn-primary, .path-node")) navigator.vibrate?.(8);
}, { passive: true });

onAuthStateChanged(auth, (user) => {
  if (unsubProfile) { unsubProfile(); unsubProfile = null; }
  if (!user) {
    stopInboxListener();
    state.authReady = true; state.user = null; state.profile = null;
    maybeHideSplash();
    if (!registrationInProgress) renderRoute();
    return;
  }
  state.user = user;
  let lastAccessKey = null;
  unsubProfile = onSnapshot(doc(db, "users", user.uid), (snap) => {
    state.profile = snap.exists() ? { id: snap.id, ...snap.data() } : null;
    if (isApproved()) startInboxListener(); else stopInboxListener();
    if (state.profile?.preferences?.theme) applyTheme(state.profile.preferences.theme);
    if (state.profile?.preferences?.lang) applyLang(state.profile.preferences.lang);
    state.authReady = true;
    maybeHideSplash();
    // تحديث نقاط XP أو التفضيلات لا يجب أن يعيد رسم صفحة الامتحان (كان يبدأه من الأول ويخفي التصحيح).
    const accessKey = JSON.stringify([state.profile?.accountStatus, state.profile?.role, state.profile?.permissions]);
    const accessChanged = accessKey !== lastAccessKey;
    lastAccessKey = accessKey;
    const hash = window.location.hash;
    const onExamPage = hash.startsWith("#/exams/") && hash !== "#/exams/history";
    if (onExamPage && !accessChanged) return;
    if (!registrationInProgress) renderRoute();
  }, () => {
    state.authReady = true; state.profile = null;
    maybeHideSplash();
    if (!registrationInProgress) renderRoute();
  });
});

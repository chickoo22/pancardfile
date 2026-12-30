"use client";
import { createContext, useContext, useState, useSyncExternalStore } from "react";

const TRANSLATIONS = {
  en: {
    brand: "📷 PhotoReady India",
    makePhoto: "Make My Photo →",
    pdfDocTools: "PDF & Doc Tools",
    formBundle: "Photo + Signature Bundle",
    heroBadge: "⚡ Ready in 30 seconds · 100% Private",
    heroTitle: "Instant Indian Passport & PAN Card Photos",
    heroSub: "Upload or click a selfie. AI adds the right background, crops to exact specs, checks quality, and builds A4 & 4×6 print sheets — 100% free.",
    heroCta: "Upload or Take Selfie — Free",
    uploadDrop: "Drop your photo here",
    uploadSub: "or click to browse from gallery",
    choosePhoto: "Choose Photo",
    takeSelfie: "📷 Take Selfie Now",
    cameraGuide: "Keep your face and shoulders inside the oval",
    capturePhoto: "📸 Capture Photo",
    switchCamera: "🔄 Flip Camera",
    camPerfect: "Perfect — hold still",
    camCenter: "Center your face inside the oval",
    camDark: "Too dark — face a window or light",
    camCloser: "Move slightly closer",
    camBack: "Move slightly back",
    cancel: "Cancel",
    acceptanceCheck: "Pre-Submission Acceptance Check",
    sizeOk: "File size within limit",
    sizeWarn: "File size outside recommended range",
    dpiOk: "Exact dimensions & 300 DPI",
    lightingOk: "Brightness & lighting look good",
    lightingDark: "Photo looks slightly dark — better lighting recommended",
    lightingBright: "Photo looks overexposed — avoid harsh glare",
    sharpnessOk: "Image sharpness looks clear",
    sharpnessWarn: "Photo looks slightly blurry — hold camera steady",
    centeredOk: "Subject is well centered",
    centeredWarn: "Subject looks off-center — try adjusting framing sliders",
    navTools: "Tools",
    navGuides: "Guides",
    navBlog: "Blog",
    navMakePhoto: "Make Photo →",
    backToHome: "← Back to Home",
    faqHeading: "Frequently asked questions",
    relatedToolsLabel: "Related tools:",
  },
  hi: {
    brand: "📷 PhotoReady India",
    makePhoto: "फोटो बनाएं →",
    pdfDocTools: "PDF और डॉक्यूमेंट टूल्स",
    formBundle: "फोटो + सिग्नेचर बंडल",
    heroBadge: "⚡ 30 सेकंड में तैयार · 100% सुरक्षित",
    heroTitle: "तुरंत पासपोर्ट और पैन कार्ड फोटो बनाएं",
    heroSub: "सेल्फी अपलोड करें या कैमरे से लें। AI सही बैकग्राउंड, सटीक साइज, क्वालिटी चेक और A4 / 4×6 प्रिंट शीट मुफ्त में बनाता है।",
    heroCta: "फोटो अपलोड करें या सेल्फी लें — फ्री",
    uploadDrop: "यहाँ अपनी फोटो डालें",
    uploadSub: "या गैलरी से चुनने के लिए क्लिक करें",
    choosePhoto: "फोटो चुनें",
    takeSelfie: "📷 कैमरे से सेल्फी लें",
    cameraGuide: "अपना चेहरा और कंधे इस घेरे के अंदर रखें",
    capturePhoto: "📸 फोटो खींचें",
    switchCamera: "🔄 कैमरा बदलें",
    camPerfect: "बिल्कुल सही — स्थिर रहें",
    camCenter: "चेहरा घेरे के बीच में रखें",
    camDark: "रोशनी कम है — लाइट या खिड़की की ओर देखें",
    camCloser: "थोड़ा पास आएं",
    camBack: "थोड़ा पीछे हटें",
    cancel: "बंद करें",
    acceptanceCheck: "फॉर्म सबमिशन क्वालिटी चेक",
    sizeOk: "फ़ाइल साइज सही सीमा में है",
    sizeWarn: "फ़ाइल साइज निर्धारित सीमा से बाहर है",
    dpiOk: "सटीक पिक्सेल साइज और 300 DPI",
    lightingOk: "रोशनी और ब्राइटनेस सही है",
    lightingDark: "फोटो थोड़ी डार्क लग रही है — अच्छी रोशनी में लें",
    lightingBright: "फोटो ज़्यादा चमकदार है — तेज़ रोशनी से बचें",
    sharpnessOk: "फोटो स्पष्ट (क्लियर) है",
    sharpnessWarn: "फोटो थोड़ी धुंधली है — कैमरा स्थिर रखकर लें",
    centeredOk: "चेहरा बिल्कुल सेंटर में है",
    centeredWarn: "चेहरा सेंटर से थोड़ा हटकर है — नीचे स्लाइडर से ठीक करें",
    navTools: "टूल्स",
    navGuides: "गाइड्स",
    navBlog: "ब्लॉग",
    navMakePhoto: "फोटो बनाएं →",
    backToHome: "← होम पर जाएं",
    faqHeading: "अक्सर पूछे जाने वाले सवाल",
    relatedToolsLabel: "अन्य उपयोगी टूल्स:",
  },
  mr: {
    brand: "📷 PhotoReady India",
    makePhoto: "फोटो बनवा →",
    pdfDocTools: "PDF आणि डॉक्युमेंट टूल्स",
    formBundle: "फोटो + सही बंडल",
    heroBadge: "⚡ ३० सेकंदांत तयार · १००% सुरक्षित",
    heroTitle: "झटपट पासपोर्ट आणि पॅन कार्ड फोटो बनवा",
    heroSub: "सेल्फी अपलोड करा किंवा कॅमेऱ्याने घ्या. AI योग्य बॅकग्राउंड, अचूक साइज, क्वालिटी चेक आणि A4 / 4×6 प्रिंट शीट मोफत बनवते.",
    heroCta: "फोटो अपलोड करा किंवा सेल्फी घ्या — मोफत",
    uploadDrop: "येथे तुमचा फोटो टाका",
    uploadSub: "किंवा गॅलरीतून निवडण्यासाठी क्लिक करा",
    choosePhoto: "फोटो निवडा",
    takeSelfie: "📷 आता सेल्फी घ्या",
    cameraGuide: "तुमचा चेहरा आणि खांदे या वर्तुळात ठेवा",
    capturePhoto: "📸 फोटो काढा",
    switchCamera: "🔄 कॅमेरा बदला",
    camPerfect: "एकदम बरोबर — स्थिर राहा",
    camCenter: "चेहरा वर्तुळाच्या मध्यभागी ठेवा",
    camDark: "प्रकाश कमी आहे — खिडकी किंवा प्रकाशाकडे पहा",
    camCloser: "थोडे जवळ या",
    camBack: "थोडे मागे सरका",
    cancel: "रद्द करा",
    acceptanceCheck: "फॉर्म सबमिशन क्वालिटी चेक",
    sizeOk: "फाइल साइज मर्यादेत आहे",
    sizeWarn: "फाइल साइज ठरलेल्या मर्यादेबाहेर आहे",
    dpiOk: "अचूक पिक्सेल साइज आणि 300 DPI",
    lightingOk: "प्रकाश आणि ब्राइटनेस योग्य आहे",
    lightingDark: "फोटो थोडा अंधुक दिसत आहे — चांगल्या प्रकाशात काढा",
    lightingBright: "फोटो जास्त चमकदार आहे — प्रखर प्रकाश टाळा",
    sharpnessOk: "फोटो स्पष्ट (क्लिअर) आहे",
    sharpnessWarn: "फोटो थोडा धूसर आहे — कॅमेरा स्थिर ठेवून काढा",
    centeredOk: "चेहरा बरोबर मध्यभागी आहे",
    centeredWarn: "चेहरा मध्यभागी नाही — खालील स्लायडरने नीट करा",
    navTools: "टूल्स",
    navGuides: "गाइड्स",
    navBlog: "ब्लॉग",
    navMakePhoto: "फोटो बनवा →",
    backToHome: "← होमवर जा",
    faqHeading: "नेहमी विचारले जाणारे प्रश्न",
    relatedToolsLabel: "इतर उपयुक्त टूल्स:",
  },
};

const LangContext = createContext({
  lang: "en",
  setLang: () => {},
  t: (k) => TRANSLATIONS.en[k] || k,
});

const listeners = new Set();

function subscribeLang(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getLangSnapshot() {
  try {
    const consent = window.localStorage.getItem("photoready_dpdp_consent");
    if (consent !== "accepted") return "en";
    const saved = window.localStorage.getItem("photoready_lang");
    return saved === "hi" || saved === "mr" ? saved : "en";
  } catch {
    return "en";
  }
}

export function LangProvider({ children }) {
  const storedLang = useSyncExternalStore(subscribeLang, getLangSnapshot, () => "en");
  const [memoryLang, setMemoryLang] = useState(null);
  const lang = memoryLang || storedLang;

  const setLang = (next) => {
    setMemoryLang(next);
    try {
      // Strict opt-in (UK PECR/GDPR & India DPDP): only persist preference if user accepted
      const consent = window.localStorage.getItem("photoready_dpdp_consent");
      if (consent === "accepted") {
        window.localStorage.setItem("photoready_lang", next);
      }
    } catch {
      // ignore storage errors
    }
    listeners.forEach((cb) => cb());
  };

  const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  const pick = (en, hi, mr) => (lang === "hi" ? hi : lang === "mr" ? mr : en);

  return <LangContext.Provider value={{ lang, setLang, t, pick }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      aria-label="Select language"
      className="px-2.5 py-1 rounded-lg border border-gray-200 hover:border-blue-400 text-xs font-semibold text-gray-700 bg-white transition-colors cursor-pointer"
    >
      <option value="en">🌐 English</option>
      <option value="hi">🇮🇳 हिंदी</option>
      <option value="mr">🇮🇳 मराठी</option>
    </select>
  );
}

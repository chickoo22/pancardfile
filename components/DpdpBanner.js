"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

const CONSENT_KEY = "photoready_dpdp_consent";
const listeners = new Set();

export function subscribeConsent(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getConsentSnapshot() {
  try {
    const saved = window.localStorage.getItem(CONSENT_KEY);
    if (saved) return saved;
    // Respect US/Global Privacy Control (GPC) signal automatically
    if (window.navigator?.globalPrivacyControl === true) {
      return "gpc-declined";
    }
    return "";
  } catch {
    return "error";
  }
}

function setConsentChoice(value) {
  try {
    if (value) {
      window.localStorage.setItem(CONSENT_KEY, value);
    } else {
      window.localStorage.removeItem(CONSENT_KEY);
    }
    if (value !== "accepted") {
      window.localStorage.removeItem("photoready_lang");
    }
  } catch {
    // ignore storage errors
  }
  listeners.forEach((cb) => cb());
}

export default function DpdpBanner() {
  const { lang } = useLang();
  const consent = useSyncExternalStore(subscribeConsent, getConsentSnapshot, () => "ssr");

  if (
    consent === "ssr" ||
    consent === "accepted" ||
    consent === "declined" ||
    consent === "gpc-declined" ||
    consent === "error"
  ) {
    return null;
  }

  const bannerCopy = {
    hi: {
      title: "🔒 आपकी गोपनीयता (DPDP / UK / US नोटिस)",
      body: "हम कोई विज्ञापन, ट्रैकिंग कुकीज़ या डेटा बिक्री नहीं करते। आपकी फोटो और PDF हमारे सर्वर पर सेव नहीं होते। केवल भाषा पसंद याद रखने के लिए आपकी सहमति से ब्राउज़र स्टोरेज का उपयोग होता है।",
      privacy: "प्राइवेसी पॉलिसी",
      cookies: "कुकी पॉलिसी",
      decline: "केवल ज़रूरी (Essential Only)",
      accept: "स्वीकार करें",
    },
    mr: {
      title: "🔒 तुमची गोपनीयता (DPDP / UK / US सूचना)",
      body: "आम्ही कोणतीही जाहिरात, ट्रॅकिंग कुकीज किंवा डेटा विक्री करत नाही. तुमचे फोटो आणि PDF आमच्या सर्व्हरवर सेव्ह होत नाहीत. फक्त तुमची भाषा निवड लक्षात ठेवण्यासाठी तुमच्या संमतीने ब्राउझर स्टोरेज वापरले जाते.",
      privacy: "प्रायव्हसी पॉलिसी",
      cookies: "कुकी पॉलिसी",
      decline: "फक्त आवश्यक (Essential Only)",
      accept: "स्वीकारा",
    },
    en: {
      title: "🔒 Your Privacy & Cookie Choices",
      body: "We use zero advertising or tracking cookies, never sell or share personal data, and never store your photos or PDFs. Optional browser storage is used only to remember your language preference if you opt in.",
      privacy: "Privacy Policy",
      cookies: "Cookie Policy",
      decline: "Essential Only",
      accept: "Accept Preferences",
    },
  };
  const c = bannerCopy[lang] || bannerCopy.en;

  return (
    <aside
      role="dialog"
      aria-label="Privacy and cookie notice"
      className="fixed bottom-4 left-4 right-4 z-50 max-w-3xl mx-auto bg-white border border-gray-200 shadow-xl rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-gray-600 space-y-1">
          <div className="font-bold text-gray-900 text-sm">{c.title}</div>
          <p>{c.body}</p>
          <div className="flex flex-wrap gap-3 pt-0.5">
            <Link href="/privacy-policy" className="text-blue-700 font-semibold hover:underline">
              {c.privacy}
            </Link>
            <Link href="/cookies" className="text-blue-700 font-semibold hover:underline">
              {c.cookies}
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setConsentChoice("declined")}
            className="px-3.5 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors"
          >
            {c.decline}
          </button>
          <button
            type="button"
            onClick={() => setConsentChoice("accepted")}
            className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-xs font-bold text-white transition-colors"
          >
            {c.accept}
          </button>
        </div>
      </div>
    </aside>
  );
}

export function ResetConsentButton() {
  const { lang } = useLang();
  const label =
    lang === "hi"
      ? "कुकी सहमति बदलें"
      : lang === "mr"
        ? "कुकी संमती बदला"
        : "Privacy / Cookie Settings";
  return (
    <button
      type="button"
      onClick={() => setConsentChoice("")}
      className="hover:text-blue-700 underline"
    >
      {label}
    </button>
  );
}

"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";

export default function AboutClient() {
  const { pick } = useLang();

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav />

      <article className="max-w-3xl mx-auto px-4 py-8 space-y-5">
        <BackToHome current={pick("About Us", "हमारे बारे में", "आमच्याबद्दल")} />
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-5 text-sm text-gray-700 leading-relaxed">
          <h1 className="text-2xl font-bold text-gray-900">
            {pick("About PhotoReady India", "PhotoReady India के बारे में", "PhotoReady India बद्दल")}
          </h1>
          <p>
            {pick(
              "Applying for an Indian Passport, PAN card, visa, or competitive exam often turns into an hour-long struggle with strict KB limits, pixel dimensions, background colors, and locked e-Aadhaar PDFs.",
              "भारतीय पासपोर्ट, पैन कार्ड, वीज़ा या सरकारी परीक्षा का फॉर्म भरते समय सही KB साइज, पिक्सेल, सफेद बैकग्राउंड और ई-आधार PDF अनलॉक करने में काफी समय लग जाता है।",
              "भारतीय पासपोर्ट, पॅन कार्ड, व्हिसा किंवा स्पर्धा परीक्षांचे फॉर्म भरताना अचूक KB मर्यादा, पिक्सेल साइज, पांढरा बॅकग्राउंड आणि ई-आधार PDF अनलॉक करण्यात बराच वेळ जातो."
            )}
          </p>
          <p>
            {pick(
              "PhotoReady India solves that in one clean, free toolkit built for Indian applicants and cyber cafes:",
              "PhotoReady India आवेदकों और साइबर कैफे के लिए एक ही जगह पर सभी मुफ्त टूल्स देता है:",
              "PhotoReady India अर्जदार आणि सायबर कॅफेसाठी एकाच ठिकाणी सर्व मोफत साधने उपलब्ध करून देते:"
            )}
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>{pick(
              "On-device AI background removal so your selfie never leaves your device for cutouts.",
              "डिवाइस पर ही AI बैकग्राउंड रिमूवल, ताकि आपकी असली सेल्फी सर्वर पर न जाए।",
              "डिव्हाइसवरच AI बॅकग्राउंड रिमूव्हल, त्यामुळे तुमची मूळ सेल्फी सर्व्हरवर जात नाही."
            )}</li>
            <li>{pick(
              "Exact presets for Passport, NSDL & UTI PAN, US/UK/Schengen Visas, UPSC, SSC, NEET, IBPS, GATE, and custom state exams.",
              "पासपोर्ट, NSDL/UTI पैन, US/UK/Schengen वीज़ा, UPSC, SSC, NEET, IBPS, GATE और राज्य परीक्षाओं के सटीक प्रीसेट।",
              "पासपोर्ट, NSDL/UTI पॅन, US/UK/Schengen व्हिसा, UPSC, SSC, NEET, IBPS, GATE आणि राज्य परीक्षांसाठी अचूक प्रीसेट्स."
            )}</li>
            <li>{pick(
              "Print-ready A4 (8 photos) and 4×6 studio sheets at 300 DPI.",
              "300 DPI पर प्रिंट-रेडी A4 (8 फोटो) और 4×6 स्टूडियो शीट।",
              "300 DPI वर प्रिंट-रेडी A4 (8 फोटो) आणि 4×6 स्टुडिओ शीट."
            )}</li>
            <li>{pick(
              "Browser-only PDF tools (Merge, Compress, Unlock, Split, Rotate, PDF to JPG, Image to PDF).",
              "ब्राउज़र-आधारित PDF टूल्स (Merge, Compress, Unlock, Split, Rotate, PDF to JPG, Image to PDF)।",
              "फक्त ब्राउझरमध्ये चालणारी PDF साधने (Merge, Compress, Unlock, Split, Rotate, PDF to JPG, Image to PDF)."
            )}</li>
            <li>{pick(
              "Zero watermarks, zero sign-up, and zero stored user files.",
              "बिना वॉटरमार्क, बिना साइन-अप और बिना कोई फ़ाइल सेव किए।",
              "वॉटरमार्क नाही, साइन-अप नाही आणि वापरकर्त्याची कोणतीही फाइल सेव्ह होत नाही."
            )}</li>
          </ul>
          <div className="pt-2">
            <Link
              href="/editor"
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-lg"
            >
              {pick("Try the Photo Editor →", "फोटो एडिटर खोलें →", "फोटो एडिटर वापरा →")}
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}

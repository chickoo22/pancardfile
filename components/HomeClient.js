"use client";
import { useState } from "react";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import { ResetConsentButton } from "@/components/DpdpBanner";
import { useLang } from "@/components/LangProvider";

export default function HomeClient({ docGroups }) {
  const { pick } = useLang();
  const [activeTab, setActiveTab] = useState("passport");

  const passportItems =
    docGroups.find((g) => g.title === "US, UK, Canada & International")?.items || [];
  const indianExamItems =
    docGroups.find((g) => g.title === "Indian IDs & Exams")?.items || [];
  const signatureItems =
    docGroups.find((g) => g.title === "Signatures & Custom Size")?.items || [];

  const panAndExamItems = [...indianExamItems, ...signatureItems];

  const utilityTools = [
    {
      href: "/tools/form-bundle",
      icon: "📦",
      name: pick("Form Ready Bundle (Photo + Signature)", "फॉर्म रेडी बंडल (फोटो + सिग्नेचर)", "फॉर्म रेडी बंडल (फोटो + सही)"),
      desc: pick("Photo + Signature in one ZIP", "एक ZIP में फोटो + सिग्नेचर", "एका ZIP मध्ये फोटो + सही"),
    },
    {
      href: "/tools/photo-checker",
      icon: "✅",
      name: pick("Photo Compliance Checker", "फोटो क्वालिटी चेकर", "फोटो गुणवत्ता तपासणी"),
      desc: pick("Verify KB, px, lighting & face", "KB, पिक्सेल, रोशनी और चेहरा जांचें", "KB, पिक्सेल, प्रकाश आणि चेहरा तपासा"),
    },
    {
      href: "/tools/id-card-print",
      icon: "🪪",
      name: pick("ID Card Front + Back Print (A4)", "ID कार्ड आगे + पीछे प्रिंट (A4)", "ID कार्ड पुढे + मागे प्रिंट (A4)"),
      desc: pick("Aadhaar/PAN front + back on A4", "आधार/पैन आगे-पीछे एक A4 पर", "आधार/पॅन पुढे-मागे एका A4 वर"),
    },
    {
      href: "/tools/print-sheet",
      icon: "🖨️",
      name: pick("4×6 & A4 Print Sheet Builder", "4×6 और A4 प्रिंट शीट मेकर", "4×6 आणि A4 प्रिंट शीट मेकर"),
      desc: pick("Pack ready photos for printing", "तैयार फोटो की प्रिंट शीट बनाएं", "तयार फोटोची प्रिंट शीट बनवा"),
    },
    {
      href: "/tools/pdf-compressor",
      icon: "🗜️",
      name: pick("PDF Size Compressor", "PDF साइज कंप्रेसर", "PDF साइज कॉम्प्रेसर"),
      desc: pick("Shrink PDFs to 100–300 KB", "100–300 KB में PDF छोटा करें", "100–300 KB मध्ये PDF लहान करा"),
    },
    {
      href: "/tools/unlock-pdf",
      icon: "🔓",
      name: pick("Unlock e-Aadhaar / e-PAN PDF", "ई-आधार / ई-पैन PDF अनलॉक", "ई-आधार / ई-पॅन PDF अनलॉक"),
      desc: pick("Remove password locally", "ब्राउज़र में पासवर्ड हटाएं", "ब्राउझरमध्ये पासवर्ड काढा"),
    },
    {
      href: "/tools/image-resizer",
      icon: "📐",
      name: pick("Certificate & Marksheet Resizer", "मार्कशीट और सर्टिफिकेट रीसाइज़र", "मार्कशीट आणि प्रमाणपत्र रीसाइझर"),
      desc: pick("Exact KB & pixel compression", "सटीक KB और पिक्सेल साइज", "अचूक KB आणि पिक्सेल साइज"),
    },
    {
      href: "/tools/image-to-pdf",
      icon: "📄",
      name: pick("Image to PDF Merger", "इमेज से PDF मर्जर", "इमेज ते PDF मर्जर"),
      desc: pick("Combine scans under 300 KB", "स्कैन को 300 KB PDF में जोड़ें", "स्कॅन 300 KB PDF मध्ये जोडा"),
    },
    {
      href: "/tools/exam-age-calculator",
      icon: "🎂",
      name: pick("Govt Exam Age Calculator", "सरकारी परीक्षा आयु कैलकुलेटर", "सरकारी परीक्षा वय कॅल्क्युलेटर"),
      desc: pick("Exact age on cutoff dates", "कट-ऑफ तारीख पर सटीक उम्र", "कट-ऑफ तारखेला अचूक वय"),
    },
    {
      href: "/tools/cgpa-to-percentage",
      icon: "🎓",
      name: pick("CGPA & SGPA to Percentage", "CGPA और SGPA से प्रतिशत", "CGPA आणि SGPA ते टक्केवारी"),
      desc: pick("CBSE, AICTE, VTU & Mumbai rules", "यूनिवर्सिटी नियमों से प्रतिशत", "विद्यापीठ नियमांनुसार टक्केवारी"),
    },
  ];

  const steps = [
    {
      num: "01",
      title: pick("Upload or Use Camera Oval", "सेल्फी अपलोड करें या कैमरा खोलें", "सेल्फी अपलोड करा किंवा कॅमेरा वापरा"),
      desc: pick(
        "Upload from phone or align your face inside our green/red MediaPipe oval guide.",
        "फोन से अपलोड करें या हरे/लाल फेस-ओवल गाइड में फोटो खींचें।",
        "फोनवरून अपलोड करा किंवा हिरव्या/लाल फेस-ओव्हल गाइडमध्ये फोटो घ्या."
      ),
    },
    {
      num: "02",
      title: pick("On-Device AI & Exact Crop", "ऑन-डिवाइस AI और सटीक क्रॉप", "ऑन-डिव्हाइस AI आणि अचूक क्रॉप"),
      desc: pick(
        "Background is removed in your browser, replaced with official white/grey, and compressed to exact KB.",
        "ब्राउज़र में बैकग्राउंड हटकर सही रंग लगता है और फ़ाइल तय KB सीमा में सेट होती है।",
        "ब्राउझरमध्ये बॅकग्राउंड बदलून योग्य रंग लावला जातो आणि फाइल अचूक KB मध्ये सेट होते."
      ),
    },
    {
      num: "03",
      title: pick("Download Single + A4 Sheet", "सिंगल फोटो + A4 शीट डाउनलोड करें", "सिंगल फोटो + A4 शीट डाउनलोड करा"),
      desc: pick(
        "Save the portal-ready JPEG plus 8-up A4 and 4×6 print sheets with zero watermarks.",
        "बिना किसी वॉटरमार्क के सिंगल JPEG और A4 / 4×6 प्रिंट शीट तुरंत डाउनलोड करें।",
        "वॉटरमार्कशिवाय सिंगल JPEG आणि A4 / 4×6 प्रिंट शीट लगेच डाउनलोड करा."
      ),
    },
  ];

  const faqs = [
    {
      q: pick("Are my selfies or Aadhaar PDFs stored on your server?", "क्या मेरी फोटो या आधार PDF सर्वर पर सेव होती है?", "माझे फोटो किंवा आधार PDF सर्व्हरवर सेव्ह केले जातात का?"),
      a: pick(
        "No. AI background cutouts and all PDF tools run inside your browser. Server-side 300 DPI resizing runs in memory only, strips EXIF/GPS, and never writes files to disk.",
        "नहीं। AI बैकग्राउंड रिमूवल और सभी PDF टूल्स आपके ब्राउज़र में चलते हैं। सर्वर पर सिर्फ मेमोरी में साइज सेट होता है और कोई फ़ाइल सेव नहीं होती।",
        "नाही. AI बॅकग्राउंड रिमूव्हल आणि सर्व PDF साधने तुमच्या ब्राउझरमध्ये चालतात. सर्व्हरवर कोणतीही फाइल सेव्ह केली जात नाही."
      ),
    },
    {
      q: pick("Is PhotoReady India really free with no watermarks?", "क्या यह सच में बिना वॉटरमार्क के मुफ्त है?", "हे खरंच वॉटरमार्कशिवाय मोफत आहे का?"),
      a: pick(
        "Yes. All photo presets, drawn signatures, A4/4×6 print sheets, and PDF utilities are 100% free with zero watermarks and no sign-up.",
        "हाँ। सभी फोटो साइज, सिग्नेचर, A4/4×6 प्रिंट शीट और PDF टूल्स बिना किसी वॉटरमार्क या साइन-अप के 100% मुफ्त हैं।",
        "होय. सर्व फोटो साइज, सही, A4/4×6 प्रिंट शीट आणि PDF टूल्स कोणत्याही वॉटरमार्क किंवा साइन-अपशिवाय 100% मोफत आहेत."
      ),
    },
    {
      q: pick("Can I add Name and Date below my SSC / UPSC photo?", "क्या SSC / UPSC फोटो के नीचे नाम और तारीख लिख सकते हैं?", "SSC / UPSC फोटोखाली नाव आणि तारीख टाकता येते का?"),
      a: pick(
        "Yes. Select any exam preset in the Photo Editor and turn on the Name & Date strip option to print it cleanly at the bottom.",
        "हाँ। फोटो एडिटर में परीक्षा चुनें और Name & Date विकल्प ऑन करें।",
        "होय. फोटो एडिटरमध्ये परीक्षा निवडा आणि Name & Date पर्याय चालू करा."
      ),
    },
    {
      q: pick("Which countries and visas are supported?", "कौन-कौन से देशों के वीज़ा फोटो बन सकते हैं?", "कोणत्या देशांचे व्हिसा फोटो बनवता येतात?"),
      a: pick(
        "Indian Passport, NSDL/UTI PAN, US DS-160 (2×2 in), UK Visa (light grey), Schengen Visa, Canada Visa, plus IELTS, USMLE, and SAT presets.",
        "भारतीय पासपोर्ट, NSDL/UTI पैन, US (2×2), UK (हल्का ग्रे), शेंगेन, कनाडा वीज़ा और IELTS/SAT प्रीसेट उपलब्ध हैं।",
        "भारतीय पासपोर्ट, NSDL/UTI पॅन, US (2×2), UK (फिकट राखाडी), शेंगेन, कॅनडा व्हिसा आणि IELTS/SAT प्रीसेट्स उपलब्ध आहेत."
      ),
    },
  ];

  const renderPresetRows = (items) => (
    <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 grid grid-cols-1 md:grid-cols-2 md:divide-y-0">
      {items.map((d) => (
        <div
          key={d.name}
          className="flex items-center justify-between px-4 py-3 hover:bg-blue-50/40 transition-colors border-b border-gray-100 md:odd:border-r group"
        >
          <Link href={`/editor?type=${encodeURIComponent(d.name)}`} className="flex items-center gap-3 min-w-0 flex-1">
            <span className="text-xl shrink-0">{d.icon}</span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-800 group-hover:text-blue-700 truncate">{d.name}</div>
              <div className="text-xs text-gray-500">{d.size} · {d.bg}</div>
            </div>
          </Link>
          <div className="flex items-center gap-2 shrink-0 ml-3">
            {d.seoSlug && (
              <Link
                href={`/tools/${d.seoSlug}`}
                className="text-[11px] font-medium text-gray-500 hover:text-blue-700 px-2 py-0.5 rounded bg-gray-100 hover:bg-blue-50"
              >
                {pick("Specs", "नियम", "नियम")}
              </Link>
            )}
            <Link href={`/editor?type=${encodeURIComponent(d.name)}`} className="text-xs font-semibold text-blue-700">
              {pick("Select →", "चुनें →", "निवडा →")}
            </Link>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <main className="flex flex-col min-h-screen bg-white text-gray-900">
      <SiteNav current="home" />

      {/* SPLIT SAAS HERO (OPTION A: CLEAN LIGHT BLUE & WHITE) */}
      <section className="bg-gradient-to-b from-blue-50/80 via-white to-white border-b border-gray-100 py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
              <span>⚡ {pick("On-Device AI · 300 DPI · Zero Storage", "ऑन-डिवाइस AI · 300 DPI · जीरो स्टोरेज", "ऑन-डिव्हाइस AI · 300 DPI · झिरो स्टोरेज")}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
              {pick(
                "Passport, PAN & Exam Photos in 30 Seconds",
                "पासपोर्ट, पैन और परीक्षा फोटो 30 सेकंड में तैयार",
                "पासपोर्ट, पॅन आणि परीक्षा फोटो ३० सेकंदांत तयार"
              )}
            </h1>

            <p className="text-base sm:text-lg text-gray-600 max-w-xl leading-relaxed">
              {pick(
                "Remove messy backgrounds on your device, crop to exact government dimensions, verify portal compliance, and download 8-up A4 print sheets for free.",
                "अपने डिवाइस पर बैकग्राउंड हटाएं, सरकारी साइज में क्रॉप करें, क्वालिटी जांचें और A4 प्रिंट शीट मुफ्त डाउनलोड करें।",
                "तुमच्या डिव्हाइसवर बॅकग्राउंड काढा, सरकारी साइजमध्ये क्रॉप करा, गुणवत्ता तपासा आणि A4 प्रिंट शीट मोफत डाउनलोड करा."
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/editor"
                className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-6 py-3.5 rounded-xl text-sm sm:text-base shadow-sm transition-colors"
              >
                {pick("Launch Photo Editor (Free) →", "फोटो एडिटर खोलें (मुफ्त) →", "फोटो एडिटर उघडा (मोफत) →")}
              </Link>
              <Link
                href="/tools"
                className="border border-gray-300 hover:border-blue-400 bg-white text-gray-800 font-semibold px-5 py-3.5 rounded-xl text-sm sm:text-base transition-colors"
              >
                {pick("PDF & Form Tools", "PDF और फॉर्म टूल्स", "PDF आणि फॉर्म टूल्स")}
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-500 pt-1">
              <span>✓ {pick("On-device AI cutout", "डिवाइस पर AI कटआउट", "डिव्हाइसवर AI कटआउट")}</span>
              <span>✓ {pick("Zero watermarks", "बिना वॉटरमार्क", "वॉटरमार्कशिवाय")}</span>
              <span>✓ {pick("EXIF & GPS stripped", "EXIF और GPS डेटा साफ", "EXIF आणि GPS डेटा काढलेला")}</span>
            </div>
          </div>

          {/* RIGHT: SAAS PRODUCT PREVIEW CARD */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-5 space-y-4">
              <div className="flex items-center justify-between text-xs border-b border-gray-100 pb-3">
                <span className="font-semibold text-gray-700">PhotoReady Studio · 300 DPI</span>
                <span className="bg-green-50 text-green-700 border border-green-200 font-semibold px-2.5 py-0.5 rounded-full">
                  ✅ {pick("Form Ready", "फॉर्म के लिए तैयार", "फॉर्मसाठी तयार")}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 items-center text-center">
                <div className="bg-gray-100 rounded-xl p-3 border border-gray-200">
                  <div className="text-3xl mb-1">🤳</div>
                  <div className="text-[11px] font-medium text-gray-600">{pick("Raw Selfie", "असली सेल्फी", "मूळ सेल्फी")}</div>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 border border-blue-200">
                  <div className="text-3xl mb-1">🪪</div>
                  <div className="text-[11px] font-semibold text-blue-800">35×45 mm</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                  <div className="grid grid-cols-4 gap-1 mb-1.5 px-1">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="h-3.5 rounded-[2px] bg-blue-200 border border-blue-300" />
                    ))}
                  </div>
                  <div className="text-[11px] font-medium text-gray-700">A4 · 8 Photos</div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 text-xs text-gray-700">
                <div className="flex justify-between">
                  <span>✅ {pick("File Size", "फ़ाइल साइज", "फाइल साइज")}</span>
                  <span className="font-semibold text-green-700">34 KB / 50 KB max</span>
                </div>
                <div className="flex justify-between">
                  <span>✅ {pick("Resolution", "रेज़ोल्यूशन", "रिझोल्यूशन")}</span>
                  <span className="font-semibold text-green-700">413×531 px · 300 DPI</span>
                </div>
                <div className="flex justify-between">
                  <span>✅ {pick("Privacy", "गोपनीयता", "गोपनीयता")}</span>
                  <span className="font-semibold text-green-700">EXIF Stripped · Zero Storage</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-TAB PRODUCT SUITE */}
      <section className="py-14 px-4 sm:px-6 bg-gray-50 border-b border-gray-100">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {pick("Choose Your Document or Tool", "अपना डॉक्यूमेंट या टूल चुनें", "तुमचे कागदपत्र किंवा टूल निवडा")}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {pick(
                  "23 official photo & signature presets plus 11 browser-only PDF & print utilities.",
                  "23 सरकारी फोटो/सिग्नेचर प्रीसेट और 11 ब्राउज़र-आधारित PDF व प्रिंट टूल्स।",
                  "23 सरकारी फोटो/सही प्रीसेट्स आणि 11 ब्राउझर-आधारित PDF व प्रिंट साधने."
                )}
              </p>
            </div>
            <div className="inline-flex bg-white border border-gray-200 rounded-xl p-1 text-xs font-semibold shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("passport")}
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  activeTab === "passport" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {pick("Passport & Visa", "पासपोर्ट और वीज़ा", "पासपोर्ट आणि व्हिसा")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("exams")}
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  activeTab === "exams" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {pick("PAN & Exams", "पैन और परीक्षाएं", "पॅन आणि परीक्षा")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  activeTab === "pdf" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {pick("PDF & Print Tools", "PDF और प्रिंट टूल्स", "PDF आणि प्रिंट टूल्स")}
              </button>
            </div>
          </div>

          <div className={activeTab === "passport" ? "block" : "hidden"}>
            {renderPresetRows(passportItems)}
          </div>

          <div className={activeTab === "exams" ? "block" : "hidden"}>
            {renderPresetRows(panAndExamItems)}
          </div>

          <div className={activeTab === "pdf" ? "block" : "hidden"}>
            <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 grid grid-cols-1 md:grid-cols-2 md:divide-y-0">
              {utilityTools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center justify-between px-4 py-3.5 hover:bg-blue-50/40 transition-colors border-b border-gray-100 md:odd:border-r group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{tool.icon}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-800 group-hover:text-blue-700 truncate">{tool.name}</div>
                      <div className="text-xs text-gray-500 truncate">{tool.desc}</div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 shrink-0 ml-3">
                    {pick("Open →", "खोलें →", "उघडा →")}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="text-right">
            <Link href="/tools" className="text-xs font-semibold text-blue-700 hover:underline">
              {pick("View all tools & PDF utilities →", "सभी टूल्स और PDF यूटिलिटी देखें →", "सर्व टूल्स आणि PDF साधने पहा →")}
            </Link>
          </div>
        </div>
      </section>

      {/* 3-STEP WORKFLOW */}
      <section className="py-14 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">
            {pick("How It Works", "यह कैसे काम करता है", "हे कसे काम करते")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div key={s.num} className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <div className="text-xs font-bold text-blue-700 mb-2">STEP {s.num}</div>
                <div className="font-bold text-gray-900 mb-1.5">{s.title}</div>
                <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2-TIER SAAS PLAN COMPARISON */}
      <section className="py-14 px-4 sm:px-6 bg-gray-50 border-y border-gray-100">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold">
              {pick("Simple for Individuals & Cyber Cafes", "छात्रों और साइबर कैफे दोनों के लिए", "विद्यार्थी आणि सायबर कॅफे दोघांसाठी")}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {pick("Everything for personal forms is free forever.", "व्यक्तिगत फॉर्म के लिए सभी टूल्स हमेशा मुफ्त हैं।", "वैयक्तिक फॉर्मसाठी सर्व साधने कायम मोफत आहेत.")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border-2 border-blue-600 p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-lg">{pick("Students & Individuals", "छात्र और आवेदक", "विद्यार्थी आणि अर्जदार")}</span>
                  <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">₹0 Forever</span>
                </div>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>✓ {pick("Unlimited Passport, PAN, Exam & Visa photos", "अनलिमिटेड पासपोर्ट, पैन, परीक्षा और वीज़ा फोटो", "अमर्यादित पासपोर्ट, पॅन, परीक्षा आणि व्हिसा फोटो")}</li>
                  <li>✓ {pick("Drawn & uploaded signatures + Form Bundle ZIP", "स्क्रीन पर साइन + फोटो-सिग्नेचर बंडल ZIP", "स्क्रीनवर सही + फोटो-सही बंडल ZIP")}</li>
                  <li>✓ {pick("8-up A4 & 4×6 print sheets + all PDF tools", "A4 / 4×6 प्रिंट शीट और सभी PDF टूल्स", "A4 / 4×6 प्रिंट शीट आणि सर्व PDF टूल्स")}</li>
                </ul>
              </div>
              <Link href="/editor" className="block text-center bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl text-sm transition-colors">
                {pick("Start Free Now →", "अभी मुफ्त शुरू करें →", "आता मोफत सुरू करा →")}
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-lg">{pick("Cyber Cafes & Studios", "साइबर कैफे और फोटो स्टूडियो", "सायबर कॅफे आणि फोटो स्टुडिओ")}</span>
                  <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">Pro / Custom</span>
                </div>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>✓ {pick("ID Card Front + Back A4 print sheet tool", "ID कार्ड आगे + पीछे A4 प्रिंट शीट टूल", "ID कार्ड पुढे + मागे A4 प्रिंट शीट टूल")}</li>
                  <li>✓ {pick("4×6 & A4 batch photo sheet builder", "4×6 और A4 फोटो शीट बिल्डर", "4×6 आणि A4 फोटो शीट बिल्डर")}</li>
                  <li>✓ {pick("Custom reseller workflow & priority support", "बल्क रीसेलर प्लान और प्रायोरिटी सपोर्ट", "बल्क रिसेलर प्लॅन आणि प्राधान्य सपोर्ट")}</li>
                </ul>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href="mailto:hello@photoreadyindia.com?subject=Cyber%20Cafe%20Bulk%20Plan"
                  className="flex-1 text-center border border-gray-300 hover:border-blue-400 text-gray-800 font-bold py-3 rounded-xl text-sm transition-colors"
                >
                  {pick("Email for Plan", "ईमेल करें", "ईमेल करा")}
                </a>
                <Link
                  href="/contact"
                  className="flex-1 text-center bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 rounded-xl text-sm transition-colors"
                >
                  {pick("Contact Page →", "संपर्क पेज →", "संपर्क पृष्ठ →")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPACT FAQ */}
      <section className="py-14 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-5">
          <h2 className="text-2xl font-bold text-center">
            {pick("Frequently Asked Questions", "अक्सर पूछे जाने वाले सवाल", "नेहमी विचारले जाणारे प्रश्न")}
          </h2>
          <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
            {faqs.map((f) => (
              <div key={f.q} className="p-5">
                <h3 className="font-semibold text-sm text-gray-900 mb-1">{f.q}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 py-8 px-6 text-center text-sm text-gray-400 space-y-3 mt-auto">
        <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500">
          <Link href="/about" className="hover:text-blue-700">{pick("About Us", "हमारे बारे में", "आमच्याबद्दल")}</Link>
          <Link href="/contact" className="hover:text-blue-700">{pick("Contact Us", "संपर्क करें", "संपर्क")}</Link>
          <Link href="/privacy-policy" className="hover:text-blue-700">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-blue-700">Terms of Service</Link>
          <Link href="/cookies" className="hover:text-blue-700">Cookie Policy</Link>
          <Link href="/disclaimer" className="hover:text-blue-700">Disclaimer</Link>
          <Link href="/guides" className="hover:text-blue-700">{pick("Guides", "गाइड्स", "गाइड्स")}</Link>
          <Link href="/blog" className="hover:text-blue-700">{pick("Blog", "ब्लॉग", "ब्लॉग")}</Link>
          <Link href="/tools" className="hover:text-blue-700">{pick("PDF & Doc Tools", "PDF और डॉक्यूमेंट टूल्स", "PDF आणि डॉक्युमेंट टूल्स")}</Link>
          <ResetConsentButton />
        </div>
        <p>© 2026 PhotoReady India · Photos never stored · Made in India 🇮🇳</p>
      </footer>
    </main>
  );
}

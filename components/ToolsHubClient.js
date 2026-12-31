"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";

export default function ToolsHubClient() {
  const { pick } = useLang();

  const photoTools = [
    {
      href: "/editor",
      icon: "📷",
      title: pick(
        "Passport, PAN, Visa & Signature Maker",
        "पासपोर्ट, पैन, वीज़ा और सिग्नेचर मेकर",
        "पासपोर्ट, पॅन, व्हिसा आणि सही मेकर"
      ),
      desc: pick(
        "On-device AI background removal, 300 DPI crop, Name & Date stamp, and A4 + 4×6 print sheets.",
        "डिवाइस पर AI बैकग्राउंड हटाएं, 300 DPI क्रॉप, नाम-तारीख पट्टी और A4 + 4×6 प्रिंट शीट पाएं।",
        "डिव्हाइसवर AI बॅकग्राउंड काढा, 300 DPI क्रॉप, नाव-तारीख पट्टी आणि A4 + 4×6 प्रिंट शीट मिळवा."
      ),
      badge: pick("On-device AI", "ऑन-डिवाइस AI", "ऑन-डिव्हाइस AI"),
    },
    {
      href: "/tools/form-bundle",
      icon: "📦",
      title: pick(
        "Form Ready Bundle (Photo + Signature)",
        "फॉर्म रेडी बंडल (फोटो + सिग्नेचर)",
        "फॉर्म रेडी बंडल (फोटो + सही)"
      ),
      desc: pick(
        "Create both your exam photo and signature on one screen and download them together in a single ZIP.",
        "एक ही स्क्रीन पर परीक्षा फोटो और सिग्नेचर दोनों बनाएं और एक ZIP में डाउनलोड करें।",
        "एकाच स्क्रीनवर परीक्षेचा फोटो आणि सही दोन्ही बनवा आणि एका ZIP मध्ये डाउनलोड करा."
      ),
      badge: pick("1-Click Bundle", "1-क्लिक बंडल", "1-क्लिक बंडल"),
    },
    {
      href: "/tools/image-resizer",
      icon: "📐",
      title: pick(
        "Document & Certificate Image Resizer",
        "डॉक्यूमेंट और सर्टिफिकेट इमेज रीसाइज़र",
        "कागदपत्र आणि प्रमाणपत्र इमेज रीसाइझर"
      ),
      desc: pick(
        "Resize marksheets, caste/income certificates, or thumb impressions to exact KB & pixel limits.",
        "मार्कशीट, जाति/आय प्रमाणपत्र या अंगूठे के निशान को सटीक KB और पिक्सेल में रीसाइज़ करें।",
        "मार्कशीट, जात/उत्पन्न प्रमाणपत्र किंवा अंगठ्याचा ठसा अचूक KB आणि पिक्सेलमध्ये रीसाइझ करा."
      ),
      badge: pick("EXIF Stripped", "EXIF हटाया गया", "EXIF काढलेले"),
    },
    {
      href: "/tools/photo-checker",
      icon: "✅",
      title: pick(
        "Photo Compliance Checker",
        "फोटो क्वालिटी और साइज चेकर",
        "फोटो गुणवत्ता आणि साइज तपासणी"
      ),
      desc: pick(
        "Verify if an existing photo passes PAN, Passport, SSC, UPSC, or Visa KB, pixel, lighting & face rules.",
        "जांचें कि आपकी मौजूदा फोटो पैन, पासपोर्ट, SSC, UPSC या वीज़ा के नियमों पर खरी उतरती है या नहीं।",
        "तुमचा सध्याचा फोटो पॅन, पासपोर्ट, SSC, UPSC किंवा व्हिसाच्या नियमांनुसार योग्य आहे का ते तपासा."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
    {
      href: "/tools/print-sheet",
      icon: "🖨️",
      title: pick(
        "4×6 & A4 Print Sheet Builder",
        "4×6 और A4 फोटो प्रिंट शीट मेकर",
        "4×6 आणि A4 फोटो प्रिंट शीट मेकर"
      ),
      desc: pick(
        "Pack multiple copies of a ready passport or visa photo onto an A4 or 4×6 sheet (JPG + PDF).",
        "तैयार पासपोर्ट या वीज़ा फोटो की कई कॉपी A4 या 4×6 प्रिंट शीट पर सेट करें।",
        "तयार पासपोर्ट किंवा व्हिसा फोटोच्या अनेक प्रती A4 किंवा 4×6 प्रिंट शीटवर सेट करा."
      ),
      badge: pick("300 DPI", "300 DPI", "300 DPI"),
    },
    {
      href: "/tools/id-card-print",
      icon: "🪪",
      title: pick(
        "ID Card Front + Back Print Sheet (A4)",
        "ID कार्ड आगे + पीछे प्रिंट शीट (A4)",
        "ID कार्ड पुढे + मागे प्रिंट शीट (A4)"
      ),
      desc: pick(
        "Place Aadhaar, PAN, or Voter ID front and back cleanly on one printable 300 DPI A4 sheet.",
        "आधार, पैन या वोटर ID के आगे और पीछे के हिस्से को एक A4 प्रिंट शीट पर सेट करें।",
        "आधार, पॅन किंवा मतदार ओळखपत्राची पुढील व मागील बाजू एका A4 शीटवर प्रिंटसाठी सेट करा."
      ),
      badge: pick("Cyber Cafe", "साइबर कैफे", "सायबर कॅफे"),
    },
    {
      href: "/tools/exam-age-calculator",
      icon: "🎂",
      title: pick(
        "Govt Exam Age Calculator",
        "सरकारी परीक्षा आयु कैलकुलेटर",
        "सरकारी परीक्षा वय कॅल्क्युलेटर"
      ),
      desc: pick(
        "Calculate exact age in Years, Months, Days on UPSC, SSC, IBPS cutoff dates with relaxation check.",
        "UPSC, SSC, IBPS की कट-ऑफ तारीख पर साल, महीने और दिन में सटीक उम्र व छूट की जांच करें।",
        "UPSC, SSC, IBPS कट-ऑफ तारखेनुसार वर्षे, महिने, दिवसांत अचूक वय व सवलत तपासा."
      ),
      badge: pick("Exam Utility", "परीक्षा टूल", "परीक्षा साधन"),
    },
    {
      href: "/tools/cgpa-to-percentage",
      icon: "🎓",
      title: pick(
        "CGPA & SGPA to Percentage Converter",
        "CGPA और SGPA से प्रतिशत कन्वर्टर",
        "CGPA आणि SGPA ते टक्केवारी कन्व्हर्टर"
      ),
      desc: pick(
        "Convert CGPA or semester SGPAs to percentage using CBSE, AICTE, VTU, or Mumbai University rules.",
        "CBSE, AICTE, VTU या मुंबई यूनिवर्सिटी नियमों से CGPA/SGPA को प्रतिशत में बदलें।",
        "CBSE, AICTE, VTU किंवा मुंबई विद्यापीठ नियमांनुसार CGPA/SGPA चे टक्केवारीत रूपांतर करा."
      ),
      badge: pick("Exam Utility", "परीक्षा टूल", "परीक्षा साधन"),
    },
  ];

  const pdfTools = [
    {
      href: "/tools/image-to-pdf",
      icon: "🪪",
      title: pick(
        "Image to PDF Merger (Front + Back)",
        "इमेज से PDF मर्जर (आगे + पीछे)",
        "इमेज ते PDF मर्जर (पुढे + मागे)"
      ),
      desc: pick(
        "Combine Aadhaar, Voter ID, or marksheet photos into one PDF compressed under 100KB–1MB.",
        "आधार, वोटर ID या मार्कशीट फोटो को 100KB–1MB के एक PDF में जोड़ें।",
        "आधार, मतदार ओळखपत्र किंवा मार्कशीट फोटो 100KB–1MB च्या एका PDF मध्ये जोडा."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
    {
      href: "/tools/pdf-compressor",
      icon: "🗜️",
      title: pick("PDF Size Compressor", "PDF साइज कंप्रेसर", "PDF साइज कॉम्प्रेसर"),
      desc: pick(
        "Shrink large PDFs to fit 100KB, 200KB, or 300KB portal limits without uploading to any server.",
        "बड़े PDF को सर्वर पर अपलोड किए बिना 100KB, 200KB या 300KB सीमा में छोटा करें।",
        "मोठ्या PDF फायली सर्व्हरवर अपलोड न करता 100KB, 200KB किंवा 300KB मर्यादेत लहान करा."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
    {
      href: "/tools/pdf-to-jpg",
      icon: "🖼️",
      title: pick("PDF to JPG Converter", "PDF से JPG कन्वर्टर", "PDF ते JPG कन्व्हर्टर"),
      desc: pick(
        "Convert PDF marksheets or certificates into crisp JPG images (or ZIP) right in your browser.",
        "PDF मार्कशीट या सर्टिफिकेट को सीधे ब्राउज़र में साफ JPG इमेज (या ZIP) में बदलें।",
        "PDF मार्कशीट किंवा प्रमाणपत्रे थेट ब्राउझरमध्ये स्पष्ट JPG इमेजमध्ये (किंवा ZIP) रूपांतरित करा."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
    {
      href: "/tools/pdf-merge",
      icon: "🔗",
      title: pick("PDF Merger (Combine PDFs)", "PDF मर्जर (PDF जोड़ें)", "PDF मर्जर (PDF जोडा)"),
      desc: pick(
        "Combine 10th/12th marksheets or multiple certificates into one PDF without uploading.",
        "10वीं/12वीं की मार्कशीट या कई सर्टिफिकेट को बिना अपलोड किए एक PDF में जोड़ें।",
        "१०वी/१२वी ची मार्कशीट किंवा अनेक प्रमाणपत्रे अपलोड न करता एका PDF मध्ये जोडा."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
    {
      href: "/tools/organize-pdf",
      icon: "📑",
      title: pick("Organize, Split, Rotate & Extract PDF", "PDF पेज व्यवस्थित, रोटेट और स्प्लिट करें", "PDF पाने व्यवस्थित, फिरवा आणि स्प्लिट करा"),
      desc: pick(
        "Rearrange, rotate, delete, or split PDF pages into individual files in one visual workspace.",
        "PDF पेजों को क्रम में लगाएं, घुमाएं, हटाएं या अलग-अलग PDF फाइलों में बांटें।",
        "PDF पानांचा क्रम बदला, फिरवा, काढून टाका किंवा वेगवेगळ्या PDF फायलींमध्ये विभागा."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
    {
      href: "/tools/unlock-pdf",
      icon: "🔓",
      title: pick("Unlock Authorized PDF (e-Aadhaar / Bank)", "अधिकृत PDF अनलॉक करें (ई-आधार / बैंक)", "अधिकृत PDF अनलॉक करा (ई-आधार / बँक)"),
      desc: pick(
        "Remove password protection from your own e-Aadhaar or bank statement locally in your browser.",
        "अपने ई-आधार या बैंक स्टेटमेंट PDF से पासवर्ड सुरक्षा सीधे ब्राउज़र में हटाएं।",
        "तुमच्या ई-आधार किंवा बँक स्टेटमेंट PDF मधील पासवर्ड संरक्षण थेट ब्राउझरमध्ये काढून टाका."
      ),
      badge: pick("Browser-Only", "सिर्फ ब्राउज़र", "फक्त ब्राउझर"),
    },
  ];

  const openLabel = pick("Open →", "खोलें →", "उघडा →");

  const renderSection = (heading, tools) => (
    <section className="space-y-3">
      <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 px-1">{heading}</h2>
      <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-blue-50/40 transition-colors group"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="text-2xl shrink-0 mt-0.5">{tool.icon}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-900 group-hover:text-blue-700">{tool.title}</span>
                  <span className="text-[11px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                    {tool.badge}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{tool.desc}</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-blue-700 shrink-0">{openLabel}</span>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <BackToHome current={pick("All Tools", "सभी टूल्स", "सर्व टूल्स")} />

        <div>
          <h1 className="text-3xl font-bold mb-2">
            {pick(
              "Government Form Document Toolkit",
              "सरकारी फॉर्म डॉक्यूमेंट टूलकिट",
              "सरकारी फॉर्म डॉक्युमेंट टूलकिट"
            )}
          </h1>
          <p className="text-gray-500 text-sm">
            {pick(
              "Everything needed for Passport, PAN, UPSC, SSC, NEET, and Visa portals. Private, free, and zero data stored.",
              "पासपोर्ट, पैन, UPSC, SSC, NEET और वीज़ा पोर्टल के लिए ज़रूरी सभी टूल्स। सुरक्षित, मुफ्त और बिना डेटा सेव किए।",
              "पासपोर्ट, पॅन, UPSC, SSC, NEET आणि व्हिसा पोर्टलसाठी लागणारी सर्व साधने. सुरक्षित, मोफत आणि डेटा सेव्ह न करता."
            )}
          </p>
        </div>

        {renderSection(pick("Photo & Form Kits", "फोटो और फॉर्म किट", "फोटो आणि फॉर्म किट"), photoTools)}
        {renderSection(pick("PDF & Document Utilities", "PDF और डॉक्यूमेंट टूल्स", "PDF आणि डॉक्युमेंट टूल्स"), pdfTools)}
      </div>
    </main>
  );
}

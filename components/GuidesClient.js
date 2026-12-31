"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";

export default function GuidesClient({ examGuides }) {
  const { pick } = useLang();

  const docGuides = [
    {
      href: "/print",
      title: pick(
        "How to Print Passport & PAN Photos at a Cyber Cafe",
        "साइबर कैफे में पासपोर्ट और पैन फोटो कैसे प्रिंट करें",
        "सायबर कॅफेमध्ये पासपोर्ट आणि पॅन फोटो कसे प्रिंट करावेत"
      ),
      desc: pick(
        "Print your A4 or 4×6 photo sheet at 100% actual size without distortion.",
        "बिना आकार बिगड़े अपनी A4 या 4×6 फोटो शीट 100% असली साइज में प्रिंट करें।",
        "आकार न बिघडता तुमची A4 किंवा 4×6 फोटो शीट 100% मूळ साइजमध्ये प्रिंट करा."
      ),
    },
    {
      href: "/tools/unlock-pdf",
      title: pick(
        "How to Unlock e-Aadhaar & e-PAN PDFs Before Portal Upload",
        "पोर्टल अपलोड से पहले ई-आधार और ई-पैन PDF अनलॉक कैसे करें",
        "पोर्टलवर अपलोड करण्यापूर्वी ई-आधार आणि ई-पॅन PDF अनलॉक कसा करावा"
      ),
      desc: pick(
        "Password formats for UIDAI e-Aadhaar and NSDL e-PAN plus local browser unlocking.",
        "UIDAI ई-आधार और NSDL ई-पैन के पासवर्ड फॉर्मेट और ब्राउज़र अनलॉक गाइड।",
        "UIDAI ई-आधार आणि NSDL ई-पॅनचे पासवर्ड फॉरमॅट आणि ब्राउझर अनलॉक माहिती."
      ),
    },
    {
      href: "/tools/pdf-compressor",
      title: pick(
        "How to Compress PDFs Under 100 KB, 200 KB, or 300 KB",
        "PDF को 100 KB, 200 KB या 300 KB से कम कैसे करें",
        "PDF फाइल 100 KB, 200 KB किंवा 300 KB पेक्षा लहान कशी करावी"
      ),
      desc: pick(
        "Shrink marksheets and supporting documents to fit NSDL, SSC, and UPSC limits.",
        "NSDL, SSC और UPSC की सीमा के अनुसार मार्कशीट और डॉक्यूमेंट छोटे करें।",
        "NSDL, SSC आणि UPSC मर्यादेनुसार मार्कशीट आणि कागदपत्रे लहान करा."
      ),
    },
    {
      href: "/tools/image-resizer",
      title: pick(
        "How to Resize Marksheets, Thumb Impressions & Declarations",
        "मार्कशीट, अंगूठे के निशान और घोषणा पत्र का साइज कैसे बदलें",
        "मार्कशीट, अंगठ्याचा ठसा आणि घोषणापत्र कसे रीसाइझ करावे"
      ),
      desc: pick(
        "Exact KB compression and pixel dimensions for IBPS, SSC, and scholarship portals.",
        "IBPS, SSC और स्कॉलरशिप पोर्टल के लिए सटीक KB और पिक्सेल साइज गाइड।",
        "IBPS, SSC आणि शिष्यवृत्ती पोर्टलसाठी अचूक KB आणि पिक्सेल साइज मार्गदर्शन."
      ),
    },
    {
      href: "/tools/photo-checker",
      title: pick(
        "How to Check Photo Compliance Before Portal Upload",
        "पोर्टल अपलोड से पहले फोटो क्वालिटी कैसे जांचें",
        "पोर्टलवर अपलोड करण्यापूर्वी फोटोची गुणवत्ता कशी तपासावी"
      ),
      desc: pick(
        "Verify KB limit, pixel size, JPEG format, lighting, and face centering locally.",
        "KB सीमा, पिक्सेल साइज, JPEG फॉर्मेट, रोशनी और चेहरा अपने ब्राउज़र में जांचें।",
        "KB मर्यादा, पिक्सेल साइज, JPEG फॉरमॅट, प्रकाश आणि चेहरा ब्राउझरमध्ये तपासा."
      ),
    },
    {
      href: "/tools/id-card-print",
      title: pick(
        "How to Print Aadhaar or PAN Front + Back on One A4 Sheet",
        "आधार या पैन का आगे + पीछे एक A4 शीट पर कैसे प्रिंट करें",
        "आधार किंवा पॅनची पुढील व मागील बाजू एका A4 शीटवर कशी प्रिंट करावी"
      ),
      desc: pick(
        "Arrange CR80 or large ID card scans side-by-side at 300 DPI for cyber cafe printing.",
        "साइबर कैफे प्रिंटिंग के लिए CR80 या बड़े साइज में दोनों तरफ के स्कैन सेट करें।",
        "सायबर कॅफे प्रिंटिंगसाठी CR80 किंवा मोठ्या साइजमध्ये दोन्ही बाजूंचे स्कॅन सेट करा."
      ),
    },
    {
      href: "/tools/print-sheet",
      title: pick(
        "How to Make a 4×6 or A4 Sheet From a Ready Passport Photo",
        "तैयार पासपोर्ट फोटो से 4×6 या A4 प्रिंट शीट कैसे बनाएं",
        "तयार पासपोर्ट फोटोवरून 4×6 किंवा A4 प्रिंट शीट कशी बनवावी"
      ),
      desc: pick(
        "Pack 4 to 12+ copies of any already-cropped photo as 300 DPI JPG or PDF.",
        "किसी भी तैयार फोटो की 4 से 12+ कॉपी 300 DPI JPG या PDF में पैक करें।",
        "कोणत्याही तयार फोटोच्या ४ ते १२+ प्रती 300 DPI JPG किंवा PDF मध्ये सेट करा."
      ),
    },
    {
      href: "/tools/exam-age-calculator",
      title: pick(
        "How to Calculate Exact Age on UPSC, SSC & IBPS Cutoff Dates",
        "UPSC, SSC और IBPS कट-ऑफ तारीख पर सटीक उम्र कैसे निकालें",
        "UPSC, SSC आणि IBPS कट-ऑफ तारखेला अचूक वय कसे काढावे"
      ),
      desc: pick(
        "Compute Years, Months, and Days with OBC, SC/ST, and PwBD relaxation checks.",
        "OBC, SC/ST और PwBD छूट के साथ साल, महीने और दिन में सटीक गणना करें।",
        "OBC, SC/ST आणि PwBD सवलतीसह वर्षे, महिने आणि दिवसांत अचूक मोजणी करा."
      ),
    },
    {
      href: "/tools/cgpa-to-percentage",
      title: pick(
        "How to Convert CGPA & SGPA to Percentage for Govt Forms",
        "सरकारी फॉर्म के लिए CGPA और SGPA को प्रतिशत में कैसे बदलें",
        "सरकारी फॉर्मसाठी CGPA आणि SGPA चे टक्केवारीत रूपांतरण कसे करावे"
      ),
      desc: pick(
        "Use CBSE, AICTE, VTU, or Mumbai University rules for SSC, UPSC, and PSU portals.",
        "SSC, UPSC और PSU पोर्टल के लिए CBSE, AICTE, VTU या मुंबई यूनिवर्सिटी नियम चुनें।",
        "SSC, UPSC आणि PSU पोर्टलसाठी CBSE, AICTE, VTU किंवा मुंबई विद्यापीठ नियम वापरा."
      ),
    },
  ];

  const openLabel = pick("Open →", "खोलें →", "उघडा →");

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="guides" />

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <BackToHome current={pick("Guides", "गाइड्स", "गाइड्स")} />

        <div>
          <h1 className="text-3xl font-bold mb-2">
            {pick("Step-by-Step Guides", "स्टेप-बाय-स्टेप गाइड्स", "पायरी-पायरीने मार्गदर्शन")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Practical instructions for printing, exam/visa photo specifications, and PDF preparation. Looking for articles?",
              "प्रिंटिंग, परीक्षा/वीज़ा फोटो साइज और PDF तैयार करने की आसान गाइड। लेख पढ़ना चाहते हैं?",
              "प्रिंटिंग, परीक्षा/व्हिसा फोटो साइज आणि PDF तयार करण्यासाठी उपयुक्त मार्गदर्शन. लेख वाचायचे आहेत का?"
            )}{" "}
            <Link href="/blog" className="text-blue-700 font-semibold hover:underline">
              {pick("Visit the Blog →", "ब्लॉग पढ़ें →", "ब्लॉग पहा →")}
            </Link>
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {pick("Print & PDF Preparation Guides", "प्रिंट और PDF तैयारी गाइड", "प्रिंट आणि PDF तयारी मार्गदर्शन")}
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {docGuides.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-blue-50/40 transition-colors"
              >
                <div>
                  <div className="font-semibold text-sm text-gray-900">{g.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{g.desc}</div>
                </div>
                <span className="text-blue-700 text-xs font-semibold shrink-0">{openLabel}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {pick("Exam, PAN & Visa Photo Size Guides", "परीक्षा, पैन और वीज़ा फोटो साइज गाइड", "परीक्षा, पॅन आणि व्हिसा फोटो साइज मार्गदर्शन")}
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {examGuides.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-blue-50/40 transition-colors"
              >
                <div>
                  <div className="font-semibold text-sm text-gray-900">{g.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{g.desc}</div>
                </div>
                <span className="text-blue-700 text-xs font-semibold shrink-0">{openLabel}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

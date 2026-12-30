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

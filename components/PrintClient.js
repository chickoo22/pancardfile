"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";

export default function PrintClient() {
  const { pick } = useLang();

  const steps = [
    {
      step: "1",
      title: pick("Download the A4 Print Layout", "A4 प्रिंट लेआउट डाउनलोड करें", "A4 प्रिंट लेआउट डाउनलोड करा"),
      desc: pick(
        "Download the \"A4 Print Layout\" file from the editor. This has 8 photos arranged on a single A4 page.",
        "एडिटर से \"A4 Print Layout\" फ़ाइल डाउनलोड करें। इसमें एक A4 पेज पर 8 फोटो सेट होते हैं।",
        "एडिटरमधून \"A4 Print Layout\" फाइल डाउनलोड करा. यात एका A4 पानावर 8 फोटो सेट केलेले असतात."
      ),
    },
    {
      step: "2",
      title: pick("Transfer to a USB or Email", "USB या ईमेल से भेजें", "USB किंवा ईमेलद्वारे पाठवा"),
      desc: pick(
        "Save the file to a USB drive, or email it to yourself / the cyber cafe.",
        "फ़ाइल को पेन ड्राइव में सेव करें या अपने/साइबर कैफे के ईमेल या WhatsApp पर भेजें।",
        "फाइल पेन ड्राइव्हमध्ये सेव्ह करा किंवा स्वतःला/सायबर कॅफेला ईमेल किंवा WhatsApp वर पाठवा."
      ),
    },
    {
      step: "3",
      title: pick("Go to any Cyber Cafe or Photo Studio", "किसी भी साइबर कैफे या फोटो स्टूडियो जाएं", "कोणत्याही सायबर कॅफे किंवा फोटो स्टुडिओत जा"),
      desc: pick(
        "Open the file and print on A4 photo paper at 100% scale (no scaling/fit to page). Cost: ₹5–15 at most shops.",
        "A4 ग्लॉसी पेपर पर 100% स्केल (बिना Fit to page किए) में प्रिंट कराएं। खर्च लगभग ₹5–15 आता है।",
        "A4 फोटो पेपरवर 100% स्केलवर (Fit to page न करता) प्रिंट काढा. खर्च साधारण ₹5–15 येतो."
      ),
    },
    {
      step: "4",
      title: pick("Cut the photos", "फोटो काटें", "फोटो कापा"),
      desc: pick(
        "Use scissors or a paper cutter to cut along the lines. Each photo will be the exact required size.",
        "कैंची या पेपर कटर से लाइनों के साथ काट लें। हर फोटो बिल्कुल सही सरकारी साइज में होगा।",
        "कात्री किंवा पेपर कटरने रेषांनुसार कापा. प्रत्येक फोटो अचूक आवश्यक साइजमध्ये असेल."
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="guides" />

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <BackToHome
          parentHref="/guides"
          parentLabel={pick("Guides", "गाइड्स", "गाइड्स")}
          current={pick("Print Guide", "प्रिंट गाइड", "प्रिंट गाइड")}
        />

        <div>
          <h1 className="text-2xl font-bold mb-2">
            🖨️ {pick("How to Print Your Photos", "अपनी फोटो कैसे प्रिंट करें", "तुमचे फोटो कसे प्रिंट करावेत")}
          </h1>
          <p className="text-gray-500 mb-6">
            {pick(
              "Follow these steps to get your photos printed at any cyber cafe or photo studio.",
              "किसी भी साइबर कैफे या फोटो स्टूडियो से सही साइज में प्रिंट निकालने के लिए ये स्टेप अपनाएं।",
              "कोणत्याही सायबर कॅफे किंवा फोटो स्टुडिओतून अचूक साइजमध्ये प्रिंट काढण्यासाठी या पायऱ्या फॉलो करा."
            )}
          </p>
        </div>

        <div className="space-y-5">
          {steps.map((s) => (
            <div key={s.step} className="bg-white rounded-xl border border-gray-200 p-6 flex gap-4">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                {s.step}
              </div>
              <div>
                <div className="font-semibold mb-1">{s.title}</div>
                <div className="text-sm text-gray-500">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800">
          <strong>💡 {pick("Pro tip:", "ज़रूरी टिप:", "महत्त्वाची टीप:")}</strong>{" "}
          {pick(
            "When printing, always select \"Actual size\" / \"100%\" in the print dialog. Never select \"Fit to page\" — this will change the dimensions and your photos may be rejected.",
            "प्रिंट करते समय हमेशा \"Actual size\" या \"100%\" चुनें। \"Fit to page\" कभी न चुनें, वरना फोटो का साइज बदल सकता है।",
            "प्रिंट करताना नेहमी \"Actual size\" किंवा \"100%\" निवडा. \"Fit to page\" कधीही निवडू नका, अन्यथा फोटोचा आकार बदलू शकतो."
          )}
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-sm text-green-800">
          <strong>✅ {pick("Accepted at:", "यहाँ मान्य:", "येथे स्वीकारले जाते:")}</strong>{" "}
          {pick(
            "Passport Seva Kendra, Regional Passport Office, PAN card application centers, Visa application centers, Government offices and banks.",
            "पासपोर्ट सेवा केंद्र, पैन कार्ड केंद्र, वीज़ा एप्लीकेशन सेंटर, सरकारी दफ्तर और बैंक।",
            "पासपोर्ट सेवा केंद्र, पॅन कार्ड केंद्रे, व्हिसा अर्ज केंद्रे, सरकारी कार्यालये आणि बँका."
          )}
        </div>

        <div className="text-center pt-2">
          <Link href="/editor" className="inline-block bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors">
            {pick("← Make Another Photo", "← एक और फोटो बनाएं", "← आणखी एक फोटो बनवा")}
          </Link>
        </div>
      </div>
    </main>
  );
}

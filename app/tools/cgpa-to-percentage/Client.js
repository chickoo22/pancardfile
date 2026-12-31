"use client";
import { useState, useMemo } from "react";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import ToolGuideSection from "@/components/ToolGuideSection";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";

const FORMULAS = {
  cbse: { label: "CBSE / Standard (CGPA × 9.5)", calc: (c) => c * 9.5 },
  aicte: { label: "AICTE / Anna / JNTU ((CGPA − 0.5) × 10)", calc: (c) => Math.max(0, (c - 0.5) * 10) },
  vtu: { label: "VTU ((CGPA − 0.75) × 10)", calc: (c) => Math.max(0, (c - 0.75) * 10) },
  mumbai: { label: "Mumbai University (7.1 × CGPA + 11)", calc: (c) => 7.1 * c + 11 },
  direct: { label: "10-Point Direct (CGPA × 10)", calc: (c) => c * 10 },
};

export default function CgpaToPercentageClient() {
  const { pick } = useLang();
  const [mode, setMode] = useState("cgpa"); // "cgpa" | "sgpa"
  const [formulaKey, setFormulaKey] = useState("cbse");
  const [cgpa, setCgpa] = useState("8.4");
  const [sgpas, setSgpas] = useState(["8.1", "8.3", "8.6", "8.5"]);

  const effectiveCgpa = useMemo(() => {
    if (mode === "cgpa") {
      const n = parseFloat(cgpa);
      return Number.isFinite(n) && n >= 0 && n <= 10 ? n : null;
    }
    const nums = sgpas.map((s) => parseFloat(s)).filter((n) => Number.isFinite(n) && n >= 0 && n <= 10);
    if (!nums.length) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }, [mode, cgpa, sgpas]);

  const percentage = useMemo(() => {
    if (effectiveCgpa === null) return null;
    const raw = FORMULAS[formulaKey].calc(effectiveCgpa);
    return Math.min(100, Math.round(raw * 100) / 100);
  }, [effectiveCgpa, formulaKey]);

  const division = useMemo(() => {
    if (percentage === null) return "";
    if (percentage >= 75) return pick("First Class with Distinction", "प्रथम श्रेणी (डिस्टिंक्शन)", "प्रथम श्रेणी (डिस्टिंक्शन)");
    if (percentage >= 60) return pick("First Class", "प्रथम श्रेणी", "प्रथम श्रेणी");
    if (percentage >= 50) return pick("Second Class", "द्वितीय श्रेणी", "द्वितीय श्रेणी");
    if (percentage >= 40) return pick("Pass Class", "उत्तीर्ण श्रेणी", "उत्तीर्ण श्रेणी");
    return pick("Below Passing Threshold", "न्यूनतम अंक से कम", "किमान गुणांपेक्षा कमी");
  }, [percentage, pick]);

  const howToSteps = [
    {
      name: pick("Select your university formula", "अपनी यूनिवर्सिटी का फॉर्मूला चुनें", "तुमच्या विद्यापीठाचा फॉर्म्युला निवडा"),
      text: pick("Choose CBSE (×9.5), AICTE ((CGPA−0.5)×10), VTU, Mumbai University, or 10-Point Direct.", "CBSE, AICTE, VTU, मुंबई यूनिवर्सिटी या 10-पॉइंट डायरेक्ट फॉर्मूला चुनें।", "CBSE, AICTE, VTU, मुंबई विद्यापीठ किंवा १०-पॉइंट डायरेक्ट फॉर्म्युला निवडा."),
    },
    {
      name: pick("Enter CGPA or semester SGPAs", "CGPA या सेमेस्टर SGPA दर्ज करें", "CGPA किंवा सेमिस्टर SGPA टाका"),
      text: pick("Enter your final CGPA or switch to Semester SGPA mode to average all semesters.", "अपना फाइनल CGPA भरें या सभी सेमेस्टर के SGPA जोड़ें।", "तुमचा अंतिम CGPA टाका किंवा सर्व सेमिस्टरचे SGPA जोडा."),
    },
    {
      name: pick("Copy your exact percentage", "अपना सटीक प्रतिशत देखें", "तुमची अचूक टक्केवारी पहा"),
      text: pick("Use the calculated percentage and division directly on SSC, UPSC, GATE, or PSU forms.", "निकले हुए प्रतिशत को सीधे SSC, UPSC, GATE या नौकरी के फॉर्म में भरें।", "मिळालेली टक्केवारी थेट SSC, UPSC, GATE किंवा नोकरीच्या फॉर्ममध्ये भरा."),
    },
  ];

  const faqs = [
    {
      q: pick("Which formula should I use for SSC or UPSC forms?", "SSC या UPSC फॉर्म के लिए कौन सा फॉर्मूला इस्तेमाल करें?", "SSC किंवा UPSC फॉर्मसाठी कोणता फॉर्म्युला वापरावा?"),
      a: pick(
        "Always check the back of your university marksheet first. If your university does not specify a conversion formula, many central portals accept CBSE (×9.5) or 10-Point Direct (×10) as noted in the form instructions.",
        "सबसे पहले अपनी मार्कशीट के पीछे लिखा फॉर्मूला देखें। यदि कोई नियम नहीं लिखा है, तो CBSE (×9.5) सबसे अधिक मान्य है।",
        "प्रथम तुमच्या मार्कशीटच्या मागील बाजूला दिलेला फॉर्म्युला पहा. काही नियम नसल्यास CBSE (×9.5) सर्वाधिक वापरला जातो."
      ),
    },
    {
      q: pick("How is overall CGPA calculated from semester SGPAs?", "सेमेस्टर SGPA से कुल CGPA कैसे निकलता है?", "सेमिस्टर SGPA वरून एकूण CGPA कसा काढला जातो?"),
      a: pick(
        "When all semesters carry equal credits, overall CGPA is the arithmetic mean of your semester SGPAs.",
        "जब सभी सेमेस्टर के क्रेडिट बराबर हों, तो सभी SGPA का औसत ही आपका कुल CGPA होता है।",
        "सर्व सेमिस्टरचे क्रेडिट समान असल्यास सर्व SGPA ची सरासरी म्हणजे तुमचा एकूण CGPA असतो."
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "CGPA & SGPA to Percentage Converter",
            description: "Convert CGPA or semester SGPAs to exact percentage for Indian university and exam forms.",
            path: "/tools/cgpa-to-percentage",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "CGPA to Percentage", path: "/tools/cgpa-to-percentage" },
          ]),
          buildHowToSchema({
            name: "How to convert CGPA or SGPA to percentage",
            description: "Convert CGPA to percentage using CBSE, AICTE, VTU, or Mumbai University rules.",
            steps: howToSteps,
          }),
          buildFaqSchema(faqs),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("CGPA to Percentage", "CGPA से प्रतिशत", "CGPA ते टक्केवारी")} />

        <div>
          <h1 className="text-2xl font-bold mb-1">
            🎓 {pick("CGPA & SGPA to Percentage Converter", "CGPA और SGPA से प्रतिशत कन्वर्टर", "CGPA आणि SGPA ते टक्केवारी कन्व्हर्टर")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Convert CGPA or semester SGPAs into percentage for SSC, UPSC, GATE, PSU, and job portals.",
              "SSC, UPSC, GATE और नौकरी फॉर्म के लिए अपना CGPA या SGPA तुरंत प्रतिशत में बदलें।",
              "SSC, UPSC, GATE आणि नोकरीच्या फॉर्मसाठी तुमचा CGPA किंवा SGPA लगेच टक्केवारीत रूपांतरित करा."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("cgpa")}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                mode === "cgpa" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {pick("Single CGPA", "सिंगल CGPA", "सिंगल CGPA")}
            </button>
            <button
              type="button"
              onClick={() => setMode("sgpa")}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                mode === "sgpa" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {pick("Semester SGPAs → Percentage", "सेमेस्टर SGPA → प्रतिशत", "सेमिस्टर SGPA → टक्केवारी")}
            </button>
          </div>

          <label className="block text-xs font-semibold text-gray-700">
            {pick("Conversion Formula", "कन्वर्ज़न फॉर्मूला", "रूपांतरण फॉर्म्युला")}
            <select
              value={formulaKey}
              onChange={(e) => setFormulaKey(e.target.value)}
              className="mt-1 w-full sm:w-96 border border-gray-300 rounded-lg px-3 py-2 text-sm font-normal block"
            >
              {Object.entries(FORMULAS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </label>

          {mode === "cgpa" ? (
            <label className="block text-xs font-semibold text-gray-700">
              {pick("Enter CGPA (0 – 10)", "CGPA दर्ज करें (0 – 10)", "CGPA टाका (0 – 10)")}
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="mt-1 w-48 border border-gray-300 rounded-lg px-3 py-2 text-sm font-normal block"
              />
            </label>
          ) : (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-gray-700">
                {pick("Enter Semester SGPAs", "प्रत्येक सेमेस्टर का SGPA लिखें", "प्रत्येक सेमिस्टरचा SGPA टाका")}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {sgpas.map((val, idx) => (
                  <input
                    key={idx}
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    placeholder={`Sem ${idx + 1}`}
                    value={val}
                    onChange={(e) => {
                      const next = [...sgpas];
                      next[idx] = e.target.value;
                      setSgpas(next);
                    }}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                ))}
              </div>
              <div className="flex gap-2 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSgpas((p) => (p.length < 10 ? [...p, ""] : p))}
                  className="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50 font-medium"
                >
                  + {pick("Add Semester", "सेमेस्टर जोड़ें", "सेमिस्टर जोडा")}
                </button>
                {sgpas.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSgpas((p) => p.slice(0, -1))}
                    className="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50 font-medium text-red-600"
                  >
                    − {pick("Remove", "हटाएं", "काढा")}
                  </button>
                )}
              </div>
            </div>
          )}

          {percentage !== null && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-center space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                {pick("Equivalent Percentage", "कुल प्रतिशत", "समतुल्य टक्केवारी")}
              </div>
              <div className="text-3xl font-extrabold text-gray-900">{percentage}%</div>
              <div className="text-xs text-gray-600">
                CGPA: {effectiveCgpa.toFixed(2)} · {division}
              </div>
            </div>
          )}
        </div>

        <ToolGuideSection
          howToTitle={pick("How to convert CGPA to percentage", "CGPA को प्रतिशत में कैसे बदलें", "CGPA चे टक्केवारीत रूपांतरण कसे करावे")}
          steps={howToSteps}
          faqs={faqs}
          relatedTools={[
            { href: "/tools/exam-age-calculator", label: pick("Govt Exam Age Calculator", "परीक्षा आयु कैलकुलेटर", "परीक्षा वय कॅल्क्युलेटर") },
            { href: "/tools/image-resizer", label: pick("Marksheet Image Resizer", "मार्कशीट इमेज रीसाइज़र", "मार्कशीट इमेज रीसाइझर") },
            { href: "/tools/pdf-compressor", label: pick("Marksheet PDF Compressor", "मार्कशीट PDF कंप्रेसर", "मार्कशीट PDF कॉम्प्रेसर") },
          ]}
        />
      </div>
    </main>
  );
}

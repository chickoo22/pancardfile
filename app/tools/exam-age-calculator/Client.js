"use client";
import { useState, useMemo } from "react";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import ToolGuideSection from "@/components/ToolGuideSection";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";

const EXAM_PRESETS = {
  "None (Just Calculate Age)": null,
  "UPSC CSE (21–32 yrs)": { min: 21, max: 32 },
  "SSC CGL (18–30 yrs)": { min: 18, max: 30 },
  "SSC CHSL / MTS (18–27 yrs)": { min: 18, max: 27 },
  "IBPS PO / Clerk (20–30 yrs)": { min: 20, max: 30 },
  "NEET UG (Min 17 yrs)": { min: 17, max: 99 },
};

const RELAXATIONS = [
  { label: "General / EWS (+0 yrs)", years: 0 },
  { label: "OBC-NCL (+3 yrs)", years: 3 },
  { label: "SC / ST (+5 yrs)", years: 5 },
  { label: "PwBD (+10 yrs)", years: 10 },
];

function computeExactAge(dobStr, asOfStr) {
  if (!dobStr || !asOfStr) return null;
  const dob = new Date(`${dobStr}T00:00:00`);
  const asOf = new Date(`${asOfStr}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(asOf.getTime()) || dob > asOf) return null;

  let years = asOf.getFullYear() - dob.getFullYear();
  let months = asOf.getMonth() - dob.getMonth();
  let days = asOf.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(asOf.getFullYear(), asOf.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.floor((asOf.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
  const totalMonths = years * 12 + months;
  return { years, months, days, totalDays, totalMonths };
}

export default function ExamAgeCalculatorClient() {
  const { pick } = useLang();
  const [dob, setDob] = useState("2001-08-15");
  const [asOf, setAsOf] = useState("2027-01-01");
  const [examKey, setExamKey] = useState("UPSC CSE (21–32 yrs)");
  const [relaxYears, setRelaxYears] = useState(0);

  const age = useMemo(() => computeExactAge(dob, asOf), [dob, asOf]);
  const examRule = EXAM_PRESETS[examKey];

  const eligibility = useMemo(() => {
    if (!age || !examRule) return null;
    const effectiveMax = examRule.max + relaxYears;
    const tooYoung = age.years < examRule.min;
    const tooOld = age.years > effectiveMax || (age.years === effectiveMax && (age.months > 0 || age.days > 0));
    return {
      ok: !tooYoung && !tooOld,
      effectiveMax,
      tooYoung,
      tooOld,
    };
  }, [age, examRule, relaxYears]);

  const howToSteps = [
    {
      name: pick("Enter Date of Birth", "जन्मतिथि दर्ज करें", "जन्मतारीख टाका"),
      text: pick("Select your official Date of Birth as printed on your 10th marksheet.", "10वीं की मार्कशीट के अनुसार अपनी जन्मतिथि चुनें।", "१०वीच्या मार्कशीटनुसार तुमची जन्मतारीख निवडा."),
    },
    {
      name: pick("Set exam cutoff date", "परीक्षा की कट-ऑफ तारीख चुनें", "परीक्षेची कट-ऑफ तारीख निवडा"),
      text: pick("Enter the 'Age as on' date mentioned in your UPSC, SSC, or IBPS notification.", "नोटिफिकेशन में दी गई 'Age as on' तारीख भरें।", "जाहिरातीत दिलेली 'Age as on' तारीख टाका."),
    },
    {
      name: pick("Check exact age & relaxation", "सटीक उम्र और छूट जांचें", "अचूक वय आणि सवलत तपासा"),
      text: pick("View your exact Years, Months, and Days plus category relaxation eligibility.", "साल, महीने और दिन में सटीक उम्र और श्रेणी छूट की पात्रता देखें।", "वर्षे, महिने आणि दिवसांत अचूक वय आणि श्रेणी सवलत पात्रता पहा."),
    },
  ];

  const faqs = [
    {
      q: pick("Why do government forms ask for age on a specific cutoff date?", "सरकारी फॉर्म में किसी खास तारीख पर उम्र क्यों पूछी जाती है?", "सरकारी फॉर्ममध्ये विशिष्ट तारखेला वय का विचारले जाते?"),
      a: pick(
        "UPSC, SSC, and banking notifications fix a reference date (such as 1st January or 1st August) to judge whether candidates fall within the minimum and maximum age limits.",
        "UPSC, SSC और बैंकिंग परीक्षाएं 1 जनवरी या 1 अगस्त जैसी एक निश्चित तारीख से न्यूनतम और अधिकतम उम्र की गणना करती हैं।",
        "UPSC, SSC आणि बँकिंग परीक्षा १ जानेवारी किंवा १ ऑगस्ट यांसारख्या निश्चित तारखेनुसार किमान व कमाल वयाची मोजणी करतात."
      ),
    },
    {
      q: pick("Does this calculator account for leap years and 30/31-day months?", "क्या यह लीप वर्ष और 30/31 दिनों के महीनों की सही गणना करता है?", "हे कॅल्क्युलेटर लीप वर्ष आणि ३०/३१ दिवसांच्या महिन्यांची अचूक मोजणी करते का?"),
      a: pick(
        "Yes. Days are borrowed from the exact calendar month preceding the cutoff date.",
        "हाँ। यह कट-ऑफ तारीख के ठीक पहले वाले कैलेंडर महीने के दिनों के अनुसार सटीक गणना करता है।",
        "होय. कट-ऑफ तारखेपूर्वीच्या अचूक कॅलेंडर महिन्यातील दिवसांनुसार मोजणी केली जाते."
      ),
    },
    {
      q: pick("Is my Date of Birth stored anywhere?", "क्या मेरी जन्मतिथि कहीं सेव होती है?", "माझी जन्मतारीख कुठेही सेव्ह केली जाते का?"),
      a: pick(
        "No. All calculations run locally inside your browser.",
        "नहीं। सारी गणना सीधे आपके ब्राउज़र में होती है।",
        "नाही. सर्व मोजणी थेट तुमच्या ब्राउझरमध्ये होते."
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Govt Exam Age Calculator",
            description: "Calculate exact age in years, months, and days for UPSC, SSC, IBPS, and NEET cutoff dates.",
            path: "/tools/exam-age-calculator",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Exam Age Calculator", path: "/tools/exam-age-calculator" },
          ]),
          buildHowToSchema({
            name: "How to calculate age for government exam forms",
            description: "Find exact age in years, months, and days on any cutoff date.",
            steps: howToSteps,
          }),
          buildFaqSchema(faqs),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Exam Age Calculator", "परीक्षा आयु कैलकुलेटर", "परीक्षा वय कॅल्क्युलेटर")} />

        <div>
          <h1 className="text-2xl font-bold mb-1">
            🎂 {pick("Govt Exam Age Calculator", "सरकारी परीक्षा आयु कैलकुलेटर", "सरकारी परीक्षा वय कॅल्क्युलेटर")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Find your exact age in Years, Months, and Days as on any UPSC, SSC, IBPS, or State PSC cutoff date.",
              "UPSC, SSC, IBPS या राज्य परीक्षा की कट-ऑफ तारीख पर अपनी सटीक उम्र (साल, महीने, दिन) जानें।",
              "UPSC, SSC, IBPS किंवा राज्य परीक्षेच्या कट-ऑफ तारखेनुसार तुमचे अचूक वय (वर्षे, महिने, दिवस) काढा."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block font-semibold text-gray-700">
              {pick("Date of Birth", "जन्मतिथि", "जन्मतारीख")}
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="block font-semibold text-gray-700">
              {pick("Age as on (Cutoff Date)", "किस तारीख पर उम्र निकालनी है", "कोणत्या तारखेपर्यंत वय")}
              <input
                type="date"
                value={asOf}
                onChange={(e) => setAsOf(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block font-semibold text-gray-700">
              {pick("Check Exam Limit (Optional)", "परीक्षा आयु सीमा जांचें (वैकल्पिक)", "परीक्षा वयोमर्यादा तपासा (पर्यायी)")}
              <select
                value={examKey}
                onChange={(e) => setExamKey(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-normal"
              >
                {Object.keys(EXAM_PRESETS).map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="block font-semibold text-gray-700">
              {pick("Category Age Relaxation", "श्रेणी आयु छूट", "वर्गवारी वय सवलत")}
              <select
                value={relaxYears}
                onChange={(e) => setRelaxYears(Number(e.target.value))}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-normal"
              >
                {RELAXATIONS.map((r) => (
                  <option key={r.label} value={r.years}>{r.label}</option>
                ))}
              </select>
            </label>
          </div>

          {age ? (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 space-y-3 text-center">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                {pick("Exact Age on Cutoff Date", "कट-ऑफ तारीख पर सटीक उम्र", "कट-ऑफ तारखेला अचूक वय")}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                {age.years} {pick("Years", "साल", "वर्षे")}, {age.months} {pick("Months", "महीने", "महिने")}, {age.days} {pick("Days", "दिन", "दिवस")}
              </div>
              <div className="text-xs text-gray-600">
                {age.totalMonths.toLocaleString()} {pick("total months", "कुल महीने", "एकूण महिने")} · {age.totalDays.toLocaleString()} {pick("total days", "कुल दिन", "एकूण दिवस")}
              </div>
              {eligibility && (
                <div
                  className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${
                    eligibility.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                  }`}
                >
                  {eligibility.ok
                    ? pick(`✅ Eligible (${examRule.min}–${eligibility.effectiveMax} yrs)`, `✅ पात्र (${examRule.min}–${eligibility.effectiveMax} वर्ष)`, `✅ पात्र (${examRule.min}–${eligibility.effectiveMax} वर्षे)`)
                    : eligibility.tooYoung
                      ? pick(`❌ Below minimum age (${examRule.min} yrs)`, `❌ न्यूनतम उम्र (${examRule.min} वर्ष) से कम`, `❌ किमान वयापेक्षा (${examRule.min} वर्षे) कमी`)
                      : pick(`❌ Exceeds max limit (${eligibility.effectiveMax} yrs)`, `❌ अधिकतम सीमा (${eligibility.effectiveMax} वर्ष) से अधिक`, `❌ कमाल मर्यादेपेक्षा (${eligibility.effectiveMax} वर्षे) जास्त`)}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
              {pick("Date of Birth must be earlier than the cutoff date.", "जन्मतिथि कट-ऑफ तारीख से पहले की होनी चाहिए।", "जन्मतारीख कट-ऑफ तारखेपूर्वीची असणे आवश्यक आहे.")}
            </div>
          )}
        </div>

        <ToolGuideSection
          howToTitle={pick("How to use the exam age calculator", "आयु कैलकुलेटर का उपयोग कैसे करें", "वय कॅल्क्युलेटर कसे वापरावे")}
          steps={howToSteps}
          faqs={faqs}
          relatedTools={[
            { href: "/tools/cgpa-to-percentage", label: pick("CGPA to Percentage Converter", "CGPA से प्रतिशत कन्वर्टर", "CGPA ते टक्केवारी") },
            { href: "/tools/form-bundle", label: pick("Photo + Signature Bundle", "फोटो + सिग्नेचर बंडल", "फोटो + सही बंडल") },
            { href: "/editor", label: pick("Passport & Exam Photo Editor", "फोटो एडिटर", "फोटो एडिटर") },
          ]}
        />
      </div>
    </main>
  );
}

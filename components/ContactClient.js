"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";

export default function ContactClient() {
  const { pick } = useLang();

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav />

      <article className="max-w-3xl mx-auto px-4 py-8 space-y-5">
        <BackToHome current={pick("Contact Us", "संपर्क करें", "संपर्क")} />
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-5 text-sm text-gray-700 leading-relaxed">
          <h1 className="text-2xl font-bold text-gray-900">
            {pick("Contact Us", "संपर्क करें", "आमच्याशी संपर्क साधा")}
          </h1>
          <p>
            {pick(
              "Have feedback, found a bug, or want us to add a new state exam specification? Reach out directly:",
              "कोई सुझाव हो, कोई समस्या दिखी हो, या किसी राज्य परीक्षा का नया साइज जुड़वाना हो तो सीधे संपर्क करें:",
              "काही सूचना असतील, एखादी तांत्रिक अडचण आढळली असेल किंवा नवीन राज्य परीक्षेचा साइज जोडायचा असेल तर थेट संपर्क साधा:"
            )}
          </p>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 space-y-2">
            <div className="font-semibold text-gray-900">
              {pick(
                "Email Support, Grievance Officer & Cyber Cafe Inquiries",
                "ईमेल सपोर्ट, शिकायत अधिकारी और साइबर कैफे पूछताछ",
                "ईमेल सपोर्ट, तक्रार निवारण अधिकारी आणि सायबर कॅफे चौकशी"
              )}
            </div>
            <a
              href="mailto:hello@photoreadyindia.com"
              className="text-blue-700 font-semibold text-base hover:underline"
            >
              hello@photoreadyindia.com
            </a>
            <p className="text-xs text-gray-600">
              {pick(
                "Grievance Officer response SLA (India DPDP Act): within 7 business days.",
                "शिकायत अधिकारी उत्तर समय (India DPDP Act): 7 कार्यदिवसों के भीतर।",
                "तक्रार निवारण अधिकारी प्रतिसाद वेळ (India DPDP Act): ७ कामकाजाच्या दिवसांत."
              )}
            </p>
            <p className="text-xs text-gray-500">
              {pick(
                "Please do not attach personal identity documents (Aadhaar, PAN, or Passport scans) in support emails.",
                "कृपया सपोर्ट ईमेल में अपने आधार, पैन या पासपोर्ट की कॉपी संलग्न न करें।",
                "कृपया सपोर्ट ईमेलमध्ये तुमचे आधार, पॅन किंवा पासपोर्ट स्कॅन जोडू नका."
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2 text-xs">
            <Link href="/privacy-policy" className="text-blue-700 hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="text-blue-700 hover:underline">Terms of Service</Link>
            <Link href="/disclaimer" className="text-blue-700 hover:underline">Disclaimer</Link>
            <Link href="/cookies" className="text-blue-700 hover:underline">Cookie Policy</Link>
          </div>
        </div>
      </article>
    </main>
  );
}

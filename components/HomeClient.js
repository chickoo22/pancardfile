"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import { ResetConsentButton } from "@/components/DpdpBanner";
import { useLang } from "@/components/LangProvider";

const GROUP_TITLES = {
  "Indian IDs & Exams": {
    en: "Indian IDs & Exams",
    hi: "भारतीय पहचान पत्र और परीक्षाएं",
    mr: "भारतीय ओळखपत्रे आणि परीक्षा",
  },
  "US, UK, Canada & International": {
    en: "US, UK, Canada & International",
    hi: "US, UK, कनाडा और अंतर्राष्ट्रीय",
    mr: "US, UK, कॅनडा आणि आंतरराष्ट्रीय",
  },
  "Signatures & Custom Size": {
    en: "Signatures & Custom Size",
    hi: "सिग्नेचर और कस्टम साइज",
    mr: "सही आणि कस्टम साइज",
  },
};

export default function HomeClient({ docGroups }) {
  const { lang, pick } = useLang();

  const steps = [
    {
      step: "1",
      icon: "📸",
      title: pick("Upload Selfie", "सेल्फी अपलोड करें", "सेल्फी अपलोड करा"),
      desc: pick(
        "Take a clear photo with your phone or upload from gallery. No studio needed.",
        "फोन से साफ फोटो लें या गैलरी से अपलोड करें। स्टूडियो जाने की ज़रूरत नहीं।",
        "फोनवरून स्पष्ट फोटो घ्या किंवा गॅलरीतून अपलोड करा. स्टुडिओची गरज नाही."
      ),
    },
    {
      step: "2",
      icon: "⚡",
      title: pick("AI Processes It", "AI तुरंत तैयार करता है", "AI झटपट तयार करते"),
      desc: pick(
        "We remove the background, add a white one, crop to the exact size and compress to the document's file-size limit.",
        "बैकग्राउंड हटाकर सफेद बैकग्राउंड जोड़ता है, सटीक साइज में क्रॉप और KB सीमा में कंप्रेस करता है।",
        "बॅकग्राउंड काढून पांढरा बॅकग्राउंड लावते, अचूक साइजमध्ये क्रॉप आणि KB मर्यादेत कॉम्प्रेस करते."
      ),
    },
    {
      step: "3",
      icon: "👀",
      title: pick("Check Preview", "प्रीव्यू जांचें", "प्रीव्यू तपासा"),
      desc: pick(
        "Verify your photo looks centered and clear against the plain white background.",
        "सुनिश्चित करें कि आपका चेहरा बीच में और सादे बैकग्राउंड पर साफ दिख रहा है।",
        "तुमचा चेहरा मध्यभागी आणि साध्या बॅकग्राउंडवर स्पष्ट दिसत असल्याची खात्री करा."
      ),
    },
    {
      step: "4",
      icon: "✅",
      title: pick("Download & Print", "डाउनलोड और प्रिंट करें", "डाउनलोड आणि प्रिंट करा"),
      desc: pick(
        "Download both the single photo and A4 print sheet for free. Print at any cyber cafe.",
        "सिंगल फोटो और A4 प्रिंट शीट दोनों मुफ्त डाउनलोड करें। किसी भी साइबर कैफे से प्रिंट करवाएं।",
        "सिंगल फोटो आणि A4 प्रिंट शीट दोन्ही मोफत डाउनलोड करा. कोणत्याही सायबर कॅफेमध्ये प्रिंट करा."
      ),
    },
  ];

  const features = [
    {
      icon: "🤖",
      title: pick("AI Background Removal", "AI बैकग्राउंड रिमूवल", "AI बॅकग्राउंड रिमूव्हल"),
      desc: pick(
        "Instant white background, no green screen needed",
        "तुरंत सफेद बैकग्राउंड, किसी ग्रीन स्क्रीन की ज़रूरत नहीं",
        "झटपट पांढरा बॅकग्राउंड, ग्रीन स्क्रीनची गरज नाही"
      ),
    },
    {
      icon: "📐",
      title: pick("Exact Government Specs", "सटीक सरकारी मापदंड", "अचूक सरकारी मापदंड"),
      desc: pick(
        "Correct dimensions and the right file-size limit for each document (50KB for passports)",
        "हर डॉक्यूमेंट के लिए सही पिक्सेल साइज और KB सीमा (पासपोर्ट के लिए 50KB)",
        "प्रत्येक कागदपत्रासाठी योग्य पिक्सेल साइज आणि KB मर्यादा (पासपोर्टसाठी 50KB)"
      ),
    },
    {
      icon: "🔐",
      title: pick("Background Removed On Your Device", "बैकग्राउंड आपके डिवाइस पर हटता है", "बॅकग्राउंड तुमच्या डिव्हाइसवर हटवले जाते"),
      desc: pick(
        "The cut-out happens in your browser, so your original selfie isn't uploaded for that step",
        "कट-आउट आपके ब्राउज़र में होता है, इसलिए असली सेल्फी सर्वर पर नहीं जाती",
        "कट-आउट तुमच्या ब्राउझरमध्ये होते, त्यामुळे मूळ सेल्फी सर्व्हरवर अपलोड होत नाही"
      ),
    },
    {
      icon: "🖨️",
      title: pick("Print-Ready Layout", "प्रिंट-रेडी शीट", "प्रिंट-रेडी लेआउट"),
      desc: pick(
        "8 photos on one A4 sheet, ready for cyber cafe printing",
        "एक A4 शीट पर 8 फोटो, साइबर कैफे से प्रिंट करने के लिए तैयार",
        "एका A4 शीटवर 8 फोटो, सायबर कॅफे प्रिंटिंगसाठी तयार"
      ),
    },
    {
      icon: "📱",
      title: pick("Works on Mobile", "मोबाइल पर आसान", "मोबाईलवर सहज चालते"),
      desc: pick(
        "Upload from phone, download instantly, no app install needed",
        "फोन से अपलोड करें, तुरंत डाउनलोड करें — कोई ऐप इंस्टॉल नहीं",
        "फोनवरून अपलोड करा, लगेच डाउनलोड करा — कोणत्याही ॲपची गरज नाही"
      ),
    },
    {
      icon: "🔒",
      title: pick("Photos Not Stored", "फोटो सेव नहीं होती", "फोटो सेव्ह केले जात नाहीत"),
      desc: pick(
        "Photos are processed in memory and never saved on our servers",
        "फोटो सिर्फ मेमोरी में प्रोसेस होती है और सर्वर पर कभी सेव नहीं होती",
        "फोटो फक्त मेमरीमध्ये प्रोसेस होतात आणि सर्व्हरवर कधीही साठवले जात नाहीत"
      ),
    },
  ];

  return (
    <main className="flex flex-col min-h-screen">
      <SiteNav current="home" />

      {/* HERO */}
      <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block bg-blue-600 text-blue-100 text-xs font-semibold px-3 py-1 rounded-full mb-4">
            {pick("300 DPI · No Watermarks", "300 DPI · बिना वॉटरमार्क", "300 DPI · वॉटरमार्कशिवाय")}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            {pick(
              "Instant Indian Passport & PAN Card Photos",
              "तुरंत पासपोर्ट और पैन कार्ड फोटो बनाएं",
              "झटपट पासपोर्ट आणि पॅन कार्ड फोटो बनवा"
            )}
          </h1>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
            {pick(
              "Upload a selfie. AI adds a white background, crops to the exact size and meets the file-size limit. Download for free. Print at any cyber cafe.",
              "सेल्फी अपलोड करें। AI सफेद बैकग्राउंड जोड़ता है, सही साइज में क्रॉप और KB लिमिट में सेट करता है। मुफ्त डाउनलोड करें और साइबर कैफे से प्रिंट करवाएं।",
              "सेल्फी अपलोड करा. AI पांढरा बॅकग्राउंड लावते, अचूक साइजमध्ये क्रॉप करून KB मर्यादेत सेट करते. मोफत डाउनलोड करा आणि सायबर कॅफेतून प्रिंट करा."
            )}
          </p>
          <Link
            href="/editor"
            className="inline-block bg-white text-blue-800 hover:bg-blue-50 font-bold px-8 py-4 rounded-xl text-lg shadow-lg transition-colors"
          >
            {pick("Upload Your Selfie — Free", "अपनी सेल्फी अपलोड करें — मुफ्त", "तुमची सेल्फी अपलोड करा — मोफत")}
          </Link>
          <p className="text-blue-300 text-sm mt-4">
            {pick(
              "Includes single photo & A4 print sheet",
              "सिंगल फोटो और A4 प्रिंट शीट दोनों शामिल हैं",
              "सिंगल फोटो आणि A4 प्रिंट शीट दोन्ही समाविष्ट"
            )}
          </p>
        </div>
      </section>

      {/* DOC TYPES (GROUPED COMPACT LISTS) */}
      <section className="py-14 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl font-bold text-center">
            {pick("Supported Document Types", "उपलब्ध डॉक्यूमेंट साइज", "उपलब्ध कागदपत्रांचे साइज")}
          </h2>
          {docGroups.map((group) => (
            <div key={group.title} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 px-1">
                {GROUP_TITLES[group.title]?.[lang] || group.title}
              </h3>
              <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 grid grid-cols-1 md:grid-cols-2 md:divide-y-0">
                {group.items.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center justify-between px-4 py-3 hover:bg-blue-50/50 transition-colors border-b border-gray-100 md:odd:border-r group"
                  >
                    <Link
                      href={`/editor?type=${encodeURIComponent(d.name)}`}
                      className="flex items-center gap-3 min-w-0 flex-1"
                    >
                      <span className="text-xl shrink-0">{d.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-800 group-hover:text-blue-700 truncate">
                          {d.name}
                        </div>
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
                      <Link
                        href={`/editor?type=${encodeURIComponent(d.name)}`}
                        className="text-xs font-semibold text-blue-700"
                      >
                        {pick("Select →", "चुनें →", "निवडा →")}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-14 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">
            {pick("How It Works", "यह कैसे काम करता है", "हे कसे काम करते")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 text-2xl flex items-center justify-center mx-auto mb-3">
                  {s.icon}
                </div>
                <div className="text-xs font-bold text-blue-600 mb-1">
                  {pick(`STEP ${s.step}`, `स्टेप ${s.step}`, `पायरी ${s.step}`)}
                </div>
                <div className="font-semibold mb-1">{s.title}</div>
                <div className="text-sm text-gray-500">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-14 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">
            {pick("Why PhotoReady India?", "PhotoReady India ही क्यों?", "PhotoReady India का वापरावे?")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-7">
            {features.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <span className="text-2xl shrink-0">{f.icon}</span>
                <div>
                  <div className="font-semibold text-gray-900 mb-1">{f.title}</div>
                  <div className="text-sm text-gray-500">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREE BANNER */}
      <section className="py-14 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">
            {pick("Free, Private, Ready to Print", "मुफ्त, सुरक्षित और प्रिंट के लिए तैयार", "मोफत, सुरक्षित आणि प्रिंटसाठी तयार")}
          </h2>
          <p className="text-gray-500 mb-6">
            {pick(
              "No sign-up or payment required. Download your single photo and A4 or 4×6 print sheet right away.",
              "कोई साइन-अप या पेमेंट नहीं। सिंगल फोटो और A4 या 4×6 प्रिंट शीट तुरंत डाउनलोड करें।",
              "साइन-अप किंवा पेमेंटची गरज नाही. सिंगल फोटो आणि A4 किंवा 4×6 प्रिंट शीट लगेच डाउनलोड करा."
            )}
          </p>
          <Link
            href="/editor"
            className="inline-block bg-blue-700 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-800 transition-colors"
          >
            {pick("Make Your Photo Now →", "अभी अपनी फोटो बनाएं →", "आता तुमचा फोटो बनवा →")}
          </Link>
        </div>
      </section>

      {/* CYBER CAFE CTA */}
      <section className="py-12 px-6 bg-blue-700 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">
            {pick("Running a Cyber Cafe? 💻", "क्या आप साइबर कैफे चलाते हैं? 💻", "तुमचे सायबर कॅफे आहे का? 💻")}
          </h2>
          <p className="text-blue-200 mb-6">
            {pick(
              "Offer passport photo service to your customers. No equipment needed. Reseller dashboard with bulk pricing available.",
              "ग्राहकों को पासपोर्ट फोटो सेवा दें। किसी महंगे उपकरण की ज़रूरत नहीं। बल्क रीसेलर प्लान उपलब्ध है।",
              "ग्राहकांना पासपोर्ट फोटो सेवा द्या. कोणत्याही महागड्या उपकरणाची गरज नाही. बल्क रिसेलर प्लॅन उपलब्ध."
            )}
          </p>
          <a
            href="mailto:hello@photoreadyindia.com"
            className="inline-block bg-white text-blue-800 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors"
          >
            {pick("Contact for Reseller Pricing", "रीसेलर प्राइसिंग के लिए संपर्क करें", "रिसेलर किमतीसाठी संपर्क साधा")}
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 py-8 px-6 text-center text-sm text-gray-400 space-y-3">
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

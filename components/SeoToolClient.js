"use client";
import { Suspense } from "react";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import PhotoEditor from "@/components/PhotoEditor";
import { useLang } from "@/components/LangProvider";
import { SEO_PAGES_I18N } from "@/lib/seo-pages-i18n";

export default function SeoToolClient({ slug, page, spec, otherSeoPages }) {
  const { lang, pick } = useLang();
  const tr = SEO_PAGES_I18N[slug]?.[lang];

  const h1 = tr?.h1 || page.h1;
  const subtitle = tr?.subtitle || page.subtitle;
  const faqs = tr?.faqs || page.faqs;

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="guides" />

      <div className="bg-white border-b border-gray-100 px-4 py-2.5">
        <div className="max-w-4xl mx-auto">
          <BackToHome parentHref="/guides" parentLabel={pick("Guides", "गाइड्स", "गाइड्स")} current={h1} />
        </div>
      </div>

      <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-10 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-3xl mb-2">{spec?.icon || "📷"}</div>
          <h1 className="text-2xl md:text-4xl font-extrabold mb-2">{h1}</h1>
          <p className="text-blue-100 text-sm md:text-base max-w-2xl mx-auto">{subtitle}</p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 pt-8 pb-4">
        <Suspense
          fallback={
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
              Loading {page.docType} editor…
            </div>
          }
        >
          <PhotoEditor initialType={page.docType} compact />
        </Suspense>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {spec && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-bold text-lg mb-4">
              {pick(`Official ${page.docType} Specifications`, `आधिकारिक ${page.docType} मापदंड`, `अधिकृत ${page.docType} मापदंड`)}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">{pick("Dimensions", "साइज / पिक्सेल", "साइज / पिक्सेल")}</div>
                <div className="font-semibold">{spec.pxW ? `${spec.pxW}×${spec.pxH} px` : `${spec.w}×${spec.h} ${spec.unit}`}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">{pick("File Size", "फ़ाइल साइज", "फाइल साइज")}</div>
                <div className="font-semibold">{spec.minKb ? `${spec.minKb}–${spec.maxKb} KB` : `≤ ${spec.maxKb} KB`}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">{pick("Resolution", "रेज़ोल्यूशन", "रिझोल्यूशन")}</div>
                <div className="font-semibold">{spec.dpi || 300} DPI JPEG</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">{pick("Privacy", "गोपनीयता", "गोपनीयता")}</div>
                <div className="font-semibold text-green-700">{pick("Never Stored", "सेव नहीं होता", "सेव्ह होत नाही")}</div>
              </div>
            </div>
          </div>
        )}

        {page.relatedBlog && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-blue-700 uppercase">{pick("Related Guide", "संबंधित लेख", "संबंधित लेख")}</div>
              <div className="font-bold text-gray-900 text-sm">{page.relatedBlog.title}</div>
            </div>
            <Link
              href={`/blog/${page.relatedBlog.slug}`}
              className="bg-white border border-blue-200 hover:border-blue-400 text-blue-700 font-semibold text-xs px-4 py-2 rounded-lg"
            >
              {pick("Read Full Guide →", "पूरा लेख पढ़ें →", "संपूर्ण लेख वाचा →")}
            </Link>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-lg">{pick("Frequently Asked Questions", "अक्सर पूछे जाने वाले सवाल", "नेहमी विचारले जाणारे प्रश्न")}</h2>
          {faqs.map((faq) => (
            <div key={faq.q} className="border-t border-gray-100 pt-3">
              <div className="font-semibold text-sm text-gray-900">{faq.q}</div>
              <div className="text-sm text-gray-600 mt-1">{faq.a}</div>
            </div>
          ))}
        </div>

        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-base text-gray-900">
            {pick("Other Photo, Print & Exam Tools", "अन्य फोटो, प्रिंट और परीक्षा टूल्स", "इतर फोटो, प्रिंट आणि परीक्षा टूल्स")}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {otherSeoPages.map((p) => (
              <Link
                key={p.slug}
                href={`/tools/${p.slug}`}
                className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400"
              >
                {p.h1}
              </Link>
            ))}
            <Link href="/tools/form-bundle" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Photo + Signature Bundle
            </Link>
            <Link href="/tools/photo-checker" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Photo Compliance Checker
            </Link>
            <Link href="/tools/id-card-print" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              ID Card Front + Back A4 Print
            </Link>
            <Link href="/tools/print-sheet" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              4×6 &amp; A4 Print Sheet Builder
            </Link>
            <Link href="/tools/pdf-compressor" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              PDF Size Compressor
            </Link>
            <Link href="/tools/exam-age-calculator" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Govt Exam Age Calculator
            </Link>
            <Link href="/tools/cgpa-to-percentage" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              CGPA to Percentage
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

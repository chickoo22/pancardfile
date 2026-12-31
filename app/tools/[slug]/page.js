import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DOC_SPECS } from "@/lib/doc-specs";
import { SEO_PAGES } from "@/lib/seo-pages";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import PhotoEditor from "@/components/PhotoEditor";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";

export function generateStaticParams() {
  return Object.keys(SEO_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = SEO_PAGES[slug];
  if (!page) return {};
  return {
    title: `${page.title} | PhotoReady India`,
    description: page.description,
    alternates: { canonical: `/tools/${slug}` },
    openGraph: {
      title: `${page.title} | PhotoReady India`,
      description: page.description,
      url: `/tools/${slug}`,
      type: "website",
    },
  };
}

export default async function SeoToolPage({ params }) {
  const { slug } = await params;
  const page = SEO_PAGES[slug];
  if (!page) notFound();

  const spec = DOC_SPECS[page.docType];
  const schemas = [
    buildWebAppSchema({
      name: page.h1,
      description: page.description,
      path: `/tools/${slug}`,
    }),
    buildFaqSchema(page.faqs),
    buildHowToSchema({
      name: `How to make ${page.h1}`,
      description: page.subtitle,
      steps: [
        { name: "Upload or take selfie", text: "Choose a photo from your phone or use the live camera oval guide." },
        { name: "Automatic background & crop", text: "AI removes the background, sets the required color, and crops at 300 DPI." },
        { name: "Download single photo or print sheet", text: "Save the compliant JPEG or A4 / 4x6 sheet for free." },
      ],
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
      { name: page.h1, path: `/tools/${slug}` },
    ]),
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd data={schemas} />
      <SiteNav current="guides" />

      <div className="bg-white border-b border-gray-100 px-4 py-2.5">
        <div className="max-w-4xl mx-auto">
          <BackToHome parentHref="/guides" parentLabel="Guides" current={page.h1} />
        </div>
      </div>

      <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-10 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-3xl mb-2">{spec?.icon || "📷"}</div>
          <h1 className="text-2xl md:text-4xl font-extrabold mb-2">{page.h1}</h1>
          <p className="text-blue-100 text-sm md:text-base max-w-2xl mx-auto">{page.subtitle}</p>
        </div>
      </section>

      {/* EMBEDDED DIRECT TOOL ABOVE THE FOLD */}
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
            <h2 className="font-bold text-lg mb-4">Official {page.docType} Specifications</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">Dimensions</div>
                <div className="font-semibold">{spec.pxW ? `${spec.pxW}×${spec.pxH} px` : `${spec.w}×${spec.h} ${spec.unit}`}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">File Size</div>
                <div className="font-semibold">{spec.minKb ? `${spec.minKb}–${spec.maxKb} KB` : `≤ ${spec.maxKb} KB`}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">Resolution</div>
                <div className="font-semibold">{spec.dpi || 300} DPI JPEG</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500">Privacy</div>
                <div className="font-semibold text-green-700">Never Stored</div>
              </div>
            </div>
          </div>
        )}

        {page.relatedBlog && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-blue-700 uppercase">Related Guide</div>
              <div className="font-bold text-gray-900 text-sm">{page.relatedBlog.title}</div>
            </div>
            <Link
              href={`/blog/${page.relatedBlog.slug}`}
              className="bg-white border border-blue-200 hover:border-blue-400 text-blue-700 font-semibold text-xs px-4 py-2 rounded-lg"
            >
              Read Full Guide →
            </Link>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-lg">Frequently Asked Questions</h2>
          {page.faqs.map((faq) => (
            <div key={faq.q} className="border-t border-gray-100 pt-3">
              <div className="font-semibold text-sm text-gray-900">{faq.q}</div>
              <div className="text-sm text-gray-600 mt-1">{faq.a}</div>
            </div>
          ))}
        </div>

        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-base text-gray-900">Other Photo, Print &amp; Exam Tools</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {Object.entries(SEO_PAGES)
              .filter(([s]) => s !== slug)
              .map(([s, p]) => (
                <Link
                  key={s}
                  href={`/tools/${s}`}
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

import { notFound } from "next/navigation";
import { DOC_SPECS } from "@/lib/doc-specs";
import { SEO_PAGES } from "@/lib/seo-pages";
import JsonLd from "@/components/JsonLd";
import SeoToolClient from "@/components/SeoToolClient";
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

  const spec = DOC_SPECS[page.docType] || null;
  const otherSeoPages = Object.entries(SEO_PAGES)
    .filter(([s]) => s !== slug)
    .map(([s, p]) => ({ slug: s, h1: p.h1 }));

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
    <>
      <JsonLd data={schemas} />
      <SeoToolClient slug={slug} page={page} spec={spec} otherSeoPages={otherSeoPages} />
    </>
  );
}

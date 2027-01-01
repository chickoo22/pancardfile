import JsonLd from "@/components/JsonLd";
import GuidesClient from "@/components/GuidesClient";
import { SEO_PAGES } from "@/lib/seo-pages";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

export const metadata = {
  title: "Step-by-Step Photo, Print & Document Guides | PhotoReady India",
  description:
    "Step-by-step guides for printing A4/4x6 photo sheets at cyber cafes, exam & visa photo sizes, and preparing PDFs for government portals.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  const examGuides = Object.entries(SEO_PAGES).map(([slug, page]) => ({
    slug,
    href: `/tools/${slug}`,
    title: page.h1,
    desc: page.subtitle,
  }));

  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India Step-by-Step Guides",
      description: metadata.description,
      path: "/guides",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <GuidesClient examGuides={examGuides} />
    </>
  );
}

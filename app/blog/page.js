import { getAllPosts } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import BlogIndexClient from "@/components/BlogIndexClient";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

export const metadata = {
  title: "Blog — Photo Specs, Portal Rules & Fixes | PhotoReady India",
  description:
    "Articles and rule breakdowns for Indian Passport, NSDL/UTI PAN Card, SSC, UPSC, NEET, Visa photos, and e-Aadhaar PDFs.",
  alternates: { canonical: "/blog" },
};

function inferCategory(slug) {
  if (slug.includes("visa") || slug.includes("passport-photo-and-police")) return "Visas & Passport";
  if (slug.includes("pan") || slug.includes("aadhaar") || slug.includes("print") || slug.includes("heic") || slug.includes("4x6")) {
    return "PAN & Print";
  }
  return "Exams & Forms";
}

function estimateReadMinutes(blocks) {
  const words = blocks.reduce((acc, b) => {
    if (b.text) return acc + b.text.split(/\s+/).length;
    if (Array.isArray(b.items)) return acc + b.items.join(" ").split(/\s+/).length;
    return acc;
  }, 0);
  return Math.max(2, Math.ceil(words / 160));
}

export default function BlogIndexPage() {
  const posts = getAllPosts().map((p) => ({
    slug: p.slug,
    date: p.date,
    title: p.title,
    description: p.description,
    category: inferCategory(p.slug),
    readMin: estimateReadMinutes(p.blocks),
  }));

  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India Blog",
      description: metadata.description,
      path: "/blog",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <BlogIndexClient posts={posts} />
    </>
  );
}

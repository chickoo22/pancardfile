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

export default function BlogIndexPage() {
  const posts = getAllPosts().map((p) => ({
    slug: p.slug,
    date: p.date,
    title: p.title,
    description: p.description,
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

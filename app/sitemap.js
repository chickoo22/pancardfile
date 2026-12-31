import { SEO_PAGES } from "@/lib/seo-pages";
import { getAllPosts } from "@/lib/blog";

const STATIC_LAST_MODIFIED = new Date("2026-12-30T00:00:00Z");

export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://photoreadyindia.com";
  const staticRoutes = [
    "",
    "/editor",
    "/print",
    "/guides",
    "/blog",
    "/tools",
    "/tools/form-bundle",
    "/tools/image-to-pdf",
    "/tools/pdf-compressor",
    "/tools/image-resizer",
    "/tools/pdf-to-jpg",
    "/tools/pdf-merge",
    "/tools/organize-pdf",
    "/tools/unlock-pdf",
    "/tools/photo-checker",
    "/tools/id-card-print",
    "/tools/print-sheet",
    "/tools/exam-age-calculator",
    "/tools/cgpa-to-percentage",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookies",
    "/disclaimer",
  ];
  const seoRoutes = Object.keys(SEO_PAGES).map((slug) => `/tools/${slug}`);

  const staticEntries = [...staticRoutes, ...seoRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  const blogEntries = getAllPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.date ? new Date(post.date) : STATIC_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...blogEntries];
}

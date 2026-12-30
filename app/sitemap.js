import { SEO_PAGES } from "@/lib/seo-pages";
import { getAllPosts } from "@/lib/blog";

export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://photoreadyindia.com";
  const staticRoutes = [
    "",
    "/editor",
    "/print",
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
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookies",
    "/disclaimer",
  ];
  const seoRoutes = Object.keys(SEO_PAGES).map((slug) => `/tools/${slug}`);
  const blogRoutes = getAllPosts().map((post) => `/blog/${post.slug}`);

  return [...staticRoutes, ...seoRoutes, ...blogRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}

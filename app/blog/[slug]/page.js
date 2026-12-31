import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import BlogPostClient from "@/components/BlogPostClient";
import { buildArticleSchema, buildBreadcrumbSchema, buildFaqSchema } from "@/lib/schema";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return {
    title: `${post.title} | PhotoReady India`,
    description: post.description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: `${post.title} | PhotoReady India`,
      description: post.description,
      url: `/blog/${slug}`,
      type: "article",
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const schemas = [
    buildArticleSchema({
      title: post.title,
      description: post.description,
      path: `/blog/${slug}`,
      datePublished: post.date,
    }),
    buildFaqSchema(post.faqs),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: post.title, path: `/blog/${slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <BlogPostClient post={post} />
    </>
  );
}

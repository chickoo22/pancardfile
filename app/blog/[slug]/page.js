import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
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
    <main className="min-h-screen bg-gray-50">
      <JsonLd data={schemas} />
      <SiteNav current="blog" />

      <article className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <BackToHome parentHref="/blog" parentLabel="Blog" current={post.title} />
        <header className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
          <div className="text-xs text-gray-400 mb-2">Published {post.date}</div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3">{post.title}</h1>
          <p className="text-gray-600 text-sm md:text-base">{post.description}</p>
          <div className="mt-5">
            <Link
              href={post.toolHref}
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold px-5 py-2.5 rounded-lg"
            >
              {post.toolLabel} — Free →
            </Link>
          </div>
        </header>

        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-4 text-gray-700 text-sm md:text-base leading-relaxed">
          {post.blocks.map((block, idx) => {
            if (block.type === "h2") {
              return <h2 key={idx} className="text-xl font-bold text-gray-900 pt-3">{block.text}</h2>;
            }
            if (block.type === "h3") {
              return <h3 key={idx} className="text-base font-bold text-gray-900 pt-2">{block.text}</h3>;
            }
            if (block.type === "ul") {
              return (
                <ul key={idx} className="list-disc pl-5 space-y-1.5">
                  {block.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              );
            }
            return <p key={idx}>{block.text}</p>;
          })}
        </div>

        {post.faqs.length > 0 && (
          <section className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Frequently Asked Questions</h2>
            {post.faqs.map((faq) => (
              <div key={faq.q} className="border-t border-gray-100 pt-3">
                <div className="font-semibold text-sm text-gray-900">{faq.q}</div>
                <div className="text-sm text-gray-600 mt-1">{faq.a}</div>
              </div>
            ))}
          </section>
        )}

        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
          <h2 className="font-bold text-base text-gray-900">More Free Tools for Your Form</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/editor" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Passport &amp; PAN Photo Editor
            </Link>
            <Link href="/tools/form-bundle" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Photo + Signature Bundle
            </Link>
            <Link href="/tools/photo-checker" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Photo Compliance Checker
            </Link>
            <Link href="/tools/id-card-print" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              ID Card Front + Back Print
            </Link>
            <Link href="/tools/pdf-compressor" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              PDF Compressor
            </Link>
            <Link href="/tools/unlock-pdf" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Unlock e-Aadhaar PDF
            </Link>
            <Link href="/tools/exam-age-calculator" className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-blue-700 font-medium hover:border-blue-400">
              Exam Age Calculator
            </Link>
            <Link href="/tools" className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 font-semibold hover:border-blue-400">
              All Tools →
            </Link>
          </div>
        </section>
      </article>
    </main>
  );
}

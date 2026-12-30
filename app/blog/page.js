import Link from "next/link";
import { getAllPosts } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import SubpageNav from "@/components/SubpageNav";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

export const metadata = {
  title: "Guides & Photo Specs Blog | PhotoReady India",
  description:
    "Step-by-step guides for Indian Passport, NSDL/UTI PAN Card, SSC, UPSC, NEET, Visa photos, and e-Aadhaar PDF rules.",
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India Guides",
      description: metadata.description,
      path: "/blog",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ]),
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd data={schemas} />
      <SubpageNav current="blog" extraLink={{ href: "/editor", label: "Make Photo →" }} />

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Photo &amp; Document Guides</h1>
          <p className="text-sm text-gray-500">
            Exact portal specifications, rejection fixes, and PDF rules for Indian government and visa applications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="bg-white border border-gray-200 hover:border-blue-400 rounded-xl p-6 transition-all hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-gray-400 mb-2">{post.date}</div>
                <h2 className="font-bold text-lg text-gray-900 mb-2">{post.title}</h2>
                <p className="text-sm text-gray-600">{post.description}</p>
              </div>
              <div className="mt-4 text-sm font-semibold text-blue-700">Read Guide →</div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

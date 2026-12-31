"use client";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";
import { BLOG_I18N } from "@/lib/blog-translations";

export default function BlogIndexClient({ posts }) {
  const { lang, pick } = useLang();

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="blog" />

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <BackToHome current={pick("Blog", "ब्लॉग", "ब्लॉग")} />

        <div>
          <h1 className="text-3xl font-bold mb-2">
            {pick("PhotoReady India Blog", "PhotoReady India ब्लॉग", "PhotoReady India ब्लॉग")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Articles, portal rule updates, and photo rejection fixes. Looking for step-by-step tool guides?",
              "पोर्टल नियमों के अपडेट और फोटो रिजेक्शन से बचने के उपाय। टूल गाइड देखना चाहते हैं?",
              "पोर्टल नियमांचे अपडेट्स आणि फोटो रिजेक्शन टाळण्याचे उपाय. टूल गाइड पाहायचे आहेत का?"
            )}{" "}
            <Link href="/guides" className="text-blue-700 font-semibold hover:underline">
              {pick("Browse Guides →", "गाइड्स देखें →", "गाइड्स पहा →")}
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {posts.map((post) => {
            const tr = BLOG_I18N[post.slug]?.[lang];
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="bg-white border border-gray-200 hover:border-blue-400 rounded-xl p-6 transition-all hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-gray-400 mb-2">{post.date}</div>
                  <h2 className="font-bold text-lg text-gray-900 mb-2">{tr?.title || post.title}</h2>
                  <p className="text-sm text-gray-600">{tr?.description || post.description}</p>
                </div>
                <div className="mt-4 text-sm font-semibold text-blue-700">
                  {pick("Read Article →", "पूरा लेख पढ़ें →", "संपूर्ण लेख वाचा →")}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";
import { BLOG_I18N } from "@/lib/blog-translations";

const CATEGORIES = ["All", "PAN & Print", "Exams & Forms", "Visas & Passport"];

export default function BlogIndexClient({ posts }) {
  const { lang, pick } = useLang();
  const [activeCat, setActiveCat] = useState("All");
  const [query, setQuery] = useState("");

  const catLabels = {
    All: pick("All", "सभी", "सर्व"),
    "PAN & Print": pick("PAN & Print", "पैन और प्रिंट", "पॅन आणि प्रिंट"),
    "Exams & Forms": pick("Exams & Forms", "परीक्षा और फॉर्म", "परीक्षा आणि फॉर्म"),
    "Visas & Passport": pick("Visas & Passport", "वीज़ा और पासपोर्ट", "व्हिसा आणि पासपोर्ट"),
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeCat !== "All" && post.category !== activeCat) return false;
      if (!q) return true;
      const tr = BLOG_I18N[post.slug]?.[lang];
      const title = (tr?.title || post.title).toLowerCase();
      const desc = (tr?.description || post.description).toLowerCase();
      return title.includes(q) || desc.includes(q) || post.slug.includes(q);
    });
  }, [posts, activeCat, query, lang]);

  const showFeatured = activeCat === "All" && !query.trim() && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const rest = showFeatured ? filtered.slice(1) : filtered;

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="blog" />

      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <BackToHome current={pick("Blog", "ब्लॉग", "ब्लॉग")} />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
              {pick("PhotoReady India Blog", "PhotoReady India ब्लॉग", "PhotoReady India ब्लॉग")}
            </h1>
            <p className="text-sm text-gray-500 max-w-xl">
              {pick(
                "Portal rules, rejection fixes, and step-by-step checklists. Looking for interactive size guides?",
                "पोर्टल नियमों के अपडेट और फोटो रिजेक्शन से बचने के उपाय। टूल गाइड देखना चाहते हैं?",
                "पोर्टल नियमांचे अपडेट्स आणि फोटो रिजेक्शन टाळण्याचे उपाय. टूल गाइड पाहायचे आहेत का?"
              )}{" "}
              <Link href="/guides" className="text-blue-700 font-semibold hover:underline">
                {pick("Browse Guides →", "गाइड्स देखें →", "गाइड्स पहा →")}
              </Link>
            </p>
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={pick("Search articles…", "लेख खोजें…", "लेख शोधा…")}
            aria-label="Search blog articles"
            className="w-full md:w-64 border border-gray-300 bg-white rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* CATEGORY FILTER PILLS */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                activeCat === cat
                  ? "bg-blue-700 text-white border-blue-700"
                  : "bg-white text-gray-700 border-gray-200 hover:border-blue-400"
              }`}
            >
              {catLabels[cat]}
            </button>
          ))}
        </div>

        {/* FEATURED POST */}
        {featured && (() => {
          const tr = BLOG_I18N[featured.slug]?.[lang];
          return (
            <Link
              href={`/blog/${featured.slug}`}
              className="block bg-gradient-to-br from-blue-700 to-blue-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200 mb-3">
                <span className="bg-blue-600/80 text-white px-2.5 py-0.5 rounded-full font-semibold">
                  {pick("Featured", "मुख्य लेख", "मुख्य लेख")}
                </span>
                <span>{catLabels[featured.category] || featured.category}</span>
                <span>·</span>
                <span>{featured.readMin} {pick("min read", "मिनट", "मिनिटे")}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold mb-2">{tr?.title || featured.title}</h2>
              <p className="text-sm text-blue-100 max-w-2xl mb-4">{tr?.description || featured.description}</p>
              <span className="inline-block text-xs font-bold bg-white text-blue-800 px-4 py-2 rounded-lg">
                {pick("Read Article →", "पूरा लेख पढ़ें →", "संपूर्ण लेख वाचा →")}
              </span>
            </Link>
          );
        })()}

        {/* ARTICLE GRID */}
        {rest.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500">
            {pick("No matching articles found.", "कोई मिलता हुआ लेख नहीं मिला।", "जुळणारे लेख सापडले नाहीत.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rest.map((post) => {
              const tr = BLOG_I18N[post.slug]?.[lang];
              return (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="bg-white border border-gray-200 hover:border-blue-400 rounded-xl p-6 transition-all hover:shadow-md flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-400 mb-2.5">
                      <span className="bg-blue-50 text-blue-700 font-semibold px-2.5 py-0.5 rounded-full">
                        {catLabels[post.category] || post.category}
                      </span>
                      <span>
                        {post.readMin} {pick("min read", "मिनट", "मिनिटे")} · {post.date}
                      </span>
                    </div>
                    <h2 className="font-bold text-lg text-gray-900 group-hover:text-blue-700 mb-2 leading-snug">
                      {tr?.title || post.title}
                    </h2>
                    <p className="text-sm text-gray-600 leading-relaxed">{tr?.description || post.description}</p>
                  </div>
                  <div className="mt-4 text-xs font-semibold text-blue-700">
                    {pick("Read Article →", "पूरा लेख पढ़ें →", "संपूर्ण लेख वाचा →")}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";
import { BLOG_I18N } from "@/lib/blog-translations";

function renderInlineText(text) {
  const parts = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIdx = 0;
  let match;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const label = match[1];
    const href = match[2];
    if (href.startsWith("/")) {
      parts.push(
        <Link key={key++} href={href} className="text-blue-700 font-medium underline underline-offset-2 hover:text-blue-900">
          {label}
        </Link>
      );
    } else {
      parts.push(
        <a key={key++} href={href} target="_blank" rel="noopener noreferrer" className="text-blue-700 font-medium underline underline-offset-2">
          {label}
        </a>
      );
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts.length ? parts : text;
}

export default function BlogPostClient({ post }) {
  const { lang, pick } = useLang();
  const [progress, setProgress] = useState(0);
  const tr = BLOG_I18N[post.slug]?.[lang];

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const title = tr?.title || post.title;
  const description = tr?.description || post.description;
  const toolLabel = tr?.toolLabel || post.toolLabel;
  const faqs = tr?.faqs || post.faqs;

  const words = post.blocks.reduce((acc, b) => {
    if (b.text) return acc + b.text.split(/\s+/).length;
    if (Array.isArray(b.items)) return acc + b.items.join(" ").split(/\s+/).length;
    return acc;
  }, 0);
  const readMin = Math.max(2, Math.ceil(words / 160));

  return (
    <main className="min-h-screen bg-gray-50">
      {/* READING PROGRESS BAR */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gray-200/70 z-50 pointer-events-none">
        <div
          className="h-full bg-blue-700 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      <SiteNav current="blog" />

      <article className="max-w-3xl mx-auto px-4 py-8 sm:py-10 space-y-6">
        <BackToHome parentHref="/blog" parentLabel={pick("Blog", "ब्लॉग", "ब्लॉग")} current={title} />

        <header className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span className="bg-blue-50 text-blue-700 font-semibold px-2.5 py-0.5 rounded-full">
              {readMin} {pick("min read", "मिनट", "मिनिटे")}
            </span>
            <span>·</span>
            <span>
              {pick("Published", "प्रकाशित", "प्रकाशित")} {post.date}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">{title}</h1>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed">{description}</p>
          <div className="pt-1">
            <Link
              href={post.toolHref}
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
            >
              {toolLabel} — {pick("Free →", "मुफ्त →", "मोफत →")}
            </Link>
          </div>
        </header>

        {tr?.summary && (
          <div className="bg-blue-50 border-l-4 border-blue-700 rounded-r-xl p-5 text-sm text-blue-950 leading-relaxed">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              {pick("Quick Summary", "संक्षिप्त सारांश", "थोडक्यात माहिती")}
            </div>
            <p>{tr.summary}</p>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-5 text-gray-700 text-[15px] sm:text-base leading-7">
          {post.blocks.map((block, idx) => {
            if (block.type === "h2") {
              return (
                <h2
                  key={idx}
                  className="text-lg sm:text-xl font-bold text-gray-900 pt-4 first:pt-0 border-l-4 border-blue-600 pl-3"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.type === "h3") {
              return <h3 key={idx} className="text-base font-bold text-gray-900 pt-2">{block.text}</h3>;
            }
            if (block.type === "ul") {
              return (
                <ul key={idx} className="list-disc pl-5 space-y-2 marker:text-blue-700">
                  {block.items.map((item, i) => (
                    <li key={i}>{renderInlineText(item)}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === "table") {
              return (
                <div key={idx} className="overflow-x-auto my-2 rounded-xl border border-gray-200">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-900">
                      <tr>
                        {block.headers.map((h, hi) => (
                          <th key={hi} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                            {renderInlineText(h)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {block.rows.map((row, ri) => (
                        <tr key={ri} className="hover:bg-blue-50/30">
                          {row.map((cell, ci) => (
                            <td key={ci} className="px-3.5 py-2.5 text-gray-700">
                              {renderInlineText(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            return <p key={idx}>{renderInlineText(block.text)}</p>;
          })}
        </div>

        {/* BOTTOM TOOL CTA */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-800 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-blue-200 uppercase tracking-wider">
              {pick("Ready to apply?", "अप्लाई करने के लिए तैयार?", "अर्ज करण्यासाठी तयार?")}
            </div>
            <div className="text-lg font-bold mt-0.5">{toolLabel}</div>
          </div>
          <Link
            href={post.toolHref}
            className="bg-white text-blue-800 hover:bg-blue-50 font-bold text-sm px-5 py-2.5 rounded-xl text-center shrink-0 transition-colors"
          >
            {pick("Launch Free Tool →", "टूल खोलें →", "टूल उघडा →")}
          </Link>
        </div>

        {faqs.length > 0 && (
          <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">
              {pick("Frequently Asked Questions", "अक्सर पूछे जाने वाले सवाल", "नेहमी विचारले जाणारे प्रश्न")}
            </h2>
            {faqs.map((faq) => (
              <div key={faq.q} className="border-t border-gray-100 pt-3">
                <div className="font-semibold text-sm text-gray-900">{faq.q}</div>
                <div className="text-sm text-gray-600 mt-1 leading-relaxed">{faq.a}</div>
              </div>
            ))}
          </section>
        )}

        <section className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
          <h2 className="font-bold text-base text-gray-900">
            {pick("More Free Tools for Your Form", "आपके फॉर्म के लिए अन्य मुफ्त टूल्स", "तुमच्या फॉर्मसाठी इतर मोफत टूल्स")}
          </h2>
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
              {pick("All Tools →", "सभी टूल्स →", "सर्व टूल्स →")}
            </Link>
          </div>
        </section>
      </article>
    </main>
  );
}

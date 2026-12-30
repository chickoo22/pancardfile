"use client";
import Link from "next/link";
import { LangToggle, useLang } from "@/components/LangProvider";

export default function SiteNav({ current = "", showLang = true }) {
  const { t } = useLang();

  return (
    <nav className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
      <Link href="/" className="text-blue-700 font-bold text-base sm:text-lg truncate">
        {t("brand")}
      </Link>

      <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm shrink-0">
        <Link
          href="/tools/form-bundle"
          className={`font-medium hidden md:inline ${
            current === "bundle" ? "text-blue-700 font-semibold" : "text-gray-600 hover:text-blue-700"
          }`}
        >
          {t("formBundle")}
        </Link>
        <Link
          href="/tools"
          className={`font-medium ${
            current === "tools" ? "text-blue-700 font-semibold" : "text-gray-600 hover:text-blue-700"
          }`}
        >
          {t("navTools")}
        </Link>
        <Link
          href="/guides"
          className={`font-medium ${
            current === "guides" ? "text-blue-700 font-semibold" : "text-gray-600 hover:text-blue-700"
          }`}
        >
          {t("navGuides")}
        </Link>
        <Link
          href="/blog"
          className={`font-medium hidden sm:inline ${
            current === "blog" ? "text-blue-700 font-semibold" : "text-gray-600 hover:text-blue-700"
          }`}
        >
          {t("navBlog")}
        </Link>
        {current !== "editor" && (
          <Link
            href="/editor"
            className="bg-blue-700 hover:bg-blue-800 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-semibold transition-colors"
          >
            {t("navMakePhoto")}
          </Link>
        )}
        {showLang && <LangToggle />}
      </div>
    </nav>
  );
}

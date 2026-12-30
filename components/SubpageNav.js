"use client";
import Link from "next/link";
import { LangToggle, useLang } from "@/components/LangProvider";

export default function SubpageNav({ current = "tool", extraLink = null }) {
  const { t } = useLang();

  return (
    <nav className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-gray-600 hover:text-blue-700 bg-gray-100 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition-colors shrink-0"
          aria-label="Back to Home"
        >
          ← Home
        </Link>
        <Link href="/" className="text-blue-700 font-bold text-base sm:text-lg truncate hidden sm:inline">
          {t("brand")}
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm shrink-0">
        {current !== "tools" && (
          <Link href="/tools" className="text-gray-600 hover:text-blue-700 font-medium">
            All Tools
          </Link>
        )}
        {current !== "blog" && (
          <Link href="/blog" className="text-gray-600 hover:text-blue-700 font-medium hidden md:inline">
            Guides
          </Link>
        )}
        {current !== "editor" && !extraLink && (
          <Link
            href="/editor"
            className="text-blue-700 font-semibold hover:underline"
          >
            Photo Editor
          </Link>
        )}
        {extraLink && (
          <Link
            href={extraLink.href}
            className="bg-blue-700 hover:bg-blue-800 text-white px-3 py-1.5 rounded-lg font-semibold transition-colors"
          >
            {extraLink.label}
          </Link>
        )}
        <LangToggle />
      </div>
    </nav>
  );
}

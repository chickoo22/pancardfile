"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

export default function BackToHome({ parentHref = "", parentLabel = "", current = "" }) {
  const { t } = useLang();

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
      <Link
        href="/"
        className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
      >
        {t("backToHome")}
      </Link>
      {parentHref && parentLabel && (
        <>
          <span aria-hidden="true">/</span>
          <Link href={parentHref} className="hover:text-blue-700 hover:underline">
            {parentLabel}
          </Link>
        </>
      )}
      {current && (
        <>
          <span aria-hidden="true">/</span>
          <span className="text-gray-700 font-medium">{current}</span>
        </>
      )}
    </div>
  );
}

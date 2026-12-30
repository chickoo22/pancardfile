"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

export default function ToolGuideSection({
  howToTitle = "How to use this tool",
  steps = [],
  notesTitle = "",
  notes = [],
  faqs = [],
  relatedTools = [],
}) {
  const { t } = useLang();

  return (
    <section className="pt-4 border-t border-gray-200 space-y-6 text-sm text-gray-700">
      {steps.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-gray-900">{howToTitle}</h2>
          <ol className="space-y-2 list-decimal list-inside">
            {steps.map((s) => (
              <li key={s.name}>
                <span className="font-semibold text-gray-900">{s.name}:</span> {s.text}
              </li>
            ))}
          </ol>
        </div>
      )}

      {notes.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-gray-900">{notesTitle}</h2>
          <div className="divide-y divide-gray-100">
            {notes.map((n) => (
              <div key={n.label} className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <span className="font-medium text-gray-900">{n.label}</span>
                <span className="text-gray-600 text-xs sm:text-sm">{n.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {faqs.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-900">{t("faqHeading")}</h2>
          <div className="divide-y divide-gray-100">
            {faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="font-semibold text-gray-900 mb-1">{f.q}</h3>
                <p className="text-gray-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {relatedTools.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-500 font-medium">{t("relatedToolsLabel")}</span>
          {relatedTools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-blue-700 font-medium hover:border-blue-400"
            >
              {tool.label}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

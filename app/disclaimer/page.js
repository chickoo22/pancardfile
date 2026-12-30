import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "Disclaimer | PhotoReady India",
  description:
    "Important disclaimer: PhotoReady India is an independent photo and document utility and is not affiliated with any government authority.",
};

export default function DisclaimerPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Disclaimer", path: "/disclaimer" },
        ])}
      />
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-blue-700 font-bold text-lg">📷 PhotoReady India</Link>
        <Link href="/editor" className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold">
          Make Photo →
        </Link>
      </nav>

      <article className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-5 text-sm text-gray-700 leading-relaxed">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Disclaimer</h1>
            <p className="text-xs text-gray-400">Last updated: December 26, 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">1. No Government Affiliation</h2>
            <p>
              PhotoReady India is an independent online utility. We are not affiliated with, endorsed by, or connected
              to UIDAI (Aadhaar), Protean/NSDL, UTIITSL, Passport Seva, the Ministry of External Affairs, UPSC, SSC,
              NTA, IBPS, ECI, or any Indian or foreign government or visa authority.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">2. Verify Official Specifications</h2>
            <p>
              While we maintain presets based on published guidelines, recruitment boards and government portals update
              their requirements periodically. Always review your final photo, signature, and PDF against the official
              notification or portal instructions before submitting your application.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">3. Authorized Use of PDF Unlock</h2>
            <p>
              The Unlock PDF tool is intended solely for documents you are legally authorized to open (such as your own
              e-Aadhaar or personal bank statement).
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}

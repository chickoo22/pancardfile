import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "Terms of Service | PhotoReady India",
  description:
    "Terms of Service for using PhotoReady India's free photo, signature, and browser-only PDF tools.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms of Service", path: "/terms" },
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
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Terms of Service</h1>
            <p className="text-xs text-gray-400">Last updated: December 26, 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using PhotoReady India, you agree to these Terms of Service. If you do not agree, please
              do not use the website.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">2. Lawful &amp; Authorized Use</h2>
            <p>
              You may only upload photos, signatures, and documents that you own or are legally authorized to process.
              You must not use this service to forge, alter, or fabricate official identity documents, or to unlock
              password-protected PDFs that you are not authorized to access.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">3. User Responsibility for Submissions</h2>
            <p>
              Government portals, embassies, and exam boards update their specifications without notice. You are solely
              responsible for verifying that your downloaded photo, signature, or PDF meets the latest official
              notification requirements before submission.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">4. Service Availability &amp; Liability</h2>
            <p>
              PhotoReady India is provided free of charge on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis.
              To the maximum extent permitted by law, we are not liable for application rejections, missed deadlines, or
              indirect damages arising from use of the tools.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">5. Abuse Prevention</h2>
            <p>
              Automated scraping, denial-of-service attempts, or bypassing rate limits on our APIs is prohibited.
            </p>
          </section>

          <div className="flex flex-wrap gap-4 pt-2 text-xs">
            <Link href="/privacy-policy" className="text-blue-700 hover:underline">Privacy Policy</Link>
            <Link href="/cookies" className="text-blue-700 hover:underline">Cookie Policy</Link>
            <Link href="/disclaimer" className="text-blue-700 hover:underline">Disclaimer</Link>
          </div>
        </div>
      </article>
    </main>
  );
}

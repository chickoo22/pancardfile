import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { ResetConsentButton } from "@/components/DpdpBanner";

export const metadata = {
  title: "Privacy Policy | PhotoReady India",
  description:
    "How PhotoReady India protects your privacy: on-device AI background removal, browser-only PDF tools, EXIF stripping, and zero photo storage.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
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
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Privacy Policy</h1>
            <p className="text-xs text-gray-400">Last updated: December 26, 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">1. Zero Photo &amp; Document Storage</h2>
            <p>
              PhotoReady India does not store, archive, or sell your photos, signatures, or PDF documents.
              Background removal runs directly inside your web browser. Server-side resizing and print-sheet
              generation happen strictly in temporary RAM and are discarded immediately after the response is sent.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">2. Browser-Only PDF Tools</h2>
            <p>
              Tools including Image to PDF Merger, PDF Size Compressor, PDF Merger, PDF to JPG, Organize/Split PDF,
              and Unlock Authorized PDF run 100% locally in your browser. Neither your documents nor any PDF passwords
              are transmitted to our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">3. Metadata &amp; EXIF Stripping</h2>
            <p>
              When images are processed through our Photo Editor or Document Image Resizer, embedded EXIF, GPS location,
              and camera/device tags are stripped from the exported JPEG.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">4. Rate Limiting &amp; Security Logs</h2>
            <p>
              To protect the service from abuse, API endpoints temporarily track request counts per IP address in
              memory (or configured Redis rate-limit store) for 60-second windows. Responses include{" "}
              <code className="bg-gray-100 px-1 rounded">Cache-Control: no-store</code> so proxies and CDNs do not cache your images.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">5. International Visitors (US, UK &amp; Canada)</h2>
            <p>
              Visitors from the United States, United Kingdom, Canada, and the EEA receive the same zero-storage
              protections: we do not sell or share personal information (CCPA/CPRA), we respect Global Privacy Control
              (GPC) browser signals, and we do not write optional preference storage without opt-in consent (UK PECR/GDPR).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">6. Children&apos;s &amp; Minors&apos; Privacy (DPDP, COPPA &amp; UK)</h2>
            <p>
              Exam applicants under 18 (such as NEET, SAT, or passport applicants) may use this tool without creating an
              account. We do not knowingly collect, profile, or store personal data from minors; all cutouts and PDF
              tools run locally in the browser and server processing is strictly ephemeral.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">7. Grievance Officer &amp; Contact (India DPDP Act)</h2>
            <p>
              For privacy requests, consent withdrawal, or grievances under India&apos;s DPDP Act, contact our
              designated Grievance Officer at{" "}
              <a href="mailto:hello@photoreadyindia.com" className="text-blue-700 underline">
                hello@photoreadyindia.com
              </a>{" "}
              (target response: within 7 business days).
            </p>
            <div className="pt-1 text-xs text-blue-700 font-semibold">
              <ResetConsentButton />
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}

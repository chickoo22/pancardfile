import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "Contact Us | PhotoReady India",
  description:
    "Contact PhotoReady India for bug reports, exam specification updates, or cyber cafe reseller inquiries.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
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
          <h1 className="text-2xl font-bold text-gray-900">Contact Us</h1>
          <p>
            Have feedback, found a bug, or want us to add a new state exam specification? Reach out directly:
          </p>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 space-y-2">
            <div className="font-semibold text-gray-900">Email Support, Grievance Officer &amp; Cyber Cafe Inquiries</div>
            <a
              href="mailto:hello@photoreadyindia.com"
              className="text-blue-700 font-semibold text-base hover:underline"
            >
              hello@photoreadyindia.com
            </a>
            <p className="text-xs text-gray-600">
              Grievance Officer response SLA (India DPDP Act): within 7 business days.
            </p>
            <p className="text-xs text-gray-500">
              Please do not attach personal identity documents (Aadhaar, PAN, or Passport scans) in support emails.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2 text-xs">
            <Link href="/privacy-policy" className="text-blue-700 hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="text-blue-700 hover:underline">Terms of Service</Link>
            <Link href="/disclaimer" className="text-blue-700 hover:underline">Disclaimer</Link>
            <Link href="/cookies" className="text-blue-700 hover:underline">Cookie Policy</Link>
          </div>
        </div>
      </article>
    </main>
  );
}

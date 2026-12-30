import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { ResetConsentButton } from "@/components/DpdpBanner";

export const metadata = {
  title: "Cookie & Storage Policy (India DPDP, UK PECR, US) | PhotoReady India",
  description:
    "PhotoReady India uses zero advertising or tracking cookies. View our exact browser storage inventory and rights under India DPDP, UK PECR/GDPR, and US privacy laws.",
};

export default function CookiesPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Cookie Policy", path: "/cookies" },
        ])}
      />
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-blue-700 font-bold text-lg">📷 PhotoReady India</Link>
        <Link href="/editor" className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold">
          Make Photo →
        </Link>
      </nav>

      <article className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-6 text-sm text-gray-700 leading-relaxed">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Cookie &amp; Browser Storage Policy</h1>
            <p className="text-xs text-gray-400">Last updated: December 26, 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">1. Zero Advertising or Tracking Cookies</h2>
            <p>
              PhotoReady India sets <strong>zero</strong> third-party advertising, analytics, behavioral profiling, or
              cross-site tracking cookies. We do not sell or share personal information for targeted advertising.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-gray-900">2. Exact Browser Storage Inventory</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border border-gray-200 rounded-lg text-xs">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="p-2.5 border-b">Key / Storage</th>
                    <th className="p-2.5 border-b">Category</th>
                    <th className="p-2.5 border-b">Purpose</th>
                    <th className="p-2.5 border-b">When Set</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2.5 font-mono">photoready_dpdp_consent</td>
                    <td className="p-2.5 font-semibold text-gray-900">Strictly Necessary</td>
                    <td className="p-2.5">Records your privacy banner choice (accepted or declined).</td>
                    <td className="p-2.5">Only when you click a banner button</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono">photoready_lang</td>
                    <td className="p-2.5 font-semibold text-blue-700">Optional Preference</td>
                    <td className="p-2.5">Remembers your chosen UI language (English / Hindi / Marathi).</td>
                    <td className="p-2.5">Only after you opt in (&ldquo;Accept Preferences&rdquo;)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">3. Regional Privacy Rights (UK, US &amp; India)</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>UK &amp; EEA (PECR / UK GDPR):</strong> Optional preference storage (<code className="bg-gray-100 px-1 rounded">photoready_lang</code>) is strictly opt-in and is never written before you click &ldquo;Accept Preferences&rdquo;.
              </li>
              <li>
                <strong>United States (CCPA / CPRA &amp; State Laws):</strong> We do not sell or share personal data. If your browser sends a <strong>Global Privacy Control (GPC)</strong> signal (<code className="bg-gray-100 px-1 rounded">navigator.globalPrivacyControl</code>), we automatically treat it as Essential Only.
              </li>
              <li>
                <strong>India (DPDP Act):</strong> Consent is itemized, free of pre-ticked boxes, and can be withdrawn at any time below.
              </li>
            </ul>
          </section>

          <section className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-gray-600">Want to change or withdraw your storage preference?</span>
            <span className="text-xs font-semibold text-blue-700">
              <ResetConsentButton />
            </span>
          </section>
        </div>
      </article>
    </main>
  );
}

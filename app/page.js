import Link from "next/link";
import { BG_COLORS, DOC_SPECS } from "@/lib/doc-specs";
import JsonLd from "@/components/JsonLd";
import { ResetConsentButton } from "@/components/DpdpBanner";
import { buildHowToSchema, buildWebAppSchema } from "@/lib/schema";

const DOC_GROUPS = [
  {
    title: "Indian IDs & Exams",
    filter: (name, spec) =>
      !spec.isSignature &&
      !spec.isCustom &&
      !name.includes("US ") &&
      !name.includes("UK ") &&
      !name.includes("Canada") &&
      !name.includes("Schengen") &&
      !name.includes("IELTS") &&
      !name.includes("USMLE") &&
      !name.includes("SAT"),
  },
  {
    title: "US, UK, Canada & International",
    filter: (name) =>
      name.includes("US ") ||
      name.includes("UK ") ||
      name.includes("Canada") ||
      name.includes("Schengen") ||
      name.includes("IELTS") ||
      name.includes("USMLE") ||
      name.includes("SAT"),
  },
  {
    title: "Signatures & Custom Size",
    filter: (_name, spec) => Boolean(spec.isSignature || spec.isCustom),
  },
].map((group) => ({
  title: group.title,
  items: Object.entries(DOC_SPECS)
    .filter(([name, spec]) => group.filter(name, spec))
    .map(([name, spec]) => ({
      name,
      size: spec.pxW ? `${spec.pxW}×${spec.pxH} px` : `${spec.w}×${spec.h} ${spec.unit}`,
      bg: BG_COLORS[spec.defaultBg]?.label || "Pure White",
      icon: spec.icon,
    })),
}));

const STEPS = [
  { step: "1", title: "Upload Selfie", desc: "Take a clear photo with your phone or upload from gallery. No studio needed.", icon: "📸" },
  { step: "2", title: "AI Processes It", desc: "We remove the background, add a white one, crop to the exact size and compress to the document's file-size limit.", icon: "⚡" },
  { step: "3", title: "Check Preview", desc: "Verify your photo looks centered and clear against the plain white background.", icon: "👀" },
  { step: "4", title: "Download & Print", desc: "Download both the single photo and A4 print sheet for free. Print at any cyber cafe.", icon: "✅" },
];

const FEATURES = [
  { icon: "🤖", title: "AI Background Removal", desc: "Instant white background, no green screen needed" },
  { icon: "📐", title: "Exact Government Specs", desc: "Correct dimensions and the right file-size limit for each document (50KB for passports)" },
  { icon: "🔐", title: "Background Removed On Your Device", desc: "The cut-out happens in your browser, so your original selfie isn't uploaded for that step" },
  { icon: "🖨️", title: "Print-Ready Layout", desc: "8 photos on one A4 sheet, ready for cyber cafe printing" },
  { icon: "📱", title: "Works on Mobile", desc: "Upload from phone, download instantly, no app install needed" },
  { icon: "🔒", title: "Photos Not Stored", desc: "Photos are processed in memory and never saved on our servers" },
];

export default function Home() {
  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India",
      description:
        "Free Indian Passport, PAN Card, Visa, and Exam photo & PDF toolkit with on-device AI background removal.",
      path: "/",
    }),
    buildHowToSchema({
      name: "How to make an Indian Passport or PAN Card photo online",
      description: "Create a compliant passport, PAN, or exam photo in 4 steps.",
      steps: STEPS.map((s) => ({ name: s.title, text: s.desc })),
    }),
  ];

  return (
    <main className="flex flex-col min-h-screen">
      <JsonLd data={schemas} />
      {/* NAV */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-blue-700">📷 PhotoReady India</span>
        <div className="flex items-center gap-4">
          <Link href="/tools/form-bundle" className="text-sm font-medium text-gray-600 hover:text-blue-700 hidden sm:inline">
            Photo + Signature Bundle
          </Link>
          <Link href="/tools" className="text-sm font-medium text-gray-600 hover:text-blue-700">
            PDF &amp; Doc Tools
          </Link>
          <Link href="/blog" className="text-sm font-medium text-gray-600 hover:text-blue-700 hidden sm:inline">
            Guides
          </Link>
          <Link
            href="/editor"
            className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Make My Photo →
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block bg-blue-600 text-blue-100 text-xs font-semibold px-3 py-1 rounded-full mb-4">
            300 DPI · No Watermarks
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            Instant Indian Passport &amp;<br />PAN Card Photos
          </h1>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
            Upload a selfie. AI adds a white background, crops to the exact size and meets the file-size limit.
            Download for <strong className="text-white">free</strong>. Print at any cyber cafe.
          </p>
          <Link
            href="/editor"
            className="inline-block bg-white text-blue-800 hover:bg-blue-50 font-bold px-8 py-4 rounded-xl text-lg shadow-lg transition-colors"
          >
            Upload Your Selfie — Free
          </Link>
          <p className="text-blue-300 text-sm mt-4">Includes single photo &amp; A4 print sheet</p>
        </div>
      </section>

      {/* DOC TYPES (GROUPED COMPACT LISTS) */}
      <section className="py-14 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl font-bold text-center">Supported Document Types</h2>
          {DOC_GROUPS.map((group) => (
            <div key={group.title} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 px-1">{group.title}</h3>
              <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 grid grid-cols-1 md:grid-cols-2 md:divide-y-0">
                {group.items.map((d) => (
                  <Link
                    key={d.name}
                    href={`/editor?type=${encodeURIComponent(d.name)}`}
                    className="flex items-center justify-between px-4 py-3 hover:bg-blue-50/50 transition-colors border-b border-gray-100 md:odd:border-r group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl shrink-0">{d.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-800 group-hover:text-blue-700 truncate">{d.name}</div>
                        <div className="text-xs text-gray-500">{d.size} · {d.bg}</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-blue-700 shrink-0 ml-3">Select →</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-14 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 text-2xl flex items-center justify-center mx-auto mb-3">
                  {s.icon}
                </div>
                <div className="text-xs font-bold text-blue-600 mb-1">STEP {s.step}</div>
                <div className="font-semibold mb-1">{s.title}</div>
                <div className="text-sm text-gray-500">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES (BORDERLESS GRID) */}
      <section className="py-14 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Why PhotoReady India?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-7">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <span className="text-2xl shrink-0">{f.icon}</span>
                <div>
                  <div className="font-semibold text-gray-900 mb-1">{f.title}</div>
                  <div className="text-sm text-gray-500">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREE BANNER */}
      <section className="py-14 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Free, Private, Ready to Print</h2>
          <p className="text-gray-500 mb-6">No sign-up or payment required. Download your single photo and A4 or 4×6 print sheet right away.</p>
          <Link href="/editor" className="inline-block bg-blue-700 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-800 transition-colors">
            Make Your Photo Now →
          </Link>
        </div>
      </section>

      {/* CYBER CAFE CTA */}
      <section className="py-12 px-6 bg-blue-700 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">Running a Cyber Cafe? 💻</h2>
          <p className="text-blue-200 mb-6">
            Offer passport photo service to your customers. No equipment needed.
            Reseller dashboard with bulk pricing available.
          </p>
          <a href="mailto:hello@photoreadyindia.com"
            className="inline-block bg-white text-blue-800 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors">
            Contact for Reseller Pricing
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 py-8 px-6 text-center text-sm text-gray-400 space-y-3">
        <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500">
          <Link href="/about" className="hover:text-blue-700">About Us</Link>
          <Link href="/contact" className="hover:text-blue-700">Contact Us</Link>
          <Link href="/privacy-policy" className="hover:text-blue-700">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-blue-700">Terms of Service</Link>
          <Link href="/cookies" className="hover:text-blue-700">Cookie Policy</Link>
          <Link href="/disclaimer" className="hover:text-blue-700">Disclaimer</Link>
          <Link href="/blog" className="hover:text-blue-700">Guides</Link>
          <Link href="/tools" className="hover:text-blue-700">PDF &amp; Doc Tools</Link>
          <ResetConsentButton />
        </div>
        <p>© 2026 PhotoReady India · Photos never stored · Made in India 🇮🇳</p>
      </footer>
    </main>
  );
}

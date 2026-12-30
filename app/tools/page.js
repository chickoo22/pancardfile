import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

const PHOTO_TOOLS = [
  {
    href: "/editor",
    icon: "📷",
    title: "Passport, PAN, Visa & Signature Maker",
    desc: "On-device AI background removal, 300 DPI crop, Name & Date stamp, and A4 + 4×6 print sheets.",
    badge: "On-device AI",
  },
  {
    href: "/tools/form-bundle",
    icon: "📦",
    title: "Form Ready Bundle (Photo + Signature)",
    desc: "Create both your exam photo and signature on one screen and download them together in a single ZIP.",
    badge: "1-Click Bundle",
  },
  {
    href: "/tools/image-resizer",
    icon: "📐",
    title: "Document & Certificate Image Resizer",
    desc: "Resize marksheets, caste/income certificates, or thumb impressions to exact KB & pixel limits.",
    badge: "EXIF Stripped",
  },
];

const PDF_TOOLS = [
  {
    href: "/tools/image-to-pdf",
    icon: "🪪",
    title: "Image to PDF Merger (Front + Back)",
    desc: "Combine Aadhaar, Voter ID, or marksheet photos into one PDF compressed under 100KB–1MB.",
    badge: "Browser-Only",
  },
  {
    href: "/tools/pdf-compressor",
    icon: "🗜️",
    title: "PDF Size Compressor",
    desc: "Shrink large PDFs to fit 100KB, 200KB, or 300KB portal limits without uploading to any server.",
    badge: "Browser-Only",
  },
  {
    href: "/tools/pdf-to-jpg",
    icon: "🖼️",
    title: "PDF to JPG Converter",
    desc: "Convert PDF marksheets or certificates into crisp JPG images (or ZIP) right in your browser.",
    badge: "Browser-Only",
  },
  {
    href: "/tools/pdf-merge",
    icon: "🔗",
    title: "PDF Merger (Combine PDFs)",
    desc: "Combine 10th/12th marksheets or multiple certificates into one PDF without uploading.",
    badge: "Browser-Only",
  },
  {
    href: "/tools/organize-pdf",
    icon: "📑",
    title: "Organize, Split, Rotate & Extract PDF",
    desc: "Rearrange, rotate, delete, or split PDF pages into individual files in one visual workspace.",
    badge: "Browser-Only",
  },
  {
    href: "/tools/unlock-pdf",
    icon: "🔓",
    title: "Unlock Authorized PDF (e-Aadhaar / Bank)",
    desc: "Remove password protection from your own e-Aadhaar or bank statement locally in your browser.",
    badge: "Browser-Only",
  },
];

function ToolSection({ heading, tools }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 px-1">{heading}</h2>
      <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-blue-50/40 transition-colors group"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="text-2xl shrink-0 mt-0.5">{tool.icon}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-900 group-hover:text-blue-700">{tool.title}</span>
                  <span className="text-[11px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                    {tool.badge}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{tool.desc}</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-blue-700 shrink-0">Open →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function ToolsHubPage() {
  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India Document Toolkit",
      description: "Free browser-only PDF and document photo tools for Indian government forms.",
      path: "/tools",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
    ]),
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd data={schemas} />
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-blue-700 font-bold text-lg">📷 PhotoReady India</Link>
        <Link href="/editor" className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold">
          Make Photo →
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Government Form Document Toolkit</h1>
          <p className="text-gray-500 text-sm">
            Everything needed for Passport, PAN, UPSC, SSC, NEET, and Visa portals — private, free, and zero data stored.
          </p>
        </div>

        <ToolSection heading="Photo & Form Kits" tools={PHOTO_TOOLS} />
        <ToolSection heading="PDF & Document Utilities" tools={PDF_TOOLS} />
      </div>
    </main>
  );
}

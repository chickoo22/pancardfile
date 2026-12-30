import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

const TOOLS = [
  {
    href: "/editor",
    icon: "📷",
    title: "Passport, PAN, Visa & Signature Maker",
    desc: "AI white/grey/blue background removal, 300 DPI crop, Name & Date stamp, and A4 + 4×6 print sheets.",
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
    href: "/tools/image-to-pdf",
    icon: "🪪",
    title: "Image to PDF Merger (Front + Back)",
    desc: "Combine Aadhaar, Voter ID, or marksheet photos into one PDF compressed under 100KB–1MB.",
    badge: "100% Browser-Only",
  },
  {
    href: "/tools/pdf-compressor",
    icon: "🗜️",
    title: "PDF Size Compressor",
    desc: "Shrink large PDFs to fit 100KB, 200KB, or 300KB portal limits without uploading to any server.",
    badge: "100% Browser-Only",
  },
  {
    href: "/tools/image-resizer",
    icon: "📐",
    title: "Document & Certificate Image Resizer",
    desc: "Resize marksheets, caste/income certificates, or thumb impressions to exact KB & pixel limits.",
    badge: "EXIF Stripped",
  },
  {
    href: "/tools/pdf-to-jpg",
    icon: "🖼️",
    title: "PDF to JPG Converter",
    desc: "Convert PDF marksheets or certificates into crisp JPG images (or ZIP) right in your browser.",
    badge: "100% Browser-Only",
  },
  {
    href: "/tools/pdf-merge",
    icon: "🔗",
    title: "PDF Merger (Combine PDFs)",
    desc: "Combine 10th/12th marksheets or multiple certificates into one PDF without uploading.",
    badge: "100% Browser-Only",
  },
  {
    href: "/tools/organize-pdf",
    icon: "📑",
    title: "Organize, Split, Rotate & Extract PDF",
    desc: "Rearrange, rotate, delete, or split PDF pages into individual files in one visual workspace.",
    badge: "100% Browser-Only",
  },
  {
    href: "/tools/unlock-pdf",
    icon: "🔓",
    title: "Unlock Authorized PDF (e-Aadhaar / Bank)",
    desc: "Remove password protection from your own e-Aadhaar or bank statement locally in your browser.",
    badge: "100% Browser-Only",
  },
];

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

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2">Government Form Document Toolkit</h1>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Everything needed for Indian Passport, PAN, UPSC, SSC, NEET, and Visa portals — private, free, and zero data stored.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="bg-white border border-gray-200 hover:border-blue-400 rounded-xl p-6 transition-all hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">{tool.icon}</span>
                  <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                    {tool.badge}
                  </span>
                </div>
                <h2 className="font-bold text-lg text-gray-900 mb-1">{tool.title}</h2>
                <p className="text-sm text-gray-500">{tool.desc}</p>
              </div>
              <div className="mt-4 text-sm font-semibold text-blue-700">Open Tool →</div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

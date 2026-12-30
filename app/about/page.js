import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SubpageNav from "@/components/SubpageNav";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "About Us | PhotoReady India",
  description:
    "About PhotoReady India: a free, privacy-first photo, signature, and PDF toolkit built for Indian students, applicants, and cyber cafes.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
      <SubpageNav current="info" extraLink={{ href: "/editor", label: "Make Photo →" }} />

      <article className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 space-y-5 text-sm text-gray-700 leading-relaxed">
          <h1 className="text-2xl font-bold text-gray-900">About PhotoReady India</h1>
          <p>
            Applying for an Indian Passport, PAN card, visa, or competitive exam often turns into an hour-long
            struggle with strict KB limits, pixel dimensions, background colors, and locked e-Aadhaar PDFs.
          </p>
          <p>
            PhotoReady India solves that in one clean, free toolkit built for Indian applicants and cyber cafes:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>On-device AI background removal so your selfie never leaves your device for cutouts.</li>
            <li>Exact presets for Passport, NSDL &amp; UTI PAN, US/UK/Schengen Visas, UPSC, SSC, NEET, IBPS, GATE, and custom state exams.</li>
            <li>Print-ready A4 (8 photos) and 4×6 studio sheets at 300 DPI.</li>
            <li>Browser-only PDF tools (Merge, Compress, Unlock, Split, Rotate, PDF to JPG, Image to PDF).</li>
            <li>Zero watermarks, zero sign-up, and zero stored user files.</li>
          </ul>
          <div className="pt-2">
            <Link
              href="/editor"
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-lg"
            >
              Try the Photo Editor →
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}

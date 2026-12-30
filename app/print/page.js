import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildHowToSchema } from "@/lib/schema";

const PRINT_STEPS = [
  {
    step: "1",
    title: "Download the A4 Print Layout",
    desc: "Download the \"A4 Print Layout\" file from the editor. This has 8 photos arranged on a single A4 page.",
  },
  {
    step: "2",
    title: "Transfer to a USB or Email",
    desc: "Save the file to a USB drive, or email it to yourself / the cyber cafe.",
  },
  {
    step: "3",
    title: "Go to any Cyber Cafe or Photo Studio",
    desc: "Open the file and print on A4 photo paper at 100% scale (no scaling/fit to page). Cost: ₹5–15 at most shops.",
  },
  {
    step: "4",
    title: "Cut the photos",
    desc: "Use scissors or a paper cutter to cut along the lines. Each photo will be the exact required size.",
  },
];

export default function PrintPage() {
  const schemas = [
    buildHowToSchema({
      name: "How to print your passport or PAN card photos at a cyber cafe",
      description: "Print your A4 or 4x6 photo sheet at 100% scale without distortion.",
      steps: PRINT_STEPS.map((s) => ({ name: s.title, text: s.desc })),
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Print Guide", path: "/print" },
    ]),
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd data={schemas} />
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-blue-700 font-bold text-lg">📷 PhotoReady India</Link>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-2">🖨️ How to Print Your Photos</h1>
        <p className="text-gray-500 mb-8">Follow these steps to get your photos printed at any cyber cafe or photo studio.</p>

        <div className="space-y-5">
          {PRINT_STEPS.map((s) => (
            <div key={s.step} className="bg-white rounded-xl border border-gray-200 p-6 flex gap-4">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                {s.step}
              </div>
              <div>
                <div className="font-semibold mb-1">{s.title}</div>
                <div className="text-sm text-gray-500">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800">
          <strong>💡 Pro tip:</strong> When printing, always select <strong>&ldquo;Actual size&rdquo; / &ldquo;100%&rdquo;</strong> in the print dialog.
          Never select &ldquo;Fit to page&rdquo; — this will change the dimensions and your photos may be rejected.
        </div>

        <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-5 text-sm text-green-800">
          <strong>✅ Accepted at:</strong> Passport Seva Kendra, Regional Passport Office,
          PAN card application centers, Visa application centers,
          Government offices and banks.
        </div>

        <div className="mt-8 text-center">
          <Link href="/editor" className="inline-block bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors">
            ← Make Another Photo
          </Link>
        </div>
      </div>
    </main>
  );
}

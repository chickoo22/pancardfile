import JsonLd from "@/components/JsonLd";
import PrintClient from "@/components/PrintClient";
import { buildBreadcrumbSchema, buildHowToSchema } from "@/lib/schema";

export const metadata = {
  title: "How to Print Passport & PAN Photos on A4 / 4×6 | PhotoReady India",
  description:
    "Step-by-step guide to printing your A4 or 4×6 passport and PAN card photo sheet at 100% actual size at any cyber cafe or photo studio.",
  alternates: { canonical: "/print" },
};

const PRINT_STEPS = [
  {
    name: "Download the A4 Print Layout",
    text: "Download the \"A4 Print Layout\" file from the editor. This has 8 photos arranged on a single A4 page.",
  },
  {
    name: "Transfer to a USB or Email",
    text: "Save the file to a USB drive, or email it to yourself / the cyber cafe.",
  },
  {
    name: "Go to any Cyber Cafe or Photo Studio",
    text: "Open the file and print on A4 photo paper at 100% scale (no scaling/fit to page). Cost: ₹5–15 at most shops.",
  },
  {
    name: "Cut the photos",
    text: "Use scissors or a paper cutter to cut along the lines. Each photo will be the exact required size.",
  },
];

export default function PrintPage() {
  const schemas = [
    buildHowToSchema({
      name: "How to print your passport or PAN card photos at a cyber cafe",
      description: "Print your A4 or 4x6 photo sheet at 100% scale without distortion.",
      steps: PRINT_STEPS,
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Print Guide", path: "/print" },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <PrintClient />
    </>
  );
}

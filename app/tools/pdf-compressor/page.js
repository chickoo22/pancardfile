import Client from "./Client";

export const metadata = {
  title: "PDF Size Compressor (100KB / 200KB / 300KB) Free | PhotoReady India",
  description:
    "Compress Aadhaar, PAN, Passport, and marksheet PDFs under 100KB, 200KB, or 300KB directly in your browser without uploading.",
  alternates: { canonical: "/tools/pdf-compressor" },
  openGraph: {
    title: "PDF Size Compressor (100KB / 200KB / 300KB) | PhotoReady India",
    description:
      "Shrink PDFs to Indian government portal limits locally in your browser — zero server uploads.",
    url: "/tools/pdf-compressor",
  },
};

export default function Page() {
  return <Client />;
}

import Client from "./Client";

export const metadata = {
  title: "Image to PDF Merger (Front + Back, Under 300KB) | PhotoReady India",
  description:
    "Combine Aadhaar, Voter ID, or marksheet JPG/PNG scans into one compressed A4 PDF under 100KB, 200KB, or 300KB locally in your browser.",
  alternates: { canonical: "/tools/image-to-pdf" },
  openGraph: {
    title: "Image to PDF Merger (Front + Back) | PhotoReady India",
    description:
      "Merge scanned IDs and certificates into a single portal-ready PDF under your target KB limit — 100% browser-only.",
    url: "/tools/image-to-pdf",
  },
};

export default function Page() {
  return <Client />;
}

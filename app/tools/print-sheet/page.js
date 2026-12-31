import Client from "./Client";

export const metadata = {
  title: "4×6 & A4 Passport Photo Print Sheet Maker Free | PhotoReady India",
  description:
    "Upload any ready passport, PAN, or visa photo and generate an instant 300 DPI A4 (8 copies) or 4×6 inch (4/6 copies) printable sheet as JPG or PDF.",
  alternates: { canonical: "/tools/print-sheet" },
  openGraph: {
    title: "4×6 & A4 Passport Photo Print Sheet Maker | PhotoReady India",
    description:
      "Pack multiple copies of your ready passport or visa photo onto an A4 or 4×6 print sheet in your browser.",
    url: "/tools/print-sheet",
  },
};

export default function Page() {
  return <Client />;
}

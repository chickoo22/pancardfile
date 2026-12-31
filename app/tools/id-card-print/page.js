import Client from "./Client";

export const metadata = {
  title: "ID Card Front & Back Print Sheet (A4) Free | PhotoReady India",
  description:
    "Place the front and back of Aadhaar, PAN, Voter ID, or Driving Licence side-by-side on one printable 300 DPI A4 sheet (JPG or PDF) in your browser.",
  alternates: { canonical: "/tools/id-card-print" },
  openGraph: {
    title: "ID Card Front & Back Print Sheet (A4) | PhotoReady India",
    description:
      "Arrange Aadhaar, PAN, or Voter ID front and back on a single A4 sheet for crisp cyber cafe printing — 100% browser-only.",
    url: "/tools/id-card-print",
  },
};

export default function Page() {
  return <Client />;
}

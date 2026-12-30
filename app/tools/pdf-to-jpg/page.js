import Client from "./Client";

export const metadata = {
  title: "PDF to JPG Converter (150–300 DPI, Free) | PhotoReady India",
  description:
    "Convert PDF marksheets and certificates into crisp JPG images or a ZIP archive directly in your browser with zero uploads.",
  alternates: { canonical: "/tools/pdf-to-jpg" },
  openGraph: {
    title: "PDF to JPG Converter Free | PhotoReady India",
    description:
      "Render PDF pages to 150, 200, or 300 DPI JPG images locally in your browser.",
    url: "/tools/pdf-to-jpg",
  },
};

export default function Page() {
  return <Client />;
}

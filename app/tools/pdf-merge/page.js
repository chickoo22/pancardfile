import Client from "./Client";

export const metadata = {
  title: "Merge PDF Files Online Free (Browser-Only) | PhotoReady India",
  description:
    "Combine multiple PDFs such as 10th/12th marksheets, Aadhaar, and certificates into one PDF locally in your browser.",
  alternates: { canonical: "/tools/pdf-merge" },
  openGraph: {
    title: "Merge PDF Files Online Free | PhotoReady India",
    description:
      "Combine multiple PDFs in the exact order you need without uploading documents to any server.",
    url: "/tools/pdf-merge",
  },
};

export default function Page() {
  return <Client />;
}

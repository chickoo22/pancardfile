import Client from "./Client";

export const metadata = {
  title: "Document & Certificate Image Resizer (20KB–500KB) | PhotoReady India",
  description:
    "Resize marksheets, caste/income certificates, thumb impressions, and handwritten declarations to exact KB and pixel limits with EXIF stripped.",
  alternates: { canonical: "/tools/image-resizer" },
  openGraph: {
    title: "Document & Certificate Image Resizer | PhotoReady India",
    description:
      "Compress JPG, PNG, and WEBP document scans under 20KB, 50KB, 100KB, 200KB, or 300KB with EXIF metadata removed.",
    url: "/tools/image-resizer",
  },
};

export default function Page() {
  return <Client />;
}

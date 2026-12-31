import Client from "./Client";

export const metadata = {
  title: "Passport & Exam Photo Compliance Checker Free | PhotoReady India",
  description:
    "Check if your existing photo passes PAN, Passport, SSC, UPSC, NEET, or Visa rules: file size KB, pixel dimensions, lighting, sharpness, and face centering.",
  alternates: { canonical: "/tools/photo-checker" },
  openGraph: {
    title: "Passport & Exam Photo Compliance Checker | PhotoReady India",
    description:
      "Instant pass/fail check for PAN, Passport, SSC, UPSC, and Visa photos directly in your browser.",
    url: "/tools/photo-checker",
  },
};

export default function Page() {
  return <Client />;
}

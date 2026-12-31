import Client from "./Client";

export const metadata = {
  title: "CGPA & SGPA to Percentage Converter (CBSE, AICTE, VTU, Mumbai) | PhotoReady India",
  description:
    "Convert CGPA or semester SGPAs into exact percentage for SSC, UPSC, GATE, PSU, and job application forms using official Indian university formulas.",
  alternates: { canonical: "/tools/cgpa-to-percentage" },
  openGraph: {
    title: "CGPA & SGPA to Percentage Converter | PhotoReady India",
    description:
      "Convert CGPA or SGPA to percentage with CBSE (×9.5), AICTE, VTU, and Mumbai University formulas.",
    url: "/tools/cgpa-to-percentage",
  },
};

export default function Page() {
  return <Client />;
}

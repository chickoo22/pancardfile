import Client from "./Client";

export const metadata = {
  title: "Govt Exam Age Calculator (UPSC, SSC, IBPS, NEET) | PhotoReady India",
  description:
    "Calculate your exact age in Years, Months, and Days as of any exam cutoff date. Check UPSC, SSC CGL, IBPS, and NEET eligibility with OBC/SC/ST relaxation.",
  alternates: { canonical: "/tools/exam-age-calculator" },
  openGraph: {
    title: "Govt Exam Age Calculator | PhotoReady India",
    description:
      "Exact age on cutoff date in years, months, and days with category age-relaxation check for Indian government exams.",
    url: "/tools/exam-age-calculator",
  },
};

export default function Page() {
  return <Client />;
}

import Client from "./Client";

export const metadata = {
  title: "Form Ready Photo & Signature Bundle (ZIP) | PhotoReady India",
  description:
    "Create both your UPSC, SSC, NTA, IBPS, GATE, or NSDL PAN photo and signature on one screen and download them together in a single ZIP.",
  alternates: { canonical: "/tools/form-bundle" },
  openGraph: {
    title: "Form Ready Photo & Signature Bundle (ZIP) | PhotoReady India",
    description:
      "Generate exam photo and signature side by side with exact KB and pixel limits, then download both in one ZIP.",
    url: "/tools/form-bundle",
  },
};

export default function Page() {
  return <Client />;
}

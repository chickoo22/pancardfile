import Client from "./Client";

export const metadata = {
  title: "Unlock e-Aadhaar & e-PAN PDF Online Free | PhotoReady India",
  description:
    "Remove password protection from your authorized e-Aadhaar, e-PAN, or bank statement PDF locally in your browser before uploading to portals.",
  alternates: { canonical: "/tools/unlock-pdf" },
  openGraph: {
    title: "Unlock Authorized PDF (e-Aadhaar / e-PAN) | PhotoReady India",
    description:
      "Unlock password-protected e-Aadhaar and e-PAN PDFs locally in your browser — neither your PDF nor password leaves your device.",
    url: "/tools/unlock-pdf",
  },
};

export default function Page() {
  return <Client />;
}

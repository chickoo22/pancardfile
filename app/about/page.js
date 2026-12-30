import JsonLd from "@/components/JsonLd";
import AboutClient from "@/components/AboutClient";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "About Us | PhotoReady India",
  description:
    "About PhotoReady India: a free, privacy-first photo, signature, and PDF toolkit built for Indian students, applicants, and cyber cafes.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
      <AboutClient />
    </>
  );
}

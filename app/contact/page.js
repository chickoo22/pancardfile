import JsonLd from "@/components/JsonLd";
import ContactClient from "@/components/ContactClient";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "Contact Us | PhotoReady India",
  description:
    "Contact PhotoReady India for support, exam specification requests, cyber cafe inquiries, or privacy questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />
      <ContactClient />
    </>
  );
}

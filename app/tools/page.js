import JsonLd from "@/components/JsonLd";
import ToolsHubClient from "@/components/ToolsHubClient";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

export const metadata = {
  title: "All Free Photo, PDF & Document Tools | PhotoReady India",
  description:
    "Passport photo maker, Form Ready Photo+Signature bundle, Image to PDF, PDF Compressor (100KB/200KB/300KB), PDF to JPG, Merge PDF, Organize PDF, and Unlock PDF.",
  alternates: { canonical: "/tools" },
};

export default function ToolsHubPage() {
  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India Document Toolkit",
      description: "Free browser-only PDF and document photo tools for Indian government forms.",
      path: "/tools",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <ToolsHubClient />
    </>
  );
}

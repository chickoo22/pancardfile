import { BG_COLORS, DOC_SPECS } from "@/lib/doc-specs";
import { SEO_PAGES } from "@/lib/seo-pages";
import JsonLd from "@/components/JsonLd";
import HomeClient from "@/components/HomeClient";
import {
  buildHowToSchema,
  buildOrganizationSchema,
  buildWebAppSchema,
  buildWebSiteSchema,
} from "@/lib/schema";

const DOC_TYPE_TO_SLUG = Object.fromEntries(
  Object.entries(SEO_PAGES).map(([slug, page]) => [page.docType, slug])
);

export const metadata = {
  title: "PhotoReady India – Instant Passport, PAN, Exam & Visa Photos",
  description:
    "Free Indian Passport, NSDL/UTI PAN Card, UPSC, SSC, NEET, and Visa photo maker with on-device AI background removal, 300 DPI crop, and A4 print sheets.",
  alternates: { canonical: "/" },
};

const DOC_GROUPS = [
  {
    title: "Indian IDs & Exams",
    filter: (name, spec) =>
      !spec.isSignature &&
      !spec.isCustom &&
      !name.includes("US ") &&
      !name.includes("UK ") &&
      !name.includes("Canada") &&
      !name.includes("Schengen") &&
      !name.includes("IELTS") &&
      !name.includes("USMLE") &&
      !name.includes("SAT"),
  },
  {
    title: "US, UK, Canada & International",
    filter: (name) =>
      name.includes("US ") ||
      name.includes("UK ") ||
      name.includes("Canada") ||
      name.includes("Schengen") ||
      name.includes("IELTS") ||
      name.includes("USMLE") ||
      name.includes("SAT"),
  },
  {
    title: "Signatures & Custom Size",
    filter: (_name, spec) => Boolean(spec.isSignature || spec.isCustom),
  },
].map((group) => ({
  title: group.title,
  items: Object.entries(DOC_SPECS)
    .filter(([name, spec]) => group.filter(name, spec))
    .map(([name, spec]) => ({
      name,
      size: spec.pxW ? `${spec.pxW}×${spec.pxH} px` : `${spec.w}×${spec.h} ${spec.unit}`,
      bg: BG_COLORS[spec.defaultBg]?.label || "Pure White",
      icon: spec.icon,
      seoSlug: DOC_TYPE_TO_SLUG[name] || null,
    })),
}));

const STEPS_SCHEMA = [
  { name: "Upload Selfie", text: "Take a clear photo with your phone or upload from gallery. No studio needed." },
  { name: "AI Processes It", text: "We remove the background, add a white one, crop to the exact size and compress to the document's file-size limit." },
  { name: "Check Preview", text: "Verify your photo looks centered and clear against the plain white background." },
  { name: "Download & Print", text: "Download both the single photo and A4 print sheet for free. Print at any cyber cafe." },
];

export default function Home() {
  const schemas = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
    buildWebAppSchema({
      name: "PhotoReady India",
      description:
        "Free Indian Passport, PAN Card, Visa, and Exam photo & PDF toolkit with on-device AI background removal.",
      path: "/",
    }),
    buildHowToSchema({
      name: "How to make an Indian Passport or PAN Card photo online",
      description: "Create a compliant passport, PAN, or exam photo in 4 steps.",
      steps: STEPS_SCHEMA,
    }),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <HomeClient docGroups={DOC_GROUPS} />
    </>
  );
}

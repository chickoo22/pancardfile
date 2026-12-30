import { Suspense } from "react";
import PhotoEditor from "@/components/PhotoEditor";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

export default function EditorPage() {
  const schemas = [
    buildWebAppSchema({
      name: "PhotoReady India Photo & Signature Editor",
      description:
        "Free Indian Passport, PAN, Visa, and Exam photo & signature maker with on-device AI background removal.",
      path: "/editor",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Editor", path: "/editor" },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <Suspense
        fallback={
          <div className="min-h-screen bg-gray-50 flex items-center justify-center text-sm text-gray-500">
            Loading editor…
          </div>
        }
      >
        <PhotoEditor />
      </Suspense>
    </>
  );
}

"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { parseJsonResponse, shrinkBlobForUpload } from "@/lib/client-upload";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";
import ToolGuideSection from "@/components/ToolGuideSection";
import ShareResultActions from "@/components/ShareResultActions";

const HOW_TO_STEPS = [
  { name: "Pick a target KB limit", text: "Select 20 KB, 50 KB, 100 KB, 200 KB, 300 KB, or 500 KB, or type any number between 10 and 5000 KB." },
  { name: "Set optional pixel dimensions", text: "Leave width and height blank to keep aspect ratio, or enter exact pixels and tick Force exact dimensions." },
  { name: "Upload and download", text: "Upload your JPG, PNG, or WEBP document and download the compressed JPG with EXIF metadata stripped." },
];

const PORTAL_LIMITS = [
  { label: "Left thumb impression (IBPS / SSC)", value: "20–50 KB · JPG" },
  { label: "Handwritten declaration (IBPS)", value: "50–100 KB · 800×400 px" },
  { label: "Caste / EWS / Income certificate (JPG)", value: "100–300 KB · JPG" },
  { label: "10th / 12th marksheet scan (JPG)", value: "100–500 KB · JPG" },
];

const FAQS = [
  { q: "Will text on my marksheet remain readable after compressing to 100 KB?", a: "Yes. The resizer lowers JPEG quality in small steps until the file fits under your KB limit, keeping text sharper than aggressive downscaling." },
  { q: "When should I check 'Force exact dimensions'?", a: "Only when a form rejects anything other than exact width and height in pixels, such as a 800×400 px handwritten declaration. Leave it unchecked for certificates so nothing gets stretched." },
  { q: "Does it remove GPS and camera EXIF data?", a: "Yes. Every output JPG is re-encoded with EXIF, GPS, and camera metadata stripped." },
];

const KB_PRESETS = [20, 50, 100, 200, 300, 500];

export default function ImageResizerPage() {
  const { pick } = useLang();
  const [maxKb, setMaxKb] = useState(100);
  const [maxWidth, setMaxWidth] = useState("");
  const [maxHeight, setMaxHeight] = useState("");
  const [exactDimensions, setExactDimensions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please upload a valid image (JPG, PNG, WEBP).");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const upload = await shrinkBlobForUpload(file, 2200);
      const form = new FormData();
      form.append("image", upload, "document.webp");
      form.append("maxKb", String(maxKb));
      if (maxWidth) form.append("maxWidth", maxWidth);
      if (maxHeight) form.append("maxHeight", maxHeight);
      form.append("exactDimensions", String(exactDimensions));

      const res = await fetch("/api/resize-image", { method: "POST", body: form });
      const data = await parseJsonResponse(res);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Document & Certificate Image Resizer",
            description: "Resize marksheets and certificates to exact KB and pixel limits with EXIF stripped.",
            path: "/tools/image-resizer",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Image Resizer", path: "/tools/image-resizer" },
          ]),
          buildHowToSchema({
            name: "How to resize a certificate or marksheet image to an exact KB limit",
            description: "Compress document images under portal KB limits with EXIF stripped.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Image Resizer", "इमेज रीसाइज़र", "इमेज रीसाइझर")} />
        <div>
          <h1 className="text-2xl font-bold mb-1">
            📐 {pick("Document & Certificate Image Resizer", "डॉक्यूमेंट और सर्टिफिकेट इमेज रीसाइज़र", "कागदपत्र आणि प्रमाणपत्र इमेज रीसाइझर")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Compress marksheets, caste/income certificates, or thumb impressions to exact KB limits. All EXIF/GPS metadata is stripped automatically.",
              "मार्कशीट, जाति/आय प्रमाणपत्र या अंगूठे के निशान को सटीक KB सीमा में कंप्रेस करें। EXIF/GPS डेटा अपने आप हट जाता है।",
              "मार्कशीट, जात/उत्पन्न प्रमाणपत्र किंवा अंगठ्याचा ठसा अचूक KB मर्यादेत कॉम्प्रेस करा. EXIF/GPS डेटा आपोआप काढला जातो."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <div className="text-sm font-semibold mb-2">
              {pick("Target Max File Size (KB)", "अधिकतम फ़ाइल साइज (KB)", "कमाल फाइल साइज (KB)")}
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {KB_PRESETS.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => setMaxKb(kb)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    maxKb === kb
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-white text-gray-700 border-gray-200 hover:border-blue-400"
                  }`}
                >
                  ≤ {kb} KB
                </button>
              ))}
            </div>
            <input
              type="number"
              min={10}
              max={5000}
              value={maxKb}
              onChange={(e) => setMaxKb(Number(e.target.value) || 100)}
              className="w-40 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-gray-600">
              Max Width (px, optional)
              <input
                type="number"
                placeholder="e.g. 1200"
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
              />
            </label>
            <label className="block text-xs font-medium text-gray-600">
              Max Height (px, optional)
              <input
                type="number"
                placeholder="e.g. 1600"
                value={maxHeight}
                onChange={(e) => setMaxHeight(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
              />
            </label>
          </div>

          {maxWidth && maxHeight && (
            <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={exactDimensions}
                onChange={(e) => setExactDimensions(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span>Force exact pixel dimensions (stretch if aspect ratio differs)</span>
            </label>
          )}

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">{loading ? "⚙️" : "📄"}</div>
            <div className="font-semibold text-sm mb-1">
              {loading ? "Resizing & stripping metadata…" : "Click to choose document image"}
            </div>
            <div className="text-xs text-gray-400">JPG, PNG, WEBP · Max 15MB · Never stored</div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 text-center">
            <div className="text-sm font-semibold text-green-700">
              ✅ Ready: {result.sizeKb} KB (limit {result.maxKb} KB) · {result.dimensions.w}×{result.dimensions.h} px
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.imageUrl} alt="Resized document" className="max-h-72 mx-auto rounded-lg border border-gray-200" />
            <a
              href={result.imageUrl}
              download={`resized-document-${result.sizeKb}kb.jpg`}
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
            >
              ⬇ Download Resized JPG ({result.sizeKb} KB)
            </a>
            <ShareResultActions
              fileUrl={result.imageUrl}
              fileName={`resized-document-${result.sizeKb}kb.jpg`}
              mimeType="image/jpeg"
              title="Resized Document JPG"
            />
            <Link
              href="/tools/image-to-pdf"
              className="inline-block text-xs text-blue-700 font-semibold hover:underline"
            >
              Need to combine resized images into one PDF? → Image to PDF
            </Link>
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to resize a document image", "डॉक्यूमेंट इमेज कैसे रीसाइज़ करें", "कागदपत्राची इमेज कशी रीसाइझ करावी")}
          steps={HOW_TO_STEPS}
          notesTitle={pick("Common Indian portal image limits", "भारतीय पोर्टल की सामान्य इमेज सीमाएं", "भारतीय पोर्टलच्या सामान्य इमेज मर्यादा")}
          notes={PORTAL_LIMITS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/image-to-pdf", label: "Image to PDF" },
            { href: "/tools/pdf-to-jpg", label: "PDF to JPG" },
            { href: "/editor", label: "Passport & PAN Photo Editor" },
          ]}
        />
      </div>
    </main>
  );
}

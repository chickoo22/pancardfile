"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { parseJsonResponse, shrinkBlobForUpload } from "@/lib/client-upload";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

const KB_PRESETS = [20, 50, 100, 200, 300, 500];

export default function ImageResizerPage() {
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
        ]}
      />
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-blue-700 font-bold text-lg">📷 PhotoReady India</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/tools" className="text-gray-600 hover:text-blue-700 font-medium">All Tools</Link>
          <Link href="/editor" className="text-blue-700 font-semibold hover:underline">Photo &amp; Signature</Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">📐 Document &amp; Certificate Image Resizer</h1>
          <p className="text-sm text-gray-500">
            Compress marksheets, caste/income certificates, or thumb impressions to exact KB limits. All EXIF/GPS metadata is stripped automatically.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <div className="text-sm font-semibold mb-2">Target Max File Size (KB)</div>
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
          </div>
        )}
      </div>
    </main>
  );
}

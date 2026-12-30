"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { createZipBytes } from "@/lib/zip";
import { parseJsonResponse, shrinkBlobForUpload } from "@/lib/client-upload";
import { LangToggle, useLang } from "@/components/LangProvider";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

const BUNDLE_PRESETS = {
  "UPSC / SSC / NTA": {
    photoType: "UPSC / SSC / NTA Exam",
    sigType: "Signature (UPSC / SSC / IBPS)",
    label: "Photo (35×45 mm, 20–50KB) + Signature (140×60 px, 10–20KB)",
  },
  "IBPS / Banking / RRB": {
    photoType: "IBPS / Banking Exam",
    sigType: "Signature (UPSC / SSC / IBPS)",
    label: "Photo (200×230 px, 20–50KB) + Signature (140×60 px, 10–20KB)",
  },
  "PAN Card (NSDL Digital)": {
    photoType: "PAN Card (NSDL Digital)",
    sigType: "Signature (PAN / General)",
    label: "Photo (213×213 px, 20–50KB) + Signature (300×120 px, 10–50KB)",
  },
  "GATE Exam": {
    photoType: "GATE Exam",
    sigType: "Signature (PAN / General)",
    label: "Photo (35×45 mm, 5–600KB) + Signature (300×120 px, 10–50KB)",
  },
};

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export default function FormBundlePage() {
  const { t } = useLang();
  const [presetKey, setPresetKey] = useState("UPSC / SSC / NTA");
  const [photoResult, setPhotoResult] = useState(null);
  const [sigResult, setSigResult] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [sigBusy, setSigBusy] = useState(false);
  const [error, setError] = useState(null);

  const photoRef = useRef(null);
  const sigRef = useRef(null);
  const preset = BUNDLE_PRESETS[presetKey];

  const handleDownloadZip = () => {
    if (!photoResult?.processedUrl || !sigResult?.processedUrl) return;
    const zipBytes = createZipBytes([
      { name: "photo.jpg", data: dataUrlToBytes(photoResult.processedUrl) },
      { name: "signature.jpg", data: dataUrlToBytes(sigResult.processedUrl) },
    ]);
    const blob = new Blob([zipBytes], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${presetKey.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-bundle.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const processUpload = async (file, docType, withBgRemoval) => {
    let upload = file;
    if (withBgRemoval) {
      try {
        const { removeBackground } = await import("@imgly/background-removal");
        upload = await removeBackground(file, { output: { format: "image/png" } });
      } catch {
        // fall back to original if model fails
      }
    }
    upload = await shrinkBlobForUpload(upload, 1400);
    const form = new FormData();
    form.append("photo", upload, "upload.png");
    form.append("docType", docType);
    const res = await fetch("/api/process-photo", { method: "POST", body: form });
    return parseJsonResponse(res);
  };

  const onPhotoChange = async (file) => {
    if (!file) return;
    setError(null);
    setPhotoBusy(true);
    try {
      const data = await processUpload(file, preset.photoType, true);
      setPhotoResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const onSigChange = async (file) => {
    if (!file) return;
    setError(null);
    setSigBusy(true);
    try {
      const data = await processUpload(file, preset.sigType, false);
      setSigResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSigBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Form Ready Photo & Signature Bundle",
            description: "Create both your exam photo and signature on one screen and download them in a single ZIP.",
            path: "/tools/form-bundle",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Form Bundle", path: "/tools/form-bundle" },
          ]),
        ]}
      />
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-blue-700 font-bold text-lg">{t("brand")}</Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/tools" className="text-gray-600 hover:text-blue-700 font-medium">{t("pdfDocTools")}</Link>
          <Link href="/editor" className="text-blue-700 font-semibold hover:underline">Full Editor</Link>
          <LangToggle />
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">📦 Form Ready Bundle (Photo + Signature)</h1>
          <p className="text-sm text-gray-500">
            Generate both your passport photo and signature on one screen and download them together in a single ZIP.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <label className="block text-sm font-semibold mb-2">Select Exam / Application Form</label>
          <select
            value={presetKey}
            onChange={(e) => {
              setPresetKey(e.target.value);
              setPhotoResult(null);
              setSigResult(null);
            }}
            className="w-full sm:w-96 border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            {Object.keys(BUNDLE_PRESETS).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-2">{preset.label}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* PHOTO CARD */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">1. Passport Photo</h2>
              <span className="text-xs text-gray-400">{preset.photoType}</span>
            </div>
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              disabled={photoBusy}
              className="w-full upload-zone rounded-xl p-6 text-center cursor-pointer"
            >
              <div className="text-3xl mb-2">{photoBusy ? "⚙️" : "📸"}</div>
              <div className="text-sm font-semibold">{photoBusy ? "Processing…" : "Upload Selfie / Photo"}</div>
            </button>
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onPhotoChange(e.target.files[0])}
            />
            {photoResult && (
              <div className="text-center space-y-2 pt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoResult.processedUrl} alt="Processed photo" className="max-h-40 mx-auto rounded border border-gray-200" />
                <div className="text-xs font-medium text-green-700">
                  ✅ {photoResult.sizeKb} KB · {photoResult.dimensions.w}×{photoResult.dimensions.h} px
                </div>
                <a
                  href={photoResult.processedUrl}
                  download="photo.jpg"
                  className="inline-block text-xs text-blue-700 font-semibold hover:underline"
                >
                  Download photo.jpg
                </a>
              </div>
            )}
          </div>

          {/* SIGNATURE CARD */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">2. Signature</h2>
              <span className="text-xs text-gray-400">{preset.sigType}</span>
            </div>
            <button
              type="button"
              onClick={() => sigRef.current?.click()}
              disabled={sigBusy}
              className="w-full upload-zone rounded-xl p-6 text-center cursor-pointer"
            >
              <div className="text-3xl mb-2">{sigBusy ? "⚙️" : "✍️"}</div>
              <div className="text-sm font-semibold">{sigBusy ? "Resizing…" : "Upload Signature Photo"}</div>
            </button>
            <input
              ref={sigRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onSigChange(e.target.files[0])}
            />
            {sigResult && (
              <div className="text-center space-y-2 pt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sigResult.processedUrl} alt="Processed signature" className="max-h-24 mx-auto rounded border border-gray-200" />
                <div className="text-xs font-medium text-green-700">
                  ✅ {sigResult.sizeKb} KB · {sigResult.dimensions.w}×{sigResult.dimensions.h} px
                </div>
                <a
                  href={sigResult.processedUrl}
                  download="signature.jpg"
                  className="inline-block text-xs text-blue-700 font-semibold hover:underline"
                >
                  Download signature.jpg
                </a>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {photoResult?.processedUrl && sigResult?.processedUrl && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center space-y-3">
            <div className="font-bold text-green-800">🎉 Both Photo &amp; Signature are Ready!</div>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-3.5 rounded-xl transition-colors"
            >
              ⬇ Download Form Ready Bundle (.ZIP)
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { PDFDocument } from "pdf-lib";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";
import ToolGuideSection from "@/components/ToolGuideSection";
import ShareResultActions from "@/components/ShareResultActions";

const HOW_TO_STEPS = [
  { name: "Pick a target KB size", text: "Choose 100 KB, 200 KB, 300 KB, 500 KB, or 1 MB depending on your portal limit." },
  { name: "Upload your PDF", text: "Select your PDF (up to 50 MB). Your browser renders and re-packs each page until the file fits under the target size." },
  { name: "Download the compressed PDF", text: "Check the before/after KB size and save the compressed PDF." },
];

const PORTAL_LIMITS = [
  { label: "NSDL / UTI PAN documents", value: "≤ 300 KB" },
  { label: "SSC / UPSC / State PSC PDFs", value: "100–300 KB" },
  { label: "Passport Seva / DigiLocker", value: "≤ 500 KB or 1 MB" },
];

const FAQS = [
  { q: "Does this upload my Aadhaar or marksheet PDF to any server?", a: "No. Compression runs 100% inside your browser using pdf.js and pdf-lib, so private documents never leave your device." },
  { q: "Why did a multi-page PDF stop slightly above 100 KB?", a: "Each page needs enough resolution to keep text legible. If you have 8+ pages and need under 100 KB, remove extra pages in Organize PDF first." },
  { q: "Can I compress a password-protected PDF?", a: "Unlock it first with Unlock PDF, then compress the unlocked file here." },
];

const TARGET_PRESETS = [100, 200, 300, 500, 1024];

export default function PdfCompressorPage() {
  const { pick } = useLang();
  const [targetKb, setTargetKb] = useState(300);
  const [compressing, setCompressing] = useState(false);
  const [status, setStatus] = useState("");
  const [origKb, setOrigKb] = useState(null);
  const [outUrl, setOutUrl] = useState(null);
  const [outKb, setOutKb] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const handlePdf = async (file) => {
    if (!file || file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("PDF exceeds the 50MB browser limit. Please choose a smaller file.");
      return;
    }
    setError(null);
    setOutUrl(null);
    setOrigKb(Math.round(file.size / 1024));
    setCompressing(true);
    setStatus("Loading PDF locally in your browser…");

    try {
      const pdfBytes = new Uint8Array(await file.arrayBuffer());
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const srcPdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
      setPageCount(srcPdf.numPages);

      const targetBytes = targetKb * 1024;
      const attempts = [
        { scale: 1.5, quality: 0.78 },
        { scale: 1.25, quality: 0.62 },
        { scale: 1.0, quality: 0.5 },
        { scale: 0.85, quality: 0.38 },
        { scale: 0.7, quality: 0.28 },
      ];

      let finalBytes = null;
      for (const { scale, quality } of attempts) {
        setStatus(`Compressing ${srcPdf.numPages} page(s) at ${Math.round(quality * 100)}% quality…`);
        const outDoc = await PDFDocument.create();

        for (let pageNum = 1; pageNum <= srcPdf.numPages; pageNum++) {
          const page = await srcPdf.getPage(pageNum);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(viewport.width));
          canvas.height = Math.max(1, Math.round(viewport.height));
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: ctx, viewport }).promise;
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
          const jpgBytes = new Uint8Array(await blob.arrayBuffer());
          const embedded = await outDoc.embedJpg(jpgBytes);

          const baseViewport = page.getViewport({ scale: 1 });
          const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
          outPage.drawImage(embedded, {
            x: 0,
            y: 0,
            width: baseViewport.width,
            height: baseViewport.height,
          });
        }

        finalBytes = await outDoc.save();
        if (finalBytes.length <= targetBytes) break;
      }

      const blob = new Blob([finalBytes], { type: "application/pdf" });
      setOutUrl(URL.createObjectURL(blob));
      setOutKb(Math.round(finalBytes.length / 1024));
    } catch (err) {
      setError(err.message || "Could not compress PDF");
    } finally {
      setCompressing(false);
      setStatus("");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "PDF Size Compressor",
            description: "Compress PDFs under 100 KB, 200 KB, or 300 KB directly in your browser.",
            path: "/tools/pdf-compressor",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "PDF Compressor", path: "/tools/pdf-compressor" },
          ]),
          buildHowToSchema({
            name: "How to compress a PDF under 100 KB, 200 KB, or 300 KB",
            description: "Shrink PDF file size locally in your browser.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("PDF Compressor", "PDF कंप्रेसर", "PDF कॉम्प्रेसर")} />
        <div>
          <h1 className="text-2xl font-bold mb-1">
            🗜️ {pick("PDF Size Compressor", "PDF साइज कंप्रेसर", "PDF साइज कॉम्प्रेसर")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Shrink Aadhaar, Passport, or Marksheet PDFs to fit strict portal limits. Runs 100% in your browser — zero server upload.",
              "आधार, पासपोर्ट या मार्कशीट PDF को सरकारी पोर्टल की सीमा के अनुसार छोटा करें। 100% ब्राउज़र में चलता है।",
              "आधार, पासपोर्ट किंवा मार्कशीट PDF सरकारी पोर्टलच्या मर्यादेनुसार लहान करा. 100% ब्राउझरमध्ये चालते."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <div className="text-sm font-semibold mb-2">Target Max PDF Size</div>
            <div className="flex flex-wrap gap-2">
              {TARGET_PRESETS.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  disabled={compressing}
                  onClick={() => setTargetKb(kb)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    targetKb === kb
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-white text-gray-700 border-gray-200 hover:border-blue-400"
                  }`}
                >
                  ≤ {kb >= 1024 ? "1 MB" : `${kb} KB`}
                </button>
              ))}
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => !compressing && fileRef.current?.click()}
            onKeyDown={(e) => !compressing && (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">{compressing ? "⚙️" : "📑"}</div>
            <div className="font-semibold text-sm mb-1">
              {compressing ? status : "Click to choose a PDF file"}
            </div>
            <div className="text-xs text-gray-400">Processed locally in your browser · Never stored</div>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handlePdf(e.target.files[0])}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {outUrl && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-3">
            <div className={`text-sm font-semibold ${outKb <= targetKb ? "text-green-700" : "text-amber-700"}`}>
              {outKb <= targetKb ? "✅" : "⚠️"} Compressed ({pageCount} pages): {origKb} KB → {outKb} KB (Target ≤ {targetKb} KB)
            </div>
            <a
              href={outUrl}
              download={`compressed-${outKb}kb.pdf`}
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
            >
              ⬇ Download Compressed PDF ({outKb} KB)
            </a>
            <ShareResultActions
              fileUrl={outUrl}
              fileName={`compressed-${outKb}kb.pdf`}
              mimeType="application/pdf"
              title="Compressed PDF"
            />
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to compress a PDF", "PDF साइज कम कैसे करें", "PDF साइज कमी कशी करावी")}
          steps={HOW_TO_STEPS}
          notesTitle={pick("Common Indian portal PDF limits", "भारतीय पोर्टल की सामान्य PDF सीमाएं", "भारतीय पोर्टलच्या सामान्य PDF मर्यादा")}
          notes={PORTAL_LIMITS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/organize-pdf", label: "Organize / Split PDF" },
            { href: "/tools/pdf-merge", label: "Merge PDF" },
            { href: "/tools/unlock-pdf", label: "Unlock PDF" },
          ]}
        />
      </div>
    </main>
  );
}

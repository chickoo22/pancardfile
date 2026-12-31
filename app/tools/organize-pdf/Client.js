"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { PDFDocument, degrees } from "pdf-lib";
import { createZipBytes } from "@/lib/zip";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";
import ToolGuideSection from "@/components/ToolGuideSection";
import ShareResultActions from "@/components/ShareResultActions";

const HOW_TO_STEPS = [
  { name: "Open your PDF", text: "Select any PDF up to 50 MB. Page thumbnails render locally in your browser." },
  { name: "Select, reorder, or rotate pages", text: "Click pages to include or exclude them, type ranges like 1-3, 5, rotate sideways pages by 90°, or move pages left and right." },
  { name: "Download or split", text: "Export the selected pages as one new PDF, or download each selected page as a separate PDF inside a ZIP." },
];

const FAQS = [
  { q: "How do I delete unwanted blank pages from a PDF?", a: "Click a page card to uncheck it (only checked pages are exported), then click Download Organized PDF." },
  { q: "How do I extract each page into its own PDF file?", a: "Check the pages you want and click Split Into Separate PDFs (.ZIP). Each page becomes its own PDF inside the ZIP." },
  { q: "Why did my password-protected PDF fail to load?", a: "Encrypted PDFs like e-Aadhaar must be unlocked first. Use Unlock PDF, then open the unlocked file here." },
];

function parsePageRanges(input, totalPages) {
  const selected = new Set();
  for (const part of input.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes("-")) {
      const [aStr, bStr] = trimmed.split("-");
      const a = Math.max(1, parseInt(aStr, 10));
      const b = Math.min(totalPages, parseInt(bStr, 10));
      if (Number.isFinite(a) && Number.isFinite(b) && a <= b) {
        for (let i = a; i <= b; i++) selected.add(i);
      }
    } else {
      const n = parseInt(trimmed, 10);
      if (Number.isFinite(n) && n >= 1 && n <= totalPages) selected.add(n);
    }
  }
  return selected;
}

export default function OrganizePdfPage() {
  const { pick } = useLang();
  const [srcBytes, setSrcBytes] = useState(null);
  const [fileName, setFileName] = useState("");
  const [pages, setPages] = useState([]); // { origIndex, pageNum, thumbUrl, rotation, selected }
  const [rangeText, setRangeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [outUrl, setOutUrl] = useState(null);
  const [outKb, setOutKb] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const handleFile = async (file) => {
    if (!file || file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("PDF exceeds the 50MB browser limit.");
      return;
    }

    setError(null);
    setOutUrl(null);
    setPages([]);
    setLoading(true);
    setFileName(file.name);

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const srcPdf = await pdfjsLib.getDocument({ data: bytes.slice() }).promise;
      const loaded = [];

      for (let pageNum = 1; pageNum <= srcPdf.numPages; pageNum++) {
        const page = await srcPdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 0.45 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;

        loaded.push({
          origIndex: pageNum - 1,
          pageNum,
          thumbUrl: canvas.toDataURL("image/jpeg", 0.75),
          rotation: 0,
          selected: true,
        });
      }

      setSrcBytes(bytes);
      setPages(loaded);
    } catch (err) {
      setError(err.message || "Could not read PDF. If it is password-protected, use Unlock PDF first.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (origIndex) => {
    setPages((prev) =>
      prev.map((p) => (p.origIndex === origIndex ? { ...p, selected: !p.selected } : p))
    );
    setOutUrl(null);
  };

  const rotatePage = (origIndex) => {
    setPages((prev) =>
      prev.map((p) => (p.origIndex === origIndex ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
    setOutUrl(null);
  };

  const movePage = (idx, dir) => {
    setPages((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
    setOutUrl(null);
  };

  const applyRange = () => {
    if (!rangeText.trim() || !pages.length) return;
    const set = parsePageRanges(rangeText, pages.length);
    setPages((prev) => prev.map((p) => ({ ...p, selected: set.has(p.pageNum) })));
    setOutUrl(null);
  };

  const exportSinglePdf = async () => {
    const chosen = pages.filter((p) => p.selected);
    if (!srcBytes || !chosen.length) return;
    setExporting(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(srcBytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        chosen.map((p) => p.origIndex)
      );
      copied.forEach((page, i) => {
        const extra = chosen[i].rotation;
        if (extra !== 0) {
          const cur = page.getRotation().angle;
          page.setRotation(degrees((cur + extra) % 360));
        }
        outDoc.addPage(page);
      });

      const outBytes = await outDoc.save();
      if (outUrl) URL.revokeObjectURL(outUrl);
      const blob = new Blob([outBytes], { type: "application/pdf" });
      setOutUrl(URL.createObjectURL(blob));
      setOutKb(Math.round(outBytes.length / 1024));
    } catch (err) {
      setError(err.message || "Failed to export PDF.");
    } finally {
      setExporting(false);
    }
  };

  const splitToZip = async () => {
    const chosen = pages.filter((p) => p.selected);
    if (!srcBytes || !chosen.length) return;
    setExporting(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(srcBytes);
      const entries = [];
      for (const item of chosen) {
        const single = await PDFDocument.create();
        const [copied] = await single.copyPages(srcDoc, [item.origIndex]);
        if (item.rotation !== 0) {
          copied.setRotation(degrees((copied.getRotation().angle + item.rotation) % 360));
        }
        single.addPage(copied);
        const bytes = await single.save();
        entries.push({ name: `page-${item.pageNum}.pdf`, data: bytes });
      }
      const zipBytes = createZipBytes(entries);
      const blob = new Blob([zipBytes], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "split-pages.zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message || "Failed to split PDF.");
    } finally {
      setExporting(false);
    }
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Organize, Split, Rotate & Extract PDF",
            description: "Rearrange, rotate, delete, or split PDF pages in one browser-only workspace.",
            path: "/tools/organize-pdf",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Organize PDF", path: "/tools/organize-pdf" },
          ]),
          buildHowToSchema({
            name: "How to reorder, rotate, delete, or split PDF pages",
            description: "Organize PDF pages locally in your browser.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Organize PDF", "PDF व्यवस्थित करें", "PDF व्यवस्थित करा")} />
        <div>
          <h1 className="text-2xl font-bold mb-1">
            📑 {pick("Organize, Split, Rotate & Extract PDF", "PDF पेज व्यवस्थित, रोटेट और स्प्लिट करें", "PDF पाने व्यवस्थित, फिरवा आणि स्प्लिट करा")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Rearrange, rotate, delete, or split PDF pages in one visual workspace. Runs 100% in your browser — zero server upload.",
              "एक ही जगह पर PDF पेजों को क्रम में लगाएं, घुमाएं, हटाएं या अलग-अलग फाइलों में बांटें। 100% ब्राउज़र में चलता है।",
              "एकाच ठिकाणी PDF पानांचा क्रम बदला, फिरवा, काढून टाका किंवा वेगवेगळ्या फायलींमध्ये विभागा. 100% ब्राउझरमध्ये चालते."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div
            role="button"
            tabIndex={0}
            onClick={() => !loading && fileRef.current?.click()}
            onKeyDown={(e) => !loading && (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">{loading ? "⚙️" : "📂"}</div>
            <div className="font-semibold text-sm mb-1">
              {loading ? "Rendering page thumbnails locally…" : fileName ? `Loaded: ${fileName} (click to replace)` : "Click to choose a PDF file"}
            </div>
            <div className="text-xs text-gray-400">Max 50MB · Processed locally in your browser</div>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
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

        {pages.length > 0 && (
          <div className="space-y-5">
            {/* TOOLBAR */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: true })))}
                  className="px-3 py-1.5 border rounded-lg hover:bg-gray-50 font-medium"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: false })))}
                  className="px-3 py-1.5 border rounded-lg hover:bg-gray-50 font-medium"
                >
                  Deselect All
                </button>
                <div className="flex items-center gap-1.5 ml-2">
                  <input
                    type="text"
                    placeholder="Pages e.g. 1-3, 5"
                    value={rangeText}
                    onChange={(e) => setRangeText(e.target.value)}
                    className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs w-36"
                  />
                  <button
                    type="button"
                    onClick={applyRange}
                    className="px-3 py-1.5 bg-gray-800 text-white rounded-lg text-xs font-semibold"
                  >
                    Apply Range
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting || selectedCount === 0}
                  onClick={exportSinglePdf}
                  className="bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-lg"
                >
                  {exporting ? "Exporting…" : `Save ${selectedCount} Selected as PDF`}
                </button>
                <button
                  type="button"
                  disabled={exporting || selectedCount === 0}
                  onClick={splitToZip}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-lg"
                >
                  Split into {selectedCount} PDFs (.ZIP)
                </button>
              </div>
            </div>

            {outUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-green-800">
                    ✅ Organized PDF Ready ({selectedCount} pages · {outKb} KB)
                  </span>
                  <a
                    href={outUrl}
                    download={`organized-${selectedCount}-pages.pdf`}
                    className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-5 py-2.5 rounded-lg"
                  >
                    ⬇ Download PDF
                  </a>
                </div>
                <ShareResultActions
                  fileUrl={outUrl}
                  fileName={`organized-${selectedCount}-pages.pdf`}
                  mimeType="application/pdf"
                  title="Organized PDF"
                />
              </div>
            )}

            {/* PAGE GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {pages.map((p, idx) => (
                <div
                  key={p.origIndex}
                  className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all ${
                    p.selected ? "border-blue-500 ring-1 ring-blue-200" : "border-gray-200 opacity-55"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.selected}
                        onChange={() => toggleSelect(p.origIndex)}
                        className="rounded border-gray-300"
                      />
                      <span>Page {p.pageNum}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => rotatePage(p.origIndex)}
                      title="Rotate 90°"
                      className="text-xs px-2 py-0.5 border rounded hover:bg-gray-50"
                    >
                      ↻ {p.rotation ? `${p.rotation}°` : ""}
                    </button>
                  </div>

                  <div className="h-40 flex items-center justify-center bg-gray-50 rounded border border-gray-100 overflow-hidden mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.thumbUrl}
                      alt={`Page ${p.pageNum}`}
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                      className="max-h-36 max-w-full object-contain transition-transform"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1 text-xs">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePage(idx, -1)}
                      className="flex-1 py-1 border rounded hover:bg-gray-50 disabled:opacity-30"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={idx === pages.length - 1}
                      onClick={() => movePage(idx, 1)}
                      className="flex-1 py-1 border rounded hover:bg-gray-50 disabled:opacity-30"
                    >
                      →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to organize or split a PDF", "PDF पेज व्यवस्थित या स्प्लिट कैसे करें", "PDF पाने व्यवस्थित किंवा स्प्लिट कशी करावीत")}
          steps={HOW_TO_STEPS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/pdf-merge", label: "Merge PDF" },
            { href: "/tools/pdf-compressor", label: "PDF Compressor" },
            { href: "/tools/unlock-pdf", label: "Unlock PDF" },
          ]}
        />
      </div>
    </main>
  );
}

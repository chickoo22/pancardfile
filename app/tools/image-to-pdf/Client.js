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
  { name: "Add your scanned images", text: "Upload one or more JPG, PNG, or WEBP scans of your marksheets, IDs, or certificates." },
  { name: "Fix page order and rotation", text: "Use the Rotate 90° and Up/Down buttons to orient sideways pages and put them in the right order." },
  { name: "Set a target PDF size and export", text: "Pick a target limit (100 KB to 1024 KB) and click Create PDF to download a single compressed PDF." },
];

const PORTAL_LIMITS = [
  { label: "NSDL / UTI PAN supporting documents", value: "PDF ≤ 300 KB (Aadhaar / Voter ID / Passport)" },
  { label: "SSC / UPSC / NTA document upload", value: "PDF 50–300 KB (marksheets & category certificates)" },
  { label: "DigiLocker / Scholarship portals", value: "PDF ≤ 500 KB or 1 MB" },
];

const FAQS = [
  { q: "Are my ID scans uploaded to a server?", a: "No. Every image is resized, rotated, and packed into a PDF locally in your browser." },
  { q: "What if the combined PDF is slightly above my target KB?", a: "Try lowering the target KB preset or removing extra blank pages. You can also run the exported file through PDF Compressor." },
  { q: "Can I combine portrait and landscape scans in one PDF?", a: "Yes. Each page keeps its own aspect ratio, and you can rotate any sideways page by 90° before building the PDF." },
];

const TARGET_PRESETS = [100, 200, 300, 500, 1024];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = url;
  });
}

async function renderToJpegBytes(url, maxDim, quality, rotation = 0) {
  const img = await loadImage(url);
  const swap = rotation === 90 || rotation === 270;
  const srcW = swap ? img.naturalHeight : img.naturalWidth;
  const srcH = swap ? img.naturalWidth : img.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  const drawW = swap ? h : w;
  const drawH = swap ? w : h;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  return new Uint8Array(await blob.arrayBuffer());
}

export default function ImageToPdfPage() {
  const { pick } = useLang();
  const [items, setItems] = useState([]);
  const [targetKb, setTargetKb] = useState(300);
  const [building, setBuilding] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfSizeKb, setPdfSizeKb] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.url));
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [items, pdfUrl]);

  const addFiles = (fileList) => {
    setError(null);
    const valid = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!valid.length) {
      setError("Please select valid image files (JPG, PNG, WEBP).");
      return;
    }
    const next = valid.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      name: file.name,
      url: URL.createObjectURL(file),
      rotation: 0,
    }));
    setItems((prev) => [...prev, ...next]);
    setPdfUrl(null);
  };

  const moveItem = (index, dir) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setPdfUrl(null);
  };

  const rotateItem = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, rotation: ((i.rotation || 0) + 90) % 360 } : i))
    );
    setPdfUrl(null);
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.url);
      return prev.filter((i) => i.id !== id);
    });
    setPdfUrl(null);
  };

  const buildPdf = async () => {
    if (!items.length) return;
    setBuilding(true);
    setError(null);
    try {
      const targetBytes = targetKb * 1024;
      const attempts = [
        { maxDim: 1600, quality: 0.82 },
        { maxDim: 1400, quality: 0.68 },
        { maxDim: 1200, quality: 0.52 },
        { maxDim: 1000, quality: 0.4 },
        { maxDim: 800, quality: 0.3 },
      ];

      let finalBytes = null;
      for (const { maxDim, quality } of attempts) {
        const doc = await PDFDocument.create();
        for (const item of items) {
          const jpgBytes = await renderToJpegBytes(item.url, maxDim, quality, item.rotation || 0);
          const embedded = await doc.embedJpg(jpgBytes);
          const a4W = 595.28;
          const a4H = 841.89;
          const margin = 24;
          const scale = Math.min((a4W - 2 * margin) / embedded.width, (a4H - 2 * margin) / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          const page = doc.addPage([a4W, a4H]);
          page.drawImage(embedded, {
            x: (a4W - drawW) / 2,
            y: (a4H - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
        finalBytes = await doc.save();
        if (finalBytes.length <= targetBytes) break;
      }

      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      const blob = new Blob([finalBytes], { type: "application/pdf" });
      setPdfUrl(URL.createObjectURL(blob));
      setPdfSizeKb(Math.round(finalBytes.length / 1024));
    } catch (err) {
      setError(err.message || "Failed to create PDF");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Image to PDF Merger",
            description: "Merge Aadhaar, Voter ID, or marksheet photos into one PDF under 300 KB in your browser.",
            path: "/tools/image-to-pdf",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Image to PDF", path: "/tools/image-to-pdf" },
          ]),
          buildHowToSchema({
            name: "How to convert JPG or PNG scans into a compressed PDF",
            description: "Combine and compress scanned documents into one PDF in your browser.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Image to PDF", "इमेज से PDF", "इमेज ते PDF")} />
        <div>
          <h1 className="text-2xl font-bold mb-1">
            🪪 {pick("Image to PDF Merger (Front + Back)", "इमेज से PDF मर्जर (आगे + पीछे)", "इमेज ते PDF मर्जर (पुढे + मागे)")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Merge Aadhaar, Voter ID, or marksheet photos into one A4 PDF under your portal's KB limit. Runs 100% in your browser — nothing is uploaded.",
              "आधार, वोटर ID या मार्कशीट की फोटो को पोर्टल की KB सीमा में एक A4 PDF में जोड़ें। यह 100% आपके ब्राउज़र में चलता है।",
              "आधार, मतदार ओळखपत्र किंवा मार्कशीटचे फोटो पोर्टलच्या KB मर्यादेत एका A4 PDF मध्ये जोडा. हे 100% तुमच्या ब्राउझरमध्ये चालते."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <div className="text-sm font-semibold mb-2">{pick("Target Max PDF Size", "अधिकतम PDF साइज", "कमाल PDF साइज")}</div>
            <div className="flex flex-wrap gap-2">
              {TARGET_PRESETS.map((kb) => (
                <button
                  key={kb}
                  type="button"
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
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">📄</div>
            <div className="font-semibold text-sm mb-1">Click to add images (Front, Back, Pages…)</div>
            <div className="text-xs text-gray-400">JPG, PNG, WEBP · Processed locally in your browser</div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => e.target.files?.length && addFiles(e.target.files)}
            />
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-gray-500">Pages ({items.length})</div>
              {items.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.name}
                      style={{ transform: `rotate(${item.rotation || 0}deg)` }}
                      className="w-10 h-10 object-cover rounded border border-gray-200 transition-transform"
                    />
                    <span className="text-xs font-medium text-gray-700 truncate">Page {idx + 1}: {item.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => rotateItem(item.id)} title="Rotate 90°" className="px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100">↻</button>
                    <button type="button" onClick={() => moveItem(idx, -1)} className="px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100">↑</button>
                    <button type="button" onClick={() => moveItem(idx, 1)} className="px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100">↓</button>
                    <button type="button" onClick={() => removeItem(item.id)} className="px-2 py-1 text-xs border rounded bg-white text-red-600 hover:bg-red-50">✕</button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                disabled={building}
                onClick={buildPdf}
                className="w-full mt-3 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {building ? "Creating Compressed PDF…" : `Create PDF (${items.length} page${items.length > 1 ? "s" : ""})`}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {pdfUrl && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-3">
            <div className={`text-sm font-semibold ${pdfSizeKb <= targetKb ? "text-green-700" : "text-amber-700"}`}>
              {pdfSizeKb <= targetKb ? "✅" : "⚠️"} PDF Ready: {pdfSizeKb} KB (Target ≤ {targetKb} KB)
            </div>
            <a
              href={pdfUrl}
              download={`merged-document-${pdfSizeKb}kb.pdf`}
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
            >
              ⬇ Download Merged PDF ({pdfSizeKb} KB)
            </a>
            <ShareResultActions
              fileUrl={pdfUrl}
              fileName={`merged-document-${pdfSizeKb}kb.pdf`}
              mimeType="application/pdf"
              title="Merged Document PDF"
            />
            <Link
              href="/tools/pdf-compressor"
              className="inline-block text-xs text-blue-700 font-semibold hover:underline"
            >
              Need smaller file size? → Compress PDF
            </Link>
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to convert images to a portal-ready PDF", "इमेज को पोर्टल-रेडी PDF में कैसे बदलें", "इमेजपासून पोर्टल-रेडी PDF कशी बनवावी")}
          steps={HOW_TO_STEPS}
          notesTitle={pick("Common Indian portal PDF limits", "भारतीय पोर्टल की सामान्य PDF सीमाएं", "भारतीय पोर्टलच्या सामान्य PDF मर्यादा")}
          notes={PORTAL_LIMITS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/pdf-compressor", label: "PDF Compressor" },
            { href: "/tools/pdf-merge", label: "Merge PDF" },
            { href: "/tools/image-resizer", label: "Image Resizer" },
          ]}
        />
      </div>
    </main>
  );
}

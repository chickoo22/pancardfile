"use client";
import { useState, useRef, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import ToolGuideSection from "@/components/ToolGuideSection";
import ShareResultActions from "@/components/ShareResultActions";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";

const PHOTO_PRESETS = {
  "35×45 mm (Indian Passport / UK / Schengen)": { wPx: 413, hPx: 531 },
  "51×51 mm (US Visa / OCI 2×2 in)": { wPx: 600, hPx: 600 },
  "35×35 mm (PAN Card)": { wPx: 413, hPx: 413 },
  "25×35 mm (Stamp Size)": { wPx: 295, hPx: 413 },
};

const SHEET_PRESETS = {
  a4: { label: "A4 Sheet (210×297 mm · 300 DPI)", w: 2480, h: 3508, ptW: 595.28, ptH: 841.89 },
  "4x6": { label: "4×6 inch Studio Sheet (1800×1200 px)", w: 1800, h: 1200, ptW: 432, ptH: 288 },
};

const HOW_TO_STEPS = [
  { name: "Choose photo and paper size", text: "Pick your photo dimension (35×45 mm, 2×2 in, PAN, or Stamp) and sheet type (A4 or 4×6 inch)." },
  { name: "Upload your ready photo", text: "Select your already-cropped passport or visa photo. Nothing is uploaded to any server." },
  { name: "Download JPG or PDF print sheet", text: "Save the 300 DPI sheet and print at 100% scale at any cyber cafe or photo lab." },
];

const FAQS = [
  { q: "Does this alter my photo's background or crop?", a: "No. This tool is for photos you have already cropped or downloaded; it simply arranges multiple copies cleanly onto A4 or 4×6 paper." },
  { q: "How many photos fit on A4 vs 4×6?", a: "An A4 sheet fits 8 to 12+ copies depending on photo size, while a 4×6 lab sheet fits 4 to 8 copies." },
  { q: "Which file should I give to a cyber cafe or photo studio?", a: "Give the PDF for A4 laser/inkjet printing at cyber cafes, or the JPG for 4×6 glossy printing at photo labs." },
];

export default function PrintSheetClient() {
  const { pick } = useLang();
  const [photoKey, setPhotoKey] = useState("35×45 mm (Indian Passport / UK / Schengen)");
  const [sheetKey, setSheetKey] = useState("a4");
  const [cutLines, setCutLines] = useState(true);
  const [srcUrl, setSrcUrl] = useState(null);
  const [outJpgUrl, setOutJpgUrl] = useState(null);
  const [outPdfUrl, setOutPdfUrl] = useState(null);
  const [copyCount, setCopyCount] = useState(0);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (srcUrl) URL.revokeObjectURL(srcUrl);
      if (outJpgUrl) URL.revokeObjectURL(outJpgUrl);
      if (outPdfUrl) URL.revokeObjectURL(outPdfUrl);
    };
  }, [srcUrl, outJpgUrl, outPdfUrl]);

  const generateSheet = async (url, pKey = photoKey, sKey = sheetKey, lines = cutLines) => {
    if (!url) return;
    setBuilding(true);
    setError(null);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not load image"));
        el.src = url;
      });

      const sheet = SHEET_PRESETS[sKey];
      const cell = PHOTO_PRESETS[pKey];
      const gap = 36;
      const margin = 72;

      const cols = Math.max(1, Math.floor((sheet.w - margin * 2 + gap) / (cell.wPx + gap)));
      const rows = Math.max(1, Math.floor((sheet.h - margin * 2 + gap) / (cell.hPx + gap)));
      const totalW = cols * cell.wPx + (cols - 1) * gap;
      const totalH = rows * cell.hPx + (rows - 1) * gap;
      const startX = Math.round((sheet.w - totalW) / 2);
      const startY = Math.round((sheet.h - totalH) / 2);

      const canvas = document.createElement("canvas");
      canvas.width = sheet.w;
      canvas.height = sheet.h;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sheet.w, sheet.h);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (cell.wPx + gap);
          const y = startY + r * (cell.hPx + gap);
          ctx.drawImage(img, x, y, cell.wPx, cell.hPx);
          if (lines) {
            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, cell.wPx, cell.hPx);
          }
        }
      }

      const jpgBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.94));
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([sheet.ptW, sheet.ptH]);
      const embedded = await pdfDoc.embedJpg(jpgBytes);
      page.drawImage(embedded, { x: 0, y: 0, width: sheet.ptW, height: sheet.ptH });
      const pdfBytes = await pdfDoc.save();

      if (outJpgUrl) URL.revokeObjectURL(outJpgUrl);
      if (outPdfUrl) URL.revokeObjectURL(outPdfUrl);
      setOutJpgUrl(URL.createObjectURL(jpgBlob));
      setOutPdfUrl(URL.createObjectURL(new Blob([pdfBytes], { type: "application/pdf" })));
      setCopyCount(cols * rows);
    } catch (err) {
      setError(err.message || "Could not build print sheet");
    } finally {
      setBuilding(false);
    }
  };

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid JPG, PNG, or WEBP photo.");
      return;
    }
    const url = URL.createObjectURL(file);
    setSrcUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    generateSheet(url, photoKey, sheetKey, cutLines);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "4×6 & A4 Passport Photo Print Sheet Maker",
            description: "Arrange multiple copies of a ready passport or visa photo onto an A4 or 4×6 print sheet.",
            path: "/tools/print-sheet",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Print Sheet Builder", path: "/tools/print-sheet" },
          ]),
          buildHowToSchema({
            name: "How to make an A4 or 4x6 passport photo print sheet",
            description: "Pack multiple copies of a ready photo at 300 DPI.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Print Sheet", "प्रिंट शीट", "प्रिंट शीट")} />

        <div>
          <h1 className="text-2xl font-bold mb-1">
            🖨️ {pick("4×6 & A4 Print Sheet Builder", "4×6 और A4 फोटो प्रिंट शीट मेकर", "4×6 आणि A4 फोटो प्रिंट शीट मेकर")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Upload an already-cropped passport or visa photo and pack multiple copies onto an A4 or 4×6 sheet at 300 DPI.",
              "पहले से तैयार पासपोर्ट या वीज़ा फोटो अपलोड करें और A4 या 4×6 प्रिंट शीट तुरंत बनाएं।",
              "आधीच तयार असलेला पासपोर्ट किंवा व्हिसा फोटो अपलोड करा आणि A4 किंवा 4×6 प्रिंट शीट झटपट बनवा."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block font-semibold text-gray-700">
              Photo Size
              <select
                value={photoKey}
                onChange={(e) => {
                  const next = e.target.value;
                  setPhotoKey(next);
                  if (srcUrl) generateSheet(srcUrl, next, sheetKey, cutLines);
                }}
                className="mt-1 w-full border border-gray-300 rounded-lg px-2.5 py-2 text-sm font-normal"
              >
                {Object.keys(PHOTO_PRESETS).map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="block font-semibold text-gray-700">
              Paper Size
              <select
                value={sheetKey}
                onChange={(e) => {
                  const next = e.target.value;
                  setSheetKey(next);
                  if (srcUrl) generateSheet(srcUrl, photoKey, next, cutLines);
                }}
                className="mt-1 w-full border border-gray-300 rounded-lg px-2.5 py-2 text-sm font-normal"
              >
                {Object.entries(SHEET_PRESETS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={cutLines}
              onChange={(e) => {
                const next = e.target.checked;
                setCutLines(next);
                if (srcUrl) generateSheet(srcUrl, photoKey, sheetKey, next);
              }}
            />
            Add light cut-guide borders around each photo
          </label>

          <div
            role="button"
            tabIndex={0}
            onClick={() => !building && fileRef.current?.click()}
            onKeyDown={(e) => !building && (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">{building ? "⚙️" : "🖼️"}</div>
            <div className="font-semibold text-sm mb-1">
              {building ? "Building print sheet…" : "Click to upload your ready photo"}
            </div>
            <div className="text-xs text-gray-400">JPG, PNG, WEBP · Runs 100% in your browser</div>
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

        {outJpgUrl && outPdfUrl && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 text-center">
            <div className="text-sm font-semibold text-green-700">
              ✅ Ready: {copyCount} copies on {sheetKey.toUpperCase()} (300 DPI)
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={outJpgUrl} alt="Photo print sheet" className="max-h-80 mx-auto rounded border border-gray-200 shadow-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={outPdfUrl}
                download={`photo-sheet-${sheetKey}-${copyCount}up.pdf`}
                className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
              >
                ⬇ Download Print PDF
              </a>
              <a
                href={outJpgUrl}
                download={`photo-sheet-${sheetKey}-${copyCount}up.jpg`}
                className="block w-full border border-blue-700 text-blue-700 hover:bg-blue-50 font-bold py-3 rounded-xl transition-colors"
              >
                ⬇ Download Print JPG
              </a>
            </div>
            <ShareResultActions
              fileUrl={outPdfUrl}
              fileName={`photo-sheet-${sheetKey}-${copyCount}up.pdf`}
              mimeType="application/pdf"
              title="Photo Print Sheet"
            />
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to make a print sheet", "प्रिंट शीट कैसे बनाएं", "प्रिंट शीट कशी बनवावी")}
          steps={HOW_TO_STEPS}
          faqs={FAQS}
          relatedTools={[
            { href: "/editor", label: "Full Photo Editor (with AI Background)" },
            { href: "/tools/id-card-print", label: "ID Card Front + Back Print Sheet" },
            { href: "/tools/photo-checker", label: "Photo Compliance Checker" },
          ]}
        />
      </div>
    </main>
  );
}

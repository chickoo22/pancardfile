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

const A4_W = 2480; // 210mm at 300 DPI
const A4_H = 3508; // 297mm at 300 DPI

const HOW_TO_STEPS = [
  { name: "Upload front and back of your ID card", text: "Choose the front and back photos of your Aadhaar, PAN, Voter ID, or Driving Licence." },
  { name: "Pick card print size & rotation", text: "Select Actual CR80 (85.6×54 mm) or Large Readable (105×66 mm), and rotate sideways photos if needed." },
  { name: "Download A4 JPG or PDF", text: "Save the 300 DPI A4 sheet and print at 100% scale at any cyber cafe or home printer." },
];

const FAQS = [
  { q: "Are my Aadhaar or PAN card images uploaded to a server?", a: "No. Both images are drawn onto an A4 canvas inside your browser and never leave your device." },
  { q: "Which card size should I choose?", a: "Use Actual CR80 (85.6×54 mm) for wallet-sized lamination, or Large Readable (105×66 mm) when submitting photocopies with forms." },
  { q: "Should I download JPG or PDF for printing?", a: "Both are 300 DPI A4. PDF is easiest for cyber cafes because it preserves exact A4 page dimensions automatically." },
];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = url;
  });
}

function drawCard(ctx, img, x, y, w, h, rotation, border) {
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, w, h);

  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((rotation * Math.PI) / 180);

  const swap = rotation === 90 || rotation === 270;
  const targetW = swap ? h : w;
  const targetH = swap ? w : h;
  const scale = Math.min(targetW / img.naturalWidth, targetH / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  if (border) {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
  }
}

export default function IdCardPrintClient() {
  const { pick } = useLang();
  const [front, setFront] = useState(null);
  const [back, setBack] = useState(null);
  const [sizeMode, setSizeMode] = useState("cr80"); // "cr80" | "large"
  const [layoutMode, setLayoutMode] = useState("side"); // "side" | "stacked"
  const [showBorder, setShowBorder] = useState(true);
  const [building, setBuilding] = useState(false);
  const [outJpgUrl, setOutJpgUrl] = useState(null);
  const [outPdfUrl, setOutPdfUrl] = useState(null);
  const [error, setError] = useState(null);

  const frontRef = useRef(null);
  const backRef = useRef(null);

  useEffect(() => {
    return () => {
      if (front?.url) URL.revokeObjectURL(front.url);
      if (back?.url) URL.revokeObjectURL(back.url);
      if (outJpgUrl) URL.revokeObjectURL(outJpgUrl);
      if (outPdfUrl) URL.revokeObjectURL(outPdfUrl);
    };
  }, [front, back, outJpgUrl, outPdfUrl]);

  const setSideFile = (side, file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid JPG, PNG, or WEBP image.");
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    const setter = side === "front" ? setFront : setBack;
    setter((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return { url, name: file.name, rotation: 0 };
    });
    setOutJpgUrl(null);
    setOutPdfUrl(null);
  };

  const buildSheet = async () => {
    if (!front || !back) return;
    setBuilding(true);
    setError(null);

    try {
      const [frontImg, backImg] = await Promise.all([loadImage(front.url), loadImage(back.url)]);
      const canvas = document.createElement("canvas");
      canvas.width = A4_W;
      canvas.height = A4_H;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, A4_W, A4_H);

      // 85.6x54mm = 1011x638 px at 300 DPI; Large 105x66mm = 1240x780 px
      const cardW = sizeMode === "cr80" ? 1011 : 1240;
      const cardH = sizeMode === "cr80" ? 638 : 780;
      const gap = 80;

      if (layoutMode === "side" && cardW * 2 + gap <= A4_W - 120) {
        const startX = Math.round((A4_W - (cardW * 2 + gap)) / 2);
        const startY = 260;
        drawCard(ctx, frontImg, startX, startY, cardW, cardH, front.rotation, showBorder);
        drawCard(ctx, backImg, startX + cardW + gap, startY, cardW, cardH, back.rotation, showBorder);
      } else {
        const startX = Math.round((A4_W - cardW) / 2);
        const startY = 240;
        drawCard(ctx, frontImg, startX, startY, cardW, cardH, front.rotation, showBorder);
        drawCard(ctx, backImg, startX, startY + cardH + gap, cardW, cardH, back.rotation, showBorder);
      }

      const jpgBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.94));
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4 in points
      const embedded = await pdfDoc.embedJpg(jpgBytes);
      page.drawImage(embedded, { x: 0, y: 0, width: 595.28, height: 841.89 });
      const pdfBytes = await pdfDoc.save();

      if (outJpgUrl) URL.revokeObjectURL(outJpgUrl);
      if (outPdfUrl) URL.revokeObjectURL(outPdfUrl);
      setOutJpgUrl(URL.createObjectURL(jpgBlob));
      setOutPdfUrl(URL.createObjectURL(new Blob([pdfBytes], { type: "application/pdf" })));
    } catch (err) {
      setError(err.message || "Could not create A4 sheet");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "ID Card Front & Back Print Sheet (A4)",
            description: "Place Aadhaar, PAN, or Voter ID front and back on one printable 300 DPI A4 sheet.",
            path: "/tools/id-card-print",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "ID Card Print Sheet", path: "/tools/id-card-print" },
          ]),
          buildHowToSchema({
            name: "How to print ID card front and back on one A4 page",
            description: "Combine front and back ID scans onto a 300 DPI A4 sheet in your browser.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("ID Card Print Sheet", "ID कार्ड प्रिंट शीट", "ID कार्ड प्रिंट शीट")} />

        <div>
          <h1 className="text-2xl font-bold mb-1">
            🪪 {pick("ID Card Front + Back Print Sheet (A4)", "ID कार्ड आगे + पीछे प्रिंट शीट (A4)", "ID कार्ड पुढे + मागे प्रिंट शीट (A4)")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Place Aadhaar, PAN, or Voter ID front and back cleanly on one 300 DPI A4 sheet. Runs 100% in your browser — nothing is uploaded.",
              "आधार, पैन या वोटर ID के आगे और पीछे के हिस्से को एक A4 प्रिंट शीट पर सेट करें। 100% ब्राउज़र में चलता है।",
              "आधार, पॅन किंवा मतदार ओळखपत्राची पुढील आणि मागील बाजू एका A4 प्रिंट शीटवर सेट करा. 100% ब्राउझरमध्ये चालते."
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { key: "front", title: pick("1. Front Side", "1. आगे का हिस्सा", "1. पुढील बाजू"), data: front, setter: setFront, refObj: frontRef },
            { key: "back", title: pick("2. Back Side", "2. पीछे का हिस्सा", "2. मागील बाजू"), data: back, setter: setBack, refObj: backRef },
          ].map((item) => (
            <div key={item.key} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm">{item.title}</h2>
                {item.data && (
                  <button
                    type="button"
                    onClick={() => {
                      item.setter((prev) => ({ ...prev, rotation: (prev.rotation + 90) % 360 }));
                      setOutJpgUrl(null);
                      setOutPdfUrl(null);
                    }}
                    className="text-xs px-2.5 py-1 rounded border border-gray-200 hover:bg-gray-50 font-medium"
                  >
                    ↻ Rotate 90°
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => item.refObj.current?.click()}
                className="w-full upload-zone rounded-xl p-6 text-center cursor-pointer"
              >
                {item.data ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.data.url}
                    alt={item.title}
                    style={{ transform: `rotate(${item.data.rotation}deg)` }}
                    className="max-h-36 mx-auto rounded border border-gray-200"
                  />
                ) : (
                  <>
                    <div className="text-3xl mb-1">📷</div>
                    <div className="text-xs font-semibold">Click to upload {item.key} photo</div>
                  </>
                )}
              </button>
              <input
                ref={item.refObj}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && setSideFile(item.key, e.target.files[0])}
              />
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <label className="block font-semibold text-gray-700">
              Card Print Size
              <select
                value={sizeMode}
                onChange={(e) => { setSizeMode(e.target.value); setOutJpgUrl(null); setOutPdfUrl(null); }}
                className="mt-1 w-full border border-gray-300 rounded-lg px-2.5 py-2 text-sm font-normal"
              >
                <option value="cr80">Actual CR80 (85.6 × 54 mm)</option>
                <option value="large">Large Photocopy (105 × 66 mm)</option>
              </select>
            </label>
            <label className="block font-semibold text-gray-700">
              Arrangement
              <select
                value={layoutMode}
                onChange={(e) => { setLayoutMode(e.target.value); setOutJpgUrl(null); setOutPdfUrl(null); }}
                className="mt-1 w-full border border-gray-300 rounded-lg px-2.5 py-2 text-sm font-normal"
              >
                <option value="side">Side by Side (Top of A4)</option>
                <option value="stacked">Stacked (One Below Other)</option>
              </select>
            </label>
            <label className="flex items-center gap-2 font-semibold text-gray-700 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={showBorder}
                onChange={(e) => { setShowBorder(e.target.checked); setOutJpgUrl(null); setOutPdfUrl(null); }}
              />
              Show cut-line border
            </label>
          </div>

          <button
            type="button"
            disabled={!front || !back || building}
            onClick={buildSheet}
            className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
          >
            {building ? "Generating A4 Sheet…" : "Create A4 Print Sheet →"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {outJpgUrl && outPdfUrl && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 text-center">
            <div className="text-sm font-semibold text-green-700">
              ✅ A4 Print Sheet Ready (300 DPI · 2480×3508 px)
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={outJpgUrl} alt="A4 ID card print sheet" className="max-h-80 mx-auto rounded border border-gray-200 shadow-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={outPdfUrl}
                download="id-card-a4-print.pdf"
                className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
              >
                ⬇ Download A4 PDF (Recommended)
              </a>
              <a
                href={outJpgUrl}
                download="id-card-a4-print.jpg"
                className="block w-full border border-blue-700 text-blue-700 hover:bg-blue-50 font-bold py-3 rounded-xl transition-colors"
              >
                ⬇ Download A4 JPG
              </a>
            </div>
            <ShareResultActions
              fileUrl={outPdfUrl}
              fileName="id-card-a4-print.pdf"
              mimeType="application/pdf"
              title="ID Card Front + Back A4 Print Sheet"
            />
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to print ID card front and back on A4", "A4 पर ID कार्ड कैसे प्रिंट करें", "A4 वर ID कार्ड कसे प्रिंट करावे")}
          steps={HOW_TO_STEPS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/image-to-pdf", label: "Image to PDF (Under 300KB)" },
            { href: "/tools/print-sheet", label: "4×6 / A4 Photo Print Sheet" },
            { href: "/print", label: "Cyber Cafe Print Guide" },
          ]}
        />
      </div>
    </main>
  );
}

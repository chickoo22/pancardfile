"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { createZipBytes } from "@/lib/zip";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildWebAppSchema } from "@/lib/schema";

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export default function PdfToJpgPage() {
  const [scale, setScale] = useState(2.0);
  const [converting, setConverting] = useState(false);
  const [pages, setPages] = useState([]);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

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
    setPages([]);
    setConverting(true);

    try {
      const pdfBytes = new Uint8Array(await file.arrayBuffer());
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const srcPdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
      const rendered = [];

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
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const approxKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        rendered.push({
          pageNum,
          dataUrl,
          w: canvas.width,
          h: canvas.height,
          sizeKb: approxKb,
        });
      }

      setPages(rendered);
    } catch (err) {
      setError(err.message || "Could not convert PDF pages.");
    } finally {
      setConverting(false);
    }
  };

  const downloadAllZip = () => {
    if (!pages.length) return;
    const zipBytes = createZipBytes(
      pages.map((p) => ({
        name: `page-${p.pageNum}.jpg`,
        data: dataUrlToBytes(p.dataUrl),
      }))
    );
    const blob = new Blob([zipBytes], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pdf-pages-jpg.zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "PDF to JPG Converter",
            description: "Convert PDF marksheets and certificates into JPG images or a ZIP archive in your browser.",
            path: "/tools/pdf-to-jpg",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "PDF to JPG", path: "/tools/pdf-to-jpg" },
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
          <h1 className="text-2xl font-bold mb-1">🖼️ PDF to JPG Converter</h1>
          <p className="text-sm text-gray-500">
            Convert PDF marksheets or certificates into crisp JPG images. Runs 100% in your browser — nothing is uploaded.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <div className="text-sm font-semibold mb-2">Output Resolution</div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Standard (1.5×)", value: 1.5 },
                { label: "High Quality (2.0×)", value: 2.0 },
                { label: "Print Crisp (2.5×)", value: 2.5 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={converting}
                  onClick={() => setScale(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    scale === opt.value
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-white text-gray-700 border-gray-200 hover:border-blue-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => !converting && fileRef.current?.click()}
            onKeyDown={(e) => !converting && (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">{converting ? "⚙️" : "📄"}</div>
            <div className="font-semibold text-sm mb-1">
              {converting ? "Rendering PDF pages locally…" : "Click to choose a PDF file"}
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

        {pages.length > 0 && (
          <div className="space-y-4">
            {pages.length > 1 && (
              <button
                type="button"
                onClick={downloadAllZip}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
              >
                ⬇ Download All {pages.length} Pages (.ZIP)
              </button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pages.map((p) => (
                <div key={p.pageNum} className="bg-white rounded-xl border border-gray-200 p-4 space-y-3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.dataUrl} alt={`Page ${p.pageNum}`} className="max-h-56 mx-auto rounded border border-gray-200" />
                  <div className="text-xs text-gray-500">
                    Page {p.pageNum} · {p.w}×{p.h} px · ~{p.sizeKb} KB
                  </div>
                  <a
                    href={p.dataUrl}
                    download={`page-${p.pageNum}.jpg`}
                    className="block w-full bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold py-2.5 rounded-lg transition-colors"
                  >
                    ⬇ Download Page {p.pageNum} (.JPG)
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

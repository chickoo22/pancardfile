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
  { name: "Select two or more PDFs", text: "Upload your Aadhaar, PAN, marksheets, or certificates (up to 50 MB total)." },
  { name: "Arrange the order", text: "Use the Up and Down buttons to put your documents in the exact order required by the portal." },
  { name: "Merge and download", text: "Click Merge PDFs and download the combined file. If it exceeds 300 KB, compress it next." },
];

const FAQS = [
  { q: "Are my PDFs uploaded to a server when merging?", a: "No. All pages are copied and combined locally inside your browser." },
  { q: "Why does Merge PDF reject my e-Aadhaar or bank statement?", a: "Password-protected PDFs cannot be merged directly. Remove the password using Unlock PDF first, then merge." },
  { q: "Is there a page limit?", a: "No fixed page limit, as long as the combined file size stays under 50 MB." },
];

export default function PdfMergePage() {
  const { pick } = useLang();
  const [files, setFiles] = useState([]);
  const [merging, setMerging] = useState(false);
  const [outUrl, setOutUrl] = useState(null);
  const [outKb, setOutKb] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const addPdfs = async (fileList) => {
    setError(null);
    setOutUrl(null);
    const valid = Array.from(fileList).filter((f) => f.type === "application/pdf");
    if (!valid.length) {
      setError("Please select valid PDF files.");
      return;
    }

    const totalSize = [...files, ...valid].reduce((acc, f) => acc + (f.size || 0), 0);
    if (totalSize > 50 * 1024 * 1024) {
      setError("Total PDF size exceeds the 50MB browser limit.");
      return;
    }

    try {
      const loaded = [];
      for (let i = 0; i < valid.length; i++) {
        const f = valid[i];
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(bytes);
        loaded.push({
          id: `${Date.now()}-${i}-${f.name}`,
          name: f.name,
          size: f.size,
          sizeKb: Math.round(f.size / 1024),
          pageCount: doc.getPageCount(),
          bytes,
        });
      }
      setFiles((prev) => [...prev, ...loaded]);
    } catch {
      setError("One of the selected PDFs appears corrupted or password-protected.");
    }
  };

  const moveItem = (index, dir) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setOutUrl(null);
  };

  const removeItem = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setOutUrl(null);
  };

  const mergePdfs = async () => {
    if (files.length < 2) return;
    setMerging(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      let pagesSum = 0;

      for (const item of files) {
        const src = await PDFDocument.load(item.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
        pagesSum += copied.length;
      }

      const outBytes = await merged.save();
      if (outUrl) URL.revokeObjectURL(outUrl);
      const blob = new Blob([outBytes], { type: "application/pdf" });
      setOutUrl(URL.createObjectURL(blob));
      setOutKb(Math.round(outBytes.length / 1024));
      setTotalPages(pagesSum);
    } catch (err) {
      setError(err.message || "Failed to merge PDFs.");
    } finally {
      setMerging(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "PDF Merger",
            description: "Combine multiple PDFs into one file locally in your browser without uploading.",
            path: "/tools/pdf-merge",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Merge PDF", path: "/tools/pdf-merge" },
          ]),
          buildHowToSchema({
            name: "How to merge multiple PDFs into one file",
            description: "Combine PDFs locally in your browser.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Merge PDF", "PDF जोड़ें", "PDF जोडा")} />
        <div>
          <h1 className="text-2xl font-bold mb-1">
            🔗 {pick("PDF Merger (Combine Multiple PDFs)", "PDF मर्जर (कई PDF जोड़ें)", "PDF मर्जर (अनेक PDF जोडा)")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Combine marksheets, certificates, or Aadhaar PDFs into one PDF. Runs 100% in your browser — nothing is uploaded.",
              "मार्कशीट, सर्टिफिकेट या आधार PDF को एक PDF में जोड़ें। 100% ब्राउज़र में चलता है — फाइल अपलोड नहीं होती।",
              "मार्कशीट, प्रमाणपत्रे किंवा आधार PDF एका PDF मध्ये जोडा. 100% ब्राउझरमध्ये चालते — फाइल अपलोड होत नाही."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">📑</div>
            <div className="font-semibold text-sm mb-1">Click to add PDF files (2 or more)</div>
            <div className="text-xs text-gray-400">Processed locally in your browser · Never stored</div>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              multiple
              className="hidden"
              onChange={(e) => e.target.files?.length && addPdfs(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-gray-500">Selected PDFs ({files.length})</div>
              {files.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gray-800 truncate">{idx + 1}. {item.name}</div>
                    <div className="text-xs text-gray-400">{item.pageCount} page(s) · {item.sizeKb} KB</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => moveItem(idx, -1)} className="px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100">↑</button>
                    <button type="button" onClick={() => moveItem(idx, 1)} className="px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100">↓</button>
                    <button type="button" onClick={() => removeItem(item.id)} className="px-2 py-1 text-xs border rounded bg-white text-red-600 hover:bg-red-50">✕</button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                disabled={merging || files.length < 2}
                onClick={mergePdfs}
                className="w-full mt-3 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {merging ? "Merging PDFs…" : files.length < 2 ? "Add at least 2 PDFs to merge" : `Merge ${files.length} PDFs`}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex flex-wrap items-center justify-between gap-2">
            <span>⚠️ {error}</span>
            <Link href="/tools/unlock-pdf" className="text-xs font-semibold text-blue-700 underline">
              Unlock password-protected PDF →
            </Link>
          </div>
        )}

        {outUrl && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-3">
            <div className="text-sm font-semibold text-green-700">
              ✅ Merged PDF Ready: {totalPages} pages · {outKb} KB
            </div>
            <a
              href={outUrl}
              download={`merged-${totalPages}-pages.pdf`}
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
            >
              ⬇ Download Merged PDF ({outKb} KB)
            </a>
            <ShareResultActions
              fileUrl={outUrl}
              fileName={`merged-${totalPages}-pages.pdf`}
              mimeType="application/pdf"
              title="Merged PDF"
            />
            <Link href="/tools/pdf-compressor" className="inline-block text-xs text-blue-700 font-semibold hover:underline">
              Need it under 300 KB? Compress with PDF Compressor →
            </Link>
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to merge PDFs", "PDF कैसे जोड़ें", "PDF कसे जोडावेत")}
          steps={HOW_TO_STEPS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/pdf-compressor", label: "PDF Compressor" },
            { href: "/tools/organize-pdf", label: "Organize / Reorder Pages" },
            { href: "/tools/unlock-pdf", label: "Unlock PDF" },
          ]}
        />
      </div>
    </main>
  );
}

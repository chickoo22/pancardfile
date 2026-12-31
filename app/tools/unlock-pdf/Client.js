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
  { name: "Select your locked PDF", text: "Choose your e-Aadhaar, e-PAN, or bank statement PDF (up to 50 MB)." },
  { name: "Enter the document password", text: "Type the official password you already have (for example, first 4 letters of name + birth year for e-Aadhaar)." },
  { name: "Download the unlocked PDF", text: "Click Unlock & Save Clean PDF. The password field clears from memory immediately after export." },
];

const PASSWORD_FORMATS = [
  { label: "e-Aadhaar (UIDAI)", value: "First 4 letters of name in CAPS + Year of Birth (e.g. ANIT1998)" },
  { label: "e-PAN (NSDL / UTIITSL)", value: "Date of Birth as DDMMYYYY (e.g. 15081995)" },
  { label: "Income Tax / Form 16 / Bank PDF", value: "Usually PAN in lowercase + DOB or customer ID (check email instructions)" },
];

const FAQS = [
  { q: "Does this crack unknown PDF passwords?", a: "No. This tool only removes password protection from PDFs you are authorized to open when you enter the correct password, so portals like NSDL/SSC won't reject encrypted uploads." },
  { q: "Is my password or Aadhaar PDF sent to a server?", a: "No. Decryption and re-saving run 100% inside your browser, and the password input is cleared immediately after unlocking." },
  { q: "Why do government portals reject locked PDFs?", a: "Automated portals check uploaded PDFs server-side and cannot open encrypted files, even if you know the password." },
];

export default function UnlockPdfPage() {
  const { pick } = useLang();
  const [selectedFile, setSelectedFile] = useState(null);
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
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

  const onSelectFile = (file) => {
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
    setSelectedFile(file);
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUnlocking(true);
    setError(null);
    setOutUrl(null);

    try {
      const pdfBytes = new Uint8Array(await selectedFile.arrayBuffer());
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const srcPdf = await pdfjsLib.getDocument({
        data: pdfBytes,
        password: password || undefined,
      }).promise;

      const outDoc = await PDFDocument.create();
      for (let pageNum = 1; pageNum <= srcPdf.numPages; pageNum++) {
        const page = await srcPdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
        const jpgBytes = new Uint8Array(await blob.arrayBuffer());
        const embedded = await outDoc.embedJpg(jpgBytes);

        const baseVp = page.getViewport({ scale: 1 });
        const outPage = outDoc.addPage([baseVp.width, baseVp.height]);
        outPage.drawImage(embedded, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
      }

      const finalBytes = await outDoc.save();
      const blob = new Blob([finalBytes], { type: "application/pdf" });
      setOutUrl(URL.createObjectURL(blob));
      setOutKb(Math.round(finalBytes.length / 1024));
      setPageCount(srcPdf.numPages);
      setPassword(""); // clear password from state immediately
    } catch (err) {
      if (err?.name === "PasswordException") {
        setError("Incorrect or missing PDF password. Please check and try again.");
      } else {
        setError(err.message || "Could not unlock PDF.");
      }
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Unlock Authorized PDF",
            description: "Remove password protection from your own e-Aadhaar or bank statement locally in your browser.",
            path: "/tools/unlock-pdf",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Unlock PDF", path: "/tools/unlock-pdf" },
          ]),
          buildHowToSchema({
            name: "How to remove password protection from an authorized PDF",
            description: "Unlock e-Aadhaar, e-PAN, or bank statement PDFs locally in your browser.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Unlock PDF", "PDF अनलॉक करें", "PDF अनलॉक करा")} />
        <div>
          <h1 className="text-2xl font-bold mb-1">
            🔓 {pick("Unlock Authorized PDF (e-Aadhaar / Bank Statement)", "अधिकृत PDF अनलॉक करें (ई-आधार / बैंक स्टेटमेंट)", "अधिकृत PDF अनलॉक करा (ई-आधार / बँक स्टेटमेंट)")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Remove password protection from PDFs you are authorized to open so government portals accept them. Runs 100% in your browser — neither your PDF nor your password leaves your device.",
              "अपने ई-आधार या बैंक स्टेटमेंट PDF से पासवर्ड सुरक्षा हटाएं ताकि सरकारी पोर्टल उसे स्वीकार कर सके। न आपकी फ़ाइल और न ही पासवर्ड डिवाइस से बाहर जाता है।",
              "सरकारी पोर्टलने फाइल स्वीकारावी म्हणून तुमच्या अधिकृत PDF वरील पासवर्ड काढा. तुमची फाइल किंवा पासवर्ड डिव्हाइसबाहेर जात नाही."
            )}
          </p>
        </div>

        <form onSubmit={handleUnlock} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => !unlocking && fileRef.current?.click()}
            onKeyDown={(e) => !unlocking && (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">🔐</div>
            <div className="font-semibold text-sm mb-1">
              {selectedFile ? `Selected: ${selectedFile.name}` : "Click to choose password-protected PDF"}
            </div>
            <div className="text-xs text-gray-400">Max 50MB · Processed locally in your browser</div>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onSelectFile(e.target.files[0])}
            />
          </div>

          <div>
            <label htmlFor="pdf-password" className="block text-sm font-semibold mb-1">
              PDF Password
            </label>
            <div className="flex gap-2">
              <input
                id="pdf-password"
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your authorized PDF password"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Tip: e-Aadhaar password is usually the first 4 letters of your name (CAPS) + birth year (e.g. RAHU1998).
            </p>
          </div>

          <button
            type="submit"
            disabled={!selectedFile || unlocking}
            className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
          >
            {unlocking ? "Unlocking locally in browser…" : "Unlock & Create Clean PDF"}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {outUrl && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-3">
            <div className="text-sm font-semibold text-green-700">
              ✅ Unlocked PDF Ready ({pageCount} pages · {outKb} KB)
            </div>
            <a
              href={outUrl}
              download={`unlocked-${selectedFile?.name || "document.pdf"}`}
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors"
            >
              ⬇ Download Unlocked PDF ({outKb} KB)
            </a>
            <ShareResultActions
              fileUrl={outUrl}
              fileName={`unlocked-${selectedFile?.name || "document.pdf"}`}
              mimeType="application/pdf"
              title="Unlocked PDF"
            />
            <Link href="/tools/pdf-compressor" className="inline-block text-xs text-blue-700 font-semibold hover:underline">
              Over 300 KB? Compress with PDF Compressor →
            </Link>
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to unlock your PDF for portal upload", "पोर्टल अपलोड के लिए PDF अनलॉक कैसे करें", "पोर्टल अपलोडसाठी PDF अनलॉक कसा करावा")}
          steps={HOW_TO_STEPS}
          notesTitle={pick("Common Indian PDF password formats", "भारतीय PDF पासवर्ड के सामान्य फॉर्मेट", "भारतीय PDF पासवर्डचे सामान्य फॉरमॅट")}
          notes={PASSWORD_FORMATS}
          faqs={FAQS}
          relatedTools={[
            { href: "/tools/pdf-compressor", label: "PDF Compressor" },
            { href: "/tools/pdf-merge", label: "Merge PDF" },
            { href: "/tools/organize-pdf", label: "Organize PDF" },
          ]}
        />
      </div>
    </main>
  );
}

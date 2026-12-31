"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { DOC_SPECS } from "@/lib/doc-specs";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import ToolGuideSection from "@/components/ToolGuideSection";
import { useLang } from "@/components/LangProvider";
import { buildBreadcrumbSchema, buildFaqSchema, buildHowToSchema, buildWebAppSchema } from "@/lib/schema";

const CHECK_DOC_TYPES = Object.keys(DOC_SPECS).filter((k) => !DOC_SPECS[k].isCustom);

const HOW_TO_STEPS = [
  { name: "Choose your target portal or exam", text: "Select Indian Passport, NSDL PAN, UPSC/SSC, UK Visa, US Visa, or any other preset." },
  { name: "Upload your existing photo", text: "Select the JPG or PNG file you plan to upload. Nothing is sent to any server." },
  { name: "Review your compliance scorecard", text: "See pass/warning results for KB limit, pixel dimensions, sharpness, lighting, and face centering." },
];

const FAQS = [
  { q: "Does this check my photo without uploading it?", a: "Yes. Dimensions, KB size, sharpness, brightness, and face centering all run locally in your browser." },
  { q: "What if my photo fails the KB size or dimension check?", a: "Click 'Fix in Photo Editor' below your scorecard to resize, re-crop, or replace the background in seconds." },
  { q: "Why does it check face centering and lighting?", a: "Portals like SSC, UPSC, and Passport Seva reject photos that are too dark, blurry, or off-center even when the KB size is correct." },
];

function analyzeCanvasMetrics(canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  const data = ctx.getImageData(0, 0, w, h).data;

  let lumSum = 0;
  let lapSum = 0;
  const gray = new Float32Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    gray[p] = l;
    lumSum += l;
  }
  const avgLum = lumSum / (w * h);

  let count = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const lap = Math.abs(4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - w] - gray[idx + w]);
      lapSum += lap;
      count++;
    }
  }
  const avgSharpness = count > 0 ? lapSum / count : 0;
  return { avgLum, avgSharpness };
}

export default function PhotoCheckerClient() {
  const { pick } = useLang();
  const [docType, setDocType] = useState("Indian Passport");
  const [checking, setChecking] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const spec = DOC_SPECS[docType];

  const runCheck = async (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid JPG, PNG, or WEBP image.");
      return;
    }
    setError(null);
    setChecking(true);
    setReport(null);

    try {
      const url = URL.createObjectURL(file);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });

      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not read image"));
        el.src = url;
      });

      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const kb = Math.round((file.size / 1024) * 10) / 10;

      // Probe canvas for lighting, sharpness, and face detection
      const probe = document.createElement("canvas");
      probe.width = 240;
      probe.height = Math.max(1, Math.round((240 * h) / w));
      const pCtx = probe.getContext("2d", { willReadFrequently: true });
      pCtx.drawImage(img, 0, 0, probe.width, probe.height);

      const { avgLum, avgSharpness } = analyzeCanvasMetrics(probe);

      // Expected dimensions at 300 DPI
      const expW = spec.pxW || Math.round((spec.unit === "mm" ? spec.w / 25.4 : spec.w) * (spec.dpi || 300));
      const expH = spec.pxH || Math.round((spec.unit === "mm" ? spec.h / 25.4 : spec.h) * (spec.dpi || 300));
      const sizeOk = (spec.minKb ? kb >= spec.minKb : true) && kb <= spec.maxKb;
      const exactDimOk = spec.pxW ? Math.abs(w - expW) <= 4 && Math.abs(h - expH) <= 4 : Math.abs(w / h - expW / expH) <= 0.06;
      const formatOk = file.type === "image/jpeg";
      const lightingOk = avgLum >= 65 && avgLum <= 235;
      const sharpOk = avgSharpness >= 6;

      let faceOk = null;
      let faceMsg = "Face check skipped for signature";
      if (!spec.isSignature) {
        try {
          const { FilesetResolver, FaceDetector } = await import("@mediapipe/tasks-vision");
          const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
          const detector = await FaceDetector.createFromOptions(vision, {
            baseOptions: { modelAssetPath: "/mediapipe/blaze_face_short_range.tflite" },
            runningMode: "IMAGE",
            minDetectionConfidence: 0.55,
          });
          const res = await detector.detect(probe);
          detector.close();
          if (!res.detections?.length) {
            faceOk = false;
            faceMsg = "No clear front-facing face detected";
          } else {
            const box = res.detections[0].boundingBox;
            const cx = (box.originX + box.width / 2) / probe.width;
            const cy = (box.originY + box.height / 2) / probe.height;
            const centered = Math.abs(cx - 0.5) <= 0.12 && cy >= 0.25 && cy <= 0.58;
            faceOk = centered;
            faceMsg = centered ? "Face detected & well centered" : "Face looks off-center — re-crop recommended";
          }
        } catch {
          faceOk = null;
          faceMsg = "Face check unavailable in this browser";
        }
      }

      const checks = [
        {
          label: "File Size (KB)",
          ok: sizeOk,
          detail: `${kb} KB (required: ${spec.minKb ? `${spec.minKb}–${spec.maxKb}` : `≤ ${spec.maxKb}`} KB)`,
        },
        {
          label: spec.pxW ? "Exact Pixel Dimensions" : "Aspect Ratio & Size",
          ok: exactDimOk,
          detail: `${w}×${h} px (target: ${expW}×${expH} px)`,
        },
        {
          label: "File Format (JPEG)",
          ok: formatOk,
          detail: formatOk ? "JPEG (.jpg)" : `${file.type} — most portals require .JPG`,
        },
        {
          label: "Lighting / Exposure",
          ok: lightingOk,
          detail: avgLum < 65 ? "Photo looks too dark" : avgLum > 235 ? "Photo looks overexposed" : "Brightness looks balanced",
        },
        {
          label: "Sharpness",
          ok: sharpOk,
          detail: sharpOk ? "Clear and sharp" : "Photo looks slightly blurry",
        },
      ];

      if (faceOk !== null) {
        checks.push({
          label: "Face Centering",
          ok: faceOk,
          detail: faceMsg,
        });
      }

      setReport({
        checks,
        passedAll: checks.every((c) => c.ok),
      });
    } catch (err) {
      setError(err.message || "Could not analyze image");
    } finally {
      setChecking(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd
        data={[
          buildWebAppSchema({
            name: "Passport & Exam Photo Compliance Checker",
            description: "Check if your photo meets PAN, Passport, SSC, UPSC, NEET, or Visa specifications.",
            path: "/tools/photo-checker",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Photo Compliance Checker", path: "/tools/photo-checker" },
          ]),
          buildHowToSchema({
            name: "How to check if a passport or exam photo meets portal rules",
            description: "Validate dimensions, KB size, lighting, sharpness, and face centering.",
            steps: HOW_TO_STEPS,
          }),
          buildFaqSchema(FAQS),
        ]}
      />
      <SiteNav current="tools" />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <BackToHome parentHref="/tools" parentLabel={pick("Tools", "टूल्स", "टूल्स")} current={pick("Photo Checker", "फोटो चेकर", "फोटो तपासणी")} />

        <div>
          <h1 className="text-2xl font-bold mb-1">
            ✅ {pick("Passport & Exam Photo Compliance Checker", "पासपोर्ट और परीक्षा फोटो क्वालिटी चेकर", "पासपोर्ट आणि परीक्षा फोटो तपासणी")}
          </h1>
          <p className="text-sm text-gray-500">
            {pick(
              "Upload an existing photo to verify KB size, pixel dimensions, format, lighting, sharpness, and face centering before portal submission.",
              "पोर्टल पर अपलोड करने से पहले अपनी फोटो का KB साइज, पिक्सेल, रोशनी और चेहरा जांचें।",
              "पोर्टलवर अपलोड करण्यापूर्वी तुमच्या फोटोचा KB साइज, पिक्सेल, प्रकाश आणि चेहरा तपासा."
            )}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2">
              {pick("Target Document / Exam", "लक्ष्य डॉक्यूमेंट / परीक्षा", "लक्ष्य कागदपत्र / परीक्षा")}
            </label>
            <select
              value={docType}
              onChange={(e) => {
                setDocType(e.target.value);
                setReport(null);
              }}
              className="w-full sm:w-96 border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              {CHECK_DOC_TYPES.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => !checking && fileRef.current?.click()}
            onKeyDown={(e) => !checking && (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="upload-zone rounded-xl p-8 text-center cursor-pointer"
          >
            <div className="text-4xl mb-2">{checking ? "⚙️" : "🔍"}</div>
            <div className="font-semibold text-sm mb-1">
              {checking ? pick("Checking photo…", "फोटो जांचा जा रहा है…", "फोटो तपासला जात आहे…") : pick("Click to upload photo to check", "जांचने के लिए फोटो चुनें", "तपासण्यासाठी फोटो निवडा")}
            </div>
            <div className="text-xs text-gray-400">JPG, PNG, WEBP · Runs locally in your browser</div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && runCheck(e.target.files[0])}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>
        )}

        {report && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className={`text-sm font-bold ${report.passedAll ? "text-green-700" : "text-amber-700"}`}>
                {report.passedAll
                  ? `✅ Ready for ${docType}`
                  : `⚠️ Needs adjustment for ${docType}`}
              </div>
              <Link
                href={`/editor?type=${encodeURIComponent(docType)}`}
                className="text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg"
              >
                {report.passedAll ? "Edit in Photo Editor →" : "Fix Automatically in Photo Editor →"}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-start">
              {previewUrl && (
                <div className="text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewUrl} alt="Checked photo" className="max-h-48 mx-auto rounded-lg border border-gray-200" />
                </div>
              )}
              <div className="sm:col-span-2 divide-y divide-gray-100">
                {report.checks.map((c) => (
                  <div key={c.label} className="py-2.5 flex items-start justify-between gap-3 text-xs sm:text-sm">
                    <div>
                      <div className="font-semibold text-gray-900">{c.label}</div>
                      <div className="text-xs text-gray-500">{c.detail}</div>
                    </div>
                    <span className={`font-bold shrink-0 ${c.ok ? "text-green-700" : "text-red-600"}`}>
                      {c.ok ? "✅ Pass" : "❌ Fix"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <ToolGuideSection
          howToTitle={pick("How to check photo compliance", "फोटो क्वालिटी कैसे जांचें", "फोटोची गुणवत्ता कशी तपासावी")}
          steps={HOW_TO_STEPS}
          faqs={FAQS}
          relatedTools={[
            { href: `/editor?type=${encodeURIComponent(docType)}`, label: "Fix in Photo Editor" },
            { href: "/tools/print-sheet", label: "4×6 / A4 Print Sheet Builder" },
            { href: "/tools/form-bundle", label: "Photo + Signature Bundle" },
          ]}
        />
      </div>
    </main>
  );
}

"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BG_COLORS, DOC_SPECS, resolveBgColor, resolveDocType } from "@/lib/doc-specs";
import { parseJsonResponse, shrinkBlobForUpload } from "@/lib/client-upload";
import { useLang } from "@/components/LangProvider";
import SiteNav from "@/components/SiteNav";
import BackToHome from "@/components/BackToHome";
import SignaturePad from "@/components/SignaturePad";

const MAX_UPLOAD_MB = 10;

function computeNormalizedCrop(imgW, imgH, targetAspect, zoom, offsetX, offsetY) {
  const imgAspect = imgW / imgH;
  let baseW = 1;
  let baseH = 1;
  if (imgAspect > targetAspect) {
    baseW = targetAspect / imgAspect;
  } else {
    baseH = imgAspect / targetAspect;
  }
  const w = baseW / zoom;
  const h = baseH / zoom;
  const maxShiftX = 1 - w;
  const maxShiftY = 1 - h;
  const x = Math.max(0, Math.min(maxShiftX, ((offsetX + 100) / 200) * maxShiftX));
  const y = Math.max(0, Math.min(maxShiftY, ((offsetY + 100) / 200) * maxShiftY));
  return { x, y, w, h };
}

export default function PhotoEditor({ initialType = null, compact = false }) {
  const { t } = useLang();
  const params = useSearchParams();
  const initType = resolveDocType(initialType || params.get("type"));

  const [docType, setDocType] = useState(initType);
  const [bgColor, setBgColor] = useState(() => resolveBgColor(null, initType));
  const [stage, setStage] = useState("upload"); // upload | processing | done
  const [statusText, setStatusText] = useState("");
  const [originalUrl, setOriginalUrl] = useState(null);
  const [cutoutBlob, setCutoutBlob] = useState(null);
  const [cutoutDims, setCutoutDims] = useState(null);
  const [processedUrl, setProcessedUrl] = useState(null);
  const [printUrl, setPrintUrl] = useState(null);
  const [print4x6Url, setPrint4x6Url] = useState(null);
  const [resultMeta, setResultMeta] = useState(null);
  const [useStamp, setUseStamp] = useState(false);
  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState("");
  const [customW, setCustomW] = useState(200);
  const [customH, setCustomH] = useState(250);
  const [customMinKb, setCustomMinKb] = useState(10);
  const [customMaxKb, setCustomMaxKb] = useState(50);
  const [dpi, setDpi] = useState(() => DOC_SPECS[initType]?.dpi || 300);
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [sigMode, setSigMode] = useState("upload");
  const [skipAi, setSkipAi] = useState(false);
  const [aiProgress, setAiProgress] = useState(null);
  const [facingMode, setFacingMode] = useState("user");
  const [camStatus, setCamStatus] = useState({ aligned: false, hintKey: "camCenter" });
  const [countdown, setCountdown] = useState(null);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [bgWarning, setBgWarning] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Interactive framing controls (applied on demand using cached cutoutBlob)
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [userAdjusted, setUserAdjusted] = useState(false);
  const [isReframing, setIsReframing] = useState(false);

  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const countdownRef = useRef(null);
  const liveCanvasRef = useRef(null);
  const cutoutImgRef = useRef(null);
  const syncTimerRef = useRef(null);
  const spec = DOC_SPECS[docType] || DOC_SPECS["Indian Passport"];

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
    };
  }, [originalUrl]);

  const stopCamera = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setCountdown(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const openCamera = async (mode = facingMode) => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera is not supported in this browser. Please upload a photo from your gallery.");
      return;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setError("Could not access camera. Please allow camera permission or upload a photo.");
    }
  };

  const flipCamera = () => {
    const next = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    openCamera(next);
  };

  // Real-time green/red face alignment check using MediaPipe BlazeFace (cross-browser, on-device)
  useEffect(() => {
    if (!cameraOpen) return;
    let cancelled = false;
    let timer = null;
    let mpDetector = null;

    const probeCanvas = document.createElement("canvas");
    probeCanvas.width = 320;
    probeCanvas.height = 240;

    const initAndRun = async () => {
      try {
        const { FilesetResolver, FaceDetector } = await import("@mediapipe/tasks-vision");
        if (cancelled) return;
        const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
        if (cancelled) return;
        mpDetector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/blaze_face_short_range.tflite",
          },
          runningMode: "IMAGE",
          minDetectionConfidence: 0.6,
        });
      } catch {
        // Fallback to native FaceDetector if available
        if (typeof window !== "undefined" && "FaceDetector" in window) {
          mpDetector = {
            _native: new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }),
            detect: async (canvas) => {
              const faces = await mpDetector._native.detect(canvas);
              return {
                detections: faces.map((f) => ({
                  boundingBox: {
                    originX: f.boundingBox.x,
                    originY: f.boundingBox.y,
                    width: f.boundingBox.width,
                    height: f.boundingBox.height,
                  },
                  keypoints: [],
                })),
              };
            },
          };
        }
      }

      if (cancelled) {
        mpDetector?.close?.();
        return;
      }

      timer = setInterval(async () => {
        const video = videoRef.current;
        if (!video || video.readyState < 2 || !video.videoWidth || cancelled) return;

        const ctx = probeCanvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(video, 0, 0, 320, 240);

        // 1. Check lighting inside the oval region
        const imgData = ctx.getImageData(100, 40, 120, 136).data;
        let lumSum = 0;
        for (let i = 0; i < imgData.length; i += 4) {
          lumSum += 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
        }
        const avgLum = lumSum / (imgData.length / 4);
        if (avgLum < 45) {
          if (!cancelled) setCamStatus({ aligned: false, hintKey: "camDark" });
          return;
        }

        if (!mpDetector) {
          if (!cancelled) setCamStatus({ aligned: false, hintKey: "camCenter" });
          return;
        }

        try {
          const result = await mpDetector.detect(probeCanvas);
          if (cancelled) return;
          const detections = result?.detections || [];
          if (!detections.length) {
            setCamStatus({ aligned: false, hintKey: "camCenter" });
            return;
          }

          const box = detections[0].boundingBox;
          const cx = (box.originX + box.width / 2) / 320;
          const cy = (box.originY + box.height / 2) / 240;
          const relH = box.height / 240;

          // Check keypoints (eyes & mouth) when available so partial faces / forehead-only don't pass
          const kps = detections[0].keypoints || [];
          let keypointsInOval = true;
          if (kps.length >= 4) {
            const [rightEye, leftEye, , mouth] = kps;
            const eyesOk =
              rightEye.y >= 0.22 &&
              rightEye.y <= 0.52 &&
              leftEye.y >= 0.22 &&
              leftEye.y <= 0.52 &&
              Math.abs(rightEye.x - 0.5) <= 0.15 &&
              Math.abs(leftEye.x - 0.5) <= 0.15;
            const mouthOk = mouth.y >= 0.4 && mouth.y <= 0.72 && Math.abs(mouth.x - 0.5) <= 0.14;
            keypointsInOval = eyesOk && mouthOk;
          }

          if (relH < 0.3) {
            setCamStatus({ aligned: false, hintKey: "camCloser" });
          } else if (relH > 0.65) {
            setCamStatus({ aligned: false, hintKey: "camBack" });
          } else if (!keypointsInOval || Math.abs(cx - 0.5) > 0.09 || cy < 0.31 || cy > 0.52) {
            setCamStatus({ aligned: false, hintKey: "camCenter" });
          } else {
            setCamStatus({ aligned: true, hintKey: "camPerfect" });
          }
        } catch {
          if (!cancelled) setCamStatus({ aligned: false, hintKey: "camCenter" });
        }
      }, 200);
    };

    initAndRun();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      mpDetector?.close?.();
    };
  }, [cameraOpen]);

  const sendToServer = useCallback(async (blob, type, bg, crop = null, existingBgWarning = null, stamp = null) => {
    const form = new FormData();
    form.append("photo", blob, "photo.png");
    form.append("docType", type);
    form.append("bgColor", bg);
    if (DOC_SPECS[type]?.isCustom) {
      form.append("customW", String(customW));
      form.append("customH", String(customH));
      form.append("customMinKb", String(customMinKb));
      form.append("customMaxKb", String(customMaxKb));
    }
    form.append("dpi", String(dpi));
    form.append("brightness", String(brightness));
    form.append("contrast", String(contrast));
    if (crop) {
      form.append("crop", JSON.stringify(crop));
    }
    if (stamp?.enabled) {
      if (stamp.name) form.append("stampName", stamp.name);
      if (stamp.date) form.append("stampDate", stamp.date);
    }

    const res = await fetch("/api/process-photo", { method: "POST", body: form });
    const data = await parseJsonResponse(res);

    const warnings = [existingBgWarning];
    if (data.withinLimit === false) {
      warnings.push(`The photo is ${data.sizeKb}KB, above the ${data.maxKb}KB limit for ${type}.`);
    } else if (data.belowMin) {
      warnings.push(`The photo is ${data.sizeKb}KB, below the ${data.minKb}KB minimum for ${type}.`);
    }

    setProcessedUrl(data.processedUrl);
    setPrintUrl(data.printUrl);
    setPrint4x6Url(data.print4x6Url || null);
    setResultMeta({
      sizeKb: data.sizeKb,
      minKb: data.minKb,
      maxKb: data.maxKb,
      withinLimit: data.withinLimit,
      belowMin: data.belowMin,
      qualityChecks: data.qualityChecks || null,
      dimensions: data.dimensions,
      printCount: data.printCount ?? 8,
      print4x6Count: data.print4x6Count ?? 0,
      isSignature: Boolean(data.isSignature),
    });
    setWarning(warnings.filter(Boolean).join(" ") || null);
  }, [customW, customH, customMinKb, customMaxKb, dpi, brightness, contrast]);

  const readBlobDimensions = (blob) =>
    new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ w: img.naturalWidth, h: img.naturalHeight });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });

  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setError(`That photo is larger than ${MAX_UPLOAD_MB}MB. Please choose a smaller one.`);
      return;
    }
    setError(null);
    setWarning(null);
    setBgWarning(null);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(1);
    setContrast(1);
    setUserAdjusted(false);
    setOriginalUrl(URL.createObjectURL(file));
    setStage("processing");
    setAiProgress(null);
    setStatusText(
      spec.isSignature
        ? "Resizing and compressing signature…"
        : skipAi
          ? "Cropping and resizing your photo (AI skipped)…"
          : "Removing background on your device (first run caches the AI model)…"
    );

    try {
      let upload = file;
      let localBgWarning = null;
      if (!spec.isSignature && !skipAi) {
        try {
          const { removeBackground } = await import("@imgly/background-removal");
          upload = await removeBackground(file, {
            model: "isnet_quint8",
            output: { format: "image/png" },
            progress: (_key, current, total) => {
              if (total > 0) {
                setAiProgress(Math.min(100, Math.round((current / total) * 100)));
              }
            },
          });
        } catch (bgErr) {
          console.warn("Background removal failed, using original:", bgErr);
          localBgWarning = "We couldn't remove the background automatically, so your original background was kept. Retake the photo against a plain white wall, or try again.";
        } finally {
          setAiProgress(null);
        }
      }

      upload = await shrinkBlobForUpload(upload, 1400);
      setBgWarning(localBgWarning);
      setCutoutBlob(upload);
      const dims = await readBlobDimensions(upload);
      setCutoutDims(dims);

      const objUrl = URL.createObjectURL(upload);
      const decoded = new Image();
      decoded.onload = () => {
        URL.revokeObjectURL(objUrl);
        cutoutImgRef.current = decoded;
      };
      decoded.onerror = () => URL.revokeObjectURL(objUrl);
      decoded.src = objUrl;

      setStatusText("Cropping, resizing to 300 DPI, and building print sheets…");
      await sendToServer(upload, docType, bgColor, null, localBgWarning, {
        enabled: useStamp,
        name: stampName,
        date: stampDate,
      });
      setStage("done");
    } catch (e) {
      setError(e.message);
      setStage("upload");
    }
  }, [docType, bgColor, spec.isSignature, skipAi, useStamp, stampName, stampDate, sendToServer]);

  const scheduleServerSync = useCallback(
    (nextZoom, nextOffsetX, nextOffsetY, nextBrightness, nextContrast) => {
      if (!cutoutBlob || !cutoutDims) return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(async () => {
        setIsReframing(true);
        setError(null);
        try {
          const targetAspect = spec.isCustom && customH > 0 ? customW / customH : spec.w / spec.h;
          const crop = computeNormalizedCrop(
            cutoutDims.w,
            cutoutDims.h,
            targetAspect,
            nextZoom,
            nextOffsetX,
            nextOffsetY
          );
          const form = new FormData();
          form.append("photo", cutoutBlob, "photo.png");
          form.append("docType", docType);
          form.append("bgColor", bgColor);
          if (DOC_SPECS[docType]?.isCustom) {
            form.append("customW", String(customW));
            form.append("customH", String(customH));
            form.append("customMinKb", String(customMinKb));
            form.append("customMaxKb", String(customMaxKb));
          }
          form.append("dpi", String(dpi));
          form.append("brightness", String(nextBrightness));
          form.append("contrast", String(nextContrast));
          form.append("crop", JSON.stringify(crop));
          if (useStamp) {
            if (stampName) form.append("stampName", stampName);
            if (stampDate) form.append("stampDate", stampDate);
          }
          const res = await fetch("/api/process-photo", { method: "POST", body: form });
          const data = await res.json();
          if (res.ok) {
            setProcessedUrl(data.processedUrl);
            setPrintUrl(data.printUrl);
            setPrint4x6Url(data.print4x6Url || null);
            setResultMeta({
              sizeKb: data.sizeKb,
              minKb: data.minKb,
              maxKb: data.maxKb,
              withinLimit: data.withinLimit,
              belowMin: data.belowMin,
              qualityChecks: data.qualityChecks || null,
              dimensions: data.dimensions,
              printCount: data.printCount ?? 8,
              print4x6Count: data.print4x6Count ?? 0,
              isSignature: Boolean(data.isSignature),
            });
          }
        } catch {
          // ignore transient sync error; Apply button remains available
        } finally {
          setIsReframing(false);
        }
      }, 350);
    },
    [
      cutoutBlob,
      cutoutDims,
      spec.isCustom,
      spec.w,
      spec.h,
      customW,
      customH,
      customMinKb,
      customMaxKb,
      docType,
      bgColor,
      dpi,
      useStamp,
      stampName,
      stampDate,
    ]
  );

  // Instant 60fps live canvas preview whenever any slider or bgColor changes
  useEffect(() => {
    if (stage !== "done" || !userAdjusted || !liveCanvasRef.current || !cutoutImgRef.current || !cutoutDims) {
      return;
    }
    const canvas = liveCanvasRef.current;
    const img = cutoutImgRef.current;
    const targetAspect = spec.isCustom && customH > 0 ? customW / customH : spec.w / spec.h;
    const previewH = 300;
    const previewW = Math.max(80, Math.round(previewH * targetAspect));
    canvas.width = previewW;
    canvas.height = previewH;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = BG_COLORS[bgColor]?.hex || "#ffffff";
    ctx.fillRect(0, 0, previewW, previewH);

    const crop = computeNormalizedCrop(cutoutDims.w, cutoutDims.h, targetAspect, zoom, offsetX, offsetY);
    ctx.save();
    ctx.filter = `brightness(${brightness}) contrast(${contrast})`;
    ctx.drawImage(
      img,
      crop.x * cutoutDims.w,
      crop.y * cutoutDims.h,
      crop.w * cutoutDims.w,
      crop.h * cutoutDims.h,
      0,
      0,
      previewW,
      previewH
    );
    ctx.restore();

    if (useStamp && !spec.isSignature && (stampName.trim() || stampDate.trim())) {
      const stripH = Math.round(previewH * 0.15);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, previewH - stripH, previewW, stripH);
      ctx.fillStyle = "#111827";
      ctx.textAlign = "center";
      ctx.font = "bold 12px Arial, sans-serif";
      const lines = [stampName.trim(), stampDate.trim()].filter(Boolean);
      if (lines.length === 2) {
        ctx.fillText(lines[0], previewW / 2, previewH - stripH + 17);
        ctx.font = "11px Arial, sans-serif";
        ctx.fillText(lines[1], previewW / 2, previewH - stripH + 34);
      } else {
        ctx.fillText(lines[0], previewW / 2, previewH - Math.round(stripH * 0.35));
      }
    }
  }, [
    stage,
    userAdjusted,
    zoom,
    offsetX,
    offsetY,
    brightness,
    contrast,
    bgColor,
    useStamp,
    stampName,
    stampDate,
    cutoutDims,
    spec.isCustom,
    spec.w,
    spec.h,
    spec.isSignature,
    customW,
    customH,
  ]);

  const handleApplyCrop = async () => {
    if (!cutoutBlob || !cutoutDims) return;
    setIsReframing(true);
    setError(null);
    try {
      const targetAspect = spec.isCustom && customH > 0 ? customW / customH : spec.w / spec.h;
      const crop = computeNormalizedCrop(
        cutoutDims.w,
        cutoutDims.h,
        targetAspect,
        zoom,
        offsetX,
        offsetY
      );
      await sendToServer(cutoutBlob, docType, bgColor, crop, bgWarning, {
        enabled: useStamp,
        name: stampName,
        date: stampDate,
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setIsReframing(false);
    }
  };

  const handleAutoFrame = async () => {
    if (!cutoutBlob) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(1);
    setContrast(1);
    setUserAdjusted(false);
    setIsReframing(true);
    setError(null);
    try {
      await sendToServer(cutoutBlob, docType, bgColor, null, bgWarning, {
        enabled: useStamp,
        name: stampName,
        date: stampDate,
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setIsReframing(false);
    }
  };

  const handleBgChange = async (nextBg) => {
    setBgColor(nextBg);
    if (stage === "done" && cutoutBlob) {
      setIsReframing(true);
      setError(null);
      try {
        const targetAspect = spec.isCustom && customH > 0 ? customW / customH : spec.w / spec.h;
        const crop =
          cutoutDims && (zoom !== 1 || offsetX !== 0 || offsetY !== 0)
            ? computeNormalizedCrop(cutoutDims.w, cutoutDims.h, targetAspect, zoom, offsetX, offsetY)
            : null;
        await sendToServer(cutoutBlob, docType, nextBg, crop, bgWarning, {
          enabled: useStamp,
          name: stampName,
          date: stampDate,
        });
      } catch (e) {
        setError(e.message);
      } finally {
        setIsReframing(false);
      }
    }
  };

  const resetUpload = () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    cutoutImgRef.current = null;
    setUserAdjusted(false);
    setStage("upload");
    setProcessedUrl(null);
    setPrintUrl(null);
    setPrint4x6Url(null);
    setResultMeta(null);
    setCutoutBlob(null);
    setCutoutDims(null);
    setWarning(null);
    setBgWarning(null);
    setError(null);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onDropzoneKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileRef.current?.click();
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        stopCamera();
        if (blob) {
          const captured = new File([blob], "selfie.jpg", { type: "image/jpeg" });
          handleFile(captured);
        }
      },
      "image/jpeg",
      0.95
    );
  };

  const startCaptureCountdown = () => {
    if (countdown !== null) return;
    let remaining = 3;
    setCountdown(remaining);
    countdownRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
        setCountdown(null);
        captureFromCamera();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const content = (
    <div className={compact ? "max-w-4xl mx-auto" : "max-w-4xl mx-auto px-4 py-8 space-y-6"}>
      {!compact && <BackToHome current="Photo & Signature Editor" />}
      {/* PROGRESS */}
        <div className="flex items-center gap-2 mb-6 text-sm">
          {["Upload", "Processing", "Download"].map((s, i) => {
            const stageMap = { upload: 0, processing: 1, done: 2 };
            const current = stageMap[stage] ?? 0;
            return (
              <span key={s} className={`flex items-center gap-2 ${i <= current ? "text-blue-700 font-semibold" : "text-gray-400"}`}>
                <span className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${i < current ? "bg-blue-700 text-white" : i === current ? "border-2 border-blue-700 text-blue-700" : "border border-gray-300 text-gray-400"}`}>
                  {i < current ? "✓" : i + 1}
                </span>
                {s}
                {i < 2 && <span className="text-gray-200">›</span>}
              </span>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT: UNIFIED SETTINGS PANEL */}
          <div>
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              <div className="p-5">
                <label htmlFor="doc-type-select" className="block text-sm font-semibold mb-2">Document Type</label>
                <select
                  id="doc-type-select"
                  value={docType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setDocType(nextType);
                    setBgColor(resolveBgColor(null, nextType));
                    setDpi(DOC_SPECS[nextType]?.dpi || 300);
                    if (stage === "done") resetUpload();
                  }}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={stage === "processing"}
                >
                  {Object.keys(DOC_SPECS).map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1.5">{spec.label}</p>
                {spec.isCustom && (
                  <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                    <label className="block text-gray-600">
                      Width (px)
                      <input
                        type="number"
                        min={50}
                        max={2400}
                        value={customW}
                        onChange={(e) => setCustomW(Number(e.target.value) || 200)}
                        className="mt-1 w-full border border-gray-300 rounded px-2 py-1 text-gray-900"
                      />
                    </label>
                    <label className="block text-gray-600">
                      Height (px)
                      <input
                        type="number"
                        min={50}
                        max={2400}
                        value={customH}
                        onChange={(e) => setCustomH(Number(e.target.value) || 250)}
                        className="mt-1 w-full border border-gray-300 rounded px-2 py-1 text-gray-900"
                      />
                    </label>
                    <label className="block text-gray-600">
                      Min KB
                      <input
                        type="number"
                        min={0}
                        max={5000}
                        value={customMinKb}
                        onChange={(e) => setCustomMinKb(Number(e.target.value) || 0)}
                        className="mt-1 w-full border border-gray-300 rounded px-2 py-1 text-gray-900"
                      />
                    </label>
                    <label className="block text-gray-600">
                      Max KB
                      <input
                        type="number"
                        min={5}
                        max={5000}
                        value={customMaxKb}
                        onChange={(e) => setCustomMaxKb(Number(e.target.value) || 50)}
                        className="mt-1 w-full border border-gray-300 rounded px-2 py-1 text-gray-900"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="text-sm font-semibold mb-2">Resolution (DPI)</div>
                <div className="grid grid-cols-3 gap-2">
                  {[200, 300, 600].map((val) => (
                    <button
                      key={val}
                      type="button"
                      disabled={stage === "processing" || isReframing}
                      onClick={() => setDpi(val)}
                      className={`py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        dpi === val
                          ? "border-blue-600 bg-blue-50 text-blue-800"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      }`}
                    >
                      {val} DPI
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-1.5">300 DPI standard · 200 DPI NSDL · 600 DPI UTI sig</p>
                {!spec.isSignature && (
                  <label className="mt-3 flex items-start gap-2 text-xs text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skipAi}
                      disabled={stage === "processing" || isReframing}
                      onChange={(e) => setSkipAi(e.target.checked)}
                      className="mt-0.5 rounded border-gray-300"
                    />
                    <span>Background already plain (Skip AI · Instant)</span>
                  </label>
                )}
              </div>

              {!spec.isSignature && (
                <div className="p-5">
                  <div className="text-sm font-semibold mb-2">Background Color</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(BG_COLORS).map(([key, bg]) => (
                      <button
                        key={key}
                        type="button"
                        disabled={stage === "processing" || isReframing}
                        onClick={() => handleBgChange(key)}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors text-left ${
                          bgColor === key
                            ? "border-blue-600 bg-blue-50 text-blue-800"
                            : "border-gray-200 hover:border-gray-300 text-gray-700"
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-gray-300 shrink-0"
                          style={{ backgroundColor: bg.hex }}
                        />
                        <span className="truncate">{bg.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!spec.isSignature && (
                <div className="p-5 space-y-2.5">
                  <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useStamp}
                      onChange={(e) => setUseStamp(e.target.checked)}
                      disabled={stage === "processing"}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Name &amp; Date on Photo</span>
                  </label>
                  <p className="text-xs text-gray-400">Optional for SSC / UPSC / State exam forms.</p>
                  {useStamp && (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        maxLength={36}
                        placeholder="Applicant Name (e.g. RAHUL SHARMA)"
                        value={stampName}
                        onChange={(e) => setStampName(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        maxLength={20}
                        placeholder="Date (e.g. 24-12-2026)"
                        value={stampDate}
                        onChange={(e) => setStampDate(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="p-5 bg-gray-50/70 rounded-b-xl text-xs text-gray-600 space-y-1">
                <div className="font-semibold text-gray-900 mb-1">Specs: {docType}</div>
                <div>Size: {spec.isCustom ? `${customW}×${customH} px (${dpi} DPI)` : spec.pxW ? `${spec.pxW}×${spec.pxH} px (${dpi} DPI)` : `${spec.w}×${spec.h} ${spec.unit} (${dpi} DPI)`}</div>
                <div>Background: {BG_COLORS[bgColor]?.label || "Pure White"}</div>
                <div>File size: {spec.isCustom ? `${customMinKb}–${customMaxKb}KB` : spec.minKb ? `${spec.minKb}–${spec.maxKb}KB` : `≤ ${spec.maxKb}KB`}</div>
              </div>
            </div>
          </div>

          {/* RIGHT: MAIN AREA */}
          <div className="md:col-span-2 space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
                ⚠️ {error}
              </div>
            )}

            {/* UPLOAD STAGE */}
            {stage === "upload" && !cameraOpen && (
              <div className="space-y-3">
                {spec.isSignature && (
                  <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setSigMode("upload")}
                      className={`px-3 py-1.5 rounded-md transition-colors ${
                        sigMode === "upload" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      Upload Image
                    </button>
                    <button
                      type="button"
                      onClick={() => setSigMode("draw")}
                      className={`px-3 py-1.5 rounded-md transition-colors ${
                        sigMode === "draw" ? "bg-blue-700 text-white" : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      ✍️ Draw / Scribble Signature
                    </button>
                  </div>
                )}

                {spec.isSignature && sigMode === "draw" ? (
                  <SignaturePad onComplete={(file) => handleFile(file)} />
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Upload a photo by clicking or dragging and dropping"
                    className={`upload-zone bg-white rounded-xl p-10 text-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDragging ? "drag-over" : ""}`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={onDrop}
                    onClick={() => fileRef.current?.click()}
                    onKeyDown={onDropzoneKeyDown}
                  >
                    <div className="text-5xl mb-4">{spec.isSignature ? "✍️" : "📸"}</div>
                    <div className="text-lg font-semibold mb-1">{t("uploadDrop")}</div>
                    <div className="text-sm text-gray-500 mb-4">{t("uploadSub")}</div>
                    <div className="text-xs text-gray-400">JPG, PNG, WEBP · Max {MAX_UPLOAD_MB}MB</div>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <span className="inline-block bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold">
                        {t("choosePhoto")}
                      </span>
                      {!spec.isSignature && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCamera();
                          }}
                          className="inline-block bg-gray-900 hover:bg-gray-800 text-white px-5 py-2 rounded-lg text-sm font-semibold"
                        >
                          {t("takeSelfie")}
                        </button>
                      )}
                    </div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      aria-label="Choose photo file"
                      className="hidden"
                      onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
                    />
                  </div>
                )}
              </div>
            )}

            {/* LIVE CAMERA WITH GREEN/RED FACE-OVAL GUIDE */}
            {stage === "upload" && cameraOpen && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-800">{t("cameraGuide")}</span>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      camStatus.aligned
                        ? "bg-green-100 text-green-800 border border-green-300"
                        : "bg-red-100 text-red-800 border border-red-300"
                    }`}
                  >
                    {camStatus.aligned ? "✅ " : "⚠️ "}
                    {t(camStatus.hintKey)}
                  </span>
                </div>
                <div className="relative mx-auto max-w-md aspect-[4/3] bg-black rounded-xl overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${facingMode === "user" ? "-scale-x-100" : ""}`}
                  />
                  <svg
                    viewBox="0 0 400 300"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <mask id="oval-cutout">
                        <rect width="400" height="300" fill="white" />
                        <ellipse cx="200" cy="132" rx="74" ry="102" fill="black" />
                      </mask>
                    </defs>
                    <rect width="400" height="300" fill="rgba(0,0,0,0.42)" mask="url(#oval-cutout)" />
                    <ellipse
                      cx="200"
                      cy="132"
                      rx="74"
                      ry="102"
                      fill="none"
                      stroke={camStatus.aligned ? "#22c55e" : "#ef4444"}
                      strokeWidth="3"
                      strokeDasharray={camStatus.aligned ? "0" : "7 4"}
                    />
                    <path
                      d="M 88 298 Q 112 248 200 248 Q 288 248 312 298"
                      fill="none"
                      stroke={camStatus.aligned ? "rgba(34,197,94,0.85)" : "rgba(239,68,68,0.85)"}
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                    />
                  </svg>
                  {countdown !== null && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none">
                      <span className="text-6xl font-extrabold text-white drop-shadow-lg">{countdown}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    disabled={countdown !== null}
                    onClick={startCaptureCountdown}
                    className="bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
                  >
                    {countdown !== null ? `${countdown}…` : t("capturePhoto")}
                  </button>
                  <button
                    type="button"
                    disabled={countdown !== null}
                    onClick={flipCamera}
                    className="border border-gray-300 hover:bg-gray-50 disabled:opacity-50 text-gray-700 font-semibold px-4 py-2.5 rounded-xl text-sm"
                  >
                    {t("switchCamera")}
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold px-5 py-2.5 rounded-xl text-sm"
                  >
                    {t("cancel")}
                  </button>
                </div>
              </div>
            )}

            {/* COMPACT INLINE TIPS */}
            {stage === "upload" && (
              <p className="text-xs text-gray-500 px-1">
                <strong>Quick tips:</strong> Face the camera directly in even lighting with eyes open, neutral expression, and no sunglasses or hat.
              </p>
            )}

            {/* PROCESSING */}
            {stage === "processing" && (
              <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
                <div className="text-4xl mb-4 animate-spin-slow inline-block">⚙️</div>
                <div className="font-semibold mb-2">Processing your photo…</div>
                <div className="text-sm text-gray-500">{statusText}</div>
                {aiProgress !== null && (
                  <div className="mt-4 max-w-xs mx-auto space-y-1.5">
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-700 transition-all duration-200"
                        style={{ width: `${aiProgress}%` }}
                      />
                    </div>
                    <div className="text-xs font-semibold text-blue-700">
                      AI model: {aiProgress}% (cached after first use)
                    </div>
                  </div>
                )}
                {originalUrl && (
                  <div className="mt-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={originalUrl} alt="Original" className="h-32 mx-auto rounded-lg object-cover opacity-50" />
                  </div>
                )}
              </div>
            )}

            {/* DONE / DOWNLOAD */}
            {stage === "done" && processedUrl && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-semibold text-sm">
                    Your Photo is Ready {isReframing ? "· Syncing…" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={resetUpload}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    ↩ Re-upload
                  </button>
                </div>
                {warning && (
                  <div className="mx-6 mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                    ⚠️ {warning}
                  </div>
                )}
                <div className="p-6 flex gap-6 items-start">
                  <div className="flex-1 text-center">
                    <div className="text-xs text-gray-400 mb-2">Original</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={originalUrl} alt="Original" className="max-h-48 mx-auto rounded-lg object-cover border border-gray-200" />
                  </div>
                  <div className="flex-1 text-center">
                    <div className="text-xs text-gray-400 mb-2">
                      {userAdjusted ? "Live Preview" : "Processed"}
                    </div>
                    {userAdjusted ? (
                      <canvas
                        ref={liveCanvasRef}
                        className="max-h-48 mx-auto rounded-lg border border-gray-200"
                      />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={processedUrl} alt="Processed" className="max-h-48 mx-auto rounded-lg object-cover border border-gray-200" />
                    )}
                    {resultMeta && (
                      <div className={`mt-2 text-xs font-medium ${resultMeta.withinLimit && !resultMeta.belowMin ? "text-green-700" : "text-amber-700"}`}>
                        {resultMeta.sizeKb} KB / {resultMeta.maxKb} KB max · {resultMeta.dimensions?.w}×{resultMeta.dimensions?.h} px
                      </div>
                    )}
                  </div>
                </div>

                {/* INTERACTIVE FRAMING */}
                {cutoutDims && (
                  <div className="mx-6 mb-5 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-700">Adjust Framing &amp; Lighting (Live Preview)</span>
                      <button
                        type="button"
                        onClick={handleAutoFrame}
                        disabled={isReframing}
                        className="text-xs text-blue-700 hover:underline disabled:opacity-50"
                      >
                        Reset Auto-Frame
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-600">
                      <label className="block">
                        <span>Zoom ({zoom.toFixed(1)}×)</span>
                        <input
                          type="range"
                          min="1"
                          max="2.5"
                          step="0.1"
                          value={zoom}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setZoom(val);
                            setUserAdjusted(true);
                            scheduleServerSync(val, offsetX, offsetY, brightness, contrast);
                          }}
                          className="w-full mt-1"
                        />
                      </label>
                      <label className="block">
                        <span>Horizontal ({offsetX}%)</span>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          step="5"
                          value={offsetX}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            setOffsetX(val);
                            setUserAdjusted(true);
                            scheduleServerSync(zoom, val, offsetY, brightness, contrast);
                          }}
                          className="w-full mt-1"
                        />
                      </label>
                      <label className="block">
                        <span>Vertical ({offsetY}%)</span>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          step="5"
                          value={offsetY}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            setOffsetY(val);
                            setUserAdjusted(true);
                            scheduleServerSync(zoom, offsetX, val, brightness, contrast);
                          }}
                          className="w-full mt-1"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600 pt-1 border-t border-gray-200">
                      <label className="block">
                        <span>Brightness ({Math.round(brightness * 100)}%)</span>
                        <input
                          type="range"
                          min="0.7"
                          max="1.4"
                          step="0.05"
                          value={brightness}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setBrightness(val);
                            setUserAdjusted(true);
                            scheduleServerSync(zoom, offsetX, offsetY, val, contrast);
                          }}
                          className="w-full mt-1"
                        />
                      </label>
                      <label className="block">
                        <span>Contrast ({Math.round(contrast * 100)}%)</span>
                        <input
                          type="range"
                          min="0.7"
                          max="1.5"
                          step="0.05"
                          value={contrast}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setContrast(val);
                            setUserAdjusted(true);
                            scheduleServerSync(zoom, offsetX, offsetY, brightness, val);
                          }}
                          className="w-full mt-1"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCrop}
                      disabled={isReframing}
                      className="w-full bg-gray-800 hover:bg-gray-900 disabled:opacity-50 text-white text-xs font-semibold py-2 rounded-lg transition-colors"
                    >
                      {isReframing ? "Updating Preview…" : "Apply Adjustments"}
                    </button>
                  </div>
                )}

                {/* PRE-SUBMISSION ACCEPTANCE CHECKLIST */}
                {resultMeta && (
                  <div className="mx-6 mb-5 p-4 bg-blue-50/70 rounded-xl border border-blue-100 space-y-1.5 text-xs">
                    <div className="font-semibold text-blue-900 mb-1">🔍 {t("acceptanceCheck")}</div>
                    <div className={resultMeta.withinLimit && !resultMeta.belowMin ? "text-green-700" : "text-amber-700"}>
                      {resultMeta.withinLimit && !resultMeta.belowMin ? "✅" : "⚠️"} {t("sizeOk")} ({resultMeta.sizeKb} KB / {resultMeta.maxKb} KB)
                    </div>
                    <div className="text-green-700">
                      ✅ {t("dpiOk")} ({resultMeta.dimensions?.w}×{resultMeta.dimensions?.h} px)
                    </div>
                    {resultMeta.qualityChecks && (
                      <>
                        <div className={resultMeta.qualityChecks.lightingStatus === "ok" ? "text-green-700" : "text-amber-700"}>
                          {resultMeta.qualityChecks.lightingStatus === "ok"
                            ? `✅ ${t("lightingOk")}`
                            : resultMeta.qualityChecks.lightingStatus === "dark"
                              ? `⚠️ ${t("lightingDark")}`
                              : `⚠️ ${t("lightingBright")}`}
                        </div>
                        <div className={resultMeta.qualityChecks.sharpnessStatus === "ok" ? "text-green-700" : "text-amber-700"}>
                          {resultMeta.qualityChecks.sharpnessStatus === "ok"
                            ? `✅ ${t("sharpnessOk")}`
                            : `⚠️ ${t("sharpnessWarn")}`}
                        </div>
                        {!resultMeta.isSignature && (
                          <div className={resultMeta.qualityChecks.centeredOk ? "text-green-700" : "text-amber-700"}>
                            {resultMeta.qualityChecks.centeredOk
                              ? `✅ ${t("centeredOk")}`
                              : `⚠️ ${t("centeredWarn")}`}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                <div className="px-6 pb-6 space-y-3">
                  <a
                    href={processedUrl}
                    download={`${docType.toLowerCase().replace(/\s+/g, "-")}-photo.jpg`}
                    aria-disabled={isReframing}
                    onClick={(e) => isReframing && e.preventDefault()}
                    className={`block w-full text-center font-bold py-3.5 rounded-xl transition-colors ${
                      isReframing
                        ? "bg-green-400 text-white cursor-wait pointer-events-none"
                        : "bg-green-600 hover:bg-green-700 text-white"
                    }`}
                  >
                    {isReframing ? "⏳ Updating file…" : `⬇ Download Photo (${docType})`}
                  </a>
                  {printUrl && (
                    <a
                      href={printUrl}
                      download="print-layout-a4.jpg"
                      aria-disabled={isReframing}
                      onClick={(e) => isReframing && e.preventDefault()}
                      className={`block w-full text-center font-bold py-3.5 rounded-xl transition-colors ${
                        isReframing
                          ? "bg-blue-400 text-white cursor-wait pointer-events-none"
                          : "bg-blue-600 hover:bg-blue-700 text-white"
                      }`}
                    >
                      🖨️ Download A4 Print Layout ({resultMeta?.printCount ?? 8} photos)
                    </a>
                  )}
                  {print4x6Url && (
                    <a
                      href={print4x6Url}
                      download="print-layout-4x6.jpg"
                      aria-disabled={isReframing}
                      onClick={(e) => isReframing && e.preventDefault()}
                      className={`block w-full text-center font-bold py-3.5 rounded-xl transition-colors ${
                        isReframing
                          ? "bg-indigo-400 text-white cursor-wait pointer-events-none"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white"
                      }`}
                    >
                      🖼️ Download 4×6&quot; Studio Sheet ({resultMeta?.print4x6Count ?? 6} photos)
                    </a>
                  )}
                  <Link href="/print"
                    className="block w-full text-center border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-xl transition-colors">
                    View Print Instructions
                  </Link>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Made my ${docType} photo free in 10 seconds with zero ads or watermarks: https://photoreadyindia.com`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-semibold py-2.5 rounded-xl text-sm transition-colors"
                  >
                    📲 Share with a Friend on WhatsApp
                  </a>
                  <div className="p-3.5 bg-amber-50 rounded-xl text-xs text-amber-800">
                    ⚠️ Check that your face is centered, eyes are open, and the background is plain white before submitting to official portals.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
  );

  if (compact) return content;

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteNav current="editor" showLang={true} />
      {content}
    </main>
  );
}

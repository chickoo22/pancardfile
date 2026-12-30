import { processPhotoBuffer } from "../../../lib/photo-processing.js";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "../../../lib/rate-limit.js";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function parseCropParams(formData) {
  const raw = formData.get("crop");
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.x === "number" &&
      typeof parsed.y === "number" &&
      typeof parsed.w === "number" &&
      typeof parsed.h === "number"
    ) {
      return parsed;
    }
  } catch {
    // Ignore malformed crop JSON and fall back to automatic framing
  }
  return null;
}

export async function POST(request) {
  let rlHeaders = {};
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`process-photo:${ip}`);
    rlHeaders = rateLimitHeaders(rl);

    if (!rl.allowed) {
      return Response.json(
        { error: "Too many requests. Please wait a minute and try again." },
        { status: 429, headers: rlHeaders }
      );
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_UPLOAD_BYTES + 1024 * 1024) {
      return Response.json(
        { error: "Photo exceeds the 10MB upload limit." },
        { status: 413, headers: rlHeaders }
      );
    }

    const formData = await request.formData();
    const file = formData.get("photo");
    const docType = formData.get("docType");
    const bgColor = formData.get("bgColor");
    const stampName = formData.get("stampName");
    const stampDate = formData.get("stampDate");
    const customW = formData.get("customW");
    const customH = formData.get("customH");
    const customMinKb = formData.get("customMinKb");
    const customMaxKb = formData.get("customMaxKb");
    const dpi = formData.get("dpi");
    const brightness = formData.get("brightness");
    const contrast = formData.get("contrast");
    const crop = parseCropParams(formData);

    if (!file || typeof file === "string") {
      return Response.json({ error: "No photo uploaded" }, { status: 400, headers: rlHeaders });
    }

    if (file.type && !file.type.startsWith("image/")) {
      return Response.json(
        { error: "Invalid file type. Please upload an image." },
        { status: 400, headers: rlHeaders }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return Response.json(
        { error: "Photo exceeds the 10MB upload limit." },
        { status: 413, headers: rlHeaders }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const result = await processPhotoBuffer(
      buffer,
      typeof docType === "string" ? docType : null,
      crop,
      typeof bgColor === "string" ? bgColor : null,
      {
        name: typeof stampName === "string" ? stampName : "",
        date: typeof stampDate === "string" ? stampDate : "",
      },
      {
        widthPx: customW ? Number(customW) : null,
        heightPx: customH ? Number(customH) : null,
        minKb: customMinKb !== null && customMinKb !== "" ? Number(customMinKb) : null,
        maxKb: customMaxKb ? Number(customMaxKb) : null,
      },
      {
        dpi: dpi ? Number(dpi) : null,
        brightness: brightness ? Number(brightness) : 1,
        contrast: contrast ? Number(contrast) : 1,
      }
    );

    return Response.json(
      {
        processedUrl: `data:image/jpeg;base64,${result.processed.toString("base64")}`,
        printUrl: result.printLayout
          ? `data:image/jpeg;base64,${result.printLayout.toString("base64")}`
          : null,
        printCount: result.printCount,
        print4x6Url: result.print4x6Layout
          ? `data:image/jpeg;base64,${result.print4x6Layout.toString("base64")}`
          : null,
        print4x6Count: result.print4x6Count,
        isSignature: result.isSignature,
        bgColor: result.bgColor,
        sizeKb: result.sizeKb,
        minKb: result.minKb,
        maxKb: result.maxKb,
        dpi: result.dpi,
        withinLimit: result.withinLimit,
        belowMin: result.belowMin,
        qualityChecks: result.qualityChecks,
        dimensions: result.dimensions,
      },
      {
        headers: {
          ...rlHeaders,
          "Cache-Control": "no-store, no-cache, must-revalidate, private",
        },
      }
    );
  } catch (err) {
    console.error("process-photo error:", err?.message || "unknown");
    const isClientError = err?.message?.startsWith("Unsupported or corrupted");
    return Response.json(
      { error: isClientError ? err.message : "Processing failed. Please try again with a different image." },
      { status: isClientError ? 400 : 500, headers: rlHeaders }
    );
  }
}

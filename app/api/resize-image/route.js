import { resizeDocumentImage } from "../../../lib/image-resizer.js";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "../../../lib/rate-limit.js";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(request) {
  let rlHeaders = {};
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`resize-image:${ip}`);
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
        { error: "Image exceeds the 15MB upload limit." },
        { status: 413, headers: rlHeaders }
      );
    }

    const formData = await request.formData();
    const file = formData.get("image");
    const maxKb = formData.get("maxKb");
    const maxWidth = formData.get("maxWidth");
    const maxHeight = formData.get("maxHeight");
    const exactDimensions = formData.get("exactDimensions") === "true";

    if (!file || typeof file === "string") {
      return Response.json({ error: "No image uploaded" }, { status: 400, headers: rlHeaders });
    }
    if (file.type && !file.type.startsWith("image/")) {
      return Response.json(
        { error: "Invalid file type. Please upload an image." },
        { status: 400, headers: rlHeaders }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return Response.json(
        { error: "Image exceeds the 15MB upload limit." },
        { status: 413, headers: rlHeaders }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await resizeDocumentImage(buffer, {
      maxKb: maxKb ? Number(maxKb) : 100,
      maxWidth: maxWidth ? Number(maxWidth) : null,
      maxHeight: maxHeight ? Number(maxHeight) : null,
      exactDimensions,
    });

    return Response.json(
      {
        imageUrl: `data:image/jpeg;base64,${result.buffer.toString("base64")}`,
        sizeKb: result.sizeKb,
        maxKb: result.maxKb,
        withinLimit: result.withinLimit,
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
    console.error("resize-image error:", err?.message || "unknown");
    const isClientError = err?.message?.startsWith("Unsupported or corrupted");
    return Response.json(
      { error: isClientError ? err.message : "Resize failed. Please try again with a different image." },
      { status: isClientError ? 400 : 500, headers: rlHeaders }
    );
  }
}

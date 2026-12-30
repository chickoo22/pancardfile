import sharp from "sharp";
import { hasValidImageMagicBytes } from "./image-validation.js";

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "heif", "avif", "tiff"]);
const MAX_INPUT_PIXELS = 100_000_000;

/**
 * Resize and compress a document/certificate image to fit under targetMaxKb,
 * stripping all EXIF/GPS metadata.
 */
export async function resizeDocumentImage(
  buffer,
  {
    maxKb = 100,
    maxWidth = null,
    maxHeight = null,
    exactDimensions = false,
  } = {}
) {
  const safeMaxKb = Math.max(10, Math.min(5000, Number(maxKb) || 100));
  const targetBytes = safeMaxKb * 1024;

  if (!hasValidImageMagicBytes(buffer)) {
    throw new Error("Unsupported or corrupted image format. Please upload a JPG, PNG, or WEBP image.");
  }

  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new Error("Unsupported or corrupted image format. Please upload a JPG, PNG, or WEBP image.");
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
    throw new Error("Unsupported or corrupted image format. Please upload a JPG, PNG, or WEBP image.");
  }

  // Auto-orient and flatten onto white (strips all EXIF/GPS/camera metadata by default)
  let baseBuffer = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .toBuffer();

  const baseMeta = await sharp(baseBuffer).metadata();
  let curW = baseMeta.width || 800;
  let curH = baseMeta.height || 800;

  const reqW = maxWidth ? Math.max(50, Math.min(5000, Math.round(Number(maxWidth)))) : null;
  const reqH = maxHeight ? Math.max(50, Math.min(5000, Math.round(Number(maxHeight)))) : null;

  if (reqW || reqH) {
    baseBuffer = await sharp(baseBuffer)
      .resize(reqW, reqH, {
        fit: exactDimensions && reqW && reqH ? "fill" : "inside",
        withoutEnlargement: !exactDimensions,
      })
      .toBuffer();
    const resizedMeta = await sharp(baseBuffer).metadata();
    curW = resizedMeta.width || curW;
    curH = resizedMeta.height || curH;
  }

  let output = null;
  // Pass 1: step JPEG quality down on current dimensions
  for (let quality = 92; quality >= 20; quality -= 6) {
    output = await sharp(baseBuffer).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (output.length <= targetBytes) break;
  }

  // Pass 2: if still over targetBytes and exactDimensions is not locked, downscale progressively
  if (output.length > targetBytes && !exactDimensions) {
    for (let step = 0; step < 4 && output.length > targetBytes; step++) {
      curW = Math.max(120, Math.round(curW * 0.8));
      curH = Math.max(120, Math.round(curH * 0.8));
      const scaled = await sharp(baseBuffer)
        .resize(curW, curH, { fit: "inside", withoutEnlargement: true })
        .toBuffer();
      for (let quality = 80; quality >= 20; quality -= 10) {
        output = await sharp(scaled).jpeg({ quality, mozjpeg: true }).toBuffer();
        if (output.length <= targetBytes) break;
      }
    }
  }

  const outMeta = await sharp(output).metadata();
  const sizeKb = Math.round(output.length / 1024);

  return {
    buffer: output,
    sizeKb,
    maxKb: safeMaxKb,
    withinLimit: output.length <= targetBytes,
    dimensions: { w: outMeta.width || curW, h: outMeta.height || curH },
  };
}

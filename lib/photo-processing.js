import sharp from "sharp";
import { hasValidImageMagicBytes } from "./image-validation.js";
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  BG_COLORS,
  DOC_SPECS,
  MM_TO_PX,
  PRINT_4X6_LONG_PX,
  PRINT_4X6_SHORT_PX,
  getTargetPixelSize,
  resolveBgColor,
  resolveDocType,
} from "./doc-specs.js";

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "heif", "avif", "tiff"]);
const MAX_INPUT_PIXELS = 100_000_000; // 100 MP guard against decompression bombs

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Sanitize optional name/date stamp text to prevent SVG injection or oversized strings.
 */
export function sanitizeStampText(value, maxLen = 40) {
  if (typeof value !== "string") return "";
  // Strip control characters and collapse whitespace
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Compute centered grid coordinates for a given sheet size at 300 DPI.
 */
export function computeSheetGridLayout(sheetW, sheetH, tileW, tileH, maxCols = 4, maxRows = 4, gapMm = 4) {
  const gapPx = Math.round(gapMm * MM_TO_PX);
  const minMarginPx = 12;

  const fitCols = Math.max(
    1,
    Math.floor((sheetW - 2 * minMarginPx + gapPx) / (tileW + gapPx))
  );
  const fitRows = Math.max(
    1,
    Math.floor((sheetH - 2 * minMarginPx + gapPx) / (tileH + gapPx))
  );

  const cols = Math.min(maxCols, fitCols);
  const rows = Math.min(maxRows, fitRows);

  if (tileW > sheetW || tileH > sheetH) {
    return { sheetW, sheetH, positions: [] };
  }

  const gridW = cols * tileW + (cols - 1) * gapPx;
  const gridH = rows * tileH + (rows - 1) * gapPx;
  const startX = Math.max(0, Math.round((sheetW - gridW) / 2));
  const startY = Math.max(0, Math.round((sheetH - gridH) / 2));

  const positions = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      positions.push({
        x: startX + col * (tileW + gapPx),
        y: startY + row * (tileH + gapPx),
      });
    }
  }
  return { sheetW, sheetH, positions };
}

export function computeA4GridLayout(tileW, tileH, maxCols = 2, maxRows = 4, gapMm = 4) {
  return computeSheetGridLayout(A4_WIDTH_PX, A4_HEIGHT_PX, tileW, tileH, maxCols, maxRows, gapMm).positions;
}

export function compute4x6GridLayout(tileW, tileH, gapMm = 3) {
  const portrait = computeSheetGridLayout(PRINT_4X6_SHORT_PX, PRINT_4X6_LONG_PX, tileW, tileH, 4, 4, gapMm);
  const landscape = computeSheetGridLayout(PRINT_4X6_LONG_PX, PRINT_4X6_SHORT_PX, tileW, tileH, 4, 4, gapMm);
  return landscape.positions.length > portrait.positions.length ? landscape : portrait;
}

async function buildPrintSheet(tileBuffer, tileW, tileH, sheetW, sheetH, positions) {
  if (!positions.length) return null;
  const cutLineRects = positions
    .map(
      ({ x, y }) =>
        `<rect x="${x - 1}" y="${y - 1}" width="${tileW + 2}" height="${tileH + 2}" fill="none" stroke="#d1d5db" stroke-width="1"/>`
    )
    .join("");
  const cutGuideSvg = Buffer.from(
    `<svg width="${sheetW}" height="${sheetH}" xmlns="http://www.w3.org/2000/svg">${cutLineRects}</svg>`
  );

  return sharp({
    create: {
      width: sheetW,
      height: sheetH,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .composite([
      { input: cutGuideSvg, left: 0, top: 0 },
      ...positions.map(({ x, y }) => ({ input: tileBuffer, left: x, top: y })),
    ])
    .withMetadata({ density: 300 })
    .jpeg({ quality: 90 })
    .toBuffer();
}

/**
 * Process an uploaded image buffer into a spec-compliant JPEG (with all EXIF/GPS stripped)
 * and optional A4 + 4x6 print sheets.
 */
export async function processPhotoBuffer(
  buffer,
  rawDocType,
  normCrop = null,
  rawBgColor = null,
  stamp = null,
  customSpec = null,
  adjustments = null
) {
  const docType = resolveDocType(rawDocType);
  const bgKey = resolveBgColor(rawBgColor, docType);
  const bgSpec = BG_COLORS[bgKey];
  const spec = DOC_SPECS[docType];
  const defaultSize = getTargetPixelSize(docType);

  const allowedDpis = new Set([200, 300, 600]);
  const reqDpi = Number(adjustments?.dpi);
  const effectiveDpi = allowedDpis.has(reqDpi) ? reqDpi : spec.dpi || 300;
  const brightness =
    adjustments?.brightness && Number.isFinite(Number(adjustments.brightness))
      ? Math.max(0.6, Math.min(1.5, Number(adjustments.brightness)))
      : 1;
  const contrast =
    adjustments?.contrast && Number.isFinite(Number(adjustments.contrast))
      ? Math.max(0.6, Math.min(1.6, Number(adjustments.contrast)))
      : 1;

  const targetW =
    spec.isCustom && customSpec?.widthPx
      ? Math.max(50, Math.min(2400, Math.round(Number(customSpec.widthPx))))
      : defaultSize.w;
  const targetH =
    spec.isCustom && customSpec?.heightPx
      ? Math.max(50, Math.min(2400, Math.round(Number(customSpec.heightPx))))
      : defaultSize.h;
  const effectiveMaxKb =
    spec.isCustom && customSpec?.maxKb
      ? Math.max(5, Math.min(5000, Math.round(Number(customSpec.maxKb))))
      : spec.maxKb;
  const effectiveMinKb =
    spec.isCustom && customSpec?.minKb !== undefined && customSpec?.minKb !== null && customSpec?.minKb !== ""
      ? Math.max(0, Math.min(effectiveMaxKb, Math.round(Number(customSpec.minKb))))
      : spec.minKb;

  if (!hasValidImageMagicBytes(buffer)) {
    throw new Error("Unsupported or corrupted image format. Please upload a JPG, PNG, or WEBP photo.");
  }

  let meta;
  try {
    const probe = sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS });
    meta = await probe.metadata();
  } catch {
    throw new Error("Unsupported or corrupted image format. Please upload a JPG, PNG, or WEBP photo.");
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
    throw new Error("Unsupported or corrupted image format. Please upload a JPG, PNG, or WEBP photo.");
  }

  // Step 1: Auto-orient (EXIF). If input has alpha (cutout), compute foreground bounding box
  // before flattening so we center on the person's head/body instead of drifting to background edges.
  const oriented = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .toBuffer();

  let autoCropBox = null;
  if (meta.hasAlpha && !spec.isSignature && !normCrop) {
    const { data, info } = await sharp(oriented)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const w = info.width;
    const h = info.height;
    let minX = w;
    let maxX = -1;
    let minY = h;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const alpha = data[(y * w + x) * 4 + 3];
        if (alpha > 25) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX > minX && maxY > minY) {
      const fgW = maxX - minX + 1;
      const fgH = maxY - minY + 1;
      const targetAspect = targetW / targetH;
      // Add ~12% headroom above the top of the head
      const desiredH = Math.min(h, Math.max(fgH * 1.15, fgW / targetAspect));
      const desiredW = Math.min(w, desiredH * targetAspect);
      const finalH = Math.min(h, desiredW / targetAspect);
      const cx = (minX + maxX) / 2;
      const left = Math.max(0, Math.min(w - desiredW, Math.round(cx - desiredW / 2)));
      const top = Math.max(0, Math.min(h - finalH, Math.round(minY - finalH * 0.1)));
      autoCropBox = {
        left,
        top,
        width: Math.max(1, Math.round(desiredW)),
        height: Math.max(1, Math.round(finalH)),
      };
    }
  }

  // Flatten onto the chosen solid background (strips all EXIF/GPS/camera metadata by default).
  const flattened = await sharp(oriented)
    .flatten({ background: bgSpec.rgb })
    .toBuffer();

  const flatMeta = await sharp(flattened).metadata();
  const imgW = flatMeta.width || targetW;
  const imgH = flatMeta.height || targetH;

  // Step 2: Crop/resize (signatures use "contain" so strokes aren't clipped; portraits use centered crop).
  let pipeline = sharp(flattened);
  if (
    normCrop &&
    Number.isFinite(normCrop.x) &&
    Number.isFinite(normCrop.y) &&
    Number.isFinite(normCrop.w) &&
    Number.isFinite(normCrop.h) &&
    normCrop.w > 0.05 &&
    normCrop.h > 0.05
  ) {
    const left = Math.max(0, Math.min(imgW - 1, Math.round(normCrop.x * imgW)));
    const top = Math.max(0, Math.min(imgH - 1, Math.round(normCrop.y * imgH)));
    const width = Math.max(1, Math.min(imgW - left, Math.round(normCrop.w * imgW)));
    const height = Math.max(1, Math.min(imgH - top, Math.round(normCrop.h * imgH)));
    pipeline = pipeline.extract({ left, top, width, height }).resize(targetW, targetH, { fit: "fill" });
  } else if (autoCropBox) {
    pipeline = pipeline.extract(autoCropBox).resize(targetW, targetH, { fit: "fill" });
  } else if (spec.isSignature) {
    pipeline = pipeline.resize(targetW, targetH, { fit: "contain", background: bgSpec.rgb });
  } else {
    pipeline = pipeline.resize(targetW, targetH, { fit: "cover", position: "centre" });
  }

  if (brightness !== 1) {
    pipeline = pipeline.modulate({ brightness });
  }
  if (contrast !== 1) {
    pipeline = pipeline.linear(contrast, -(128 * contrast) + 128);
  }

  // Optional: Name + Date of Photo strip at bottom (only for non-signature photos)
  const cleanName = !spec.isSignature ? sanitizeStampText(stamp?.name, 36) : "";
  const cleanDate = !spec.isSignature ? sanitizeStampText(stamp?.date, 20) : "";
  if (cleanName || cleanDate) {
    const stripH = Math.max(36, Math.round(targetH * 0.15));
    const fontSize = Math.max(11, Math.round(stripH * (cleanName && cleanDate ? 0.34 : 0.44)));
    const lines = [cleanName, cleanDate].filter(Boolean);
    const textElements =
      lines.length === 2
        ? `<text x="${targetW / 2}" y="${targetH - stripH + Math.round(stripH * 0.42)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${fontSize}" fill="#111827">${escapeXml(lines[0])}</text>
           <text x="${targetW / 2}" y="${targetH - stripH + Math.round(stripH * 0.82)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${Math.max(10, Math.round(fontSize * 0.9))}" fill="#111827">${escapeXml(lines[1])}</text>`
        : `<text x="${targetW / 2}" y="${targetH - Math.round(stripH * 0.35)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${fontSize}" fill="#111827">${escapeXml(lines[0])}</text>`;

    const stampSvg = Buffer.from(
      `<svg width="${targetW}" height="${targetH}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="${targetH - stripH}" width="${targetW}" height="${stripH}" fill="#ffffff"/>
        <line x1="0" y1="${targetH - stripH}" x2="${targetW}" y2="${targetH - stripH}" stroke="#e5e7eb" stroke-width="1"/>
        ${textElements}
      </svg>`
    );
    pipeline = pipeline.composite([{ input: stampSvg, left: 0, top: 0 }]);
  }

  const resized = await pipeline.toBuffer();

  // Step 3: Encode as JPEG with 300 DPI metadata (no EXIF), targeting [minKb, maxKb].
  const targetBytes = effectiveMaxKb * 1024;
  const minBytes = typeof effectiveMinKb === "number" && effectiveMinKb > 0 ? effectiveMinKb * 1024 : 0;
  let processed = null;
  for (let quality = 95; quality >= 20; quality -= 5) {
    processed = await sharp(resized)
      .withMetadata({ density: effectiveDpi })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
    if (processed.length <= targetBytes) break;
  }

  // If image is below minKb, try 4:4:4 chroma subsampling at quality 100 to raise size cleanly.
  if (minBytes > 0 && processed.length < minBytes) {
    const highRes = await sharp(resized)
      .withMetadata({ density: effectiveDpi })
      .jpeg({ quality: 100, chromaSubsampling: "4:4:4" })
      .toBuffer();
    if (highRes.length <= targetBytes && highRes.length > processed.length) {
      processed = highRes;
    }
  }

  const sizeKb = Math.round(processed.length / 1024);
  const withinLimit = processed.length <= targetBytes;
  const belowMin = typeof effectiveMinKb === "number" && effectiveMinKb > 0 ? sizeKb < effectiveMinKb : false;
  const qualityChecks = await analyzePhotoQuality(resized, bgSpec.rgb, Boolean(spec.isSignature));

  // Step 4: Build A4 and 4x6 print sheets (skipped for digital-only signatures).
  let printLayout = null;
  let printCount = 0;
  let print4x6Layout = null;
  let print4x6Count = 0;

  if (!spec.isSignature) {
    const a4Positions = computeA4GridLayout(targetW, tileHOr(targetH), 2, 4, 4);
    printCount = a4Positions.length;
    printLayout = await buildPrintSheet(processed, targetW, targetH, A4_WIDTH_PX, A4_HEIGHT_PX, a4Positions);

    const grid4x6 = compute4x6GridLayout(targetW, targetH, 3);
    print4x6Count = grid4x6.positions.length;
    print4x6Layout = await buildPrintSheet(
      processed,
      targetW,
      targetH,
      grid4x6.sheetW,
      grid4x6.sheetH,
      grid4x6.positions
    );
  }

  return {
    docType,
    bgColor: bgKey,
    isSignature: Boolean(spec.isSignature),
    processed,
    printLayout,
    printCount,
    print4x6Layout,
    print4x6Count,
    sizeKb,
    minKb: effectiveMinKb ?? null,
    maxKb: effectiveMaxKb,
    dpi: effectiveDpi,
    withinLimit,
    belowMin,
    qualityChecks,
    dimensions: { w: targetW, h: targetH },
  };
}

function tileHOr(h) {
  return h;
}

/**
 * Compute lightweight pre-submission quality checks (brightness, sharpness, centering)
 * from the processed RGB buffer.
 */
export async function analyzePhotoQuality(rgbBuffer, bgRgb, isSignature = false) {
  const { data, info } = await sharp(rgbBuffer)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const ch = info.channels;

  const x0 = Math.floor(w * 0.25);
  const x1 = Math.ceil(w * 0.75);
  const y0 = Math.floor(h * 0.2);
  const y1 = Math.ceil(h * 0.75);

  let lumSum = 0;
  let lumCount = 0;
  let gradSum = 0;
  let gradCount = 0;

  let fgXSum = 0;
  let fgCount = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * ch;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (x >= x0 && x < x1 && y >= y0 && y < y1) {
        lumSum += lum;
        lumCount += 1;

        if (x + 1 < x1 && y + 1 < y1) {
          const rightIdx = (y * w + (x + 1)) * ch;
          const downIdx = ((y + 1) * w + x) * ch;
          const rLum = 0.299 * data[rightIdx] + 0.587 * data[rightIdx + 1] + 0.114 * data[rightIdx + 2];
          const dLum = 0.299 * data[downIdx] + 0.587 * data[downIdx + 1] + 0.114 * data[downIdx + 2];
          const diff = Math.abs(lum - rLum) + Math.abs(lum - dLum);
          gradSum += diff;
          gradCount += 1;
        }
      }

      if (!isSignature) {
        const bgDist = Math.abs(r - bgRgb.r) + Math.abs(g - bgRgb.g) + Math.abs(b - bgRgb.b);
        if (bgDist > 35) {
          fgXSum += x / w;
          fgCount += 1;
        }
      }
    }
  }

  const avgBrightness = lumCount ? Math.round(lumSum / lumCount) : 128;
  const avgGradient = gradCount ? gradSum / gradCount : 0;

  let lightingStatus = "ok";
  if (avgBrightness < 55) lightingStatus = "dark";
  else if (avgBrightness > 240) lightingStatus = "bright";

  const sharpnessStatus = avgGradient < 4 ? "blurry" : "ok";
  const centeredOk = isSignature || fgCount < 50 ? true : Math.abs(fgXSum / fgCount - 0.5) <= 0.16;

  return {
    lightingStatus,
    sharpnessStatus,
    centeredOk,
    avgBrightness,
  };
}

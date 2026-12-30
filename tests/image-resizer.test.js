import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { resizeDocumentImage } from "../lib/image-resizer.js";
import { hasValidImageMagicBytes } from "../lib/image-validation.js";

test("resizeDocumentImage compresses image under maxKb and strips EXIF", async () => {
  const input = await sharp({
    create: { width: 1600, height: 1200, channels: 3, background: { r: 80, g: 130, b: 190 } },
  })
    .withExif({ IFD0: { Make: "SensitiveDevice" } })
    .jpeg()
    .toBuffer();

  const result = await resizeDocumentImage(input, {
    maxKb: 50,
    maxWidth: 1000,
    maxHeight: 1000,
  });

  assert.equal(result.withinLimit, true);
  assert.ok(result.sizeKb <= 50);
  assert.ok(result.dimensions.w <= 1000);
  assert.ok(result.dimensions.h <= 1000);

  const outMeta = await sharp(result.buffer).metadata();
  assert.equal(outMeta.exif, undefined, "all EXIF metadata must be stripped");
});

test("resizeDocumentImage rejects unsupported buffers", async () => {
  await assert.rejects(
    () => resizeDocumentImage(Buffer.from("<svg></svg>"), { maxKb: 50 }),
    /Unsupported or corrupted image format/
  );
});

test("hasValidImageMagicBytes accepts JPEG/PNG/WEBP and rejects HTML/SVG/text", () => {
  assert.equal(hasValidImageMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), true);
  assert.equal(hasValidImageMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])), true);
  assert.equal(hasValidImageMagicBytes(Buffer.from("<html><script>alert(1)</script></html>")), false);
  assert.equal(hasValidImageMagicBytes(Buffer.from("<svg></svg>")), false);
  assert.equal(hasValidImageMagicBytes(Buffer.from("tiny")), false);
});

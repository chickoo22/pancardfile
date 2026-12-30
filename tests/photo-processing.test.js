import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  BG_COLORS,
  DOC_SPECS,
  MM_TO_PX,
  getTargetPixelSize,
  resolveBgColor,
  resolveDocType,
} from "../lib/doc-specs.js";
import { computeA4GridLayout, processPhotoBuffer } from "../lib/photo-processing.js";
import { createZipBytes } from "../lib/zip.js";

test("resolveDocType and resolveBgColor return expected defaults", () => {
  assert.equal(resolveDocType("UK Visa"), "UK Visa");
  assert.equal(resolveDocType("Unknown Doc"), "Indian Passport");
  assert.equal(resolveDocType(null), "Indian Passport");

  assert.equal(resolveBgColor(null, "UK Visa"), "light-grey");
  assert.equal(resolveBgColor("light-blue", "UK Visa"), "light-blue");
  assert.equal(resolveBgColor("invalid-bg", "Indian Passport"), "white");
});

test("computeA4GridLayout centers grid within A4 bounds for passport and postcard sizes", () => {
  const passport = computeA4GridLayout(Math.round(35 * MM_TO_PX), Math.round(45 * MM_TO_PX), 2, 4, 4);
  assert.equal(passport.length, 8);

  const postcardW = Math.round(101.6 * MM_TO_PX);
  const postcardH = Math.round(152.4 * MM_TO_PX);
  const postcard = computeA4GridLayout(postcardW, postcardH, 2, 4, 4);
  assert.equal(postcard.length, 2);
  for (const { x, y } of postcard) {
    assert.ok(x >= 0 && x + postcardW <= A4_WIDTH_PX);
    assert.ok(y >= 0 && y + postcardH <= A4_HEIGHT_PX);
  }
});

test("processPhotoBuffer produces exact 300 DPI dimensions and respects maxKb for all DOC_SPECS", async () => {
  const svg = `<svg width="800" height="1000" xmlns="http://www.w3.org/2000/svg">
    <circle cx="400" cy="420" r="220" fill="#2563eb" />
  </svg>`;
  const inputPng = await sharp(Buffer.from(svg)).png().toBuffer();

  for (const [docType, spec] of Object.entries(DOC_SPECS)) {
    const result = await processPhotoBuffer(inputPng, docType);
    const expected = getTargetPixelSize(docType);

    assert.deepEqual(result.dimensions, expected);
    assert.equal(result.withinLimit, true, `${docType} exceeded maxKb (${result.sizeKb} > ${spec.maxKb})`);

    const outMeta = await sharp(result.processed).metadata();
    assert.equal(outMeta.format, "jpeg");
    assert.equal(outMeta.width, expected.w);
    assert.equal(outMeta.height, expected.h);
    assert.equal(outMeta.density, spec.dpi || 300);

    if (!spec.isSignature) {
      const a4Meta = await sharp(result.printLayout).metadata();
      assert.equal(a4Meta.format, "jpeg");
      assert.equal(a4Meta.width, A4_WIDTH_PX);
      assert.equal(a4Meta.height, A4_HEIGHT_PX);
      assert.equal(a4Meta.density, 300);
    } else {
      assert.equal(result.printLayout, null);
    }
  }
});

test("processPhotoBuffer applies selected background color to transparent PNGs", async () => {
  const transparentPng = await sharp({
    create: { width: 400, height: 400, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .png()
    .toBuffer();

  const result = await processPhotoBuffer(transparentPng, "UK Visa", null, "light-blue");
  assert.equal(result.bgColor, "light-blue");
  const { data } = await sharp(result.processed).raw().toBuffer({ resolveWithObject: true });
  const expected = BG_COLORS["light-blue"].rgb;
  // JPEG compression can shift channels slightly, verify within +/- 5
  assert.ok(Math.abs(data[0] - expected.r) <= 5);
  assert.ok(Math.abs(data[1] - expected.g) <= 5);
  assert.ok(Math.abs(data[2] - expected.b) <= 5);
});

test("processPhotoBuffer supports custom normalized crop and rejects invalid buffers", async () => {
  const inputPng = await sharp({
    create: { width: 600, height: 800, channels: 3, background: { r: 200, g: 220, b: 240 } },
  })
    .png()
    .toBuffer();

  const cropped = await processPhotoBuffer(inputPng, "PAN Card (NSDL Digital)", {
    x: 0.1,
    y: 0.1,
    w: 0.5,
    h: 0.5,
  });
  assert.deepEqual(cropped.dimensions, { w: 213, h: 213 });

  await assert.rejects(
    () => processPhotoBuffer(Buffer.from("<svg></svg>"), "Indian Passport"),
    /Unsupported or corrupted image format/
  );
});

test("processPhotoBuffer strips EXIF/GPS metadata and sanitizes Name/Date stamp against SVG injection", async () => {
  const inputWithExif = await sharp({
    create: { width: 500, height: 600, channels: 3, background: { r: 60, g: 120, b: 200 } },
  })
    .withExif({ IFD0: { Make: "SecretPhoneModel", Artist: "PrivateUser" } })
    .jpeg()
    .toBuffer();

  const inMeta = await sharp(inputWithExif).metadata();
  assert.ok(inMeta.exif && inMeta.exif.length > 0, "input should start with EXIF");

  const stamped = await processPhotoBuffer(
    inputWithExif,
    "UPSC / SSC / NTA Exam",
    null,
    "white",
    { name: "<script>alert('xss')</script> & Rahul", date: "24-12-2026" }
  );

  const outMeta = await sharp(stamped.processed).metadata();
  const exifText = outMeta.exif ? outMeta.exif.toString("latin1") : "";
  assert.equal(exifText.includes("SecretPhoneModel"), false, "input Make tag must be stripped");
  assert.equal(exifText.includes("PrivateUser"), false, "input Artist tag must be stripped");
  assert.equal(outMeta.width, 413);
  assert.equal(outMeta.height, 531);
  assert.ok(stamped.print4x6Layout instanceof Buffer);
  assert.ok(stamped.print4x6Count >= 6);
});

test("processPhotoBuffer handles signature presets without print sheets", async () => {
  const sigPng = await sharp({
    create: { width: 400, height: 150, channels: 3, background: { r: 255, g: 255, b: 255 } },
  })
    .png()
    .toBuffer();

  const result = await processPhotoBuffer(sigPng, "Signature (UPSC / SSC / IBPS)");
  assert.equal(result.isSignature, true);
  assert.deepEqual(result.dimensions, { w: 140, h: 60 });
  assert.equal(result.printLayout, null);
  assert.equal(result.print4x6Layout, null);
  assert.equal(result.printCount, 0);
  assert.equal(result.print4x6Count, 0);
  assert.ok(result.qualityChecks);
});

test("createZipBytes produces a valid PKZIP archive containing all entries", () => {
  const zip = createZipBytes([
    { name: "photo.jpg", data: new Uint8Array([1, 2, 3, 4]) },
    { name: "signature.jpg", data: new Uint8Array([5, 6, 7]) },
  ]);
  // PKZIP local header signature 0x50 0x4B 0x03 0x04
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);
  const text = Buffer.from(zip).toString("latin1");
  assert.ok(text.includes("photo.jpg"));
  assert.ok(text.includes("signature.jpg"));
});

test("processPhotoBuffer supports Custom Size (Any State Exam) with exact custom px and KB", async () => {
  const inputPng = await sharp({
    create: { width: 500, height: 600, channels: 3, background: { r: 90, g: 140, b: 200 } },
  })
    .png()
    .toBuffer();

  const result = await processPhotoBuffer(
    inputPng,
    "Custom Size (Any State Exam)",
    null,
    "white",
    null,
    { widthPx: 138, heightPx: 177, minKb: 10, maxKb: 30 }
  );

  assert.deepEqual(result.dimensions, { w: 138, h: 177 });
  assert.equal(result.maxKb, 30);
  assert.equal(result.withinLimit, true);
});

test("processPhotoBuffer supports UTI 600 DPI signature and brightness/contrast adjustments", async () => {
  const inputPng = await sharp({
    create: { width: 400, height: 150, channels: 3, background: { r: 120, g: 120, b: 120 } },
  })
    .png()
    .toBuffer();

  const result = await processPhotoBuffer(
    inputPng,
    "Signature (UTI PAN 600 DPI)",
    null,
    "white",
    null,
    null,
    { dpi: 600, brightness: 1.2, contrast: 1.1 }
  );

  assert.equal(result.dpi, 600);
  assert.equal(result.withinLimit, true);
  const meta = await sharp(result.processed).metadata();
  assert.equal(meta.density, 600);
});

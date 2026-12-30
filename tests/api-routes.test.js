import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { GET as getHealth } from "../app/api/health/route.js";
import { POST as postProcessPhoto } from "../app/api/process-photo/route.js";
import { clearMemoryRateLimitStore } from "../lib/rate-limit.js";

function makeFormRequest(formData, ip = "10.0.0.1") {
  return new Request("http://localhost:3000/api/process-photo", {
    method: "POST",
    headers: { "x-forwarded-for": ip },
    body: formData,
  });
}

test("GET /api/health returns healthy status", async () => {
  const res = await getHealth();
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.status, "healthy");
  assert.ok(body.rateLimiter === "memory" || body.rateLimiter === "upstash");
});

test("POST /api/process-photo validates missing, invalid, and oversized files", async () => {
  clearMemoryRateLimitStore();

  // Missing photo
  const emptyForm = new FormData();
  const resMissing = await postProcessPhoto(makeFormRequest(emptyForm, "10.0.0.2"));
  assert.equal(resMissing.status, 400);

  // Invalid MIME type
  const badMimeForm = new FormData();
  badMimeForm.append("photo", new Blob(["hello"], { type: "text/plain" }), "note.txt");
  const resMime = await postProcessPhoto(makeFormRequest(badMimeForm, "10.0.0.2"));
  assert.equal(resMime.status, 400);

  // Corrupted/SVG buffer with image/* MIME
  const badImgForm = new FormData();
  badImgForm.append("photo", new Blob(["<svg></svg>"], { type: "image/svg+xml" }), "bad.svg");
  const resBadImg = await postProcessPhoto(makeFormRequest(badImgForm, "10.0.0.2"));
  assert.equal(resBadImg.status, 400);

  // Oversized (>10MB)
  const bigForm = new FormData();
  const bigBuffer = Buffer.alloc(10 * 1024 * 1024 + 10);
  bigForm.append("photo", new Blob([bigBuffer], { type: "image/png" }), "huge.png");
  const resBig = await postProcessPhoto(makeFormRequest(bigForm, "10.0.0.2"));
  assert.equal(resBig.status, 413);
});

test("POST /api/process-photo processes valid image with crop and sets rate-limit headers", async () => {
  clearMemoryRateLimitStore();

  const pngBuffer = await sharp({
    create: { width: 600, height: 800, channels: 4, background: { r: 30, g: 90, b: 180, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const form = new FormData();
  form.append("photo", new Blob([pngBuffer], { type: "image/png" }), "selfie.png");
  form.append("docType", "UK Visa");
  form.append("bgColor", "cream");
  form.append("crop", JSON.stringify({ x: 0.1, y: 0.1, w: 0.7, h: 0.7 }));

  const res = await postProcessPhoto(makeFormRequest(form, "10.0.0.3"));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-RateLimit-Limit"), "20");
  assert.equal(res.headers.get("X-RateLimit-Remaining"), "19");

  const body = await res.json();
  assert.ok(body.processedUrl.startsWith("data:image/jpeg;base64,"));
  assert.ok(body.printUrl.startsWith("data:image/jpeg;base64,"));
  assert.equal(body.withinLimit, true);
  assert.equal(body.bgColor, "cream");
  assert.equal(body.printCount, 8);
  assert.deepEqual(body.dimensions, { w: 413, h: 531 });
});

test("POST /api/process-photo returns 429 after exceeding rate limit", async () => {
  clearMemoryRateLimitStore();

  for (let i = 0; i < 20; i++) {
    const form = new FormData();
    const res = await postProcessPhoto(makeFormRequest(form, "10.0.0.99"));
    assert.equal(res.status, 400); // counted toward limit
  }

  const limitedRes = await postProcessPhoto(makeFormRequest(new FormData(), "10.0.0.99"));
  assert.equal(limitedRes.status, 429);
  assert.ok(Number(limitedRes.headers.get("Retry-After")) >= 1);
});

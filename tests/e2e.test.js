import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import sharp from "sharp";

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on("error", reject);
  });
}

async function waitForHealth(baseUrl, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // server still starting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Next.js server did not become healthy within ${timeoutMs}ms`);
}

test("E2E: pages and API routes work over live HTTP against production build", async (t) => {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

  const server = spawn(process.execPath, [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: process.cwd(),
    stdio: ["ignore", "pipe", "pipe"],
  });

  t.after(() => {
    if (!server.killed) server.kill("SIGTERM");
  });

  await waitForHealth(baseUrl);

  // 1. Health endpoint
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);
  assert.equal(healthJson.status, "healthy");

  // 2. Home, Editor, and Print pages render cleanly with security headers
  const homeRes = await fetch(`${baseUrl}/`);
  assert.equal(homeRes.status, 200);
  assert.equal(homeRes.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(homeRes.headers.get("X-Frame-Options"), "DENY");
  assert.equal(homeRes.headers.get("Referrer-Policy"), "no-referrer");
  assert.match(homeRes.headers.get("Permissions-Policy") || "", /camera=\(self\)/);
  assert.match(homeRes.headers.get("Content-Security-Policy") || "", /default-src 'self'/);
  assert.match(homeRes.headers.get("Strict-Transport-Security") || "", /max-age=/);
  assert.equal(homeRes.headers.get("X-DNS-Prefetch-Control"), "off");
  const homeHtml = await homeRes.text();
  assert.match(homeHtml, /PhotoReady India/);
  assert.match(homeHtml, /UK Visa/);
  assert.match(homeHtml, /NEET Postcard/);
  assert.match(homeHtml, /application\/ld\+json/);
  assert.match(homeHtml, /"@type":"WebApplication"/);
  assert.match(homeHtml, /"@type":"HowTo"/);

  const editorRes = await fetch(`${baseUrl}/editor?type=UK%20Visa`);
  assert.equal(editorRes.status, 200);
  const editorHtml = await editorRes.text();
  assert.match(editorHtml, /PhotoReady India/);
  assert.match(editorHtml, /Loading editor/);

  const printRes = await fetch(`${baseUrl}/print`);
  assert.equal(printRes.status, 200);

  for (const toolPath of [
    "/tools",
    "/tools/form-bundle",
    "/tools/image-to-pdf",
    "/tools/pdf-compressor",
    "/tools/image-resizer",
    "/tools/pdf-to-jpg",
    "/tools/pdf-merge",
    "/tools/organize-pdf",
    "/tools/unlock-pdf",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookies",
    "/disclaimer",
    "/blog",
    "/blog/nsdl-vs-uti-pan-card-photo-signature-size",
    "/tools/nsdl-pan-card-photo",
    "/tools/ssc-photo-name-date",
    "/tools/uk-visa-photo",
    "/tools/neet-postcard-photo",
    "/sitemap.xml",
    "/robots.txt",
  ]) {
    const toolRes = await fetch(`${baseUrl}${toolPath}`);
    assert.equal(toolRes.status, 200, `${toolPath} should return 200`);
    if (toolPath === "/tools/nsdl-pan-card-photo") {
      const seoHtml = await toolRes.text();
      assert.match(seoHtml, /"@type":"FAQPage"/);
      assert.match(seoHtml, /"@type":"BreadcrumbList"/);
      assert.match(seoHtml, /nsdl-vs-uti-pan-card-photo-signature-size/);
    }
    if (toolPath === "/blog/nsdl-vs-uti-pan-card-photo-signature-size") {
      const blogHtml = await toolRes.text();
      assert.match(blogHtml, /"@type":"Article"/);
      assert.match(blogHtml, /"@type":"FAQPage"/);
    }
  }

  // 2b. Real HTTP test for /api/resize-image
  const docImg = await sharp({
    create: { width: 1200, height: 1600, channels: 3, background: { r: 210, g: 220, b: 230 } },
  })
    .png()
    .toBuffer();
  const resizeForm = new FormData();
  resizeForm.append("image", new Blob([docImg], { type: "image/png" }), "marksheet.png");
  resizeForm.append("maxKb", "50");
  resizeForm.append("maxWidth", "800");
  const resizeRes = await fetch(`${baseUrl}/api/resize-image`, { method: "POST", body: resizeForm });
  assert.equal(resizeRes.status, 200);
  assert.match(resizeRes.headers.get("Cache-Control") || "", /no-store/);
  const resizeBody = await resizeRes.json();
  assert.equal(resizeBody.withinLimit, true);
  assert.ok(resizeBody.dimensions.w <= 800);

  // 3. Real HTTP photo upload for UK Visa with Light Grey background + crop
  const png = await sharp({
    create: { width: 500, height: 650, channels: 4, background: { r: 25, g: 85, b: 165, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const ukForm = new FormData();
  ukForm.append("photo", new Blob([png], { type: "image/png" }), "selfie.png");
  ukForm.append("docType", "UK Visa");
  ukForm.append("bgColor", "light-grey");
  ukForm.append("crop", JSON.stringify({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 }));

  const ukRes = await fetch(`${baseUrl}/api/process-photo`, { method: "POST", body: ukForm });
  assert.equal(ukRes.status, 200);
  assert.equal(ukRes.headers.get("X-RateLimit-Limit"), "20");
  assert.match(ukRes.headers.get("Cache-Control") || "", /no-store/);

  const ukBody = await ukRes.json();
  assert.equal(ukBody.bgColor, "light-grey");
  assert.equal(ukBody.printCount, 8);
  assert.ok(ukBody.print4x6Url.startsWith("data:image/jpeg;base64,"));
  assert.ok(ukBody.print4x6Count >= 6);
  assert.ok(ukBody.qualityChecks);
  assert.deepEqual(ukBody.dimensions, { w: 413, h: 531 });

  const singleBuf = Buffer.from(ukBody.processedUrl.split(",")[1], "base64");
  const singleMeta = await sharp(singleBuf).metadata();
  assert.equal(singleMeta.width, 413);
  assert.equal(singleMeta.height, 531);
  assert.equal(singleMeta.density, 300);

  // 4. Real HTTP photo upload for PAN Card (NSDL Digital)
  const panForm = new FormData();
  panForm.append("photo", new Blob([png], { type: "image/png" }), "pan.png");
  panForm.append("docType", "PAN Card (NSDL Digital)");

  const panRes = await fetch(`${baseUrl}/api/process-photo`, { method: "POST", body: panForm });
  assert.equal(panRes.status, 200);
  const panBody = await panRes.json();
  assert.deepEqual(panBody.dimensions, { w: 213, h: 213 });
});

# PhotoReady India

A free Next.js app that turns a selfie into a government-spec photo (Indian Passport, PAN Card, Visa, Driving Licence, UPSC/SSC/NTA Exam, OCI Card) and generates an 8-photo A4 print sheet.

## How it works

1. **Upload** a selfie in `/editor` (max 10 MB).
2. **Background removal** runs in the browser (`@imgly/background-removal`), so the original photo isn't uploaded for that step. The model is downloaded on first use; if that fails, the original background is kept and the user is warned.
3. **`POST /api/process-photo`** validates the image, flattens transparency onto white, crops (automatically via sharp's `attention` strategy or using the user's manual framing controls), resizes at 300 DPI with embedded density metadata, and compresses to meet the document's file-size limit. It also builds a centered 2×4 A4 print layout with cut-line guides. Nothing is stored; photos are processed in memory.
4. **Download** the single photo and the 8-photo A4 print sheet for free. `/print` explains how to print it at 100% scale.

## Supported documents

Supports 13 document & exam presets (including Indian Passport, PAN Card NSDL/Physical, US/UK/Schengen/Canada/UAE Visas, Driving Licence, UPSC/SSC/NTA, NEET Postcard 4×6 in, IBPS, GATE, Voter ID, and OCI Card) with selectable background colors (Pure White, Off-White/Cream, Light Grey, Light Blue).

Specs are shared from `lib/doc-specs.js`.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production & Rate Limiting

- Health check: `GET /api/health` returns `{ ok: true, status: "healthy", rateLimiter: "memory" | "upstash" }`.
- Optional distributed rate limiting: copy `.env.example` to `.env.local` and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for multi-instance deployments. When omitted, an in-memory rate limiter is used.

## Testing & checks

```bash
npm test
npm run lint
npm run build
```

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, sharp, `@imgly/background-removal`. See `AGENTS.md` for notes on this Next.js version.

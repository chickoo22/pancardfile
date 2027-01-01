---json
{
  "title": "NSDL vs UTIITSL PAN Card Photo & Signature Size Rules (2026)",
  "description": "Exact pixel dimensions, DPI, and KB limits for NSDL (Protean) and UTI (UTIITSL) PAN card photos, signatures, and supporting Aadhaar PDFs.",
  "date": "2026-12-25",
  "toolHref": "/editor?type=PAN%20Card%20(UTI%20%2F%20UTIITSL)",
  "toolLabel": "Open PAN Photo Maker",
  "faqs": [
    {
      "q": "What is the exact photo size for UTIITSL PAN card?",
      "a": "UTIITSL requires a 213x213 pixel JPEG photo at 300 DPI with file size strictly under 30 KB."
    },
    {
      "q": "What is the UTI PAN signature DPI requirement?",
      "a": "UTIITSL requires signatures scanned at 600 DPI in JPEG format with file size under 60 KB."
    },
    {
      "q": "What is the NSDL PAN digital photo size?",
      "a": "NSDL (Protean) accepts a 213x213 pixel (or 3.5x2.5 cm at 200 DPI) JPEG between 20 KB and 50 KB on a plain white background."
    },
    {
      "q": "Why does NSDL reject my Aadhaar PDF upload?",
      "a": "NSDL rejects supporting PDFs that are password-protected or larger than 300 KB. Unlock your e-Aadhaar first and compress it under 300 KB."
    }
  ]
}
---
Applying for a new PAN card or correction fails most often at the document upload step. NSDL (Protean) and UTIITSL follow different pixel, DPI, and KB rules, so a photo sized for one portal can get rejected on the other.

## NSDL vs UTIITSL Spec Comparison
| Requirement | NSDL (Protean) | UTIITSL (UTI) |
|---|---|---|
| Photo Dimensions | 213 x 213 px (3.5 x 2.5 cm) | 213 x 213 px |
| Photo Resolution | 200 DPI JPEG | 300 DPI JPEG |
| Photo File Size | 20 KB to 50 KB | Under 30 KB |
| Signature Resolution | 200 DPI JPEG | 600 DPI JPEG |
| Signature File Size | 10 KB to 50 KB | Under 60 KB |
| Supporting Docs PDF | Single PDF under 300 KB | Single PDF under 2 MB (300 KB safe) |

## Preparing Your Photo and Signature
- Use the [NSDL PAN Card Photo Maker](/tools/nsdl-pan-card-photo) if you are applying on Protean, or open the [Photo Editor](/editor?type=PAN%20Card%20(UTI%20%2F%20UTIITSL)) for UTIITSL's stricter 30 KB photo and 600 DPI signature rules.
- If you do not have a scanner for your signature, switch to the Draw Signature pad inside the [Form Ready Bundle](/tools/form-bundle) and export a clean white-background JPEG.
- Before uploading, run your exported file through the [Photo Compliance Checker](/tools/photo-checker) to confirm it is a true JPEG and within the KB limit.

## Fixing Supporting Aadhaar PDF Errors
- Never rename a `.png` or iPhone `.heic` image to `.jpg` because the portal checks the internal file header. Read our [HEIC & WEBP conversion guide](/blog/heic-webp-to-jpg-for-indian-govt-portals) if your photo came from WhatsApp or an iPhone.
- If you downloaded e-Aadhaar from UIDAI, it has an 8-character password. Remove it locally using [Unlock PDF](/tools/unlock-pdf) or follow our [e-Aadhaar unlock guide](/blog/how-to-unlock-e-aadhaar-pdf-for-pan-passport).
- Combine front and back Aadhaar scans into one file under 300 KB using [Image to PDF](/tools/image-to-pdf) or shrink an existing file with [PDF Compressor](/tools/pdf-compressor).
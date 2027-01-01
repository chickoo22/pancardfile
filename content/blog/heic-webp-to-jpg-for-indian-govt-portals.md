---json
{
  "title": "HEIC & WhatsApp WEBP to JPG: Why Govt Portals Reject Phone Photos",
  "description": "iPhone HEIC and WhatsApp WEBP images fail on Indian government portals. Convert them to clean 300 DPI JPEG with EXIF and GPS tags stripped.",
  "date": "2026-12-25",
  "toolHref": "/tools/image-resizer",
  "toolLabel": "Convert & Resize to JPG",
  "faqs": [
    {
      "q": "Does renaming .png or .heic to .jpg work on govt portals?",
      "a": "No. Portals inspect the internal magic bytes of the file header and reject renamed files immediately. You must re-encode the image as a true JPEG."
    },
    {
      "q": "Why does WhatsApp ruin marksheet or photo uploads?",
      "a": "WhatsApp strips resolution, converts some images to .webp, and lowers sharpness. Always send documents via WhatsApp 'Document' mode or re-encode cleanly."
    },
    {
      "q": "Does converting remove GPS location from my phone photo?",
      "a": "Yes. Our Image Resizer and Photo Editor strip all EXIF, camera model, and GPS coordinates from the exported JPEG."
    },
    {
      "q": "How do I convert a PDF marksheet into JPG images?",
      "a": "Use our browser-only PDF to JPG Converter to export each page at 150, 200, or 300 DPI."
    }
  ]
}
---
Many applicants click a photo on an iPhone or receive a scanned marksheet over WhatsApp, rename the file to `photo.jpg`, and wonder why the portal throws an `Invalid file format` error.

## Why Renaming the Extension Fails
- Modern iPhones save photos in `.heic` format, Android screenshots save as `.png`, and WhatsApp often delivers `.webp` images.
- Government portals read the first few bytes of the file (known as magic bytes), not just the `.jpg` filename. A renamed `.png` or `.webp` still has a PNG/WEBP header and fails validation.

## How to Convert Safely to True JPEG
- For passport, PAN, or exam photos: Upload directly into our [Photo Editor](/editor), which decodes the image, removes the background on your device, and outputs a 300 DPI JPEG with EXIF and GPS metadata stripped.
- For marksheets, caste certificates, and thumb impressions: Upload into the [Image Resizer](/tools/image-resizer), choose your target KB limit (such as 50 KB, 100 KB, or 300 KB), and download a clean `.jpg`.
- If you received a PDF instead of an image and the portal asks for a JPG, convert it locally using [PDF to JPG](/tools/pdf-to-jpg).
- Always run a final check in the [Photo Compliance Checker](/tools/photo-checker) to confirm the file header is `image/jpeg`.
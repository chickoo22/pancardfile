---json
{
  "title": "Merge Aadhaar Card Front & Back into One PDF Under 300 KB",
  "description": "Combine Aadhaar or Voter ID front and back photos into a single A4 PDF under 200 KB or 300 KB for PAN card and scholarship portals in your browser.",
  "date": "2026-12-25",
  "toolHref": "/tools/image-to-pdf",
  "toolLabel": "Merge Aadhaar to PDF",
  "faqs": [
    {
      "q": "Why do NSDL and UTI portals ask for a single PDF under 300 KB?",
      "a": "Supporting ID proof uploads accept only one PDF file, typically capped at 200 KB or 300 KB per document slot."
    },
    {
      "q": "Can I rotate a sideways Aadhaar photo before creating the PDF?",
      "a": "Yes. Use the Rotate 90 degrees button on any image inside Image to PDF before exporting."
    },
    {
      "q": "How do I put both front and back on the same page for printing?",
      "a": "If you want front and back side-by-side on one printable A4 page rather than two PDF pages, use ID Card Front + Back Print Sheet."
    },
    {
      "q": "Are my Aadhaar photos saved on your server?",
      "a": "No. Image to PDF runs inside your browser canvas and pdf-lib, so your ID scans never leave your device."
    }
  ]
}
---
Portals like NSDL PAN, state scholarship sites, and DigiLocker verification ask for both sides of your Aadhaar, Voter ID, or Driving Licence inside a single PDF under 200 KB or 300 KB. Sending two separate JPG photos does not work because the upload slot accepts only one PDF file.

## When to Use 2-Page PDF vs Single-Page Print Sheet
- For online portal uploads (NSDL PAN, scholarships, college admissions): Use [Image to PDF](/tools/image-to-pdf) to pack front and back scans into a clean compressed PDF under 100 KB, 200 KB, or 300 KB.
- For cyber cafe or KYC physical printing: Use [ID Card Front + Back Print Sheet](/tools/id-card-print) so both sides sit side-by-side on one A4 page at CR80 card size.

## Step-by-Step Merge Under 300 KB
- Open [Image to PDF](/tools/image-to-pdf) and pick your target file size (`≤ 200 KB` or `≤ 300 KB`).
- Select the front and back photos of your Aadhaar or marksheet.
- Click Rotate 90° if a phone photo loaded sideways, and use Up/Down arrows to keep the front side first.
- Export the PDF. If you already have two separate PDF files instead of images, use [Merge PDF](/tools/pdf-merge) and then shrink the combined file with [PDF Compressor](/tools/pdf-compressor).
- If your source file is a locked UIDAI e-Aadhaar PDF, unlock it first using [Unlock PDF](/tools/unlock-pdf).
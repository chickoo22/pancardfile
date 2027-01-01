---json
{
  "title": "How to Compress Marksheets & Certificates Under 200 KB Without Blurring Text",
  "description": "Shrink Class 10/12 marksheets, degree certificates, and multi-page PDFs under 100 KB, 200 KB, or 300 KB while keeping stamps and text sharp.",
  "date": "2027-01-01",
  "toolHref": "/tools/pdf-compressor",
  "toolLabel": "Open PDF Compressor",
  "faqs": [
    {
      "q": "Why does text on my marksheet turn blurry after compressing?",
      "a": "Most compressors shrink pixel resolution too aggressively at once. Stepping down quality gradually while removing extra blank pages keeps printed marks and seals readable."
    },
    {
      "q": "Should I upload a PDF or JPG for marksheet verification?",
      "a": "Check the form slot: NTA, UPSC, and NSDL ask for PDF (100-300 KB), whereas IBPS and some state portals ask for JPG (100-500 KB)."
    },
    {
      "q": "How can I shrink a 6-page PDF under 200 KB?",
      "a": "Remove unnecessary cover or blank pages first in Organize PDF, then compress only the required pages in PDF Compressor."
    },
    {
      "q": "Does PDF Compressor upload my marksheets to a server?",
      "a": "No. Compression runs completely inside your browser using pdf.js and pdf-lib."
    }
  ]
}
---
Phone scans of Class 10 marksheets, degree certificates, and caste certificates routinely weigh 2 MB to 6 MB. When a portal caps uploads at 200 KB or 300 KB, over-shrinking makes roll numbers and registrar seals unreadable.

## Choosing the Right Tool by File Format
| What the Portal Asks For | Target Size | Best Tool to Use |
|---|---|---|
| Single PDF (`50–300 KB`) | 100 KB, 200 KB, or 300 KB | [PDF Compressor](/tools/pdf-compressor) |
| Front + Back Photos into 1 PDF | 100 KB to 500 KB | [Image to PDF](/tools/image-to-pdf) |
| JPG Image Scan (`100–500 KB`) | Exact KB + optional px | [Image Resizer](/tools/image-resizer) |
| Multi-Page PDF with Extra Pages | Trim pages first | [Organize PDF](/tools/organize-pdf) |

## Four Ways to Keep Text Sharp Under 200 KB
- Crop out wooden tables, bedsheets, and dark borders before compressing so every kilobyte goes to the document itself.
- If your PDF has 5 or 6 pages but the portal only needs your consolidated marksheet, delete the extra pages first in [Organize PDF](/tools/organize-pdf).
- When starting from camera photos, use [Image to PDF](/tools/image-to-pdf) directly with `≤ 200 KB` selected instead of creating a huge PDF first.
- Need to convert a PDF marksheet into JPG images for a portal that rejects PDFs? Export at 200 DPI using [PDF to JPG](/tools/pdf-to-jpg) and resize with [Image Resizer](/tools/image-resizer).
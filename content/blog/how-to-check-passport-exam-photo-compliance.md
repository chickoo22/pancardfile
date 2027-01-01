---json
{
  "title": "How to Check If Your Passport or Exam Photo Will Be Rejected Before Upload",
  "description": "Verify KB size, pixel dimensions, JPEG format, lighting, sharpness, and face centering for PAN, Passport, SSC, UPSC, and Visa portals.",
  "date": "2026-12-31",
  "toolHref": "/tools/photo-checker",
  "toolLabel": "Open Photo Compliance Checker",
  "faqs": [
    {
      "q": "What causes most automatic photo rejections on Indian portals?",
      "a": "Portals reject files when the KB size is outside the min-max range, dimensions do not match, a PNG is renamed to .jpg, or the face is off-center or too dark."
    },
    {
      "q": "Does the Photo Compliance Checker upload my photo?",
      "a": "No. File size, pixel dimensions, brightness, sharpness, and face centering all run locally in your browser."
    },
    {
      "q": "What should I do if my photo fails the pixel or KB check?",
      "a": "Click Fix Automatically in Photo Editor right above your scorecard to crop, set the background, and compress to the exact KB limit."
    },
    {
      "q": "Why does face centering matter even when KB size is correct?",
      "a": "Exam portals like SSC and UPSC use face-detection checks to confirm your eyes and mouth are clearly visible and centered, rejecting tilted or cropped-chin photos."
    }
  ]
}
---
Government portals run automated checks on every uploaded photo before your form is accepted. Checking the file beforehand saves you from last-minute rejection on deadline day.

## Five Checks Every Portal Runs
| Check | What Fails | How to Fix |
|---|---|---|
| File Size (KB) | Below 20 KB or above 50 KB | Re-export in [Photo Editor](/editor) |
| Pixel Dimensions | Wrong aspect ratio or size | Select exact preset in [Photo Compliance Checker](/tools/photo-checker) |
| File Header | `.png` or `.webp` renamed to `.jpg` | Convert cleanly to JPEG ([HEIC/WEBP guide](/blog/heic-webp-to-jpg-for-indian-govt-portals)) |
| Lighting & Sharpness | Dark face or motion blur | Retake facing a window with camera steady |
| Face Centering | Head tilted or chin cut off | Re-crop with framing sliders or oval guide |

## How to Use the Photo Compliance Checker
- Open the [Photo Compliance Checker](/tools/photo-checker) and choose your target document (`Indian Passport`, `PAN Card`, `UPSC / SSC`, `UK Visa`, `US Visa`, or `IBPS`).
- Select the JPG or PNG file you plan to upload. Your browser checks dimensions, KB limit, format, exposure, sharpness, and MediaPipe face centering locally.
- If every row shows Pass, upload with confidence. If anything shows Fix, click Fix Automatically in Photo Editor or bundle it with your signature in the [Form Ready Bundle](/tools/form-bundle).
- For exam-specific rejection triggers, also read [Why SSC, UPSC & IBPS Reject Exam Photos](/blog/ssc-upsc-photo-rejected-reasons-and-fixes).
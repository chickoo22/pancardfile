---json
{
  "title": "How to Fix 'Encrypted PDF Not Allowed' on NSDL PAN & Passport Seva",
  "description": "Why NSDL Protean, Passport Seva, and scholarship portals reject e-Aadhaar or e-PAN PDFs and how to remove password protection locally in your browser.",
  "date": "2027-01-01",
  "toolHref": "/tools/unlock-pdf",
  "toolLabel": "Open Unlock PDF Tool",
  "faqs": [
    {
      "q": "Why does NSDL show 'Encrypted PDF not allowed' even when I know the password?",
      "a": "Portal servers validate uploaded PDFs automatically without asking for a password. Any password-protected PDF such as UIDAI e-Aadhaar or NSDL e-PAN is rejected on upload."
    },
    {
      "q": "Is it safe to unlock my Aadhaar PDF in PhotoReady India?",
      "a": "Yes. Unlock PDF decrypts and re-saves the file 100% inside your browser. Neither your Aadhaar PDF nor your password is sent to any server."
    },
    {
      "q": "Why does my unlocked PDF sometimes grow larger than 300 KB?",
      "a": "Re-rendering encrypted pages cleanly into a standard PDF can increase size slightly. Run the unlocked file through PDF Compressor to shrink it under 200 KB or 300 KB."
    },
    {
      "q": "What if I only have front and back images of my Aadhaar instead of a PDF?",
      "a": "Use Image to PDF to combine both photos into a single compressed PDF under 300 KB."
    }
  ]
}
---
When you download e-Aadhaar from UIDAI or e-PAN from Protean, the PDF comes locked with an 8-character password. Uploading that file directly to NSDL PAN, Passport Seva, or a scholarship portal triggers an `Encrypted PDF not allowed` error.

## Which Official PDFs Come Password-Locked
| Document | Portal Source | Default Password Format |
|---|---|---|
| e-Aadhaar | UIDAI (`myaadhaar.uidai.gov.in`) | First 4 letters of name in CAPS + Birth Year (`RAHU1996`) |
| e-PAN | NSDL / UTIITSL | Date of Birth as `DDMMYYYY` (`15081996`) |
| Income Tax / Form 16 | TRACES / Employer | Usually PAN in lowercase + DOB |
| Bank Statement | NetBanking PDF | Customer ID or Name + DOB |

## Step-by-Step Fix Without Uploading Your ID
- Open [Unlock PDF](/tools/unlock-pdf) in your browser.
- Choose your locked e-Aadhaar, e-PAN, or bank statement PDF (up to 50 MB).
- Enter the official password you already have and click Unlock & Save Clean PDF. The password field clears from browser memory right after export.
- If the unlocked PDF is larger than 300 KB (NSDL's limit for supporting docs), shrink it locally in [PDF Compressor](/tools/pdf-compressor).
- For more password edge cases (like names with initials or spaces), read our [e-Aadhaar PDF unlock guide](/blog/how-to-unlock-e-aadhaar-pdf-for-pan-passport) and [NSDL vs UTIITSL PAN specs](/blog/nsdl-vs-uti-pan-card-photo-signature-size).
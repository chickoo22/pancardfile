import { ImageResponse } from "next/og";

export const alt = "PhotoReady India – Instant Passport, PAN, Exam & Visa Photos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 28,
            fontWeight: 700,
            color: "#bfdbfe",
            marginBottom: 24,
          }}
        >
          PhotoReady India · 100% Free &amp; Private
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.12,
            marginBottom: 24,
          }}
        >
          Passport, PAN, Exam &amp; Visa Photos in Seconds
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#dbeafe",
            lineHeight: 1.4,
          }}
        >
          On-device AI background removal · 300 DPI · A4 Print Sheets · Browser-Only PDF Tools
        </div>
      </div>
    ),
    { ...size }
  );
}

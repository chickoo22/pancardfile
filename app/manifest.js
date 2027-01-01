export default function manifest() {
  return {
    name: "PhotoReady India – Passport, PAN & Exam Photos",
    short_name: "PhotoReady",
    description:
      "Free Indian Passport, PAN Card, Exam & Visa photo maker with on-device AI background removal, A4 print sheets, and browser-only PDF tools.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1d4ed8",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

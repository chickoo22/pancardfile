import { Geist } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import DpdpBanner from "@/components/DpdpBanner";
import ScrollToTop from "@/components/ScrollToTop";
import Analytics from "@/components/Analytics";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://photoreadyindia.com";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "PhotoReady India – Instant Passport & PAN Photos",
  description:
    "Upload your selfie. Get a perfect Indian passport, PAN card, or visa photo in seconds. AI background removal, exact size & print-ready A4 sheet — 100% free.",
  openGraph: {
    type: "website",
    siteName: "PhotoReady India",
    locale: "en_IN",
    title: "PhotoReady India – Instant Passport & PAN Photos",
    description:
      "Upload your selfie. Get a perfect Indian passport, PAN card, or visa photo in seconds. AI background removal, exact size & print-ready A4 sheet — 100% free.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PhotoReady India – Instant Passport & PAN Photos",
    description:
      "Free Indian Passport, PAN Card, Visa & Exam photo maker with on-device AI background removal and A4 print sheets.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900 antialiased">
        <LangProvider>
          {children}
          <ScrollToTop />
          <DpdpBanner />
          <Analytics />
        </LangProvider>
      </body>
    </html>
  );
}

import { Geist } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import DpdpBanner from "@/components/DpdpBanner";
import ScrollToTop from "@/components/ScrollToTop";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata = {
  title: "PhotoReady India – Instant Passport & PAN Photos",
  description: "Upload your selfie. Get a perfect Indian passport, PAN card, or visa photo in seconds. AI background removal, exact size & print-ready A4 sheet — 100% free.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900 antialiased">
        <LangProvider>
          {children}
          <ScrollToTop />
          <DpdpBanner />
        </LangProvider>
      </body>
    </html>
  );
}

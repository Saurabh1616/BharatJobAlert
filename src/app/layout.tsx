import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bharat Job Alert — Verified Indian Government Jobs & Recruitment Portal",
  description:
    "Discover every verified government vacancy in India across UPSC, SSC, Railways, Banking, Defence, and State PSCs with official notification PDFs and direct apply links.",
  keywords: [
    "Sarkari Result",
    "Government Jobs",
    "Bharat Job Alert",
    "SSC CGL 2026",
    "UPSC 2026",
    "Railway RRB NTPC",
    "IBPS PO",
    "Sarkari Naukri",
    "Free Job Alert",
    "MPPSC",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
        <Analytics />
      </body>
    </html>
  );
}

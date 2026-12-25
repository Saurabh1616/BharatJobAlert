import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/site";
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
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  openGraph: { siteName: "Bharat Job Alert", type: "website", locale: "en_IN", url: "./" },
  twitter: { card: "summary_large_image" },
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

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('bja-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <Analytics />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-WB0LV9PDVF"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-WB0LV9PDVF');
          `}
        </Script>
      </body>
    </html>
  );
}

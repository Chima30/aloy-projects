import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { SITE } from "@/data/site";
import { SmoothScroll } from "@/components/SmoothScroll";
import { MobileWhatsAppButton } from "@/components/MobileWhatsAppButton";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "ALOY PROJECTS — Interior Architecture & Design",
    template: "%s | ALOY PROJECTS",
  },
  description:
    "We create thoughtful environments where architecture, material and everyday living come together.",
  keywords: [
    "ALOY PROJECTS",
    "interior architecture",
    "interior design studio",
    "residential interiors",
    "space planning",
    "renovation",
    "contemporary living",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: SITE.name,
    title: "ALOY PROJECTS — Interior Architecture & Design",
    description:
      "Interiors shaped by space, light and detail. Thoughtful environments where architecture, material and everyday living come together.",
    images: [
      {
        url: "/images/hero-living.jpg",
        width: 1600,
        height: 900,
        alt: "ALOY PROJECTS — Contemporary architectural interior living space",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ALOY PROJECTS — Interior Architecture & Design",
    description:
      "Interiors shaped by space, light and detail.",
    images: ["/images/hero-living.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DesignBusiness",
    name: SITE.name,
    url: SITE.url,
    description: SITE.positioning,
    slogan: SITE.tagline,
    sameAs: [SITE.instagram],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "project inquiries",
      url: SITE.whatsappUrl,
    },
  };

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-white text-charcoal antialiased selection:bg-obsidian selection:text-white">
        <SmoothScroll />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <MobileWhatsAppButton />
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "38e1d07689e449ab915f1c4e38815b4b"}'
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

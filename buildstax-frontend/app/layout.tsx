import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Buildstax - Building Tomorrow's Technology Today",
    template: "%s | Buildstax"
  },
  description: "Join the ecosystem powering the next generation of autonomous systems and decentralized networks. Secure, scalable, and research-driven software development.",
  keywords: ["Software Development", "AI", "Blockchain", "Web Development", "IoT", "Decentralized Networks", "Autonomous Systems", "Buildstax"],
  authors: [{ name: "Buildstax Team" }],
  creator: "Buildstax",
  publisher: "Buildstax",
  icons: {
    icon: "/logo/favacon.png",
    apple: "/logo/favacon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://buildstax.com",
    title: "Buildstax - Building Tomorrow's Technology Today",
    description: "Join the ecosystem powering the next generation of autonomous systems and decentralized networks.",
    siteName: "Buildstax",
    images: [
      {
        url: "/logo/logo-new.webp",
        width: 800,
        height: 600,
        alt: "Buildstax Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Buildstax - Building Tomorrow's Technology Today",
    description: "Join the ecosystem powering the next generation of autonomous systems and decentralized networks.",
    images: ["/logo/logo-new.webp"],
    creator: "@buildstax",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Buildstax",
  "url": "https://buildstax.com",
  "logo": "https://buildstax.com/logo/logo-new.webp",
  "sameAs": [
    "https://twitter.com/buildstax",
    "https://github.com/Buildstax"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+91-1234567890",
    "contactType": "customer service"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-0CPJY2C4LY"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-0CPJY2C4LY');
          `}
        </Script>
        <Providers>
          <SmoothScroll>
            {children}
          </SmoothScroll>
        </Providers>
      </body>
    </html>
  );
}

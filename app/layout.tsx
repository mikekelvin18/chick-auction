import type { Metadata } from "next";
import "./globals.css";
import Ticker from "@/components/Ticker";

export const metadata: Metadata = {
  metadataBase: new URL("https://chick-auction.vercel.app"),
  title: "Name Kelvin's Chicks! 🐣",
  description: "Bid or suggest a name for Kelvin's baby chicks! All proceeds donated to World Vision and Campfires for Christ.",
  openGraph: {
    title: "Name Kelvin's Chicks! 🐣",
    description: "Bid or suggest a name for Kelvin's baby chicks! All proceeds donated to World Vision and Campfires for Christ.",
    url: "https://chick-auction.vercel.app",
    siteName: "Name Kelvin's Chicks!",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Name Kelvin's Chicks! 🐣",
    description: "Bid or suggest a name for Kelvin's baby chicks! All proceeds donated to World Vision and Campfires for Christ.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Ticker />
        {children}
      </body>
    </html>
  );
}

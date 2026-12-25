import type { Metadata } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";
import { ClientProviders } from "@/components/client-providers";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | Madras Flavours",
    default: "Madras Flavours — Tradition Packed Spices & Masalas",
  },
  description:
    "100% natural, heritage South Indian spice powders and masalas. Premium Salem turmeric, roasted jeera, stem-sorted red chilli, Malabar black pepper, and royal garam masala.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${manrope.variable} antialiased`}
      >
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}

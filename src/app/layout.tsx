import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { indexable } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// Self-hosted (SIL OFL): builds never depend on reaching Google Fonts, and no third-party request at runtime.
// Variable fonts, latin subset, covering weights 100–900.
const chivo = localFont({
  src: "./fonts/chivo-latin-var.woff2",
  variable: "--font-chivo",
  weight: "100 900",
  display: "swap",
});
const chivoMono = localFont({
  src: "./fonts/chivo-mono-latin-var.woff2",
  variable: "--font-chivo-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl("/")),
  title: {
    default: "Maplesgate Nigeria | Clean solar power for homes, businesses & communities",
    template: "%s | Maplesgate Nigeria",
  },
  description:
    "Maplesgate is a clean-tech utility company using solar energy to generate clean, safe, cost-effective and sustainable electricity across Nigeria.",
  // Closed to search engines until launch: SITE_INDEXING=on opens it (same switch as /robots.txt, src/lib/seo.ts).
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#092357",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" data-scroll-behavior="smooth" className={`${chivo.variable} ${chivoMono.variable} antialiased`}>
      {/* Shells live one level down: app/(site)/layout.tsx for the public site, app/(auth)/layout.tsx for sign-in */}
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}

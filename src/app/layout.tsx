import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MotionGovernor } from "@/components/site/MotionGovernor";
import { PageLoader } from "@/components/site/PageLoader";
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
  title: {
    default: "Maplesgate Nigeria | Clean solar power for homes, businesses & communities",
    template: "%s | Maplesgate Nigeria",
  },
  description:
    "Maplesgate is a clean-tech utility company using solar energy to generate clean, safe, cost-effective and sustainable electricity across Nigeria.",
  robots: { index: false, follow: false }, // preview build: no indexing until launch
};

const INTRO_SEEN = `try{if(sessionStorage.getItem("mg-intro")&&!/[?&]loader=hold/.test(location.search))document.documentElement.dataset.intro="seen"}catch(e){}`;

export const viewport: Viewport = {
  themeColor: "#092357",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script below may mark <html data-intro="seen"> before React hydrates
    <html lang="en-NG" className={`${chivo.variable} ${chivoMono.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* First-load intro plays once per session (PageLoader); later loads skip the cover before first paint */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SEEN }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <PageLoader />
        <a
          href="#main"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-20 focus-visible:top-4 focus-visible:z-[60] focus-visible:bg-signal-ink focus-visible:px-4 focus-visible:py-3 focus-visible:font-bold focus-visible:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        {/* pauses off-screen looping animations (big win on phones); Suspense because it reads the pathname */}
        <Suspense fallback={null}>
          <MotionGovernor />
        </Suspense>
      </body>
    </html>
  );
}

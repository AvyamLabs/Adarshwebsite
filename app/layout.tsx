import type { Metadata } from "next";
import Script from "next/script";
import { Noto_Sans_Devanagari, Noto_Sans_Gujarati, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/providers/lenis-provider";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const notoGujarati = Noto_Sans_Gujarati({
  variable: "--font-noto-gujarati",
  subsets: ["gujarati"],
  display: "swap",
  preload: false,
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Adarsh School",
  description: "A modern school website for Adarsh School.",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
  openGraph: {
    type: "website",
    siteName: "Adarsh School",
    title: "Adarsh School",
    description: "A welcoming place to learn, grow, and shape the future.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${notoGujarati.variable} ${notoDevanagari.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Script id="theme-init" strategy="beforeInteractive">
          {`(()=>{try{const root=document.documentElement;const saved=localStorage.getItem("theme")||"system";const theme=saved==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):saved;root.classList.remove("light","dark");root.classList.add(theme);if(theme==="light"||theme==="dark")root.style.colorScheme=theme}catch{}})();`}
        </Script>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}

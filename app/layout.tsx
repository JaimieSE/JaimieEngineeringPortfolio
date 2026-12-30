import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import { Footer, Header } from "@/components/layout/chrome";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

const description = "Engineering portfolio of Jaimie Ngu: robotics, mechatronics and automation, from wiring to autonomous navigation.";

export const metadata: Metadata = {
  metadataBase: new URL(`${siteUrl}/`),
  title: { default: "The Integration Lab | Jaimie Ngu", template: "%s | The Integration Lab" },
  description,
  openGraph: { type: "website", siteName: "The Integration Lab", title: "The Integration Lab | Jaimie Ngu", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-signal focus:p-3">Skip to content</a>
        <Header />
        <main id="main" className="grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

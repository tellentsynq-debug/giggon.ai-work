import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const title = "giggon.ai: work, handled by your agent";
const description =
  "Say what you need. Your agent finds shifts, posts jobs and sorts the details, anywhere in Canada.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s · giggon.ai" },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "giggon.ai", locale: "en_CA", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport = { themeColor: "#f7f7f8" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-CA" className={`${geist.variable} ${geistMono.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}

import { Archivo, Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/layout/Header";
import AccountBar from "@/components/layout/AccountBar";
import { RoleProvider } from "@/components/RoleProvider";
import Footer from "@/components/layout/Footer";
import { MotionRoot } from "@/components/motion/Motion";
import { currentUser } from "@/lib/auth";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
// Headlines only. The width axis lets one file be set condensed.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

const title = "Giggy: clock in, get paid";
const description =
  "Giggy finds real, on-site work across Canada. Two agents do the looking: Clokky finds the shifts you can show up for, Giggy finds the ones that pay what you need.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s · Giggy" },
  description,
  openGraph: { title, description, url: "/", siteName: "Giggy", locale: "en_CA", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport = { themeColor: "#f7f7f8" };

export default async function RootLayout({ children }) {
  const user = await currentUser();
  return (
    <html lang="en-CA" className={`${geist.variable} ${geistMono.variable} ${archivo.variable}`} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <MotionRoot>
          <a
            href="#main"
            className="sr-only z-50 rounded-control bg-ink px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <RoleProvider>
            <Header />
            <AccountBar role={user?.role} />
            <div className="flex-1">{children}</div>
            <Footer />
          </RoleProvider>
        </MotionRoot>
      </body>
    </html>
  );
}

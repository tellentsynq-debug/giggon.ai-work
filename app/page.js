import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { RoleProvider } from "@/components/RoleProvider";
import Hero from "@/components/sections/Hero";
import ShiftStory from "@/components/sections/ShiftStory";
import Workers from "@/components/sections/Workers";
import Business from "@/components/sections/Business";
import Situations from "@/components/sections/Situations";
import Faq from "@/components/sections/Faq";
import EarlyAccess from "@/components/sections/EarlyAccess";

export default function Page() {
  return (
    <RoleProvider>
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-ink px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <ShiftStory />
        <Workers />
        <Business />
        <Situations />
        <Faq />
        <EarlyAccess />
      </main>
      <Footer />
    </RoleProvider>
  );
}

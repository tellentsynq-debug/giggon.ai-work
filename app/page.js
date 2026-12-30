import Page from "@/components/motion/Page";
import Hero from "@/components/sections/Hero";
import Manifesto from "@/components/sections/Manifesto";
import ThreeFilms from "@/components/sections/ThreeFilms";
import BothSides from "@/components/sections/BothSides";
import ShiftStory from "@/components/sections/ShiftStory";
import Workers from "@/components/sections/Workers";
import Business from "@/components/sections/Business";
import Situations from "@/components/sections/Situations";
import Faq from "@/components/sections/Faq";
import EarlyAccess from "@/components/sections/EarlyAccess";
import { currentUser } from "@/lib/auth";
import { countOpenJobs } from "@/lib/data";

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const user = await currentUser();
  return (
    <Page>
      <Hero openJobs={countOpenJobs()} user={user && { role: user.role }} />
      <Manifesto />
      <ThreeFilms />
      <BothSides />
      <ShiftStory />
      <Workers />
      <Business />
      <Situations />
      <Faq />
      <EarlyAccess />
    </Page>
  );
}

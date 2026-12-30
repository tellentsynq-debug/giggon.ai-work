import Page from "@/components/motion/Page";
import { PageHead } from "@/components/account/Parts";
import ProfileForm from "@/components/account/ProfileForm";
import Resumes from "@/components/account/Resumes";
import { requireUser } from "@/lib/auth";
import { getProfile, listResumes } from "@/lib/data";

export const metadata = { title: "Profile and resume", robots: { index: false } };

export default async function ProfilePage({ searchParams }) {
  const user = await requireUser("worker", "/dashboard/profile");
  const { welcome } = await searchParams;
  return (
    <Page className="shell pb-24 pt-8 lg:pt-12">
      <PageHead title={welcome ? "Welcome in." : "Your profile"}>
        {welcome
          ? "Tell your agent what you’re after and it starts matching right away. You can change any of it later."
          : "Your agent matches jobs to this. Employers see it when you apply."}
      </PageHead>
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16">
        <ProfileForm user={user} profile={getProfile(user.id)} />
        <aside aria-label="Resumes" className="lg:sticky lg:top-24">
          <Resumes resumes={listResumes(user.id)} />
        </aside>
      </div>
    </Page>
  );
}

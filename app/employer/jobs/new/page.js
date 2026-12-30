import Page from "@/components/motion/Page";
import { PageHead } from "@/components/account/Parts";
import { PostComposer } from "@/components/account/JobForm";
import { requireUser } from "@/lib/auth";
import { getCompany } from "@/lib/data";

export const metadata = { title: "Post a job", robots: { index: false } };

export default async function NewJobPage({ searchParams }) {
  const say = String((await searchParams).say ?? "").slice(0, 500);
  const user = await requireUser("employer", say ? `/employer/jobs/new?say=${encodeURIComponent(say)}` : "/employer/jobs/new");
  return (
    <Page className="mx-auto w-full max-w-[54rem] px-5 pb-24 pt-8 lg:pt-12">
      <PageHead title="Post a job" />
      <PostComposer say={say} city={getCompany(user.id).city} />
    </Page>
  );
}

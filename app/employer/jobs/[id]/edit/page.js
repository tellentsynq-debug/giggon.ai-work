import { notFound } from "next/navigation";
import Page from "@/components/motion/Page";
import { PageHead } from "@/components/account/Parts";
import { JobForm } from "@/components/account/JobForm";
import { requireUser } from "@/lib/auth";
import { ownJob } from "@/lib/data";

export const metadata = { title: "Edit job", robots: { index: false } };

export default async function EditJobPage({ params }) {
  const { id } = await params;
  const user = await requireUser("employer", `/employer/jobs/${encodeURIComponent(id)}/edit`);
  const job = ownJob(user.id, id);
  if (!job) notFound();
  return (
    <Page className="mx-auto w-full max-w-[54rem] px-5 pb-24 pt-8 lg:pt-12">
      <PageHead title="Edit job" />
      <JobForm job={job} submit="Save changes" />
    </Page>
  );
}

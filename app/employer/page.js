import Link from "next/link";
import Page from "@/components/motion/Page";
import { GlideList } from "@/components/motion/Motion";
import { Notice, PageHead } from "@/components/account/Parts";
import Empty from "@/components/ui/Empty";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { employerJobs, getCompany } from "@/lib/data";
import { payText } from "@/lib/options";

export const metadata = { title: "Hiring", robots: { index: false } };

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default async function EmployerPage({ searchParams }) {
  const user = await requireUser("employer", "/employer");
  const { other } = await searchParams;
  const company = getCompany(user.id);
  const jobs = employerJobs(user.id);
  const waiting = jobs.reduce((n, j) => n + j.waiting, 0);
  const hours = jobs.reduce((n, j) => n + j.hours_waiting, 0);
  const todo = [waiting && count(waiting, "new applicant to look at", "new applicants to look at"), hours && count(hours, "timesheet to approve", "timesheets to approve")].filter(Boolean);

  return (
    <Page className="shell pb-24 pt-8 lg:pt-12">
      {other && <Notice>That page is for people looking for work. Applying needs its own worker account.</Notice>}
      <PageHead title={company.name} action={<ButtonLink href="/employer/jobs/new">Post a job</ButtonLink>}>
        {todo.length ? `You have ${todo.join(" and ")}.` : jobs.length ? "Nothing is waiting on you." : ""}
      </PageHead>
      {jobs.length === 0 ? (
        <Empty buddy="hello" title="Say who you need." action={<ButtonLink href="/employer/jobs/new">Post your first job</ButtonLink>}>
          One sentence is enough to start. Your agent drafts the post and you check it before it goes out.
        </Empty>
      ) : (
        <GlideList
          className="flex flex-col gap-4"
          items={jobs.map((job) => ({
            id: job.id,
            node: (
              <Link
                href={`/employer/jobs/${job.id}`}
                className={`group/btn grid gap-x-8 gap-y-4 rounded-card border border-line p-5 transition-[translate,box-shadow,border-color] duration-300 ease-settle hover:-translate-y-1 hover:border-ink hover:shadow-lift sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6 ${
                  job.status === "open" ? "bg-surface" : "bg-fill"
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-xl font-bold leading-7 tracking-[-0.03em] sm:text-2xl sm:leading-8">{job.title}</span>
                  <span className="text-[15px] text-muted">
                    {job.city}, {payText(job).amount} {payText(job).unit}
                    {job.status === "closed" && ". Closed"}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
                  <span className="tabular">{count(job.applicants, "applicant", "applicants")}</span>
                  <span className="tabular">
                    {job.hired} of {job.spots} hired
                  </span>
                  {job.waiting + job.hours_waiting > 0 && (
                    <span className="tabular rounded-control bg-amber-tint px-3 text-sm font-semibold leading-7">{job.waiting + job.hours_waiting} waiting on you</span>
                  )}
                  <Arrow />
                </span>
              </Link>
            ),
          }))}
        />
      )}
    </Page>
  );
}

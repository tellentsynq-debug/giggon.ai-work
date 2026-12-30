import Link from "next/link";
import AgentPanel from "@/components/agents/AgentPanel";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Bookmark, Check } from "lucide-react";
import Page from "@/components/motion/Page";
import { Reveal } from "@/components/motion/Motion";
import AgentMark from "@/components/brand/AgentMark";
import ApplyForm from "@/components/jobs/ApplyForm";
import JobCard, { whenText } from "@/components/jobs/JobCard";
import { Reasons } from "@/components/jobs/Reasons";
import { ActionButton } from "@/components/ui/Form";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import LocalTime from "@/components/ui/LocalTime";
import { toggleSaved } from "@/app/actions/worker";
import { currentUser } from "@/lib/auth";
import { applicationFor, getCompany, getJob, getProfile, listResumes, openJobs, savedIds } from "@/lib/data";
import { matchPerson } from "@/lib/agent";
import { CATEGORIES, EXPERIENCE, TYPES, labelOf, payText } from "@/lib/options";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }) {
  const job = getJob((await params).id);
  if (!job) return { title: "Job not found" };
  const pay = payText(job);
  return {
    title: `${job.title} at ${job.company}, ${job.city}`,
    description: `${pay.amount} ${pay.unit}. ${job.description.slice(0, 150)}`,
    alternates: { canonical: `/jobs/${job.id}` },
    robots: job.status === "open" ? undefined : { index: false },
  };
}

/** Lets search engines list the job with its pay and place. */
function jobSchema(job) {
  const unit = job.pay_unit === "year" ? "YEAR" : "HOUR";
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.created_at,
    employmentType: { "full-time": "FULL_TIME", "part-time": "PART_TIME", shift: "TEMPORARY", contract: "CONTRACTOR" }[job.type],
    hiringOrganization: { "@type": "Organization", name: job.company },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.city, addressCountry: "CA" } },
    baseSalary: {
      "@type": "MonetaryAmount",
      currency: "CAD",
      value: { "@type": "QuantitativeValue", minValue: job.pay_min, maxValue: job.pay_max ?? job.pay_min, unitText: unit },
    },
    url: `${SITE_URL}/jobs/${job.id}`,
  };
}

export default async function JobPage({ params }) {
  const job = getJob((await params).id);
  if (!job) notFound();
  const user = await currentUser();
  const worker = user?.role === "worker" ? user : null;
  const company = getCompany(job.employer_id);
  const profile = worker && getProfile(worker.id);
  const application = worker && applicationFor(worker.id, job.id);
  const active = Boolean(application && application.status !== "withdrawn");
  const saved = worker && savedIds(worker.id).includes(job.id);
  const fit = profile && matchPerson(job, profile);
  const similar = openJobs()
    .filter((other) => other.id !== job.id && other.category === job.category)
    .sort((a, b) => (b.city === job.city) - (a.city === job.city))
    .slice(0, 3);
  const pay = payText(job);
  const facts = [
    ["Location", `${job.city}, on site`],
    ["When", whenText(job)],
    ["Type", labelOf(TYPES, job.type)],
    ["Experience", labelOf(EXPERIENCE, job.experience)],
    ["Kind of work", labelOf(CATEGORIES, job.category)],
    ["Spots", `${job.spots}${job.hired ? `, ${job.hired} filled` : ""}`],
  ].filter(([, value]) => value);

  return (
    <Page className="shell pb-24 pt-6 lg:pt-10">
      {job.status === "open" && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema(job)).replace(/</g, "\\u003c") }} />
      )}
      <Link href="/jobs" className="group flex w-fit min-h-11 items-center gap-2 text-[15px] font-semibold">
        <Arrow className="rotate-180 group-hover:-translate-x-1" />
        All jobs
      </Link>
      <header className="flex flex-col gap-4 pb-10 pt-4">
        <ViewTransition name={`job-${job.id}`} share="morph" default="none">
          <h1 className="w-fit text-display font-bold">{job.title}</h1>
        </ViewTransition>
        <p className="text-lead text-muted">
          {job.company}. Posted <LocalTime at={job.created_at} />.
        </p>
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16">
        <div className="flex min-w-0 flex-col gap-12">
          <Reveal className="punch-card px-6 pb-7 pt-5 sm:px-8">
            <span aria-hidden="true" className="punch-holes block w-[88%]" />
            <p className="tabular pt-6 text-4xl font-bold tracking-[-0.05em] sm:text-6xl">
              {pay.amount}
              <span className="pl-2 text-lg font-semibold tracking-[-0.02em]">{pay.unit}</span>
            </p>
            <dl className="grid gap-x-8 gap-y-5 pt-7 sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm">{label}</dt>
                  <dd className="text-lg font-semibold leading-7 tracking-[-0.015em]">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <section aria-labelledby="agents-on-job" className="flex flex-col gap-3">
            <h2 id="agents-on-job" className="display text-[1.75rem] leading-none">
              What the agents make of it
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <AgentPanel agent="giggy" job={job} />
              <AgentPanel agent="clokky" job={job} />
            </div>
            <p className="text-sm leading-5 text-muted">Worked out from the employer’s post. Giggy doesn’t check posts, so confirm the details when you apply.</p>
          </section>

          {fit && (fit.hits.length > 0 || fit.misses.length > 0) && (
            <Reveal className="flex flex-col gap-3 rounded-card border border-agent-line bg-agent-wash p-5">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-agent-deep">
                <AgentMark className="size-4" /> How you fit
              </h2>
              <Reasons match={fitForWorker(fit)} limit={10} />
              {fit.misses.length > 0 && (
                <p className="text-sm leading-5">
                  Something missing from your profile?{" "}
                  <Link href="/dashboard/profile" className="font-semibold underline underline-offset-4">
                    Add it
                  </Link>
                </p>
              )}
            </Reveal>
          )}

          <Reveal as="section">
            <h2 className="display text-[1.875rem] leading-none">The work</h2>
            <p className="max-w-[42rem] whitespace-pre-line pt-3 text-[17px] leading-7 text-ink-soft [overflow-wrap:anywhere]">{job.description}</p>
          </Reveal>
          {job.must_haves.length > 0 && (
            <Reveal as="section">
              <h2 className="display text-[1.875rem] leading-none">Must have</h2>
              <ul className="flex flex-col gap-3 pt-4">
                {job.must_haves.map((need) => (
                  <li key={need} className="flex items-start gap-3 text-[17px] leading-6">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" strokeWidth={2.4} />
                    {need}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          {(company.about || company.website) && (
            <Reveal as="section">
              <h2 className="display text-[1.875rem] leading-none">About {company.name}</h2>
              {company.about && <p className="max-w-[42rem] whitespace-pre-line pt-3 text-[17px] leading-7 text-ink-soft">{company.about}</p>}
              {company.website && (
                <a href={company.website} rel="nofollow noopener noreferrer" target="_blank" className="mt-3 flex min-h-11 w-fit items-center font-semibold underline underline-offset-4">
                  {new URL(company.website).hostname}
                </a>
              )}
            </Reveal>
          )}
        </div>

        <aside aria-label="Apply" className="flex flex-col gap-4 lg:sticky lg:top-24">
          {job.status !== "open" && !active ? (
            <p className="rounded-card bg-fill p-6 text-[17px] font-semibold">This job has closed.</p>
          ) : worker ? (
            <ApplyForm jobId={job.id} title={job.title} resumes={listResumes(worker.id)} applied={active} />
          ) : user?.id === job.employer_id ? (
            <ButtonLink href={`/employer/jobs/${job.id}`}>Manage this job</ButtonLink>
          ) : user ? (
            <p className="rounded-card bg-fill p-6 text-[15px] leading-6">You’re signed in as an employer. Applying needs a worker account.</p>
          ) : (
            <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-6 shadow-lift">
              <h2 className="display text-[1.875rem] leading-none">Want this one?</h2>
              <p className="pb-2 text-[15px] leading-6 text-muted">Make an account to apply. It takes a minute, and you’ll come straight back here.</p>
              <ButtonLink href={`/signup?role=worker&next=/jobs/${job.id}`}>
                Create account and apply
                <Arrow />
              </ButtonLink>
              <ButtonLink href={`/login?next=/jobs/${job.id}`} variant="secondary">
                Sign in
              </ButtonLink>
            </div>
          )}
          {worker && (
            <ActionButton action={toggleSaved} fields={{ job: job.id }} variant="secondary" aria-pressed={saved} className="w-full" busy="One moment…">
              <Bookmark aria-hidden="true" className="size-4" fill={saved ? "currentColor" : "none"} />
              {saved ? "Saved" : "Save for later"}
            </ActionButton>
          )}
        </aside>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="similar-title" className="pt-20">
          <h2 id="similar-title" className="pb-5 display text-[1.875rem] leading-none">
            More like this
          </h2>
          <ul className="flex flex-col gap-4">
            {similar.map((other) => (
              <Reveal as="li" key={other.id}>
                <JobCard job={other} />
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}

/** The same check employers see, worded for the person reading it. */
const fitForWorker = ({ hits, misses }) => {
  const you = (text) =>
    text
      .replace(/^Lists /, "You list ")
      .replace(/^Doesn’t list /, "Your profile doesn’t list ")
      .replace(/^Lives in /, "You’re in ")
      .replace(/^Looking for /, "You want ")
      .replace(/^Has the experience you asked for$/, "You have the experience")
      .replace(/^Free /, "You’re free ")
      .replace(/^Not free /, "You’re not free ");
  return { hits: hits.map(you), misses: misses.map(you) };
};

import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import Page from "@/components/motion/Page";
import { GlideList } from "@/components/motion/Motion";
import AgentMark from "@/components/brand/AgentMark";
import { EntryStatus, Heading, PageHead, Status, hoursText, owed } from "@/components/account/Parts";
import { Reasons } from "@/components/jobs/Reasons";
import Empty from "@/components/ui/Empty";
import LocalTime from "@/components/ui/LocalTime";
import { ActionButton, ActionForm, Field, FormMessage, Submit } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
import { approveHours, deleteJob, markPaid, setApplicationStatus, setJobStatus } from "@/app/actions/employer";
import { requireUser } from "@/lib/auth";
import { applicantsFor, ownJob } from "@/lib/data";
import { payText } from "@/lib/options";

export const metadata = { title: "Manage job", robots: { index: false } };

const NEXT = [
  ["reviewing", "In review"],
  ["interview", "Interview"],
  ["hired", "Hire"],
  ["declined", "Decline"],
];

export default async function ManageJobPage({ params }) {
  const { id } = await params;
  const user = await requireUser("employer", `/employer/jobs/${encodeURIComponent(id)}`);
  const job = ownJob(user.id, id);
  if (!job) notFound();
  const people = applicantsFor(job);
  const active = people.filter((p) => p.status !== "declined");
  const declined = people.filter((p) => p.status === "declined");
  const hours = people
    .flatMap((p) => p.entries.map((e) => ({ ...e, name: p.name })))
    .sort((a, b) => (b.status === "submitted") - (a.status === "submitted") || b.clock_in.localeCompare(a.clock_in));
  const pay = payText(job);
  const open = job.status === "open";
  const card = (p, best) => ({ id: p.id, node: <Applicant person={p} best={best} /> });

  return (
    <Page className="shell pb-24 pt-8 lg:pt-12">
      <PageHead title={job.title}>
        {job.city}, {pay.amount} {pay.unit}. {job.hired} of {job.spots} hired{open ? "." : ". Closed to new applicants."}
      </PageHead>
      <div className="-mt-3 flex flex-wrap items-start gap-3 pb-12">
        <ButtonLink href={`/employer/jobs/${job.id}/edit`} size="sm" variant="secondary">
          Edit
        </ButtonLink>
        <ButtonLink href={`/jobs/${job.id}`} size="sm" variant="secondary">
          See the public post
        </ButtonLink>
        {open && (
          <ButtonLink href={`/employer/candidates?job=${job.id}`} size="sm" variant="secondary">
            Find people for this
          </ButtonLink>
        )}
        <ActionButton action={setJobStatus} fields={{ id: job.id, status: open ? "closed" : "open" }} variant="secondary">
          {open ? "Close job" : "Reopen job"}
        </ActionButton>
        {people.length === 0 && (
          <ActionButton action={deleteJob} fields={{ id: job.id }} confirm="Yes, delete it" busy="Deleting…">
            Delete
          </ActionButton>
        )}
      </div>

      {hours.length > 0 && (
        <section aria-labelledby="hours-title" className="pb-14">
          <Heading id="hours-title">Hours</Heading>
          <GlideList className="overflow-hidden rounded-card border border-line bg-surface" items={hours.map((e) => ({ id: e.id, node: <Hours entry={e} /> }))} />
        </section>
      )}

      <section aria-labelledby="people-title">
        <Heading
          id="people-title"
          aside={active.length > 1 && <p className="flex items-center gap-2 text-[15px] text-agent-deep"><AgentMark className="size-4" /> Ranked by your agent, best fit first</p>}
        >
          Applicants
        </Heading>
        {active.length === 0 ? (
          <Empty
            buddy="think"
            title={declined.length ? "No one left to review." : "No one has applied yet."}
            action={open && <ButtonLink href={`/employer/candidates?job=${job.id}`}>Find people for this job</ButtonLink>}
          >
            {open ? "The post is live. You can also look through people who asked to be found and invite them." : "Reopen the job to take applications."}
          </Empty>
        ) : (
          <GlideList className="flex flex-col gap-4" items={active.map((p, i) => card(p, i === 0 && active.length > 1 && p.match.qualified))} />
        )}
        {declined.length > 0 && (
          <details className="pt-8">
            <summary className="flex min-h-11 w-fit cursor-pointer items-center text-[15px] font-semibold">Declined ({declined.length})</summary>
            <GlideList className="flex flex-col gap-4 pt-4" items={declined.map((p) => card(p, false))} />
          </details>
        )}
      </section>
    </Page>
  );
}

function Applicant({ person: p, best }) {
  return (
    <article className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl font-bold tracking-[-0.03em]">
            {p.name}
            {best && (
              <span className="flex items-center gap-1.5 rounded-control bg-agent-tint px-2.5 text-sm font-semibold leading-7 tracking-normal text-agent-deep">
                <AgentMark /> Best fit
              </span>
            )}
          </h3>
          <p className="text-[15px] leading-6 text-muted">{[p.headline, p.city].filter(Boolean).join(". ")}</p>
          <p className="flex flex-wrap gap-x-5 text-[15px] [overflow-wrap:anywhere]">
            <a href={`mailto:${p.email}`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">
              {p.email}
            </a>
            {p.phone && (
              <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">
                {p.phone}
              </a>
            )}
            {p.resume_id && (
              <a href={`/api/resumes/${p.resume_id}`} download className="flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
                <FileText aria-hidden="true" className="size-4" />
                {p.resume_name}
              </a>
            )}
          </p>
        </div>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <Status status={p.status} />
          <span className="text-sm text-muted">
            Applied <LocalTime at={p.created_at} />
          </span>
        </div>
      </div>
      <Reasons match={p.match} limit={12} />
      {p.note && <p className="max-w-[44rem] whitespace-pre-line rounded-control bg-fill px-4 py-3 text-[15px] leading-6">{p.note}</p>}
      {p.bio && <p className="max-w-[44rem] whitespace-pre-line text-[15px] leading-6 text-ink-soft">{p.bio}</p>}
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        {NEXT.filter(([status]) => status !== p.status).map(([status, label]) => (
          <ActionButton
            key={status}
            action={setApplicationStatus}
            fields={{ id: p.id, status }}
            variant={status === "hired" ? "primary" : "secondary"}
            busy="Saving…"
            aria-label={`${label}, ${p.name}`}
          >
            {label}
          </ActionButton>
        ))}
      </div>
    </article>
  );
}

function Hours({ entry: e }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line px-5 py-4">
      <p className="text-[15px] leading-6">
        <Link href="#people-title" className="font-semibold">
          {e.name}
        </Link>
        <span className="block text-muted">
          <LocalTime at={e.clock_in} as="day" />, <LocalTime at={e.clock_in} as="time" />
          {e.clock_out && (
            <>
              {" "}
              to <LocalTime at={e.clock_out} as="time" />
            </>
          )}
        </span>
      </p>
      {e.status === "submitted" ? (
        <ActionForm action={approveHours} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="id" value={e.id} />
          <Field id={`hours-${e.id}`} name="hours" label="Hours" inputMode="decimal" defaultValue={(e.minutes / 60).toFixed(2)} className="w-28" />
          <Submit size="sm" busy="Approving…" className="h-13">
            Approve
          </Submit>
          <FormMessage />
        </ActionForm>
      ) : (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {e.minutes !== null && (
            <span className="tabular text-[15px]">
              {hoursText(e.minutes)}
              {owed(e) && <strong className="pl-3 font-semibold">{owed(e)}</strong>}
            </span>
          )}
          <EntryStatus status={e.status} />
          {e.status === "approved" && (
            <ActionButton action={markPaid} fields={{ id: e.id }} busy="Saving…">
              Mark as paid
            </ActionButton>
          )}
        </div>
      )}
    </div>
  );
}

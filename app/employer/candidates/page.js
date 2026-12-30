import Page from "@/components/motion/Page";
import { GlideList } from "@/components/motion/Motion";
import AgentMark from "@/components/brand/AgentMark";
import { PageHead } from "@/components/account/Parts";
import { CityList } from "@/components/account/ProfileForm";
import CandidateFilters from "@/components/account/CandidateFilters";
import { Reasons } from "@/components/jobs/Reasons";
import Empty from "@/components/ui/Empty";
import { ActionButton } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
import { inviteCandidate } from "@/app/actions/employer";
import { requireUser } from "@/lib/auth";
import { employerJobs, findCandidates } from "@/lib/data";
import { CATEGORIES, EXPERIENCE, daysText, labelOf } from "@/lib/options";

export const metadata = { title: "Find people", robots: { index: false } };

export default async function CandidatesPage({ searchParams }) {
  const user = await requireUser("employer", "/employer/candidates");
  const raw = await searchParams;
  const value = (key) => String(raw[key] ?? "").slice(0, 80);
  const jobs = employerJobs(user.id).filter((j) => j.status === "open");
  const job = jobs.find((j) => String(j.id) === value("job")) ?? null;
  const filters = { job: job ? String(job.id) : "", category: value("category"), city: value("city"), skill: value("skill") };
  const people = findCandidates({ ...filters, job });

  return (
    <Page className="shell pb-24 pt-8 lg:pt-12">
      <PageHead title="Find people">Workers who asked to be found. Pick one of your jobs to rank them for it and send invites.</PageHead>
      <CityList />
      <CandidateFilters key={JSON.stringify(filters)} filters={filters} jobs={jobs.map((j) => ({ value: String(j.id), label: `${j.title}, ${j.city}` }))} />
      <h2 className="pb-4 pt-8 text-lg font-semibold" aria-live="polite">
        {people.length === 1 ? "1 person" : `${people.length} people`}
      </h2>
      {people.length === 0 ? (
        <Empty buddy="find" title="No one to show yet." action={<ButtonLink href="/employer/jobs/new">Post a job</ButtonLink>}>
          {filters.category || filters.city || filters.skill ? "Try fewer filters." : "People appear here once they turn on “Let employers find me”."} A live post also brings applicants to you.
        </Empty>
      ) : (
        <GlideList
          className="grid gap-4 lg:grid-cols-2"
          items={people.map((p, i) => ({
            id: p.id,
            node: (
              <article className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-5 sm:p-6">
                <h3 className="flex flex-wrap items-center gap-3 text-xl font-bold tracking-[-0.03em]">
                  {p.name}
                  {i === 0 && people.length > 1 && p.match?.qualified && (
                    <span className="flex items-center gap-1.5 rounded-control bg-agent-tint px-2.5 text-sm font-semibold leading-7 tracking-normal text-agent-deep">
                      <AgentMark /> Best fit
                    </span>
                  )}
                </h3>
                <p className="-mt-2 text-[15px] leading-6 text-muted">
                  {[p.headline, p.city, labelOf(CATEGORIES, p.category), labelOf(EXPERIENCE.slice(1), p.experience), p.days.length && `free ${daysText(p.days)}`].filter(Boolean).join(", ")}
                </p>
                {p.skills.length > 0 && (
                  <ul className="flex flex-wrap gap-2 text-sm font-medium">
                    {p.skills.map((s) => (
                      <li key={s} className="rounded-control bg-fill px-3 py-1">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                {p.match && <Reasons match={p.match} limit={8} />}
                {p.bio && <p className="text-[15px] leading-6 text-ink-soft">{p.bio}</p>}
                <div className="mt-auto pt-2">
                  {!job ? null : p.applied ? (
                    <p className="flex min-h-11 items-center text-[15px] font-semibold">Already applied</p>
                  ) : p.invited ? (
                    <p className="flex min-h-11 items-center text-[15px] font-semibold">Invited</p>
                  ) : (
                    <ActionButton action={inviteCandidate} fields={{ job: job.id, worker: p.id }} busy="Inviting…" aria-label={`Invite ${p.name} to apply`}>
                      Invite to apply
                    </ActionButton>
                  )}
                </div>
              </article>
            ),
          }))}
        />
      )}
    </Page>
  );
}

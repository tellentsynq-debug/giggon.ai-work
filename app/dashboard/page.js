import Link from "next/link";
import Page from "@/components/motion/Page";
import { GlideList, Reveal } from "@/components/motion/Motion";
import AgentMark from "@/components/brand/AgentMark";
import AgentBar from "@/components/jobs/AgentBar";
import JobCard from "@/components/jobs/JobCard";
import TimeClock from "@/components/account/TimeClock";
import { EntryStatus, Heading, Notice, PageHead, Progress, Status, hoursText, owed } from "@/components/account/Parts";
import Empty from "@/components/ui/Empty";
import LocalTime from "@/components/ui/LocalTime";
import { ActionButton } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
import { forgetSearch, openSearch, withdraw } from "@/app/actions/worker";
import { requireUser } from "@/lib/auth";
import { getProfile, jobsForProfile, listApplications, listInvites, listResumes, listSearches, profileProgress, savedJobs } from "@/lib/data";
import { money } from "@/lib/options";
import { agentBonus, nextShift } from "@/lib/agents";

export const metadata = { title: "My work", robots: { index: false } };

export default async function DashboardPage({ searchParams }) {
  const user = await requireUser("worker", "/dashboard");
  const { other } = await searchParams;
  const profile = getProfile(user.id);
  const progress = profileProgress(profile, listResumes(user.id));
  const invites = listInvites(user.id);
  const found = jobsForProfile(user.id, profile);
  const matches = found.matches.filter(({ job }) => !invites.some((i) => i.id === job.id));
  // Each agent flags one of the matches: Giggy the best paid, Clokky the soonest shift.
  const top = (id, list) => list.reduce((best, m) => (!best || agentBonus(id, m.job) > agentBonus(id, best.job) ? m : best), null)?.job.id;
  const flagged = { giggy: top("giggy", matches), clokky: top("clokky", matches.filter(({ job }) => nextShift(job))) };
  const agentsFor = (job) => ["giggy", "clokky"].filter((id) => flagged[id] === job.id);
  const applications = listApplications(user.id);
  const hired = applications.filter((a) => a.status === "hired");
  const entries = applications.flatMap((a) => a.entries.map((e) => ({ ...e, title: a.title, company: a.company })));
  const running = entries.find((e) => e.status === "running");
  const worked = entries.filter((e) => e.status !== "running").sort((a, b) => b.clock_in.localeCompare(a.clock_in));
  const sum = (status) => worked.filter((e) => e.status === status).reduce((n, e) => n + Math.round((e.minutes / 60) * (e.rate ?? 0) * 100) / 100, 0);
  const searches = listSearches(user.id);
  const saved = savedJobs(user.id);

  return (
    <Page className="shell pb-24 pt-8 lg:pt-12">
      {other && <Notice>That page is for employers. Hiring needs its own employer account.</Notice>}
      <PageHead title={`Hi, ${user.name.split(" ")[0]}.`} />
      {(running || hired.length > 0) && <TimeClock jobs={hired} running={running} />}

      <div className="grid items-start gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-14">
          {invites.length > 0 && (
            <section aria-labelledby="invites">
              <Heading id="invites">Employers who asked for you</Heading>
              <GlideList className="flex flex-col gap-4" items={invites.map((job) => ({ id: job.id, node: <JobCard job={job} /> }))} />
            </section>
          )}

          <section aria-labelledby="matches">
            <Heading id="matches">Picked by Giggy and Clokky</Heading>
            {matches.length > 0 ? (
              <GlideList
                className="flex flex-col gap-4"
                items={matches.map(({ job, match }, i) => ({ id: job.id, node: <JobCard job={job} match={match} best={i === 0 && match.misses.length === 0} agents={agentsFor(job)} morph /> }))}
              />
            ) : found.known ? (
              <Empty buddy="find" title="Nothing new fits you today." action={<ButtonLink href="/jobs">Look at every open job</ButtonLink>}>
                Giggy and Clokky check each new post against your profile. Matches show up here.
              </Empty>
            ) : (
              <Empty buddy="think" title="Tell Giggy and Clokky what you’re after." action={<ButtonLink href="/dashboard/profile">Set up my profile</ButtonLink>}>
                Add the work you want, your city and your lowest rate, and matching jobs show up here.
              </Empty>
            )}
          </section>

          <section aria-labelledby="applications">
            <Heading id="applications">Applications</Heading>
            {applications.length === 0 ? (
              <p className="rounded-card bg-fill p-6 text-[15px] text-muted">Jobs you apply to are tracked here, from sent to hired.</p>
            ) : (
              <GlideList
                className="flex flex-col gap-4"
                items={applications.map((a) => ({
                  id: a.id,
                  node: (
                    <article className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                        <div className="min-w-0">
                          <h3 className="text-xl font-bold tracking-[-0.03em]">
                            <Link href={`/jobs/${a.job_id}`} className="draw">
                              {a.title}
                            </Link>
                          </h3>
                          <p className="text-[15px] leading-6 text-muted">
                            {a.company}, {a.city}
                            {a.job_status === "closed" && ". Closed to new applicants"}
                          </p>
                        </div>
                        <Status status={a.status} />
                      </div>
                      <Progress status={a.status} events={a.events} />
                      {["applied", "reviewing", "interview"].includes(a.status) && (
                        <ActionButton action={withdraw} fields={{ id: a.id }} confirm="Yes, withdraw" className="-ml-4" aria-label={`Withdraw from ${a.title}`}>
                          Withdraw
                        </ActionButton>
                      )}
                    </article>
                  ),
                }))}
              />
            )}
          </section>

          {saved.length > 0 && (
            <section aria-labelledby="saved">
              <Heading id="saved">Saved for later</Heading>
              <GlideList className="flex flex-col gap-4" items={saved.map((job) => ({ id: job.id, node: <JobCard job={job} /> }))} />
            </section>
          )}
        </div>

        <aside aria-label="Your profile, searches and hours" className="flex flex-col gap-5 lg:sticky lg:top-24">
          <Reveal className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold">Your profile</h2>
            <div className="flex items-center gap-3 pt-3">
              <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
              </span>
              <span className="tabular text-sm font-semibold">
                {progress.done} of {progress.total}
              </span>
            </div>
            <p className="pt-3 text-[15px] leading-6 text-muted">
              {progress.next ? `Next, add ${progress.next}.` : "Everything your agent needs is here."}
            </p>
            <ButtonLink href="/dashboard/profile" variant="secondary" size="sm" className="mt-4 w-full">
              Edit profile and resume
            </ButtonLink>
          </Reveal>

          <Reveal delay={0.08} className="rounded-card border border-agent-line bg-agent-wash p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-agent-deep">
              <AgentMark className="size-4" />
              Watching for you
            </h2>
            {searches.length === 0 ? (
              <p className="pt-2 text-[15px] leading-6">Search for work, then choose “Keep watching for me”. New matches are counted here.</p>
            ) : (
              <ul className="pt-2">
                {searches.map((s) => (
                  <li key={s.id} className="border-b border-agent-line py-3 last:border-0 last:pb-0">
                    <form action={openSearch}>
                      <input type="hidden" name="id" value={s.id} />
                      <button type="submit" className="min-h-11 text-left text-[15px] font-semibold leading-6 underline-offset-4 hover:underline">
                        {s.label}
                      </button>
                    </form>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`tabular text-sm ${s.fresh ? "font-semibold text-agent-deep" : "text-muted"}`}>
                        {s.fresh ? `${s.fresh} new` : "Nothing new"}, {s.total} in all
                      </span>
                      <ActionButton action={forgetSearch} fields={{ id: s.id }} variant="quiet" busy="Stopping…" aria-label={`Stop watching ${s.label}`}>
                        Stop
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>

          {worked.length > 0 && (
            <Reveal delay={0.16} className="rounded-card border border-line bg-surface p-5">
              <h2 className="text-lg font-semibold">Your hours</h2>
              <dl className="grid grid-cols-2 gap-4 border-b border-line py-4">
                <div>
                  <dt className="text-sm text-muted">Approved</dt>
                  <dd className="tabular text-2xl font-bold tracking-[-0.04em]">{money(sum("approved"))}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Marked paid</dt>
                  <dd className="tabular text-2xl font-bold tracking-[-0.04em]">{money(sum("paid"))}</dd>
                </div>
              </dl>
              <ul>
                {worked.slice(0, 8).map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 border-b border-line py-3 text-[15px] last:border-0 last:pb-0">
                    <span className="min-w-0">
                      <span className="block font-medium">{e.title}</span>
                      <span className="text-sm text-muted">
                        <LocalTime at={e.clock_in} as="day" />, {hoursText(e.minutes)}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="tabular block font-medium">{owed(e)}</span>
                      <EntryStatus status={e.status} />
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </aside>
      </div>

      <div className="pt-16">
        <h2 className="pb-4 display text-[1.875rem] leading-none">Looking for something else?</h2>
        <AgentBar />
      </div>
    </Page>
  );
}

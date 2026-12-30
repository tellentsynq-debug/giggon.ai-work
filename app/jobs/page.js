import Page from "@/components/motion/Page";
import { GlideList, Reveal, Words } from "@/components/motion/Motion";
import AgentBar from "@/components/jobs/AgentBar";
import JobCard from "@/components/jobs/JobCard";
import AgentSwitch from "@/components/jobs/AgentSwitch";
import { agentOf } from "@/lib/agents";
import { FilterPanel, Results, SearchProvider, SortSelect, UnderstoodChips } from "@/components/jobs/Filters";
import Empty from "@/components/ui/Empty";
import { ActionButton } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
import { watchSearch } from "@/app/actions/worker";
import { currentUser } from "@/lib/auth";
import { countOpenJobs, readSearch, searchJobs } from "@/lib/data";
import { describeAsk, parseAsk } from "@/lib/agent";
import { all, get } from "@/lib/db";

export const metadata = {
  title: "Find work",
  description: "On-site jobs across Canada. Say the work you want or filter by location, pay, experience and type. Every job shows its pay.",
  alternates: { canonical: "/jobs" },
};

export default async function JobsPage({ searchParams }) {
  const raw = await searchParams;
  const search = readSearch(raw);
  const user = await currentUser();
  const { exact, near, cities } = searchJobs(search);
  const ask = parseAsk(search.q, cities);
  const chips = describeAsk(ask);
  const total = countOpenJobs();
  const params = new URLSearchParams(
    Object.entries({ ...search, skip: search.skip.join(","), pay: search.pay || "", sort: "", agent: "" }).filter(([, v]) => v),
  ).toString();
  const watching = user?.role === "worker" && get("SELECT id FROM searches WHERE user_id = ? AND params = ?", user.id, params);
  const applied = new Set(
    user?.role === "worker" ? all("SELECT job_id FROM applications WHERE worker_id = ? AND status != 'withdrawn'", user.id).map((r) => r.job_id) : [],
  );
  const agent = agentOf(search.agent);
  const ranked = search.sort === "best" && exact.length > 1 && exact[0].match.score > exact[1].match.score;
  const items = (list, first) =>
    list.map(({ job, match }, i) => ({
      id: job.id,
      node: (
        <JobCard
          job={job}
          match={match}
          best={first && ranked && i === 0}
          applied={applied.has(job.id)}
          agents={[agent.id]}
          ask={ask}
          morph
        />
      ),
    }));

  return (
    <Page className="shell pb-24 pt-8 lg:pt-12">
      <Words as="h1" now text="Find work that fits." className="text-display font-bold" />
      <SearchProvider search={search}>
        <div className="flex flex-col gap-5 pt-7">
          <AgentSwitch />
          <AgentBar key={`${agent.id}:${search.q}`} agent={agent.id} defaultValue={search.q} showChips={false} />
          <UnderstoodChips chips={chips} />
          {ask.remote && <p className="text-[15px] leading-6">Giggy only lists work you do in person, so {agent.name} left “remote” out.</p>}
        </div>
        <div className="grid items-start gap-6 pt-8 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-10">
          <aside aria-label="Filters" className="lg:sticky lg:top-24">
            <FilterPanel cities={cities} />
          </aside>
          <Results>
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4">
              <h2 className="text-lg font-semibold" aria-live="polite">
                {exact.length === 1 ? "1 job" : `${exact.length} jobs`}
                {params ? (exact.length === 1 ? " fits" : " fit") : " open"}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4">
                {user?.role !== "employer" &&
                  params &&
                  (watching ? (
                    <p className="flex min-h-11 items-center text-[15px] font-semibold text-agent">Giggy and Clokky are watching this</p>
                  ) : (
                    <ActionButton action={watchSearch} fields={{ params }} variant="secondary" busy="Setting up…">
                      Keep watching for me
                    </ActionButton>
                  ))}
                {exact.length > 1 && <SortSelect />}
              </div>
            </div>

            <GlideList className="flex flex-col gap-4" items={items(exact, true)} />
            {exact.length === 0 && (
              <Empty
                buddy={total ? "find" : "think"}
                title={total ? "Nothing fits all of that yet." : "No jobs have been posted yet."}
                action={
                  total ? (
                    <ButtonLink href="/jobs" variant="secondary">
                      See every open job
                    </ButtonLink>
                  ) : (
                    <ButtonLink href="/employer/jobs/new">Post the first job</ButtonLink>
                  )
                }
              >
                {total
                  ? near.length
                    ? "The jobs below miss on one thing only. Remove a word above, or have your agent keep watching."
                    : "Take something out of your search, or have your agent keep watching for you."
                  : "Set up your profile now and your agent will have matches ready as soon as employers post."}
              </Empty>
            )}
            {near.length > 0 && (
              <section aria-labelledby="near-title" className="pt-12">
                <h2 id="near-title" className="display text-[1.875rem] leading-none">
                  Close, but not quite
                </h2>
                <Reveal as="p" className="pb-5 pt-1 text-[15px] text-muted">
                  Each of these misses on one thing.
                </Reveal>
                <GlideList className="flex flex-col gap-4" items={items(near, false)} />
              </section>
            )}
          </Results>
        </div>
      </SearchProvider>
    </Page>
  );
}

import Link from "next/link";
import { ViewTransition } from "react";
import { MapPin } from "lucide-react";
import AgentMark from "@/components/brand/AgentMark";
import AgentPanel from "@/components/agents/AgentPanel";
import { Arrow } from "@/components/ui/Button";
import { Reasons } from "@/components/jobs/Reasons";
import LocalTime from "@/components/ui/LocalTime";
import { TYPES, daysText, labelOf, payText } from "@/lib/options";

export const whenText = (job) => [daysText(job.days), job.schedule].filter(Boolean).join(", ");

/**
 * A job as a punch card: the work on the left, the pay on the stub.
 * `morph` carries the title into the job page, so use it for one list per page only.
 */
export default function JobCard({ job, match, best = false, morph = false, applied = false, agents = [], ask }) {
  const pay = payText(job);
  const title = <span className="text-xl font-bold leading-7 tracking-[-0.03em] sm:text-[1.625rem] sm:leading-8">{job.title}</span>;
  const tags = [labelOf(TYPES, job.type), whenText(job), job.spots > 1 && `${job.spots} spots`].filter(Boolean);

  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group/btn relative grid overflow-hidden rounded-card border border-line bg-surface transition-[box-shadow,border-color] duration-300 ease-settle hover:border-ink hover:shadow-lift sm:grid-cols-[minmax(0,1fr)_12.5rem]"
    >
      <div className="flex min-w-0 flex-col gap-2 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {morph ? (
            <ViewTransition name={`job-${job.id}`} share="morph" default="none">
              {title}
            </ViewTransition>
          ) : (
            title
          )}
          {best && (
            <span className="flex items-center gap-1.5 rounded-control bg-agent-tint px-2.5 text-sm font-semibold leading-7 text-agent-deep">
              <AgentMark /> Best fit
            </span>
          )}
          {applied && <span className="rounded-control bg-fill px-2.5 text-sm font-semibold leading-7">Applied</span>}
        </div>
        <p className="flex flex-wrap items-center gap-x-1.5 text-[15px] leading-6 text-muted">
          {job.company}
          <MapPin aria-hidden="true" className="ml-2 size-4" />
          {job.city}
        </p>
        <p className="flex flex-wrap gap-2 pt-1 text-sm font-medium text-ink-soft">
          {tags.map((tag) => (
            <span key={tag} className="rounded-control bg-fill px-3 py-1">
              {tag}
            </span>
          ))}
        </p>
        {agents.map((id) => (
          <AgentPanel key={id} agent={id} job={job} ask={ask} className="mt-2" />
        ))}
        {match && (match.hits.length > 0 || match.misses.length > 0) && (
          <div className="pt-2">
            <Reasons match={match} />
          </div>
        )}
      </div>
      <div className="relative flex items-center justify-between gap-3 border-t-2 border-dashed border-line px-5 py-4 transition-colors duration-300 group-hover/btn:bg-card sm:flex-col sm:items-start sm:justify-center sm:border-l-2 sm:border-t-0 sm:px-6">
        <p className="tabular">
          <span className="display block text-[2.25rem] leading-[0.9]">{pay.amount}</span>
          <span className="text-sm">{pay.unit}</span>
        </p>
        <p className="flex items-center gap-2 text-sm text-muted transition-colors group-hover/btn:text-ink">
          <LocalTime at={job.created_at} />
          <Arrow />
        </p>
      </div>
    </Link>
  );
}

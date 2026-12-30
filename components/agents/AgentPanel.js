import AgentFace from "@/components/agents/AgentFace";
import { agentFacts } from "@/lib/agents";
import { DAYS } from "@/lib/options";

const TINT = { giggy: "bg-pay-tint", clokky: "bg-clock-tint" };

/**
 * One agent's read of one job: Giggy leads with a week's money, Clokky with the next shift.
 * What the post leaves out is listed in dashed tags, so a gap is never mistaken for an answer.
 */
export default function AgentPanel({ agent, job, ask, className = "" }) {
  const facts = agentFacts(agent, job, ask);
  const { name } = facts.agent;
  return (
    <div data-agent={facts.agent.id} className={`flex gap-3 rounded-tile p-3.5 sm:gap-4 sm:p-4 ${TINT[facts.agent.id]} ${className}`}>
      <AgentFace agent={facts.agent.id} className="size-10 bg-white! sm:size-11" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="text-[13px] font-semibold leading-5">
            {name} · {facts.label}
          </span>
          <span className="display tabular text-[1.75rem] leading-[0.9] sm:text-[2rem]">{facts.value}</span>
        </p>
        {facts.days && (
          <p className="flex gap-1" aria-label={`Runs ${DAYS.filter((d) => facts.days.includes(d.value)).map((d) => d.long).join(", ")}`}>
            {DAYS.map((d) => (
              <span
                key={d.value}
                aria-hidden="true"
                className={`flex h-6 w-8 items-center justify-center rounded-md text-[11px] font-semibold ${facts.days.includes(d.value) ? "bg-ink text-white" : "bg-white/60 text-muted"}`}
              >
                {d.label[0]}
              </span>
            ))}
          </p>
        )}
        <p className="text-sm leading-5">
          {facts.sub}
          {facts.extra && <b className="font-semibold"> {facts.extra}.</b>}
        </p>
        {facts.missing.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 pt-0.5">
            {facts.missing.map((gap) => (
              <li key={gap} className="rounded-md border border-dashed border-ink/45 px-2 text-[13px] font-medium leading-6">
                {gap}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

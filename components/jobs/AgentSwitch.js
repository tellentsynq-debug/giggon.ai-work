"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import AgentFace from "@/components/agents/AgentFace";
import { useSearch } from "@/components/jobs/Filters";
import { AGENTS, agentOf } from "@/lib/agents";

const LIST = Object.values(AGENTS);

/** Hands the same search to the other agent. Giggy weighs the pay, Clokky weighs the shift. */
export default function AgentSwitch() {
  const { search, update } = useSearch();
  const buttons = useRef([]);
  const current = agentOf(search.agent);
  const pick = (id) => update({ agent: id, sort: "best" });

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p id="agent-switch" className="text-[15px] font-semibold">
          Who’s looking?
        </p>
        <p className="text-sm text-muted">Same jobs either way. Your agent decides the order and what each job leads with.</p>
      </div>
      <div
        role="radiogroup"
        aria-labelledby="agent-switch"
        onKeyDown={(event) => {
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          const next = (LIST.indexOf(current) + step + LIST.length) % LIST.length;
          pick(LIST[next].id);
          buttons.current[next]?.focus();
        }}
        className="grid grid-cols-2 gap-1.5 rounded-[20px] bg-fill p-1.5"
      >
        {LIST.map((agent, i) => {
          const on = current.id === agent.id;
          return (
            <button
              key={agent.id}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(agent.id)}
              className={`group relative flex min-h-[4.5rem] items-center gap-3 rounded-[14px] px-2.5 py-2.5 text-left transition-colors duration-300 max-sm:gap-2.5 sm:gap-4 sm:px-4 ${on ? "" : "hover:bg-line"}`}
            >
              {on && (
                <motion.span
                  layoutId="agent-on"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  className="absolute inset-0 rounded-[14px] shadow-[0_1px_2px_rgb(10_10_11/0.12)]"
                  style={{ backgroundColor: agent.stage }}
                />
              )}
              <AgentFace agent={agent.id} className={`relative size-10 transition-transform duration-500 ease-expo sm:size-12 ${on ? "bg-white!" : "group-hover:scale-110"}`} />
              <span className="relative flex min-w-0 flex-col">
                <span className="display text-[1.75rem] leading-[0.9] sm:text-[2.25rem]">{agent.name}</span>
                <span className={`whitespace-nowrap text-[13px] font-semibold leading-5 sm:text-sm ${on ? "" : "text-muted"}`}>
                  <span className="sm:hidden">{agent.role.replace(" Agent", "")}</span>
                  <span className="max-sm:hidden">{agent.role}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="flex items-center gap-2 text-[15px] leading-6">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: current.stage }} />
        {current.name} is looking. {current.ranks}
      </p>
    </div>
  );
}

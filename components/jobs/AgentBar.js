"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import AgentFace from "@/components/agents/AgentFace";
import { Arrow } from "@/components/ui/Button";
import { describeAsk, parseAsk } from "@/lib/agent";
import { agentOf } from "@/lib/agents";

/** Types example asks into the empty box, one letter at a time. */
function useTypedExample(active, lines) {
  const [text, setText] = useState("");
  const still = useReducedMotion();
  useEffect(() => {
    if (!active) return;
    let which = 0;
    let at = 0;
    let timer;
    // With motion reduced the first example is shown whole, once the page is live, and never changes.
    if (still) {
      timer = setTimeout(() => setText(lines[0]), 0);
      return () => clearTimeout(timer);
    }
    const tick = () => {
      const line = lines[which];
      at += 1;
      setText(line.slice(0, at));
      if (at < line.length) timer = setTimeout(tick, 34);
      else {
        which = (which + 1) % lines.length;
        at = 0;
        timer = setTimeout(tick, 2600);
      }
    };
    timer = setTimeout(tick, 900);
    return () => clearTimeout(timer);
  }, [active, still, lines]);
  return text;
}

/** The main way in: say what you want to one of the two agents, see it understood, search. */
export default function AgentBar({ agent = "giggy", defaultValue = "", animated = false, showChips = true, bare = false, onValue }) {
  const who = agentOf(agent);
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [pending, startTransition] = useTransition();
  const example = useTypedExample(animated && !value, who.examples);
  const address = (q) => {
    const params = new URLSearchParams();
    if (who.id !== "giggy") params.set("agent", who.id);
    if (q) params.set("q", q);
    return params.size ? `/jobs?${params}` : "/jobs";
  };
  const chips = showChips && value.trim() ? describeAsk(parseAsk(value)) : [];

  return (
    <form
      action="/jobs"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => router.push(address(value.trim())));
      }}
      className="flex w-full flex-col gap-3"
    >
      <label htmlFor={id} className="sr-only">
        {who.ask}
      </label>
      {who.id !== "giggy" && <input type="hidden" name="agent" value={who.id} />}
      <div className={`flex items-center gap-1 rounded-[20px] border-2 bg-surface p-1.5 pl-2.5 transition-[border-color,box-shadow] duration-300 focus-within:border-ink ${bare ? "border-ink focus-within:shadow-[0_0_0_4px_rgb(10_10_11/0.18)]" : "border-line-strong shadow-lift focus-within:shadow-[0_0_0_4px_var(--color-card)]"}`}>
        <AgentFace agent={who.id} plain={bare} className={`size-10 ${pending ? "animate-pulse" : ""}`} />
        <input
          id={id}
          name="q"
          value={value}
          maxLength={300}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => {
            setValue(event.target.value);
            onValue?.(event.target.value);
          }}
          placeholder={animated ? example : who.ask}
          className="h-12 min-w-0 flex-1 bg-transparent px-2 text-base placeholder:text-muted focus:outline-none sm:text-lg"
        />
        <button
          type="submit"
          aria-label={who.go}
          className={`group/btn flex h-12 shrink-0 items-center gap-2 rounded-[14px] bg-ink px-4 font-semibold text-white transition duration-200 ease-settle hover:bg-ink-soft active:scale-95 ${bare ? "" : "sm:px-6"}`}
        >
          {!bare && <span className="max-sm:hidden">{pending ? "Looking…" : who.go}</span>}
          <Arrow />
        </button>
      </div>
      {showChips && (
        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div
              key="chips"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <ChipRow chips={chips} />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </form>
  );
}

export function ChipRow({ chips }) {
  return (
    <ul aria-label="What your agent understood" className="flex flex-wrap gap-2">
      <AnimatePresence mode="popLayout">
        {chips.map((chip) => (
          <motion.li
            key={chip.key}
            layout
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ type: "spring", stiffness: 480, damping: 30 }}
            className="rounded-control bg-agent-tint px-3 py-1.5 text-sm font-semibold text-agent-deep"
          >
            {chip.text}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

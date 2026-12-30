"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useOptimistic, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { SETTLE } from "@/components/motion/Motion";
import { CATEGORIES, EXPERIENCE, SHIFTS, TYPES } from "@/lib/options";
import { agentOf } from "@/lib/agents";
import AgentFace from "@/components/agents/AgentFace";

const SearchContext = createContext(null);
const FILTERS = ["category", "city", "type", "experience", "shift", "pay"];

const toQuery = (search) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    const text = Array.isArray(value) ? value.join(",") : String(value || "");
    if (text && !(key === "sort" && text === "best") && !(key === "agent" && text === "giggy")) params.set(key, text);
  }
  const query = params.toString();
  return query ? `/jobs?${query}` : "/jobs";
};

/** The address bar holds the search, so results can be shared, saved and reloaded. */
export function SearchProvider({ search, children }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(search);
  const update = (patch) =>
    startTransition(() => {
      const next = { ...shown, ...patch };
      setShown(next);
      router.replace(toQuery(next), { scroll: false });
    });
  return <SearchContext value={{ search: shown, update, pending }}>{children}</SearchContext>;
}

export const useSearch = () => useContext(SearchContext);

/** Dims the old results for the moment it takes to get new ones. */
export function Results({ children }) {
  const { pending } = useContext(SearchContext);
  return (
    <div aria-busy={pending} className={`transition-opacity duration-300 ${pending ? "opacity-50" : ""}`}>
      {children}
    </div>
  );
}

const selectClass =
  "h-12 w-full rounded-control border border-line-strong bg-surface px-3 text-base transition-colors hover:border-muted focus:border-ink focus:shadow-[0_0_0_3px_var(--color-card)] focus:outline-none";

function Select({ name, label, any, options }) {
  const { search, update } = useContext(SearchContext);
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`filter-${name}`} className="text-[15px] font-semibold">
        {label}
      </label>
      <select id={`filter-${name}`} value={search[name]} onChange={(e) => update({ [name]: e.target.value })} className={selectClass}>
        <option value="">{any}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function PayDial() {
  const { search, update } = useContext(SearchContext);
  const [pay, setPay] = useState(search.pay || 15);
  const [last, setLast] = useState(search.pay);
  if (last !== search.pay) {
    setLast(search.pay);
    setPay(search.pay || 15);
  }
  const commit = () => update({ pay: pay > 15 ? pay : 0 });
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor="filter-pay" className="text-[15px] font-semibold">
          Hourly pay
        </label>
        <output htmlFor="filter-pay" className="tabular text-[15px] font-semibold">
          {pay > 15 ? `$${pay} or more` : "Any"}
        </output>
      </div>
      <input
        id="filter-pay"
        type="range"
        className="dial"
        min={15}
        max={70}
        step={1}
        value={pay}
        aria-valuetext={pay > 15 ? `$${pay} an hour or more` : "Any pay"}
        onChange={(e) => setPay(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={() => pay !== (search.pay || 15) && commit()}
        style={{ "--fill": `${((pay - 15) / 55) * 100}%` }}
      />
      <p className="text-sm leading-5 text-muted">Yearly salaries are compared by the hour.</p>
    </div>
  );
}

export function FilterPanel({ cities }) {
  const { search, update } = useContext(SearchContext);
  const [open, setOpen] = useState(false);
  const active = FILTERS.filter((key) => search[key]).length;
  const cityOptions = [...new Set([...cities, search.city].filter(Boolean))].map((c) => ({ value: c, label: c }));

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-control border border-line-strong bg-surface font-semibold transition active:scale-[0.98] lg:hidden"
      >
        <SlidersHorizontal aria-hidden="true" className="size-4" />
        Filters{active ? ` (${active})` : ""}
      </button>
      <div id="filters" className={`flex-col gap-6 rounded-card border border-line bg-surface p-5 max-lg:mt-3 lg:flex ${open ? "flex animate-arrive" : "hidden"}`}>
        <Select name="category" label="Kind of work" any="Any kind" options={CATEGORIES} />
        <Select name="city" label="Location" any="Anywhere" options={cityOptions} />
        <PayDial />
        <Select name="type" label="Employment type" any="Any type" options={TYPES} />
        <Select name="experience" label="Experience" any="Any level" options={EXPERIENCE} />
        <Select name="shift" label="Time of day" any="Any time" options={SHIFTS} />
        <AnimatePresence initial={false}>
          {active > 0 && (
            <motion.button
              type="button"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 44 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: SETTLE }}
              onClick={() => update(Object.fromEntries(FILTERS.map((key) => [key, key === "pay" ? 0 : ""])))}
              className="overflow-hidden rounded-control border border-line-strong text-sm font-semibold hover:border-ink"
            >
              Clear filters
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** What the agent took from the sentence. Tapping one takes it out of the search. */
export function UnderstoodChips({ chips }) {
  const { search, update } = useContext(SearchContext);
  if (!chips.length && !search.skip.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-2 pr-1 text-[15px] font-semibold">
        <AgentFace agent={search.agent} className="size-6" />
        {agentOf(search.agent).name} heard
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        {chips
          .filter((chip) => !search.skip.includes(chip.key))
          .map((chip) => (
            <motion.button
              key={chip.key}
              layout
              type="button"
              aria-label={`${chip.text}. Remove from search`}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", stiffness: 480, damping: 32 }}
              onClick={() => update({ skip: [...search.skip, chip.key] })}
              className="flex min-h-11 items-center gap-2 rounded-control bg-agent-tint px-3 text-sm font-semibold text-agent-deep transition-colors hover:bg-agent-line"
            >
              {chip.text}
              <X aria-hidden="true" className="size-3.5" strokeWidth={2.6} />
            </motion.button>
          ))}
      </AnimatePresence>
      {search.skip.length > 0 && (
        <button type="button" onClick={() => update({ skip: [] })} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4">
          Put back what I removed
        </button>
      )}
    </div>
  );
}

export function SortSelect() {
  const { search, update } = useContext(SearchContext);
  return (
    <label className="flex items-center gap-2 text-[15px]">
      <span className="text-muted">Sort by</span>
      <select value={search.sort} onChange={(e) => update({ sort: e.target.value })} className="h-11 rounded-control bg-transparent pl-1 pr-8 font-semibold [background-position:right_0.25rem_center]">
        <option value="best">{agentOf(search.agent).name}’s pick</option>
        <option value="newest">Newest</option>
        <option value="pay">Highest pay</option>
      </select>
    </label>
  );
}

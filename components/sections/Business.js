"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { focusOnMount } from "@/lib/focus";
import { ArrowUp, Check } from "lucide-react";
import Wordmark from "@/components/brand/Wordmark";
import { Arrow, Button, ButtonLink } from "@/components/ui/Button";
import { Reveal, SETTLE, Words, Bleed } from "@/components/motion/Motion";
import { AgentLabel, DoneItem } from "@/components/product/AgentParts";

const RULES = [
  {
    title: "Must-haves are hard rules",
    body: "Ask for a forklift certificate and nobody without a verified one is ever shown to you.",
  },
  {
    title: "Auto-book is your call",
    body: "Switch it on to fill spots while you work. Leave it off and approve every pick yourself.",
  },
  {
    title: "Good crews come back",
    body: "Repeat a shift and last week’s crew gets the first offer. Open spots go to matched workers.",
  },
];

export default function Business() {
  return (
    <Bleed id="business" aria-labelledby="business-title" className="on-ink bg-ink text-white">
      <div className="shell py-20 lg:py-28">
        <div className="flex flex-col gap-6 lg:max-w-[44rem]">
          <p className="kicker -mb-1 text-sun">For business</p>
          <Words id="business-title" text="Fill Friday’s shift with one sentence." className="text-title font-bold" />
          <Reveal as="p" delay={0.15} className="max-w-[36rem] text-lead text-line-strong">
            Your agent posts, matches, books and reminds. You see every shift in one place and step in only when
            something needs you.
          </Reveal>
        </div>

        <Console />

        <div className="grid gap-x-10 gap-y-8 pt-16 md:grid-cols-3 md:max-lg:gap-x-6 lg:pt-20">
          {RULES.map(({ title, body }, i) => (
            <Reveal key={title} delay={i * 0.1} className="flex flex-col gap-2 border-t border-white/20 pt-5">
              <h3 className="text-lg font-semibold tracking-[-0.015em] md:max-lg:text-base">{title}</h3>
              <p className="max-w-[22rem] text-[15px] leading-6 text-line-strong">{body}</p>
            </Reveal>
          ))}
        </div>
        <ButtonLink href="/signup?role=employer" variant="inverse" className="mt-12">
          Join as a business
          <Arrow />
        </ButtonLink>
      </div>
    </Bleed>
  );
}

function Console() {
  const [approved, setApproved] = useState(false);
  // The console tips up to face you as it scrolls in.
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 25%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [12, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const shifts = [
    { role: "Warehouse associate", when: "Today 6 am–2 pm", where: "Mississauga", pay: "$22.50/hr", filled: 8, total: 8, status: "Full" },
    {
      role: "Forklift operator",
      when: "Fri 2–10 pm",
      where: "Brampton",
      pay: "$26.00/hr",
      filled: approved ? 4 : 3,
      total: 4,
      status: approved ? "Full" : "Needs you",
    },
    { role: "Inventory count", when: "Sat 9 am–5 pm", where: "Mississauga", pay: "$23.00/hr", filled: 3, total: 4, status: "Inviting" },
  ];
  const open = shifts.reduce((n, s) => n + s.total - s.filled, 0);

  return (
    <motion.div
      ref={ref}
      style={still ? undefined : { rotateX, scale, transformPerspective: 2400, transformOrigin: "50% 0%" }}
      className="mt-12 on-light overflow-hidden rounded-[20px] bg-ground text-ink lg:mt-16"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 lg:px-8">
        <Wordmark className="text-xl" />
        <p className="text-sm font-medium text-muted">Business console</p>
      </div>

      <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-[1fr_20rem] lg:p-8 xl:grid-cols-[1fr_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
            <p className="text-[1.75rem] font-bold leading-8 tracking-[-0.03em]">Lakeshore Logistics</p>
            <p className="tabular text-sm text-muted" aria-live="polite">
              <strong className="font-semibold text-ink">{16 - open} of 16</strong> spots filled this week
            </p>
          </div>

          <ul className="rounded-card border border-line bg-surface px-5">
            {shifts.map((s, i) => (
              <motion.li
                key={s.role}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: SETTLE }}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 border-b border-line py-5 last:border-0 sm:grid-cols-[1fr_auto_7rem]"
              >
                <div>
                  <p className="font-semibold leading-6">{s.role}</p>
                  <p className="text-sm leading-5 text-muted">
                    {s.when}
                    <span className="max-sm:hidden"> · </span>
                    <span className="max-sm:block">{s.where}</span>
                  </p>
                </div>
                <div className="tabular text-right text-sm leading-5 sm:pr-4">
                  <p className="font-semibold">
                    {s.filled} of {s.total}
                  </p>
                  <p className="text-muted">{s.pay}</p>
                </div>
                <Status value={s.status} />
              </motion.li>
            ))}
          </ul>

          <div className="flex flex-1 flex-col justify-center gap-3 rounded-card bg-agent-tint p-4 sm:p-5">
            <AgentLabel className="text-ink">POST A JOB BY SAYING IT</AgentLabel>
            <div
              aria-hidden="true"
              className="flex min-h-14 items-center justify-between gap-3 rounded-control bg-surface py-1.5 pl-4 pr-1.5 text-[15px] leading-5 text-muted"
            >
              Same crew as last Friday, every Friday this month
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                <ArrowUp className="size-5" strokeWidth={2.2} />
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5">
          <p className="font-semibold">Your agent did this</p>
          <AnimatePresence mode="wait" initial={false}>
          {approved ? (
            <motion.div key="full" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="flex items-start gap-3 rounded-card border border-agent-line bg-agent-wash p-4 text-sm leading-5">
              <Check aria-hidden="true" strokeWidth={2.4} className="mt-px size-[18px] shrink-0 text-agent" />
              <p role="status" tabIndex={-1} ref={focusOnMount} className="outline-none">Shift is full. Everyone has the details and gets a reminder on Friday.</p>
            </motion.div>
          ) : (
            <motion.div key="pick" exit={{ opacity: 0, x: 60, rotate: 4 }} transition={{ duration: 0.25 }} className="flex flex-col gap-3 rounded-card border border-agent-line bg-agent-wash p-4">
              <AgentLabel>PICK FOR THE LAST SPOT</AgentLabel>
              <p className="text-sm leading-5">
                <strong className="font-semibold">Daniel K.</strong> for Friday’s forklift shift. Certificate verified,
                worked your dock before.
              </p>
              <Button size="sm" onClick={() => setApproved(true)}>
                Approve Daniel
              </Button>
            </motion.div>
          )}
          </AnimatePresence>
          <ul className="flex flex-col gap-3.5">
            <DoneItem>Added parking and entrance details to the forklift post.</DoneItem>
            <DoneItem>Invited matched workers to Saturday’s inventory count.</DoneItem>
            <DoneItem>Confirmed all 8 workers for today’s warehouse shift.</DoneItem>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

/** Amber appears only when a person has to act, as in the app. */
function Status({ value }) {
  const needsYou = value === "Needs you";
  return (
    <span
      className={`col-span-2 flex w-fit items-center gap-2 rounded-control px-3 py-1 text-[13px] font-semibold sm:col-span-1 sm:justify-self-end ${
        needsYou ? "bg-amber text-ink" : value === "Full" ? "bg-agent-wash text-agent" : "bg-fill text-ink-soft"
      }`}
    >
      {value}
    </span>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import AgentBar from "@/components/jobs/AgentBar";
import { Arrow } from "@/components/ui/Button";
import { EXPO } from "@/components/motion/Motion";
import { AGENTS, agentImage } from "@/lib/agents";
import { describeAsk, parseAsk } from "@/lib/agent";

const DOORS = [
  {
    agent: AGENTS.clokky,
    kicker: "Agent 01 · When and where",
    lines: ["Clock", "in,"],
    pose: "clock",
    // Its second word is short, so it can stand further in. On a phone that keeps its clock on screen.
    place: "-right-[calc(8cqw+1.25rem)]",
    alt: "Clokky, a soft orange figure in a yellow hard hat, taps a clock.",
    hint: "Say a time of day, the days you’re free, or a city.",
    first: ["shift", "days", "city", "type", "category"],
  },
  {
    agent: AGENTS.giggy,
    kicker: "Agent 02 · What it pays",
    lines: ["Get", "paid."],
    pose: "paid",
    place: "-right-[calc(17cqw+1.25rem)]",
    alt: "Giggy, a soft white figure in a blue hard hat with blue stripes, holds up a gold coin.",
    hint: "Say an hourly rate, a city, or the kind of work.",
    first: ["pay", "city", "category", "type", "shift"],
  },
];

/** The tagline as two halves of one room. Each half is an agent, and each takes a sentence. */
export default function Hero({ openJobs, user }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const [active, setActive] = useState(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scroll = useSpring(scrollYProgress, { stiffness: 160, damping: 34, mass: 0.5 });
  // The same markup with or without motion: when motion is reduced the values simply never move.
  const figureY = useTransform(scroll, [0, 1], [0, still ? 0 : 90]);
  const wordY = useTransform(scroll, [0, 1], [0, still ? 0 : -70]);

  return (
    <section ref={ref} aria-labelledby="hero-title" className="overflow-hidden border-b border-line bg-ground text-ink">
      <h1 id="hero-title" className="sr-only">
        Clock in, get paid.
      </h1>
      <div className="flex flex-col divide-line max-lg:divide-y lg:h-(--room) lg:flex-row lg:divide-x lg:[--room:clamp(36rem,calc(100svh-72px-3.75rem),60rem)]">
        {DOORS.map((door, i) => (
          <Door
            key={door.agent.id}
            door={door}
            order={i}
            state={active === null ? "rest" : active === door.agent.id ? "on" : "off"}
            onActive={(on) => setActive((was) => (on ? door.agent.id : was === door.agent.id ? null : was))}
            motionStyle={{ figureY, wordY }}
          />
        ))}
      </div>

      <motion.div
        data-reveal=""
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.3 }}
        className="border-t border-line"
      >
        <div className="shell flex min-h-[3.75rem] flex-wrap items-center justify-between gap-x-8 gap-y-1 py-2 text-[15px]">
        <p className="tabular flex items-center gap-3">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-ink" />
          {openJobs === 0 ? "Every job is on site. The first ones are being posted." : `${openJobs} on-site ${openJobs === 1 ? "job" : "jobs"} open right now. None of them are remote.`}
        </p>
        <Link href={user ? (user.role === "employer" ? "/employer" : "/dashboard") : "/login"} className="group/btn draw flex min-h-11 items-center gap-2 font-semibold">
          {user ? (user.role === "employer" ? "Go to my hiring" : "Go to my work") : "Sign in"}
          <Arrow />
        </Link>
        </div>
      </motion.div>
    </section>
  );
}

function Door({ door, order, state, onActive, motionStyle }) {
  const { agent, kicker, lines, pose, place, alt, hint, first } = door;
  const [value, setValue] = useState("");
  const typing = value.trim().length > 0;
  // Each agent repeats back the parts of the sentence it cares about most, first.
  const heard = typing
    ? describeAsk(parseAsk(value))
        .map((chip) => ({ ...chip, rank: first.indexOf(chip.key) < 0 ? 9 : first.indexOf(chip.key) }))
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 4)
    : [];
  const delay = order * 0.14;

  return (
    <div
      onPointerEnter={(event) => event.pointerType === "mouse" && onActive(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onActive(false)}
      onFocus={() => onActive(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && onActive(false)}
      className={`@container relative flex min-h-[37rem] flex-1 flex-col justify-between gap-10 px-5 max-lg:overflow-hidden pb-6 pt-5 transition-[flex-grow] duration-[900ms] ease-expo sm:min-h-[41rem] lg:min-h-0 lg:px-9 lg:pb-9 lg:pt-7 ${state === "on" ? "lg:grow-[1.24]" : ""}`}
    >
      <div className="relative">
        <motion.p
          data-reveal=""
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 + delay }}
          className="kicker pb-3 lg:pb-4"
        >
          {kicker}
        </motion.p>
        <motion.p
          aria-hidden="true"
          style={{ y: motionStyle.wordY }}
          className={`display max-lg:transform-none! text-[33cqw] leading-[0.8] transition-opacity duration-700 sm:text-[26cqw] lg:text-[min(30cqw,27svh)] ${state === "off" ? "lg:opacity-30" : ""}`}
        >
          {lines.map((line, n) => (
            <span key={line} className="-mt-[0.04em] block overflow-hidden pb-[0.04em] pt-[0.04em]">
              <motion.span data-reveal="" className="block" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 1.25, delay: 0.5 + delay + n * 0.1, ease: EXPO }}>
                {line}
              </motion.span>
            </span>
          ))}
        </motion.p>
      </div>

      <div className="relative">
        <motion.div
          style={{ y: motionStyle.figureY }}
          className={`pointer-events-none absolute max-lg:transform-none! ${place} bottom-[calc(100%-1.75rem)] aspect-square h-[70cqw] sm:-right-[calc(4cqw+1.25rem)] sm:h-[26rem] lg:-right-[calc(4cqw+2.25rem)] lg:h-[min(calc(var(--room)*0.54),calc(var(--room)-22rem))] 2xl:-right-[calc(8cqw+2.25rem)] 2xl:-bottom-9 2xl:h-[calc(var(--room)*0.64)]`}
        >
          <motion.div
            data-reveal=""
            initial={{ y: "34%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 1.4, delay: 0.75 + delay, ease: EXPO }}
            className={`relative size-full origin-bottom transition-transform duration-[900ms] ease-expo ${state === "on" ? "scale-[1.06]" : state === "off" ? "lg:scale-[0.96]" : ""}`}
          >
            {/* While a sentence is being typed the agent is shown thinking it over. */}
            <Image
              src={agentImage(agent.id, pose)}
              alt={alt}
              width={800}
              height={800}
              priority
              sizes="(width >= 96rem) 44rem, 27rem"
              className={`absolute inset-0 size-full select-none object-contain transition-opacity duration-500 ${typing ? "opacity-0" : ""}`}
            />
            <Image
              src={agentImage(agent.id, "think")}
              alt=""
              width={800}
              height={800}
              loading="lazy"
              sizes="(width >= 96rem) 44rem, 27rem"
              className={`absolute inset-0 size-full select-none object-contain transition-opacity duration-500 ${typing ? "" : "opacity-0"}`}
            />
          </motion.div>
        </motion.div>

        <motion.div
          data-reveal=""
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.05 + delay, ease: EXPO }}
          className="relative flex w-full flex-col gap-3 2xl:max-w-[min(28rem,47cqw)]"
        >
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="display text-[2.75rem] leading-[0.9]">{agent.name}</span>
            <span className="text-[15px] font-semibold">{agent.role}</span>
          </p>
          <p className="max-w-[22rem] text-lead leading-6">{agent.does}</p>
          <AgentBar agent={agent.id} animated showChips={false} bare onValue={setValue} />
          <p aria-live="polite" className="min-h-6 text-[15px] leading-6">
            {heard.length > 0 ? (
              <>
                <b className="font-semibold">{agent.name} heard:</b> {heard.map((chip) => chip.text).join(" · ")}
              </>
            ) : typing ? (
              <>Keep going. {hint}</>
            ) : (
              hint
            )}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

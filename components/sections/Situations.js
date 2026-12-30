"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Reveal, SETTLE, Words } from "@/components/motion/Motion";
import Segmented from "@/components/ui/Segmented";
import AgentMark from "@/components/brand/AgentMark";
import { AgentLabel, DoneItem, UserBubble } from "@/components/product/AgentParts";
import { SITUATIONS } from "@/lib/content";

const SIDES = [
  { value: "worker", label: "If you’re working" },
  { value: "business", label: "If you’re hiring" },
];

const STAGES = ["#c3d5f6", "#fbd9bd", "#ffe08a", "#efeff1"];

export default function Situations() {
  const [side, setSide] = useState("worker");
  const [index, setIndex] = useState(0);
  const cases = SITUATIONS[side];
  const current = cases[index];

  return (
    <section aria-labelledby="situations-title" className="shell py-20 lg:py-28">
      <p className="kicker pb-5">When plans change</p>
      <Words id="situations-title" text={"Plans change.\nJust say what happened."} className="text-title font-bold" />
      <div className="grid gap-10 pt-8 lg:grid-cols-2 lg:gap-20 lg:pt-14">
        <Reveal className="flex flex-col items-start gap-6">
          <Segmented
            label="Choose a side"
            options={SIDES}
            value={side}
            onChange={(next) => {
              setSide(next);
              setIndex(0);
            }}
            className="w-full sm:w-auto"
          />
          <div role="group" aria-label="Situations" className="w-full">
            {cases.map((item, i) => {
              const on = i === index;
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setIndex(i)}
                  className={`display flex min-h-16 w-full items-center justify-between gap-4 border-b-2 py-3 text-left text-[2rem] leading-none transition-[color,padding,border-color] duration-500 ease-expo lg:min-h-[5.5rem] lg:text-[3rem] ${
                    on ? "border-ink pl-4 text-ink" : "border-line text-muted hover:pl-4 hover:text-ink"
                  }`}
                >
                  {item.label}
                  <ArrowRight
                    aria-hidden="true"
                    className={`size-5 shrink-0 transition duration-300 ease-settle ${on ? "" : "-translate-x-2 opacity-0"}`}
                  />
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal
          delay={0.12}
          className="flex items-center overflow-hidden rounded-stage px-4 py-8 transition-colors duration-700 sm:p-10 lg:min-h-[32rem]"
          style={{ backgroundColor: STAGES[index] }}
        >
          <div aria-live="polite" className="mx-auto w-full max-w-[26rem]">
            <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${side}-${index}`} exit={{ opacity: 0, y: -40, rotate: -2 }} transition={{ duration: 0.22, ease: SETTLE }} className="flex flex-col gap-5">
              <UserBubble dark className="max-w-[19rem] animate-arrive">
                {current.said}
              </UserBubble>
              <div className="flex animate-arrive items-start gap-3" style={{ animationDelay: "220ms" }}>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                  <AgentMark className="size-[18px]" />
                </span>
                <p className="pt-1.5 text-base leading-6 text-ink-soft">{current.reply}</p>
              </div>
              <div
                className="flex animate-arrive flex-col gap-3 rounded-card border border-agent-line bg-agent-wash p-5"
                style={{ animationDelay: "440ms" }}
              >
                <AgentLabel mark={false}>HANDLED FOR YOU</AgentLabel>
                <ul className="flex flex-col gap-3">
                  {current.done.map((text) => (
                    <DoneItem key={text}>{text}</DoneItem>
                  ))}
                </ul>
              </div>
            </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

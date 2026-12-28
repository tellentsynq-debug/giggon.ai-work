"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Segmented from "@/components/ui/Segmented";
import AgentMark from "@/components/brand/AgentMark";
import { AgentLabel, DoneItem, UserBubble } from "@/components/product/AgentParts";
import { SITUATIONS } from "@/lib/content";

const SIDES = [
  { value: "worker", label: "If you’re working" },
  { value: "business", label: "If you’re hiring" },
];

export default function Situations() {
  const [side, setSide] = useState("worker");
  const [index, setIndex] = useState(0);
  const cases = SITUATIONS[side];
  const current = cases[index];

  return (
    <section aria-labelledby="situations-title" className="shell py-20 lg:py-28">
      <h2 id="situations-title" className="text-title font-bold">
        <span className="block xl:inline">Plans change.</span> Just say what happened.
      </h2>
      <div className="grid gap-10 pt-8 lg:grid-cols-2 lg:gap-20 lg:pt-14">
        <div className="flex flex-col items-start gap-6">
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
                  className={`flex min-h-14 w-full items-center justify-between gap-4 border-b border-line py-3 text-left text-xl font-semibold tracking-[-0.025em] transition-colors lg:min-h-[4.5rem] lg:text-2xl ${
                    on ? "text-ink" : "text-muted hover:text-ink"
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
        </div>

        <div className="flex items-center rounded-stage bg-fill px-4 py-8 sm:p-10 lg:min-h-[28rem]">
          <div aria-live="polite" className="mx-auto w-full max-w-[26rem]">
            <div key={`${side}-${index}`} className="flex flex-col gap-5">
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

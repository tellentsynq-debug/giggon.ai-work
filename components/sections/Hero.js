"use client";

import { useState } from "react";
import { focusOnMount } from "@/lib/focus";
import { ArrowUp, Check } from "lucide-react";
import AgentMark from "@/components/brand/AgentMark";
import RoleLink from "@/components/ui/RoleLink";
import { Button } from "@/components/ui/Button";
import { AgentLabel, DoneItem, FillBar, UserBubble } from "@/components/product/AgentParts";

const WEEK = [
  { day: "M" },
  { day: "T" },
  { day: "W", state: "booked" },
  { day: "T" },
  { day: "F", state: "fit" },
  { day: "S", state: "booked" },
  { day: "S" },
];

const arrive = (order) => ({ animationDelay: `${250 + order * 260}ms` });

export default function Hero() {
  const [booked, setBooked] = useState(false);
  const [touched, setTouched] = useState(false);

  const toggle = () => {
    setTouched(true);
    setBooked(!booked);
  };

  return (
    <section className="shell grid gap-x-10 gap-y-14 pb-20 pt-10 md:grid-cols-[minmax(0,1fr)_21.5rem] md:items-center lg:grid-cols-12 lg:pb-28 lg:pt-10">
      <div className="flex flex-col gap-7 lg:col-span-6">
        <h1 className="text-display font-bold">Work, handled by your agent.</h1>
        <p className="max-w-[30rem] text-lead text-muted">
          Say what you need. Your agent finds shifts, posts jobs and sorts the details, anywhere in Canada.
        </p>
        <div className="flex flex-col gap-3 pt-1 sm:flex-row md:max-lg:flex-col md:max-lg:items-start">
          <RoleLink role="worker">I’m looking for work</RoleLink>
          <RoleLink role="business" variant="secondary">
            I’m hiring
          </RoleLink>
        </div>
      </div>

      {/* One shift, seen from both sides. Booking on the phone updates the business. */}
      <div className="relative mx-auto w-full max-w-[23.5rem] lg:col-span-6 lg:mr-0 xl:max-w-[36rem]">
        <WorkerPhone booked={booked} onToggle={toggle} controlRef={touched ? focusOnMount : undefined} />
        <BusinessView booked={booked} />
      </div>
    </section>
  );
}

function WorkerPhone({ booked, onToggle, controlRef }) {
  return (
    <div className="ml-auto w-full rounded-[44px] bg-ink p-2.5 shadow-device xl:w-[23.5rem]">
      <div className="flex flex-col gap-3 rounded-[34px] bg-ground px-4 pb-4 pt-6 lg:px-5 lg:pb-5">
        <div className="flex items-center gap-3 pb-1">
          <span className="flex size-11 items-center justify-center rounded-full bg-ink text-white">
            <AgentMark className="size-[22px]" />
          </span>
          <div>
            <p className="text-xl font-bold leading-6 tracking-[-0.02em]">Your agent</p>
            <p className="text-[13px] text-muted">Working on your week</p>
          </div>
        </div>

        <div className="animate-arrive" style={arrive(0)}>
          <UserBubble className="max-w-[17rem]">
            Find me warehouse shifts this weekend, evenings, near Mississauga.
          </UserBubble>
        </div>

        <p className="max-w-[18.5rem] animate-arrive text-[15px] leading-[22px] text-ink-soft" style={arrive(2)}>
          I checked your week. Friday evening is free, and this shift matches it best:
        </p>

        <div
          role="img"
          aria-label="Your week: Wednesday and Saturday are booked. Friday evening is free and is the best fit."
          className="grid animate-arrive grid-cols-7 gap-1.5 rounded-tile border border-line bg-surface px-4 py-3"
          style={arrive(3)}
        >
          {WEEK.map(({ day, state }, i) => {
            const filled = state === "booked" || (state === "fit" && booked);
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-semibold text-muted">{day}</span>
                <span
                  className={`h-6 w-full rounded-lg border transition-colors duration-500 ${
                    filled
                      ? "border-ink bg-ink"
                      : state === "fit"
                        ? "border-agent bg-agent-tint"
                        : "border-fill bg-fill"
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div
          className="flex animate-arrive flex-col gap-3 rounded-tile border border-line bg-surface p-4"
          style={arrive(4)}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[15px] font-semibold leading-[22px] lg:text-base">Warehouse associate</p>
              <p className="text-[13px] leading-[18px] text-muted">Fri 2–10 pm · <span className="whitespace-nowrap">6 km away</span></p>
            </div>
            <p className="whitespace-nowrap text-base font-bold leading-[22px] lg:text-lg">$22.50/hr</p>
          </div>
          {booked ? (
            <div className="flex h-11 items-center justify-between rounded-control border border-agent-line bg-agent-wash pl-4 text-sm font-semibold text-agent">
              <span role="status" className="flex items-center gap-2">
                <Check aria-hidden="true" strokeWidth={2.4} className="size-[18px]" />
                Booked for Friday
              </span>
              <button ref={controlRef} type="button" onClick={onToggle} className="h-full px-4 text-[13px] font-medium underline underline-offset-4">
                Undo
              </button>
            </div>
          ) : (
            <Button ref={controlRef} size="sm" onClick={onToggle}>
              Book it
            </Button>
          )}
        </div>

        <div
          className="flex animate-arrive flex-col gap-2.5 rounded-tile border border-line bg-surface px-4 py-3.5"
          style={arrive(5)}
        >
          <AgentLabel mark={false}>HANDLED FOR YOU</AgentLabel>
          <ul className="flex flex-col gap-2.5">
            <DoneItem>Confirmed your documents are on file</DoneItem>
            <DoneItem pending={!booked}>
              {booked ? "Reminder set for 2 hours before" : "Reminder set once you book"}
            </DoneItem>
          </ul>
        </div>

        <div
          aria-hidden="true"
          className="mt-1 flex h-14 items-center justify-between rounded-control border border-line-strong bg-surface pl-4 pr-1.5 text-sm text-muted min-[360px]:text-[15px]"
        >
          <span className="text-balance">Tell your agent what you need</span>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <ArrowUp className="size-5" strokeWidth={2.2} />
          </span>
        </div>
      </div>
    </div>
  );
}

function BusinessView({ booked }) {
  return (
    <div
      className="relative z-10 mx-auto -mt-3 flex w-[92%] animate-arrive flex-col gap-4 rounded-card border border-line bg-surface p-5 shadow-lift xl:absolute xl:bottom-16 xl:-left-11 xl:mt-0 xl:w-[16.5rem]"
      style={arrive(6)}
    >
      <div>
        <p className="text-[13px] text-muted">Meanwhile, at Lakeshore Logistics</p>
        <p className="pt-1 text-lg font-bold leading-6 tracking-[-0.02em]">Warehouse associate</p>
        <p className="text-[13px] text-muted">Fri 2–10 pm</p>
      </div>
      <FillBar filled={booked ? 8 : 7} total={8} />
      <p className="text-sm leading-5" aria-live="polite">
        <strong className="font-semibold">{booked ? "8 of 8 confirmed." : "7 of 8 confirmed."}</strong>
        <span className="block text-muted">
          {booked ? "Aman S. took the last spot." : "One spot left, invites are out."}
        </span>
      </p>
    </div>
  );
}

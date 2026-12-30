"use client";

import { useEffect, useRef, useState } from "react";
import { AgentLabel, Avatar, FillBar, UserBubble } from "@/components/product/AgentParts";
import { Check } from "lucide-react";
import { Words } from "@/components/motion/Motion";

const STEPS = [
  {
    title: "Someone says what they need",
    body: "One sentence is enough. There’s no form to fill in and no template to learn.",
    Panel: SayIt,
  },
  {
    title: "The agent writes the post",
    body: "Role, time, place, pay and must-haves are filled in and ready to check. Change anything before it goes out.",
    Panel: Draft,
  },
  {
    title: "The right people get booked",
    body: "Only workers who hold every must-⁠have are considered. They’re booked automatically, or sent to you as picks to approve.",
    Panel: Roster,
  },
  {
    title: "Everyone is paid for the hours they worked",
    body: "Approve the day in one message. If somebody left early, say so and the agent adjusts it.",
    Panel: Hours,
  },
];

/** The stage warms up as the shift gets closer to payday. */
const STAGES = ["#efeff1", "#c3d5f6", "#fbd9bd", "#ffe08a"];

export default function ShiftStory() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" aria-labelledby="story-title">
      <div className="shell pb-20 pt-20 lg:pb-12 lg:pt-28">
        <p className="kicker pb-5">How it works</p>
        <Words id="story-title" text="Follow one shift, from ask to payday." className="max-w-[15ch] text-title font-bold" />

        <div className="grid lg:grid-cols-12 lg:gap-10">
          <ol className="lg:col-span-5">
            {STEPS.map(({ title, body, Panel }, i) => (
              <li
                key={title}
                data-index={i}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                className="flex flex-col justify-center gap-7 pt-14 lg:min-h-[68vh] lg:pt-0"
              >
                <div
                  className={`flex gap-5 transition-colors duration-500 ${active === i ? "" : "lg:text-muted"}`}
                >
                  <span aria-hidden="true" className="display w-14 shrink-0 text-[3.25rem] leading-[0.82] lg:w-20 lg:text-[4.5rem]">
                    0{i + 1}
                  </span>
                  <div className="flex flex-col gap-3">
                    <h3 className="display text-[2.25rem] leading-[0.92] lg:text-[3.25rem]">
                      {title}
                    </h3>
                    <p className="max-w-[26rem] text-lead text-muted">{body}</p>
                  </div>
                </div>
                <div className="rounded-stage px-4 py-8 sm:px-10 lg:hidden" style={{ backgroundColor: STAGES[i] }}>
                  <Panel />
                </div>
              </li>
            ))}
          </ol>

          <div className="hidden lg:col-span-7 lg:block" aria-hidden="true">
            <div className="sticky top-[max(88px,calc(50vh_-_17rem))] my-[calc(34vh_-_17rem)] h-[34rem] overflow-hidden rounded-stage transition-colors duration-700" style={{ backgroundColor: STAGES[active] }}>
              {STEPS.map(({ title, Panel }, i) => (
                <div
                  key={title}
                  className={`absolute inset-0 flex items-center justify-center p-10 transition-[opacity,rotate,scale,translate,visibility] duration-700 ease-settle ${
                    active === i
                      ? "visible opacity-100"
                      : `invisible opacity-0 ${i < active ? "-translate-y-24 -rotate-6 scale-90" : "translate-y-24 rotate-3 scale-95"}`
                  }`}
                >
                  <Panel />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SayIt() {
  return (
    <div className="mx-auto flex w-full max-w-[27rem] flex-col gap-4">
      <p className="ml-auto w-fit rounded-[28px_28px_8px_28px] bg-ink px-6 py-5 text-xl font-medium leading-[1.4] tracking-[-0.015em] text-white lg:text-2xl lg:leading-[1.4]">
        Need forklift operators Friday 2 to 10 pm at our Brampton dock.
      </p>
      <p className="ml-auto text-[13px] text-muted">Lakeshore Logistics, business account</p>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 border-b border-line py-2 text-[15px]">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

const cardClass = "mx-auto w-full max-w-[25rem] rounded-card border border-line bg-surface p-5 shadow-lift";

function Draft() {
  return (
    <div className={cardClass}>
      <AgentLabel>AGENT DRAFT</AgentLabel>
      <dl className="pt-2">
        <Row label="Role">Forklift operator</Row>
        <Row label="When">Fri 2–10 pm</Row>
        <Row label="Where">Brampton dock</Row>
        <Row label="Pay">$26.00/hr</Row>
        <Row label="Workers">4</Row>
        <div className="flex flex-col gap-2.5 pt-4 text-[15px]">
          <dt className="text-muted">Must have</dt>
          <dd className="flex flex-wrap gap-2 text-[13px] font-medium text-ink-soft">
            <span className="rounded-control bg-fill px-3 py-1.5">Forklift certificate</span>
            <span className="rounded-control bg-fill px-3 py-1.5">Steel-toe boots</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

const CREW = [
  { initials: "MR", name: "Maria R.", hours: 8 },
  { initials: "JT", name: "Jordan T.", hours: 7 },
  { initials: "SP", name: "Simran P.", hours: 8 },
  { initials: "DK", name: "Daniel K.", hours: 8, picked: true },
];

function Roster() {
  return (
    <div className={cardClass}>
      <p className="text-xl font-bold tracking-[-0.02em]">Forklift operator</p>
      <div className="flex items-center gap-3 pb-2 pt-3">
        <FillBar filled={4} total={4} />
        <p className="text-sm font-semibold">4 of 4 confirmed</p>
      </div>
      <ul>
        {CREW.map((w) => (
          <li key={w.name} className="flex items-center gap-3 border-t border-line py-3 first:border-0 last:pb-0">
            <Avatar initials={w.initials} picked={w.picked} />
            <div className="flex-1">
              <p className="text-[15px] font-medium">{w.name}</p>
              <p className="text-[13px] text-muted">
                {w.picked ? "Agent pick, worked your dock before" : "Certificate verified"}
              </p>
            </div>
            <Check aria-hidden="true" strokeWidth={2.4} className="size-5 text-agent" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Hours() {
  const rate = 26;
  return (
    <div className="mx-auto flex w-full max-w-[25rem] flex-col gap-4">
      <UserBubble dark className="max-w-[18rem]">
        Approve today’s hours. Jordan left an hour early.
      </UserBubble>
      <div className="rounded-card border border-line bg-surface p-5 shadow-lift">
        <AgentLabel>ADJUSTED AND APPROVED</AgentLabel>
        <ul className="pt-2">
          {CREW.map((w) => (
            <li key={w.name} className="tabular flex min-h-12 items-center gap-3 border-b border-line text-[15px]">
              <span className="flex-1 font-medium">{w.name}</span>
              <span className={`w-8 text-right ${w.hours < 8 ? "font-semibold text-agent" : "text-muted"}`}>{w.hours} h</span>
              <span className="w-16 text-right sm:w-20 font-semibold">${(w.hours * rate).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <p className="pt-4 text-sm text-muted">Payouts queued for tonight.</p>
      </div>
    </div>
  );
}

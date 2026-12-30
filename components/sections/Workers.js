"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import Segmented from "@/components/ui/Segmented";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { Reveal, SETTLE, Words } from "@/components/motion/Motion";
import { EARNINGS, SHIFTS, VACATION_PAY, dollars } from "@/lib/content";

const PAY_VIEWS = [
  { value: "both", label: "Both" },
  { value: "contract", label: "Contract" },
  { value: "employee", label: "Employee" },
];

/** Digits roll to the new amount. */
function Rolling({ value }) {
  const spring = useSpring(value, { stiffness: 140, damping: 24 });
  useEffect(() => spring.set(value), [spring, value]);
  const text = useTransform(spring, dollars);
  return (
    <>
      <span className="sr-only">{dollars(value)}</span>
      <motion.span aria-hidden="true">{text}</motion.span>
    </>
  );
}

export default function Workers() {
  const [shiftId, setShiftId] = useState(SHIFTS[0].id);
  const shift = SHIFTS.find((s) => s.id === shiftId);

  return (
    <section id="workers" aria-labelledby="workers-title" className="bg-surface">
      <div className="shell py-20 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="kicker pb-5">For workers</p>
            <Words id="workers-title" text="See what a shift really pays before you say yes." className="text-title font-bold" />
          </div>
          <Reveal as="p" delay={0.15} className="max-w-[30rem] text-lead text-muted lg:col-span-5 lg:pb-1.5">
            Your agent brings you shifts that fit your week, your distance and your documents. Pick one to compare
            contract and employee pay side by side.
          </Reveal>
        </div>

        <div className="grid gap-8 pt-12 lg:grid-cols-12 lg:gap-10 lg:pt-16">
          <Reveal role="group" aria-label="Shifts that fit your week" className="self-start border-t border-line lg:col-span-7">
            {SHIFTS.map((s) => {
              const on = s.id === shiftId;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setShiftId(s.id)}
                  className="group relative isolate grid w-full grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 border-b border-line py-6 text-left sm:gap-x-5 lg:py-8"
                >
                  {on && (
                    <motion.span
                      aria-hidden="true"
                      layoutId="picked-shift"
                      transition={{ type: "spring", stiffness: 320, damping: 34 }}
                      className="absolute -inset-x-3 inset-y-1.5 -z-10 rounded-card bg-card sm:-inset-x-5"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 flex size-5 items-center justify-center rounded-full border-2 transition-colors ${
                      on ? "border-ink" : "border-muted group-hover:border-ink"
                    }`}
                  >
                    <span className={`size-2.5 rounded-full bg-ink transition-transform ${on ? "" : "scale-0"}`} />
                  </span>
                  <span className="text-lg font-bold leading-8 tracking-[-0.025em] sm:text-2xl">{s.role}</span>
                  <span className="tabular whitespace-nowrap text-lg font-bold leading-8 tracking-[-0.025em] sm:text-2xl">
                    {dollars(s.contract)}
                    <span className="text-sm font-semibold tracking-normal">/hr</span>
                  </span>
                  <span className="col-span-2 col-start-2 flex flex-col gap-1 pt-1">
                    <span className="text-[15px] leading-6 text-ink-soft">
                      {s.company},{" "}
                      <span className="whitespace-nowrap">
                        {s.city} · {s.distance}
                      </span>
                    </span>
                    <span className="flex flex-wrap gap-2 pt-2 text-[13px] font-medium">
                      <span className={`rounded-control px-3 py-1 text-ink-soft ${on ? "bg-white" : "bg-fill"}`}>{s.when}</span>
                      <span className="rounded-control bg-agent-wash px-3 py-1 text-agent">{s.fit}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </Reveal>

          <PayPanel shift={shift} />
        </div>

        <Earnings />
      </div>
    </section>
  );
}

function PayPanel({ shift }) {
  const [view, setView] = useState("both");
  const contractTotal = shift.contract * shift.hours;
  const employeeTotal = shift.employee * shift.hours * (1 + VACATION_PAY);

  return (
    <Reveal delay={0.12} className="lg:col-span-5">
      <div className="flex h-full flex-col rounded-stage bg-ground p-5 sm:p-7">
        <Segmented label="Show pay as" options={PAY_VIEWS} value={view} onChange={setView} />
        <div aria-live="polite" className="flex flex-1 flex-col divide-y divide-line">
          <AnimatePresence mode="popLayout" initial={false}>
          {view !== "employee" && (
            <PayRow
              key="contract"
              name="Contract"
              rate={shift.contract}
              hours={shift.hours}
              total={contractTotal}
              note="Paid in full. You look after your own tax."
            />
          )}
          {view !== "contract" && (
            <PayRow
              key="employee"
              name="Employee"
              rate={shift.employee}
              hours={shift.hours}
              total={employeeTotal}
              note="Total includes 4% vacation pay, before tax, CPP and EI are deducted."
            />
          )}
          </AnimatePresence>
        </div>
      </div>
    </Reveal>
  );
}

function PayRow({ name, rate, hours, total, note }) {
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: SETTLE }}
      className="flex flex-1 flex-col justify-center gap-1.5 py-6 last:pb-1"
    >
      <p className="text-[15px] font-semibold">{name}</p>
      <div className="tabular flex items-end justify-between gap-4">
        <p className="text-4xl font-bold leading-none tracking-[-0.04em] sm:text-[2.75rem]">
          <Rolling value={rate} />
          <span className="text-base font-semibold tracking-normal text-muted">/hr</span>
        </p>
        <p className="text-right text-[13px] leading-5 text-muted">
          {hours} hours
          <span className="block text-base font-semibold text-ink"><Rolling value={total} /></span>
        </p>
      </div>
      <p className="pt-1 text-sm leading-5 text-muted">{note}</p>
    </motion.div>
  );
}

function Earnings() {
  const max = Math.max(...EARNINGS.map((d) => d.amount));
  const total = EARNINGS.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="grid items-center gap-10 pt-20 lg:grid-cols-12 lg:pt-28">
      <div
        role="img"
        aria-label={`Example week: Wednesday $157.50, Thursday $180, Friday $198. ${dollars(total)} in total.`}
        className="tabular order-last grid h-64 grid-cols-[repeat(2,minmax(0,1fr))_repeat(3,minmax(0,1.9fr))_repeat(2,minmax(0,1fr))] items-end gap-1 min-[360px]:gap-2 sm:gap-4 lg:order-first lg:col-span-7 lg:h-80"
      >
        {EARNINGS.map(({ day, amount }, i) => (
          <div key={day} className="flex h-full flex-col justify-end gap-2 text-center">
            {amount > 0 && <span className="text-[11px] font-semibold min-[360px]:text-xs sm:text-[15px]">{dollars(amount)}</span>}
            <motion.span
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 120, damping: 14, delay: i * 0.08 }}
              className={`w-full origin-bottom ${
                amount === 0 ? "h-1 rounded bg-line" : `rounded-tile ${amount === max ? "bg-ink" : "bg-agent-soft"}`
              }`}
              style={amount ? { height: `${(amount / max) * 78}%` } : undefined}
            />
            <span className={`text-xs min-[360px]:text-[13px] ${amount === max ? "font-semibold" : "text-muted"}`}>{day}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-start gap-5 lg:col-span-5">
        <Words as="h3" text={`Three shifts, ${dollars(total)}, ready to cash out.`} className="text-[1.75rem] font-bold leading-9 tracking-[-0.03em] lg:text-4xl lg:leading-[1.15]" />
        <p className="max-w-[26rem] text-lead text-muted">
          Every shift is listed with its hours and rate, so the total is never a mystery. Cash out from the same screen.
        </p>
        <ButtonLink href="/signup?role=worker" variant="secondary">
          Join as a worker
          <Arrow />
        </ButtonLink>
      </div>
    </div>
  );
}

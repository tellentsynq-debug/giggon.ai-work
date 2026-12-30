"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ActionButton } from "@/components/ui/Form";
import { clockIn, clockOut } from "@/app/actions/worker";

const two = (n) => String(n).padStart(2, "0");

/** The punch clock for people who are hired. Time is kept by the server; this only shows it. */
export default function TimeClock({ jobs, running }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const s = running && now ? Math.max(0, Math.floor((now - Date.parse(running.clock_in)) / 1000)) : 0;

  return (
    <section aria-labelledby="clock-title" className="punch-card mb-14 px-6 pb-8 pt-5 sm:px-10">
      <span aria-hidden="true" className="punch-holes block w-[88%]" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={running ? "on" : "off"}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.25 }}
          className="pt-6"
        >
          {running ? (
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 id="clock-title" className="flex flex-wrap items-center gap-3 text-lg font-semibold">
                  <span className="animate-stamp rounded-md border-[3px] border-agent px-2 text-agent">Clocked in</span>
                  {running.title}, {running.company}
                </h2>
                <p role="timer" aria-live="off" className="tabular pt-3 text-6xl font-bold leading-none tracking-[-0.06em] sm:text-8xl">
                  {Math.floor(s / 3600)}:{two(Math.floor(s / 60) % 60)}:{two(s % 60)}
                </p>
              </div>
              <ActionButton action={clockOut} fields={{ id: running.id }} size="md" busy="Clocking out…">
                Clock out
              </ActionButton>
            </div>
          ) : (
            <>
              <h2 id="clock-title" className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
                Ready to clock in?
              </h2>
              <ul className="pt-4">
                {jobs.map((job) => (
                  <li key={job.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-2 border-dashed border-ink/25 py-4 last:pb-0">
                    <span className="text-lg font-semibold">
                      {job.title}
                      <span className="block text-[15px] font-normal">
                        {job.company}, {job.city}
                      </span>
                    </span>
                    <ActionButton action={clockIn} fields={{ id: job.id }} busy="Clocking in…" aria-label={`Clock in, ${job.title}`}>
                      Clock in
                    </ActionButton>
                  </li>
                ))}
              </ul>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

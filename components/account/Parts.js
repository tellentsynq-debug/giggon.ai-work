import { Check } from "lucide-react";
import LocalTime from "@/components/ui/LocalTime";
import { Words } from "@/components/motion/Motion";
import { APPLICATION_STATUS, money } from "@/lib/options";

export function PageHead({ title, children, action }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-10">
      <div className="flex min-w-0 max-w-[44rem] flex-col gap-3">
        <Words as="h1" now text={title} className="text-display font-bold [overflow-wrap:anywhere]" />
        {children && <div className="text-lead text-muted">{children}</div>}
      </div>
      {action}
    </header>
  );
}

export const Heading = ({ id, children, aside }) => (
  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4">
    <h2 id={id} className="display text-[1.875rem] leading-none">
      {children}
    </h2>
    {aside}
  </div>
);

export const Notice = ({ children }) => (
  <p role="status" className="mb-8 rounded-card bg-amber-tint px-5 py-4 text-[15px] leading-6 text-ink">
    {children}
  </p>
);

const TONE = { hired: "bg-ink text-white", interview: "bg-card", declined: "bg-fill text-muted", withdrawn: "bg-fill text-muted" };

export const Status = ({ status }) => (
  <span className={`w-fit whitespace-nowrap rounded-control px-3 text-sm font-semibold leading-7 ${TONE[status] ?? "bg-fill"}`}>
    {APPLICATION_STATUS[status]}
  </span>
);

const ROAD = ["applied", "reviewing", "interview", "hired"];

/** The road from applied to hired, with a date under each step that has happened. */
export function Progress({ status, events }) {
  if (!ROAD.includes(status)) return null;
  const at = ROAD.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-1.5 pt-1">
      {ROAD.map((step, i) => {
        const event = events.findLast((e) => e.status === step);
        const reached = i <= at;
        return (
          <li key={step} className="min-w-0">
            <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-line">
              {reached && <span className="block h-full animate-fill rounded-full bg-ink" style={{ animationDelay: `${i * 0.15}s` }} />}
            </span>
            <span className={`block pt-2 text-[13px] leading-4 ${reached ? "font-semibold" : "text-muted"}`}>
              {APPLICATION_STATUS[step]}
              {!reached && <span className="sr-only">, not yet</span>}
            </span>
            {reached && event && (
              <span className="text-[13px] text-muted">
                <LocalTime at={event.at} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export const hoursText = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
};
export const owed = (entry) => (entry.rate ? money(Math.round((entry.minutes / 60) * entry.rate * 100) / 100) : "");

export const ENTRY_STATUS = { running: "On the clock", submitted: "Waiting for approval", approved: "Approved", paid: "Paid" };

export const EntryStatus = ({ status }) => (
  <span className={`flex items-center gap-1.5 text-sm font-semibold ${status === "submitted" ? "text-muted" : ""}`}>
    {status === "paid" && <Check aria-hidden="true" className="size-4" strokeWidth={2.6} />}
    {ENTRY_STATUS[status]}
  </span>
);

import { DAYS, daysText, hourly, labelOf, money, SHIFTS } from "@/lib/options";

/*
 * Two agents, one search. Both read the same sentence and see the same jobs.
 * Giggy, the Get Paid Agent, weighs what a job pays and works out the money.
 * Clokky, the Clock In Agent, weighs when and where a job runs and works out the next shift.
 * Rule based like the rest of the agent code, so it runs the same in the browser and on the server.
 */
export const AGENTS = {
  giggy: {
    id: "giggy",
    name: "Giggy",
    role: "Get Paid Agent",
    does: "Finds the work that pays what you need.",
    ranks: "Best paid first, with the money worked out.",
    ask: "Tell Giggy what you need to earn",
    go: "Find the pay",
    stage: "#f5c542",
    examples: ["Warehouse work in Brampton over $24 an hour", "Full-time driving in Calgary, at least $26", "Weekend shifts in Toronto paying $22 or more"],
  },
  clokky: {
    id: "clokky",
    name: "Clokky",
    role: "Clock In Agent",
    does: "Finds the shifts you can show up for.",
    ranks: "Soonest shift first, with days and hours up front.",
    ask: "Tell Clokky when and where you can work",
    go: "Find the shifts",
    stage: "#f4a56e",
    examples: ["Evening shifts in Mississauga, Friday and Saturday", "Night warehouse work near Surrey, weekdays", "Morning shifts in Hamilton, no experience"],
  },
};

export const AGENT_IDS = Object.keys(AGENTS);
export const agentOf = (id) => AGENTS[id] ?? AGENTS.giggy;
export const agentImage = (id, pose) => `/agents/${agentOf(id).id}/${pose}.webp`;

const topPay = (job) => hourly(job.pay_max || job.pay_min, job.pay_unit);
const HOURS = /\b(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(?:to|-|–|until)\s*(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/i;

/** Hours in one shift, read from "2 to 10 pm". Null when the post doesn't say. */
export function shiftHours(job) {
  const m = HOURS.exec(job.schedule ?? "");
  if (!m) return job.type === "full-time" ? 8 : null;
  const end = (Number(m[4]) % 12) + (m[6].toLowerCase() === "pm" ? 12 : 0) + Number(m[5] ?? 0) / 60;
  let half = m[3]?.toLowerCase();
  // "2 to 10 pm" means 2 pm; "10 to 6 am" means 10 pm.
  if (!half) half = Number(m[1]) % 12 < Number(m[4]) % 12 ? m[6].toLowerCase() : m[6].toLowerCase() === "pm" ? "am" : "pm";
  const start = (Number(m[1]) % 12) + (half === "pm" ? 12 : 0) + Number(m[2] ?? 0) / 60;
  const hours = (end - start + 24) % 24;
  return hours > 0 && hours <= 16 ? hours : null;
}

/** What a week of this job comes to before tax, when the post gives enough to say. */
export function weeklyPay(job) {
  if (job.pay_unit === "year") return { amount: job.pay_min / 52, shifts: 0, hours: 0 };
  const hours = shiftHours(job);
  const shifts = job.days.length || (job.type === "full-time" ? 5 : 0);
  if (!hours || !shifts) return null;
  return { amount: job.pay_min * hours * shifts, shifts, hours };
}

/** The next day this job runs, counted from `now`. Null when no days are posted. */
export function nextShift(job, now = new Date()) {
  if (!job.days.length) return null;
  const today = (now.getDay() + 6) % 7; // Monday first, like DAYS.
  const order = DAYS.map((d) => d.value);
  const gaps = job.days.map((d) => (order.indexOf(d) - today + 7) % 7);
  const inDays = Math.min(...gaps);
  const day = DAYS[(today + inDays) % 7];
  return { inDays, day: day.long, when: inDays === 0 ? "today" : inDays === 1 ? "tomorrow" : day.long };
}

const whole = (n) => money(Math.round(n));

/** How much an agent favours a job, added on top of how well it fits the ask. Never hides a job. */
export function agentBonus(id, job, now) {
  if (agentOf(id).id === "giggy") return Math.min(topPay(job), 60) / 2.5;
  const next = nextShift(job, now);
  return (next ? 14 - next.inDays * 2 : 0) + (job.schedule ? 6 : 0) + (job.shift ? 4 : 0);
}

/**
 * What an agent has to say about one job, in pieces a card can lay out:
 * a headline figure, a line under it, and what the post leaves out.
 * Nothing here is checked by Giggy. It is read from the employer's post, and gaps are named.
 */
export function agentFacts(id, job, ask, now) {
  const agent = agentOf(id);
  const hours = shiftHours(job);
  const missing = [];
  if (agent.id === "giggy") {
    const week = weeklyPay(job);
    const top = topPay(job);
    const over = ask?.pay && job.pay_unit !== "year" ? top - hourly(ask.pay.amount, ask.pay.unit) : 0;
    if (job.pay_unit !== "year") {
      if (!hours) missing.push("Hours not posted");
      if (!job.days.length && job.type !== "full-time") missing.push("Days not posted");
    }
    const extra = over >= 0.5 ? `${money(over)} an hour over your ask` : "";
    if (week) {
      const sum = week.shifts ? `${week.shifts} ${week.shifts === 1 ? "shift" : "shifts"} of ${+week.hours.toFixed(1)} h at ${money(job.pay_min)}` : `from ${money(job.pay_min)} a year`;
      // A full-time post that leaves out its days or hours is counted as five 8-hour days, and the card says so.
      const guessed = week.shifts ? [!job.days.length && "5 days a week", !HOURS.test(job.schedule ?? "") && "8-hour shifts"].filter(Boolean) : [];
      return { agent, label: "A week comes to", value: whole(week.amount), sub: `Before tax. ${sum}.`, extra, missing: guessed.length ? [`Assumes ${guessed.join(" of ")}`] : missing, days: null };
    }
    return { agent, label: "A week comes to", value: "Can’t say yet", sub: `Pays ${job.pay_max > job.pay_min ? "up to " : ""}${money(top)} an hour.`, extra, missing, days: null };
  }
  const next = nextShift(job, now);
  const shift = job.shift ? labelOf(SHIFTS, job.shift) : "";
  if (!job.days.length) missing.push("Days not posted");
  if (!job.schedule && !shift) missing.push("Hours not posted");
  const time = job.schedule || shift;
  return {
    agent,
    label: "Next shift",
    value: next ? next.when[0].toUpperCase() + next.when.slice(1) : "Not posted",
    sub: [time, `On site in ${job.city}`, hours && !job.schedule ? `${hours} h` : ""].filter(Boolean).join(" · "),
    extra: "",
    missing,
    days: job.days.length ? job.days : null,
  };
}

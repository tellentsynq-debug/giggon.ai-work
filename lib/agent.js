import { CATEGORIES, CITIES, DAYS, EXPERIENCE, SHIFTS, TYPES, daysText, hourly, labelOf, money } from "@/lib/options";

/*
 * The agent. It reads plain sentences, scores jobs and people against them and
 * always says why. It is rule based: no model, no network, same answer every time,
 * so the same code runs in the browser for live previews and on the server for results.
 */

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text, word) => new RegExp(`(^|[^a-z])${escape(word)}(?=$|[^a-z])`, "i").test(text);
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'");
const stem = (w) => w.replace(/(ings?|ers?|ors?|es|s)$/, "") || w;
const words = (s) => plain(s).match(/[a-z][a-z+#-]*|\d+/g) ?? [];

const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };

const STOP = new Set(
  `a an the and or but i i'm im i'd me my we we're our you your he she they it is are be am was to for of in on at near around by with from as this that these those some any
  find get show want need needs looking look search searching job jobs work working works position positions role roles gig gigs opportunity opportunities something anything
  please can could would like prefer preferably ideally pay paying pays paid hour hourly hr hrs year yearly annual annually over above least minimum min more than up plus starting
  day days week weekend weekends weekday weekdays evening evenings afternoon afternoons morning mornings night nights overnight daytime shift shifts time full part contract
  temporary temp casual permanent remote home experience experienced entry level junior senior no not without required needed only close area city soon now asap next help people
  worker workers staff person who have has must hire hiring under less within km per that's there's do don't downtown local nearby good great best`.split(/\s+/),
);

function findDays(text) {
  const found = new Set();
  if (/\bweekends?\b/.test(text)) ["sat", "sun"].forEach((d) => found.add(d));
  if (/\bweekdays?\b/.test(text)) DAYS.slice(0, 5).forEach((d) => found.add(d.value));
  const names = { mon: "mon(?:day)?s?", tue: "tue(?:s|sday)?s?", wed: "wed(?:nesday)?s?", thu: "thu(?:rs|rsday)?s?", fri: "fri(?:day)?s?", sat: "sat(?:urday)?s?", sun: "sun(?:day)?s?" };
  const range = new RegExp(`\\b(${Object.values(names).join("|")})\\s*(?:to|-|–|through)\\s*(${Object.values(names).join("|")})\\b`).exec(text);
  const order = DAYS.map((d) => d.value);
  if (range) {
    const from = order.indexOf(range[1].slice(0, 3));
    const to = order.indexOf(range[2].slice(0, 3));
    for (let i = from; ; i = (i + 1) % 7) {
      found.add(order[i]);
      if (i === to) break;
    }
  }
  for (const [day, pattern] of Object.entries(names)) if (new RegExp(`\\b${pattern}\\b`).test(text)) found.add(day);
  return order.filter((d) => found.has(d));
}

function findPay(text) {
  const match =
    /\$\s?(\d[\d,]*(?:\.\d+)?)\s?(k\b)?/.exec(text) ??
    /\b(?:over|above|at least|minimum|min|more than|pays?|paying)\s+(\d[\d,]*(?:\.\d+)?)\s?(k\b)?(?!\s*(?:km|am|pm|people|workers|days))/.exec(text) ??
    /\b(\d[\d,]*(?:\.\d+)?)\s?(k\b)?\s*(?:\/\s*|an? |per )(?:hr|hour|year|yr)\b/.exec(text) ??
    /\b(\d{2,3})\s?(k\b)/.exec(text);
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, "")) * (match[2] ? 1000 : 1);
  if (!amount) return null;
  const range = /\$?\s?\d[\d,.]*\s*k?\s*(?:to|-|–)\s*(?:\$\s?(\d[\d,]*(?:\.\d+)?)\s?(k\b)?|(\d{2,3})\s?(k\b))/.exec(text.slice(match.index));
  const max = range ? Number((range[1] ?? range[3]).replace(/,/g, "")) * (range[2] || range[4] ? 1000 : 1) : null;
  return { amount, max: max > amount ? max : null, unit: amount >= 1000 ? "year" : "hour" };
}

const findCity = (text, extra = []) =>
  [...new Set([...extra, ...CITIES])].sort((a, b) => b.length - a.length).find((city) => has(text, plain(city))) ?? "";

function findType(text) {
  if (/\bfull[- ]?time\b|\bpermanent\b/.test(text)) return "full-time";
  if (/\bpart[- ]?time\b/.test(text)) return "part-time";
  if (/\bcontract\b|\bfreelance\b/.test(text)) return "contract";
  if (/\bshift work\b|\bcasual\b|\btemp(orary)?\b|\bgigs?\b/.test(text)) return "shift";
  return "";
}

function findExperience(text) {
  if (/\b(no|without|zero)( prior| previous)? experience\b|\bentry[- ]level\b|\bbeginner\b|\bjunior\b|\bfirst job\b/.test(text)) return "none";
  if (/\bsenior\b|\bexperienced\b|\b(?:[5-9]|\d\d)\+? years\b/.test(text)) return "senior";
  if (/\bsome experience\b|\b[1-4]\+? years?\b/.test(text)) return "some";
  return "";
}

function findShift(text) {
  if (/\bnights?\b|\bovernight\b/.test(text)) return "night";
  if (/\bevenings?\b|\bafternoons?\b/.test(text)) return "evening";
  if (/\bmornings?\b|\bdaytime\b/.test(text)) return "day";
  return "";
}

const findCategory = (text) =>
  CATEGORIES.flatMap((c) => c.words.map((word) => ({ word, value: c.value })))
    .sort((a, b) => b.word.length - a.word.length)
    .find(({ word }) => has(text, word) || has(text, `${word}s`))?.value ?? "";

/** "Evening warehouse work in Brampton over $22, no forklift" becomes something a search can use. */
export function parseAsk(input, cities) {
  let text = plain(String(input ?? "")).slice(0, 300);
  const experience = findExperience(text);
  const exclude = [];
  text = text.replace(/\b(?:no|not|without|except)\s+(?!experience\b|prior\b|previous\b|more\b|less\b)([a-z][a-z-]+)/g, (_, word) => {
    if (word.length > 2 && !STOP.has(word)) exclude.push(word);
    else return _;
    return " ";
  });
  const city = findCity(text, cities);
  const pay = findPay(text);
  const rest = city ? text.replace(plain(city), " ") : text;
  const category = findCategory(rest);
  const spent = new Set(words(labelOf(CATEGORIES, category)));
  const keywords = [...new Set(words(rest))].filter(
    (w) => /^[a-z]/.test(w) && w.length > 2 && !STOP.has(w) && !DAYS.some((d) => w.startsWith(d.value) && d.long.toLowerCase().startsWith(w.replace(/s$/, "").slice(0, 6))) && !spent.has(w) && !spent.has(w.replace(/s$/, "")) && !/^full-|^part-/.test(w),
  );
  return {
    category,
    city,
    pay: pay && { amount: pay.amount, unit: pay.unit },
    type: findType(text),
    experience,
    shift: findShift(text),
    days: findDays(text),
    remote: /\bremote\b|\bfrom home\b/.test(text),
    keywords: keywords.slice(0, 6),
    exclude,
  };
}

/** What the agent understood, as chips a person can check and take back. */
export function describeAsk(ask) {
  const chips = [];
  if (ask.category) chips.push({ key: "category", text: labelOf(CATEGORIES, ask.category) });
  ask.keywords.forEach((word) => chips.push({ key: `word:${word}`, text: `Mentions “${word}”` }));
  if (ask.city) chips.push({ key: "city", text: `In ${ask.city}` });
  if (ask.pay) chips.push({ key: "pay", text: `${money(ask.pay.amount)} or more ${ask.pay.unit === "year" ? "a year" : "an hour"}` });
  if (ask.type) chips.push({ key: "type", text: labelOf(TYPES, ask.type) });
  if (ask.shift) chips.push({ key: "shift", text: labelOf(SHIFTS, ask.shift) });
  if (ask.days.length) chips.push({ key: "days", text: daysText(ask.days) });
  if (ask.experience) chips.push({ key: "experience", text: labelOf(EXPERIENCE, ask.experience) });
  ask.exclude.forEach((word) => chips.push({ key: `not:${word}`, text: `Not ${word}` }));
  return chips;
}

export function dropFromAsk(ask, skipped) {
  const next = { ...ask };
  for (const key of skipped) {
    if (key.startsWith("word:")) next.keywords = next.keywords.filter((w) => `word:${w}` !== key);
    else if (key.startsWith("not:")) next.exclude = next.exclude.filter((w) => `not:${w}` !== key);
    else if (key === "days") next.days = [];
    else if (key === "pay") next.pay = null;
    else if (["category", "city", "type", "shift", "experience"].includes(key)) next[key] = "";
  }
  return next;
}

const LEVEL = { none: 0, some: 1, senior: 2 };
const same = (a, b) => plain(a).trim() === plain(b).trim();

/**
 * Checks a job against an ask. `hits` and `misses` are sentences for people.
 * Nothing stated means nothing checked, so an empty ask matches everything.
 */
export function matchJob(job, ask) {
  const text = `${job.title} ${job.description} ${job.must_haves.join(" ")} ${job.schedule} ${job.company}`;
  const stems = new Set(words(text).map(stem));
  const titleStems = new Set(words(job.title).map(stem));
  const hits = [];
  const misses = [];
  let score = 0;
  const check = (ok, weight, hit, miss) => {
    if (ok) {
      score += weight;
      hits.push(hit);
    } else misses.push(miss);
  };

  if (ask.exclude.some((w) => stems.has(stem(w)))) return null;
  if (ask.category) {
    const label = labelOf(CATEGORIES, ask.category);
    check(job.category === ask.category || findCategory(plain(job.title)) === ask.category, 30, `${label} work`, `Not ${label.toLowerCase()} work`);
  }
  if (ask.keywords.length) {
    // Any one of the words is enough; more words, and words in the title, rank higher.
    const found = ask.keywords.filter((w) => stems.has(stem(w)));
    const weight = found.reduce((sum, w) => sum + (titleStems.has(stem(w)) ? 24 : 12), 0);
    const quote = (list) => list.map((w) => `“${w}”`).join(" or ");
    check(found.length > 0, weight, `Mentions ${quote(found).replaceAll(" or ", " and ")}`, `Doesn’t mention ${quote(ask.keywords)}`);
  }
  if (ask.city) {
    const here = same(job.city, ask.city);
    check(here, 20, `In ${job.city}`, `In ${job.city}, not ${ask.city}`);
  }
  if (ask.pay) {
    const top = hourly(job.pay_max || job.pay_min, job.pay_unit);
    const wanted = hourly(ask.pay.amount, ask.pay.unit);
    const amount = `${money(ask.pay.amount)} ${ask.pay.unit === "year" ? "a year" : "an hour"}`;
    check(top >= wanted, 18, `Pays ${amount} or more`, `Pays under ${amount}`);
  }
  if (ask.type) check(job.type === ask.type, 12, labelOf(TYPES, ask.type), `${labelOf(TYPES, job.type)}, not ${labelOf(TYPES, ask.type).toLowerCase()}`);
  if (ask.shift) {
    const label = labelOf(SHIFTS, ask.shift);
    // A post can leave the time open and still say "Night picker" in its title.
    const shift = job.shift || findShift(plain(`${job.title} ${job.schedule}`));
    check(shift === ask.shift, 12, label, shift ? `${labelOf(SHIFTS, shift)}, not ${label.toLowerCase()}` : "Hours aren’t stated");
  }
  if (ask.days.length) {
    const shared = ask.days.filter((d) => job.days.includes(d));
    check(shared.length > 0, 12, `Works ${daysText(shared)}`, job.days.length ? `Runs ${daysText(job.days)}` : "Days aren’t stated");
  }
  if (ask.experience) {
    check(
      LEVEL[job.experience] <= LEVEL[ask.experience],
      10,
      job.experience === "none" ? "No experience needed" : "Fits your experience",
      `Asks for ${job.experience === "senior" ? "an experienced person" : "some experience"}`,
    );
  }
  return { score, hits, misses };
}

/** A worker's profile, read as if they had typed it. */
export const askFromProfile = (p) => ({
  category: p.category,
  city: p.city,
  pay: p.min_pay ? { amount: p.min_pay, unit: p.min_pay >= 1000 ? "year" : "hour" } : null,
  type: p.type,
  experience: p.experience,
  shift: "",
  days: p.days,
  keywords: [],
  exclude: [],
});

const covers = (skills, need) => {
  const wanted = words(need).filter((w) => !STOP.has(w)).map(stem);
  const held = new Set(skills.flatMap((s) => words(s)).map(stem));
  return wanted.length > 0 && wanted.every((w) => held.has(w));
};

/** How a person fits a job. Must-haves come first and are listed one by one. */
export function matchPerson(job, person) {
  const met = job.must_haves.filter((need) => covers(person.skills, need));
  const missing = job.must_haves.filter((need) => !met.includes(need));
  const hits = met.map((need) => `Lists ${need}`);
  const misses = missing.map((need) => `Doesn’t list ${need}`);
  let score = met.length * 30 - missing.length * 20;
  if (person.city && same(person.city, job.city)) {
    hits.push(`Lives in ${job.city}`);
    score += 15;
  }
  if (person.category && person.category === job.category) {
    hits.push(`Looking for ${labelOf(CATEGORIES, job.category).toLowerCase()} work`);
    score += 12;
  }
  if (person.experience && LEVEL[person.experience] >= LEVEL[job.experience]) {
    if (job.experience !== "none") hits.push("Has the experience you asked for");
    score += 8;
  }
  if (job.days.length && person.days.length) {
    if (job.days.every((d) => person.days.includes(d))) {
      hits.push(`Free ${daysText(job.days)}`);
      score += 12;
    } else {
      misses.push(`Not free ${daysText(job.days.filter((d) => !person.days.includes(d)))}`);
      score -= 20;
    }
  }
  return { score, hits, misses, qualified: missing.length === 0 };
}

const ROLE_END = /\s+(?:for|on|in|at|near|from|with|who|that|to|this|next|starting|every|must|paying|over|mon|tue|wed|thu|fri|sat|sun|weekends?|weekdays?|tomorrow|tonight|today|\$?\d)/;
const singular = (s) => s.replace(/(\w{3,}[^s'])s$/, "$1");
const TITLES = ["forklift operator", "warehouse associate", "order picker", "event setup crew", "retail stocker", "machine operator", "delivery driver", "truck driver", "line cook", "security guard", "general labourer", "customer service representative", "office administrator", "landscaper", "mover"];

/** "Need 4 forklift operators Friday 2 to 10 pm in Brampton, $26/hr" becomes a draft post. */
export function parsePost(input) {
  const raw = String(input ?? "").slice(0, 500);
  const text = plain(raw);
  const pay = findPay(text);
  const city = findCity(text);
  const count = /\b(\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s+(?:more\s+|extra\s+)?(?!(?:am|pm|to|km|hours?|hrs?|years?|dollars?|days?|weeks?)\b)([a-z])/.exec(text.replace(/\$\s?[\d.,]+/g, " $ "));
  const spots = count ? NUMBERS[count[1]] ?? Number(count[1]) : 1;

  let title = TITLES.find((t) => has(text, t) || has(text, `${t}s`)) ?? "";
  if (!title) {
    const lead = /\b(?:need|hiring|hire|looking for|want|find me|post)\s+(?:an?\s+|some\s+|the\s+|\d+\s+|(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s+)?(?:more\s+|extra\s+)?(.+)/.exec(text);
    if (lead) title = singular(lead[1].split(/[,.;]/)[0].split(ROLE_END)[0].trim()).slice(0, 60);
  }
  title = title.replace(/^(?:full|part)[- ]?time\s+/, "");
  title = title && title[0].toUpperCase() + title.slice(1);

  const time = /\b(\d{1,2}(?::\d\d)?)\s*(am|pm)?\s*(?:to|-|–|until)\s*(\d{1,2}(?::\d\d)?)\s*(am|pm)\b/.exec(text);
  const start = time && (Number.parseInt(time[1], 10) % 12) + ((time[2] ?? (Number.parseInt(time[1], 10) < Number.parseInt(time[3], 10) ? time[4] : time[4] === "pm" ? "am" : "pm")) === "pm" ? 12 : 0);
  const shift = findShift(text) || (time ? (start >= 20 || start < 4 ? "night" : start >= 13 ? "evening" : "day") : "");
  const days = findDays(text);

  const needs = /\b(?:must have|must-haves?:?|must hold|needs? to have|requires?|required:?|with)\s+(.+?)(?:[.;]|$)/.exec(text);
  const must_haves = needs
    ? needs[1]
        .split(/,|\band\b/)
        .map((s) => s.replace(/^\s*(?:an?|their own|own|the)\s+/, "").trim())
        .filter((s) => s.length > 2 && s.length < 50 && !/\$|\d\s*(?:am|pm)/.test(s))
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .slice(0, 6)
    : [];
  const clock = (h, m) => `${h} ${m}`;
  const schedule = time ? (time[2] && time[2] !== time[4] ? `${clock(time[1], time[2])} to ${clock(time[3], time[4])}` : `${time[1]} to ${clock(time[3], time[4])}`) : "";

  return {
    title,
    category: findCategory(text) || (title ? "other" : ""),
    city,
    type: findType(text) || (days.length && days.length < 4 ? "shift" : ""),
    experience: findExperience(text) || (must_haves.length ? "some" : "none"),
    pay_min: pay?.amount ?? "",
    pay_max: pay?.max ?? "",
    pay_unit: pay?.unit ?? "hour",
    shift,
    days,
    schedule,
    spots: Math.min(Math.max(spots, 1), 500),
    must_haves,
  };
}

/** What still has to be filled in before a draft can go out. */
export const missingFromPost = (draft) =>
  [
    !draft.title && "the role",
    !draft.city && "the city",
    !draft.pay_min && "the pay",
    !draft.type && "full-time, part-time, shift or contract",
  ].filter(Boolean);

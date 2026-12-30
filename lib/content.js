/* Product examples come from the Giggy app design. They are sample data. */

export const NAV = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "For workers", href: "/#workers" },
  { label: "For business", href: "/#business" },
  { label: "Questions", href: "/#questions" },
];

export const SHIFTS = [
  {
    id: "warehouse",
    role: "Warehouse associate",
    company: "Lakeshore Logistics",
    city: "Mississauga",
    distance: "6 km",
    when: "Fri 2–10 pm",
    fit: "Best fit",
    hours: 8,
    contract: 22.5,
    employee: 21,
  },
  {
    id: "events",
    role: "Event setup crew",
    company: "Harbour Hall",
    city: "Toronto",
    distance: "14 km",
    when: "Sat 9 am–5 pm",
    fit: "Fits your Saturday",
    hours: 8,
    contract: 24.75,
    employee: 23.1,
  },
  {
    id: "retail",
    role: "Retail stocker",
    company: "Maple Market",
    city: "Etobicoke",
    distance: "9 km",
    when: "Sun 7 am–2:30 pm",
    fit: "Near transit",
    hours: 7.5,
    contract: 21,
    employee: 19.6,
  },
];

export const VACATION_PAY = 0.04;

export const EARNINGS = [
  { day: "Mon", amount: 0 },
  { day: "Tue", amount: 0 },
  { day: "Wed", amount: 157.5 },
  { day: "Thu", amount: 180 },
  { day: "Fri", amount: 198 },
  { day: "Sat", amount: 0 },
  { day: "Sun", amount: 0 },
];

export const SITUATIONS = {
  worker: [
    {
      label: "The bus is late",
      said: "Bus is delayed, I’ll be 15 minutes late.",
      reply: "Got it. I’ve told the site, so you don’t need to call anyone.",
      done: ["Told the supervisor: arriving 2:15 pm", "Kept your spot on the shift", "Updated your check-in time"],
    },
    {
      label: "A shift gets cancelled",
      said: "My Saturday shift just got cancelled.",
      reply: "Sorry about that. I found a replacement on the same day that fits your week.",
      done: ["Found event setup, Sat 9 am–5 pm", "Same area, $24.75/hr", "Holding it for you for 10 minutes"],
    },
    {
      label: "You wake up sick",
      said: "I’m sick, I can’t work tomorrow.",
      reply: "Rest up. I’ve released the shift so someone else can cover it.",
      done: ["Released tomorrow’s shift", "Told the business right away", "Paused new suggestions until Monday"],
    },
    {
      label: "A certificate is expiring",
      said: "My forklift certificate expires next month.",
      reply: "Thanks for the heads-up. Send me a photo of the new one and I’ll update it.",
      done: ["Set a reminder two weeks before", "Kept forklift shifts in your matches", "Will verify the new one on upload"],
    },
  ],
  business: [
    {
      label: "Someone doesn’t show up",
      said: "One of my 8 am crew didn’t show up.",
      reply: "On it. I’m bringing in a standby worker who has worked your site before.",
      done: ["Marked the no-show", "Booked Priya S. from standby", "She arrives by 8:40 am"],
    },
    {
      label: "The truck comes early",
      said: "Truck came early. I need 3 more unloaders in an hour.",
      reply: "Posting now to nearby workers who are free and meet your must-haves.",
      done: ["Posted 3 spots starting 11 am", "Invited nearby workers who are free", "Auto-booking anyone who qualifies"],
    },
    {
      label: "You want the same crew back",
      said: "Same crew as last Friday, every Friday this month.",
      reply: "Done. Last Friday’s crew gets first offer on all four shifts.",
      done: ["Created 4 Friday shifts", "Offered them to last Friday’s crew", "Open spots go to matched workers"],
    },
    {
      label: "The hours need fixing",
      said: "Approve today’s hours. Jordan left an hour early.",
      reply: "Adjusted and approved. Everyone is paid for the hours they worked.",
      done: ["Jordan T. set to 7 h, others 8 h", "Approved 8 timesheets", "Payouts queued for tonight"],
    },
  ],
};

export const QUESTIONS = [
  {
    q: "Will the agent book something without asking me?",
    a: "Only if you tell it to. Workers tap “Book it” or ask the agent to book for them. Businesses have an auto-book switch: turned on, it books people who meet every must-have. Turned off, it sends you picks to approve.",
  },
  {
    q: "What is the difference between contract and employee pay?",
    a: "Contract pay is paid in full and you look after your own tax. Employee pay adds 4% vacation pay, with tax, CPP and EI deducted. When a shift offers both, you see both before you decide.",
  },
  {
    q: "What kind of work is it for?",
    a: "Shift work in warehouses, events and retail, from general help to certified roles such as forklift operator.",
  },
  {
    q: "How are certificates checked?",
    a: "Workers upload a document once. The agent verifies it, keeps it on file for future shifts and sends a reminder before it expires. If a business marks a certificate as a must-have, only workers who hold it are considered.",
  },
  {
    q: "Is Giggy available now?",
    a: "Not yet. We’re getting ready to launch in Canada, in English and French. Leave your email below and we’ll tell you when it opens in your city.",
  },
];

/** Sentences people can try on the agent. The agent reads them live; nothing here is a canned answer. */
export const EXAMPLES = {
  worker: [
    "Evening warehouse shifts in Mississauga over $22",
    "Weekend event work in Toronto, no experience",
    "Full-time delivery driver in Calgary, at least $24 an hour",
    "Part-time cleaning in Surrey, weekday evenings",
  ],
  employer: [
    "Need 4 forklift operators Friday 2 to 10 pm in Brampton, $26 an hour, must have forklift certificate and steel-toe boots",
    "Hiring a full-time line cook in Vancouver, $24 to $28 an hour, some experience",
    "Two event setup crew Saturday 9 am to 5 pm in Toronto, $23.50 an hour",
    "Looking for a part-time cleaner weekday evenings in Surrey, $21 an hour",
  ],
};

/** Always with cents, for pay slips and totals. */
export const dollars = (n) =>
  n.toLocaleString("en-CA", { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol" });

/** The vocabulary shared by forms, filters, the agent and the database. */
export const CATEGORIES = [
  { value: "warehouse", label: "Warehouse", words: ["warehouse", "forklift", "picker", "packer", "picking", "packing", "shipping", "receiving", "loader", "unloader", "logistics", "inventory", "reach truck"] },
  { value: "events", label: "Events", words: ["event", "events", "festival", "concert", "stagehand", "usher"] },
  { value: "retail", label: "Retail", words: ["retail", "cashier", "stocker", "merchandiser", "grocery", "store"] },
  { value: "hospitality", label: "Hospitality", words: ["restaurant", "server", "cook", "barista", "dishwasher", "bartender", "hotel", "kitchen", "chef", "hospitality", "housekeeper"] },
  { value: "driving", label: "Driving and delivery", words: ["driver", "driving", "delivery", "courier", "truck driver", "az", "dz"] },
  { value: "construction", label: "Construction", words: ["construction", "labourer", "laborer", "carpenter", "electrician", "plumber", "roofer", "welder", "drywall"] },
  { value: "manufacturing", label: "Manufacturing", words: ["manufacturing", "assembly", "assembler", "machine operator", "factory", "production", "machinist"] },
  { value: "cleaning", label: "Cleaning", words: ["cleaner", "cleaning", "janitor", "janitorial", "custodian"] },
  { value: "care", label: "Health and care", words: ["nurse", "caregiver", "psw", "support worker", "healthcare", "childcare", "nanny"] },
  { value: "office", label: "Front desk and office", words: ["office", "admin", "administrative", "receptionist", "data entry", "bookkeeper", "accountant", "payroll", "clerk", "customer service"] },
  { value: "outdoor", label: "Outdoor and moving", words: ["landscaper", "landscaping", "gardener", "farm", "harvest", "snow removal", "mover", "movers", "moving"] },
  { value: "security", label: "Security", words: ["security", "guard"] },
  { value: "other", label: "Something else", words: [] },
];

export const TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "shift", label: "Shift work" },
  { value: "contract", label: "Contract" },
];

export const EXPERIENCE = [
  { value: "none", label: "No experience needed" },
  { value: "some", label: "Some experience" },
  { value: "senior", label: "Experienced" },
];

export const SHIFTS = [
  { value: "day", label: "Days" },
  { value: "evening", label: "Evenings" },
  { value: "night", label: "Nights" },
];

export const DAYS = [
  { value: "mon", label: "Mon", long: "Monday" },
  { value: "tue", label: "Tue", long: "Tuesday" },
  { value: "wed", label: "Wed", long: "Wednesday" },
  { value: "thu", label: "Thu", long: "Thursday" },
  { value: "fri", label: "Fri", long: "Friday" },
  { value: "sat", label: "Sat", long: "Saturday" },
  { value: "sun", label: "Sun", long: "Sunday" },
];

export const CITIES = ["Toronto","Mississauga","Brampton","Etobicoke","Scarborough","North York","Vaughan","Markham","Richmond Hill","Oakville","Burlington","Milton","Hamilton","Ajax","Pickering","Whitby","Oshawa","Barrie","Guelph","Kitchener","Waterloo","Cambridge","London","Windsor","Niagara Falls","St. Catharines","Kingston","Ottawa","Gatineau","Montreal","Laval","Quebec City","Vancouver","Burnaby","Surrey","Richmond","Delta","Langley","Coquitlam","New Westminster","Abbotsford","Victoria","Kelowna","Calgary","Edmonton","Red Deer","Lethbridge","Regina","Saskatoon","Winnipeg","Halifax","Moncton","Fredericton","Saint John","Charlottetown","St. John's"];

export const APPLICATION_STATUS = {
  applied: "Applied",
  reviewing: "In review",
  interview: "Interview",
  hired: "Hired",
  declined: "Not this time",
  withdrawn: "Withdrawn",
};

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? "";

export const money = (n) =>
  Number(n).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2,
  });

export function payText({ pay_min, pay_max, pay_unit }) {
  const range = pay_max && pay_max > pay_min ? `${money(pay_min)} to ${money(pay_max)}` : money(pay_min);
  return { amount: range, unit: pay_unit === "year" ? "a year" : "an hour" };
}

const HOURS_A_YEAR = 2080;
/** Compares hourly and yearly pay on the same scale. */
export const hourly = (amount, unit) => (unit === "year" ? amount / HOURS_A_YEAR : amount);

export function daysText(days) {
  const key = DAYS.filter((d) => days.includes(d.value)).map((d) => d.value).join();
  if (key === "mon,tue,wed,thu,fri") return "Weekdays";
  if (key === "sat,sun") return "Weekends";
  if (days.length === 7) return "Any day";
  return DAYS.filter((d) => days.includes(d.value)).map((d) => d.label).join(", ");
}

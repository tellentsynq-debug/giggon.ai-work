import { CATEGORIES, DAYS, EXPERIENCE, SHIFTS, TYPES } from "@/lib/options";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const text = (form, name, max = 200) => String(form.get(name) ?? "").trim().slice(0, max);
const pick = (list, value) => (list.some((item) => item.value === value) ? value : "");
const list = (value, max = 12) =>
  [...new Set(value.split(/[,\n]/).map((s) => s.trim().slice(0, 60)).filter(Boolean))].slice(0, max);
const days = (form) => DAYS.map((d) => d.value).filter((d) => form.getAll("days").includes(d));
const amount = (value) => {
  const n = Number(value.replace(/[$,\s]/g, ""));
  return value && Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};

/** Only paths on this site, so a crafted link can't send people elsewhere after sign in. */
export const safePath = (value) => (/^\/(?![/\\])[^\\\s]*$/.test(value ?? "") ? value : "");

export function readAccount(form) {
  const values = {
    role: form.get("role") === "employer" ? "employer" : "worker",
    name: text(form, "name", 80),
    company: text(form, "company", 100),
    email: text(form, "email", 254).toLowerCase(),
    password: String(form.get("password") ?? ""),
  };
  const errors = {};
  if (!values.name) errors.name = "Enter your name.";
  if (values.role === "employer" && !values.company) errors.company = "Enter your company’s name.";
  if (!EMAIL.test(values.email)) errors.email = "Enter an email address like name@example.ca.";
  if (values.password.length < 10) errors.password = "Use at least 10 characters.";
  else if (values.password.length > 200) errors.password = "Use 200 characters or fewer.";
  return { values, errors };
}

export function readProfile(form) {
  const pay = text(form, "min_pay", 12);
  const values = {
    name: text(form, "name", 80),
    headline: text(form, "headline", 120),
    city: text(form, "city", 80),
    phone: text(form, "phone", 30),
    bio: text(form, "bio", 1000),
    category: pick(CATEGORIES, form.get("category")),
    experience: pick(EXPERIENCE, form.get("experience")),
    type: pick(TYPES, form.get("type")),
    min_pay: amount(pay),
    skills: list(text(form, "skills", 1000), 20),
    days: days(form),
    visible: form.get("visible") === "on",
  };
  const errors = {};
  if (!values.name) errors.name = "Enter your name.";
  if (pay && (values.min_pay === null || values.min_pay <= 0)) errors.min_pay = "Enter an amount, for example 22.";
  if (values.phone && !/^[+\d][\d\s().-]{6,}$/.test(values.phone)) errors.phone = "Enter a phone number, or leave this empty.";
  if (values.visible && (!values.category || !values.city)) {
    errors[values.category ? "city" : "category"] = "Employers search by this, so add it before you turn on being found.";
  }
  return { values, errors };
}

export function readJob(form) {
  const min = text(form, "pay_min", 12);
  const max = text(form, "pay_max", 12);
  const values = {
    title: text(form, "title", 100),
    category: pick(CATEGORIES, form.get("category")),
    city: text(form, "city", 80),
    type: pick(TYPES, form.get("type")),
    experience: pick(EXPERIENCE, form.get("experience")),
    pay_min: amount(min),
    pay_max: amount(max),
    pay_unit: form.get("pay_unit") === "year" ? "year" : "hour",
    shift: pick(SHIFTS, form.get("shift")),
    days: days(form),
    schedule: text(form, "schedule", 120),
    spots: Number.parseInt(text(form, "spots", 4), 10),
    description: text(form, "description", 6000),
    must_haves: list(text(form, "must_haves", 1000)),
  };
  const errors = {};
  if (!values.title) errors.title = "Name the role.";
  if (!values.category) errors.category = "Choose a category.";
  if (!values.city) errors.city = "Enter the city.";
  if (!values.type) errors.type = "Choose a type.";
  if (!values.experience) errors.experience = "Choose a level.";
  if (!values.pay_min || values.pay_min <= 0) errors.pay_min = "Enter the pay. Every post shows it.";
  else if (values.pay_unit === "hour" && values.pay_min >= 1000) errors.pay_min = "That looks like a yearly amount. Switch to “a year”.";
  else if (values.pay_unit === "year" && values.pay_min < 1000) errors.pay_min = "That looks like an hourly amount. Switch to “an hour”.";
  if (max && (!values.pay_max || values.pay_max < values.pay_min)) errors.pay_max = "This has to be more than the first amount.";
  if (!(values.spots >= 1 && values.spots <= 500)) errors.spots = "Enter a number from 1 to 500.";
  if (values.description.length < 40) errors.description = "Describe the work in a sentence or two (40 characters or more).";
  return { values, errors };
}

export function readCompany(form) {
  const values = {
    name: text(form, "name", 100),
    city: text(form, "city", 80),
    website: text(form, "website", 200),
    about: text(form, "about", 2000),
  };
  if (values.website && !/^https?:\/\//i.test(values.website)) values.website = `https://${values.website}`;
  const errors = {};
  if (!values.name) errors.name = "Enter your company’s name.";
  if (values.website && !URL.canParse(values.website)) errors.website = "Enter a web address like example.ca.";
  return { values, errors };
}

const RESUME_TYPES = [
  { ext: ".pdf", mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] },
  { ext: ".docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: [0x50, 0x4b, 0x03, 0x04] },
  { ext: ".doc", mime: "application/msword", magic: [0xd0, 0xcf, 0x11, 0xe0] },
];
export const RESUME_LIMIT = 5 * 1024 * 1024;

/** Checks the file's first bytes, not just its name. */
export async function readResume(file) {
  if (!file || typeof file === "string" || !file.size) return { error: "Choose a file first." };
  if (file.size > RESUME_LIMIT) return { error: "That file is over 5 MB. Save a smaller copy and try again." };
  const kind = RESUME_TYPES.find((t) => file.name.toLowerCase().endsWith(t.ext));
  const data = Buffer.from(await file.arrayBuffer());
  if (!kind || !kind.magic.every((byte, i) => data[i] === byte)) return { error: "Use a PDF or Word file." };
  const name = file.name.replace(/[^\p{L}\p{N} ._()-]/gu, "").slice(-100);
  return { name, mime: kind.mime, size: file.size, data };
}

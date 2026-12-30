import "server-only";
import { all, get } from "@/lib/db";
import { askFromProfile, dropFromAsk, matchJob, matchPerson, parseAsk } from "@/lib/agent";
import { AGENT_IDS, agentBonus } from "@/lib/agents";
import { CATEGORIES, EXPERIENCE, SHIFTS, TYPES, hourly } from "@/lib/options";

const JOB = `SELECT j.*, c.name AS company,
  (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'hired') AS hired
  FROM jobs j JOIN companies c ON c.user_id = j.employer_id`;

const toJob = (row) => row && { ...row, days: JSON.parse(row.days), must_haves: JSON.parse(row.must_haves) };
const toProfile = (row) =>
  row && { ...row, skills: JSON.parse(row.skills), days: JSON.parse(row.days), visible: Boolean(row.visible) };

export const openJobs = () => all(`${JOB} WHERE j.status = 'open' ORDER BY j.created_at DESC LIMIT 2000`).map(toJob);
export const getJob = (id) => toJob(get(`${JOB} WHERE j.id = ?`, Number(id) || 0));
export const jobCities = () => all("SELECT DISTINCT city FROM jobs WHERE status = 'open' ORDER BY city").map((r) => r.city);
export const countOpenJobs = () => get("SELECT COUNT(*) AS n FROM jobs WHERE status = 'open'").n;

const one = (value) => (Array.isArray(value) ? value[0] : value) ?? "";
const pick = (list, value) => (list.some((item) => item.value === value) ? value : "");
export const SORTS = ["best", "newest", "pay"];

/** Turns URL parameters into clean search settings. Anything unknown is dropped. */
export function readSearch(raw) {
  const pay = Number(one(raw.pay));
  return {
    q: String(one(raw.q)).trim().slice(0, 300),
    skip: String(one(raw.skip)).split(",").filter(Boolean).slice(0, 20),
    category: pick(CATEGORIES, one(raw.category)),
    city: String(one(raw.city)).slice(0, 80),
    type: pick(TYPES, one(raw.type)),
    experience: pick(EXPERIENCE, one(raw.experience)),
    shift: pick(SHIFTS, one(raw.shift)),
    pay: pay > 0 && pay < 1000 ? pay : 0,
    sort: SORTS.includes(one(raw.sort)) ? one(raw.sort) : "best",
    agent: AGENT_IDS.includes(one(raw.agent)) ? one(raw.agent) : "giggy",
  };
}

/** Filters are strict. The sentence is what the agent weighs, so near misses come back separately. */
export function searchJobs(search) {
  const cities = jobCities();
  const full = parseAsk(search.q, cities);
  const ask = dropFromAsk(full, search.skip);
  const pool = openJobs().filter(
    (job) =>
      (!search.category || job.category === search.category) &&
      (!search.city || job.city === search.city) &&
      (!search.type || job.type === search.type) &&
      (!search.experience || job.experience === search.experience) &&
      (!search.shift || job.shift === search.shift) &&
      (!search.pay || hourly(job.pay_max || job.pay_min, job.pay_unit) >= search.pay),
  );
  const ranked = pool.map((job) => ({ job, match: matchJob(job, ask) })).filter((r) => r.match);
  const order = {
    // Fit comes first. The agent in charge then leans toward what it cares about: pay, or the next shift.
    best: (a, b) => b.match.score + agentBonus(search.agent, b.job) - (a.match.score + agentBonus(search.agent, a.job)),
    newest: () => 0,
    pay: (a, b) => hourly(b.job.pay_max || b.job.pay_min, b.job.pay_unit) - hourly(a.job.pay_max || a.job.pay_min, a.job.pay_unit),
  }[search.sort];
  return {
    ask,
    cities,
    exact: ranked.filter((r) => r.match.misses.length === 0).sort(order),
    near: ranked.filter((r) => r.match.misses.length === 1 && r.match.hits.length > 0).sort(order).slice(0, 12),
  };
}

/* Workers */

export const getProfile = (userId) => toProfile(get("SELECT * FROM profiles WHERE user_id = ?", userId));
export const listResumes = (userId) =>
  all("SELECT id, name, size, created_at FROM resumes WHERE user_id = ? ORDER BY created_at DESC", userId);
export const savedIds = (userId) => all("SELECT job_id FROM saved_jobs WHERE user_id = ?", userId).map((r) => r.job_id);
export const savedJobs = (userId) =>
  all(`${JOB} JOIN saved_jobs s ON s.job_id = j.id WHERE s.user_id = ? ORDER BY s.created_at DESC`, userId).map(toJob);

/** How ready a profile is, and the next thing worth adding. */
export function profileProgress(profile, resumes) {
  const steps = [
    [profile.category, "the kind of work you want"],
    [profile.city, "your city"],
    [profile.min_pay, "the least you’d work for"],
    [profile.days.length, "the days you’re free"],
    [profile.skills.length, "your skills and certificates"],
    [resumes.length, "a resume"],
  ];
  const missing = steps.filter(([done]) => !done).map(([, label]) => label);
  return { done: steps.length - missing.length, total: steps.length, next: missing[0] };
}

export function jobsForProfile(userId, profile, limit = 6) {
  const ask = askFromProfile(profile);
  const known = Boolean(ask.category || ask.city || ask.pay || ask.type || ask.experience || ask.days.length);
  if (!known) return { known, matches: [] };
  const seen = new Set(all("SELECT job_id FROM applications WHERE worker_id = ?", userId).map((r) => r.job_id));
  const matches = openJobs()
    .filter((job) => !seen.has(job.id))
    .map((job) => ({ job, match: matchJob(job, ask) }))
    .filter(({ match }) => match && match.hits.length > match.misses.length)
    .sort((a, b) => a.match.misses.length - b.match.misses.length || b.match.score - a.match.score);
  return { known, matches: matches.slice(0, limit) };
}

export const applicationFor = (workerId, jobId) =>
  get("SELECT id, status, created_at FROM applications WHERE worker_id = ? AND job_id = ?", workerId, jobId);

const withDetails = (applications) =>
  applications.map((a) => ({
    ...a,
    events: all("SELECT status, at FROM application_events WHERE application_id = ? ORDER BY id", a.id),
    entries: all("SELECT * FROM time_entries WHERE application_id = ? ORDER BY clock_in DESC", a.id),
  }));

export const listApplications = (workerId) =>
  withDetails(
    all(
      `SELECT a.id, a.status, a.created_at, a.job_id, j.title, j.city, j.pay_min, j.pay_max, j.pay_unit, j.status AS job_status, c.name AS company
       FROM applications a JOIN jobs j ON j.id = a.job_id JOIN companies c ON c.user_id = j.employer_id
       WHERE a.worker_id = ? ORDER BY a.created_at DESC`,
      workerId,
    ),
  );

export function listSearches(userId) {
  return all("SELECT * FROM searches WHERE user_id = ? ORDER BY created_at DESC", userId).map((s) => {
    const { exact } = searchJobs(readSearch(Object.fromEntries(new URLSearchParams(s.params))));
    return { ...s, total: exact.length, fresh: exact.filter(({ job }) => job.created_at > s.seen_at).length };
  });
}

/** Open jobs an employer asked this person to look at, until they apply. */
export const listInvites = (userId) =>
  all(
    `${JOB} JOIN invites i ON i.job_id = j.id WHERE i.worker_id = ? AND j.status = 'open'
     AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.job_id = j.id AND a.worker_id = i.worker_id) ORDER BY i.created_at DESC`,
    userId,
  ).map(toJob);

/* Employers */

export const getCompany = (userId) => get("SELECT * FROM companies WHERE user_id = ?", userId);

export const employerJobs = (userId) =>
  all(
    `SELECT j.*, c.name AS company,
       (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'hired') AS hired,
       (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status != 'withdrawn') AS applicants,
       (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'applied') AS waiting,
       (SELECT COUNT(*) FROM time_entries t JOIN applications a ON a.id = t.application_id WHERE a.job_id = j.id AND t.status = 'submitted') AS hours_waiting
     FROM jobs j JOIN companies c ON c.user_id = j.employer_id WHERE j.employer_id = ? ORDER BY j.status = 'closed', j.created_at DESC`,
    userId,
  ).map(toJob);

export function ownJob(userId, id) {
  const job = getJob(id);
  return job?.employer_id === userId ? job : null;
}

/** Contact details and resumes belong to the application, so withdrawing takes them back. */
export function applicantsFor(job) {
  const rows = all(
    `SELECT a.id, a.status, a.note, a.created_at, a.resume_id, r.name AS resume_name, u.name, u.email, p.*
     FROM applications a JOIN users u ON u.id = a.worker_id JOIN profiles p ON p.user_id = u.id
     LEFT JOIN resumes r ON r.id = a.resume_id
     WHERE a.job_id = ? AND a.status != 'withdrawn'`,
    job.id,
  ).map(toProfile);
  return withDetails(rows)
    .map((person) => ({ ...person, match: matchPerson(job, person) }))
    .sort((a, b) => b.match.score - a.match.score);
}

/** People who switched on "let employers find me". No surname, contact details or resume. */
export function findCandidates({ category = "", city = "", skill = "", job = null }) {
  const term = skill.trim().toLowerCase();
  const invited = new Set(job ? all("SELECT worker_id FROM invites WHERE job_id = ?", job.id).map((r) => r.worker_id) : []);
  const applied = new Set(job ? all("SELECT worker_id FROM applications WHERE job_id = ?", job.id).map((r) => r.worker_id) : []);
  return all("SELECT p.*, u.name FROM profiles p JOIN users u ON u.id = p.user_id WHERE p.visible = 1 LIMIT 2000")
    .map(toProfile)
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (!city || p.city.toLowerCase() === city.toLowerCase()) &&
        (!term || [p.headline, p.bio, ...p.skills].some((t) => t.toLowerCase().includes(term))),
    )
    .map(({ user_id, name, headline, city: home, bio, category: field, experience, type, skills, days, min_pay }) => {
      const [first, ...rest] = name.trim().split(/\s+/);
      const person = { id: user_id, headline, city: home, bio, category: field, experience, type, skills, days, min_pay };
      return {
        ...person,
        name: rest.length ? `${first} ${rest.at(-1)[0].toUpperCase()}.` : first,
        match: job && matchPerson(job, person),
        invited: invited.has(user_id),
        applied: applied.has(user_id),
      };
    })
    .sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0))
    .slice(0, 60);
}



"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { get, now, run, transaction } from "@/lib/db";
import { ownJob } from "@/lib/data";
import { readCompany, readJob } from "@/lib/validate";

const idFrom = (form, name = "id") => Number(form.get(name)) || 0;
const FIELDS = ["title", "category", "city", "type", "experience", "pay_min", "pay_max", "pay_unit", "shift", "days", "schedule", "spots", "description", "must_haves"];

export async function saveJob(_, form) {
  const user = await requireUser("employer");
  const { values, errors } = readJob(form);
  if (Object.keys(errors).length) return { errors };
  const row = FIELDS.map((f) => (Array.isArray(values[f]) ? JSON.stringify(values[f]) : values[f]));
  const at = now();
  let id = idFrom(form);
  if (id) {
    if (!ownJob(user.id, id)) return { message: "We couldn’t find that job in your account." };
    run(`UPDATE jobs SET ${FIELDS.map((f) => `${f} = ?`).join(", ")}, updated_at = ? WHERE id = ?`, ...row, at, id);
  } else {
    id = Number(
      run(
        `INSERT INTO jobs (employer_id, ${FIELDS.join(", ")}, created_at, updated_at) VALUES (?, ${FIELDS.map(() => "?").join(", ")}, ?, ?)`,
        user.id, ...row, at, at,
      ).lastInsertRowid,
    );
  }
  revalidatePath("/", "layout");
  redirect(`/employer/jobs/${id}`);
}

export async function setJobStatus(_, form) {
  const user = await requireUser("employer");
  const status = form.get("status") === "open" ? "open" : "closed";
  run("UPDATE jobs SET status = ?, updated_at = ? WHERE id = ? AND employer_id = ?", status, now(), idFrom(form), user.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Only for posts nobody applied to. Anything with applications is closed instead, so people keep their history. */
export async function deleteJob(_, form) {
  const user = await requireUser("employer");
  const job = ownJob(user.id, idFrom(form));
  if (!job) return { message: "We couldn’t find that job in your account." };
  if (get("SELECT 1 AS found FROM applications WHERE job_id = ?", job.id)) return { message: "People have applied, so this job can be closed but not deleted." };
  run("DELETE FROM jobs WHERE id = ?", job.id);
  revalidatePath("/", "layout");
  redirect("/employer");
}

export async function setApplicationStatus(_, form) {
  const user = await requireUser("employer");
  const id = idFrom(form);
  const status = String(form.get("status"));
  if (!["reviewing", "interview", "hired", "declined"].includes(status)) return { message: "Choose a status from the list." };
  const app = get(
    `SELECT a.status, a.job_id, j.spots FROM applications a JOIN jobs j ON j.id = a.job_id WHERE a.id = ? AND j.employer_id = ?`,
    id, user.id,
  );
  if (!app || app.status === "withdrawn") return { message: "This person has withdrawn." };
  if (app.status === status) return { ok: true };
  if (status === "hired" && get("SELECT COUNT(*) AS n FROM applications WHERE job_id = ? AND status = 'hired'", app.job_id).n >= app.spots) {
    return { message: "Every spot is filled. Add spots to the job to hire more people." };
  }
  if (app.status === "hired" && get("SELECT 1 AS found FROM time_entries WHERE application_id = ? AND status = 'running'", id)) {
    return { message: "They’re clocked in right now. Wait until they clock out." };
  }
  transaction(() => {
    run("UPDATE applications SET status = ? WHERE id = ?", status, id);
    run("INSERT INTO application_events (application_id, status, at) VALUES (?, ?, ?)", id, status, now());
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

const ownEntry = (userId, id) =>
  get(
    `SELECT t.* FROM time_entries t JOIN applications a ON a.id = t.application_id JOIN jobs j ON j.id = a.job_id WHERE t.id = ? AND j.employer_id = ?`,
    id, userId,
  );

export async function approveHours(_, form) {
  const user = await requireUser("employer");
  const entry = ownEntry(user.id, idFrom(form));
  if (entry?.status !== "submitted") return { message: "These hours were already handled." };
  const typed = String(form.get("hours") ?? "").trim();
  let minutes = entry.minutes;
  // Only recalculate when the number was changed, so rounding for display never shaves minutes.
  if (typed !== (entry.minutes / 60).toFixed(2)) {
    const hours = Number(typed);
    if (!(hours > 0 && hours <= 24)) return { errors: { hours: "Enter hours between 0 and 24." } };
    minutes = Math.round(hours * 60);
  }
  run("UPDATE time_entries SET minutes = ?, status = 'approved' WHERE id = ?", minutes, entry.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function markPaid(_, form) {
  const user = await requireUser("employer");
  const entry = ownEntry(user.id, idFrom(form));
  if (entry?.status !== "approved") return { message: "Approve these hours first." };
  run("UPDATE time_entries SET status = 'paid' WHERE id = ?", entry.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Only people who chose to be found can be invited, and only to the employer's own open jobs. */
export async function inviteCandidate(_, form) {
  const user = await requireUser("employer");
  const job = ownJob(user.id, idFrom(form, "job"));
  if (job?.status !== "open") return { message: "Choose one of your open jobs first." };
  const person = get("SELECT user_id FROM profiles WHERE user_id = ? AND visible = 1", idFrom(form, "worker"));
  if (!person) return { message: "This person is no longer looking." };
  run("INSERT OR IGNORE INTO invites (job_id, worker_id, created_at) VALUES (?, ?, ?)", job.id, person.user_id, now());
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveCompany(_, form) {
  const user = await requireUser("employer");
  const { values: v, errors } = readCompany(form);
  if (Object.keys(errors).length) return { errors };
  run("UPDATE companies SET name = ?, city = ?, website = ?, about = ? WHERE user_id = ?", v.name, v.city, v.website, v.about, user.id);
  revalidatePath("/", "layout");
  return { ok: true, message: "Company details saved." };
}

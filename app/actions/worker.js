"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { get, now, run, transaction } from "@/lib/db";
import { getJob, readSearch } from "@/lib/data";
import { describeAsk, dropFromAsk, parseAsk } from "@/lib/agent";
import { CATEGORIES, EXPERIENCE, SHIFTS, TYPES, labelOf, money } from "@/lib/options";
import { readProfile, readResume } from "@/lib/validate";

const idFrom = (form, name = "id") => Number(form.get(name)) || 0;

function addResume(userId, resume) {
  return Number(
    run(
      "INSERT INTO resumes (user_id, name, mime, size, data, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      userId, resume.name, resume.mime, resume.size, resume.data, now(),
    ).lastInsertRowid,
  );
}
const resumeCount = (userId) => get("SELECT COUNT(*) AS n FROM resumes WHERE user_id = ?", userId).n;
const MAX_RESUMES = 5;

export async function applyToJob(_, form) {
  const jobId = idFrom(form, "job");
  const user = await requireUser("worker", `/jobs/${jobId}`);
  const job = getJob(jobId);
  if (!job || job.status !== "open") return { message: "This job has closed, so it can’t take new applications." };

  const existing = get("SELECT id, status FROM applications WHERE job_id = ? AND worker_id = ?", jobId, user.id);
  if (existing && existing.status !== "withdrawn") return { message: "You’ve already applied to this job." };

  const choice = String(form.get("resume") ?? "none");
  let resumeId = null;
  let upload = null;
  if (choice === "new") {
    if (resumeCount(user.id) >= MAX_RESUMES) return { errors: { file: `You can keep ${MAX_RESUMES} resumes. Remove one from your profile first.` } };
    upload = await readResume(form.get("file"));
    if (upload.error) return { errors: { file: upload.error } };
  } else if (choice !== "none") {
    resumeId = get("SELECT id FROM resumes WHERE id = ? AND user_id = ?", Number(choice) || 0, user.id)?.id ?? null;
    if (!resumeId) return { message: "That resume is no longer in your profile. Choose another." };
  }
  const note = String(form.get("note") ?? "").trim().slice(0, 1500);

  transaction(() => {
    if (upload) resumeId = addResume(user.id, upload);
    const at = now();
    const id = existing
      ? (run("UPDATE applications SET status = 'applied', note = ?, resume_id = ?, created_at = ? WHERE id = ?", note, resumeId, at, existing.id), existing.id)
      : run("INSERT INTO applications (job_id, worker_id, resume_id, note, created_at) VALUES (?, ?, ?, ?, ?)", jobId, user.id, resumeId, note, at).lastInsertRowid;
    run("INSERT INTO application_events (application_id, status, at) VALUES (?, 'applied', ?)", id, at);
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function withdraw(_, form) {
  const user = await requireUser("worker");
  const id = idFrom(form);
  const changed = run(
    "UPDATE applications SET status = 'withdrawn' WHERE id = ? AND worker_id = ? AND status IN ('applied','reviewing','interview')",
    id, user.id,
  ).changes;
  if (changed) run("INSERT INTO application_events (application_id, status, at) VALUES (?, 'withdrawn', ?)", id, now());
  revalidatePath("/", "layout");
  return changed ? { ok: true } : { message: "This application can’t be withdrawn any more." };
}

export async function toggleSaved(_, form) {
  const jobId = idFrom(form, "job");
  const user = await requireUser("worker", `/jobs/${jobId}`);
  if (!run("DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?", user.id, jobId).changes && getJob(jobId)) {
    run("INSERT INTO saved_jobs (user_id, job_id, created_at) VALUES (?, ?, ?)", user.id, jobId, now());
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveProfile(_, form) {
  const user = await requireUser("worker");
  const { values: v, errors } = readProfile(form);
  if (Object.keys(errors).length) return { errors };
  transaction(() => {
    run("UPDATE users SET name = ? WHERE id = ?", v.name, user.id);
    run(
      `UPDATE profiles SET headline = ?, city = ?, phone = ?, bio = ?, category = ?, experience = ?, type = ?, min_pay = ?,
       skills = ?, days = ?, visible = ? WHERE user_id = ?`,
      v.headline, v.city, v.phone, v.bio, v.category, v.experience, v.type, v.min_pay,
      JSON.stringify(v.skills), JSON.stringify(v.days), v.visible ? 1 : 0, user.id,
    );
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved. Your matches are up to date." };
}

export async function uploadResume(_, form) {
  const user = await requireUser("worker");
  if (resumeCount(user.id) >= MAX_RESUMES) return { errors: { file: `You can keep ${MAX_RESUMES} resumes. Remove one first.` } };
  const resume = await readResume(form.get("file"));
  if (resume.error) return { errors: { file: resume.error } };
  addResume(user.id, resume);
  revalidatePath("/", "layout");
  return { ok: true, message: `Added ${resume.name}.` };
}

export async function deleteResume(_, form) {
  const user = await requireUser("worker");
  run("DELETE FROM resumes WHERE id = ? AND user_id = ?", idFrom(form), user.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** The agent keeps a search and reports what's new since the person last looked. */
export async function watchSearch(_, form) {
  const params = String(form.get("params") ?? "").slice(0, 600);
  const user = await requireUser("worker", `/jobs?${params}`);
  const s = readSearch(Object.fromEntries(new URLSearchParams(params)));
  const label =
    [
      ...describeAsk(dropFromAsk(parseAsk(s.q), s.skip)).map((c) => c.text),
      labelOf(CATEGORIES, s.category), s.city, labelOf(TYPES, s.type), labelOf(EXPERIENCE, s.experience), labelOf(SHIFTS, s.shift),
      s.pay ? `${money(s.pay)} or more an hour` : "",
    ].filter(Boolean).join(", ") || "Every open job";
  if (get("SELECT COUNT(*) AS n FROM searches WHERE user_id = ?", user.id).n >= 10) return { message: "Your agent can watch 10 searches. Remove one first." };
  run("INSERT OR IGNORE INTO searches (user_id, params, label, seen_at, created_at) VALUES (?, ?, ?, ?, ?)", user.id, params, label, now(), now());
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function openSearch(form) {
  const user = await requireUser("worker");
  const search = get("SELECT * FROM searches WHERE id = ? AND user_id = ?", idFrom(form), user.id);
  if (!search) redirect("/dashboard");
  run("UPDATE searches SET seen_at = ? WHERE id = ?", now(), search.id);
  revalidatePath("/", "layout");
  redirect(`/jobs?${search.params}`);
}

export async function forgetSearch(_, form) {
  const user = await requireUser("worker");
  run("DELETE FROM searches WHERE id = ? AND user_id = ?", idFrom(form), user.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function clockIn(_, form) {
  const user = await requireUser("worker");
  const app = get(
    `SELECT a.id, j.pay_min, j.pay_unit FROM applications a JOIN jobs j ON j.id = a.job_id WHERE a.id = ? AND a.worker_id = ? AND a.status = 'hired'`,
    idFrom(form), user.id,
  );
  if (!app) return { message: "You can clock in once you’re hired." };
  const running = get(
    "SELECT t.id FROM time_entries t JOIN applications a ON a.id = t.application_id WHERE a.worker_id = ? AND t.status = 'running'",
    user.id,
  );
  if (running) return { message: "You’re already clocked in. Clock out first." };
  run("INSERT INTO time_entries (application_id, clock_in, rate) VALUES (?, ?, ?)", app.id, now(), app.pay_unit === "hour" ? app.pay_min : null);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function clockOut(_, form) {
  const user = await requireUser("worker");
  const entry = get(
    `SELECT t.id, t.clock_in FROM time_entries t JOIN applications a ON a.id = t.application_id
     WHERE t.id = ? AND a.worker_id = ? AND t.status = 'running'`,
    idFrom(form), user.id,
  );
  if (!entry) return { message: "You’re not clocked in." };
  const out = now();
  const minutes = Math.max(1, Math.round((Date.parse(out) - Date.parse(entry.clock_in)) / 60e3));
  run("UPDATE time_entries SET clock_out = ?, minutes = ?, status = 'submitted' WHERE id = ?", out, minutes, entry.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

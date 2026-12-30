"use server";

import { redirect } from "next/navigation";
import { checkPassword, clearAttempts, endSession, hashPassword, homeFor, recordAttempt, startSession, tooManyAttempts } from "@/lib/auth";
import { get, now, run, transaction } from "@/lib/db";
import { readAccount, safePath } from "@/lib/validate";

export async function signUp(_, form) {
  const { values, errors } = readAccount(form);
  if (Object.keys(errors).length) return { errors };
  const taken = { errors: { email: "There’s already an account with this email. Sign in instead." } };
  if (get("SELECT id FROM users WHERE email = ?", values.email)) return taken;

  const password = await hashPassword(values.password);
  let id;
  try {
    id = transaction(() => {
      const user = run(
        "INSERT INTO users (role, name, email, password, created_at) VALUES (?, ?, ?, ?, ?)",
        values.role, values.name, values.email, password, now(),
      ).lastInsertRowid;
      if (values.role === "employer") run("INSERT INTO companies (user_id, name) VALUES (?, ?)", user, values.company);
      else run("INSERT INTO profiles (user_id) VALUES (?)", user);
      return Number(user);
    });
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) return taken;
    throw error;
  }
  await startSession(id);
  redirect(safePath(form.get("next")) || (values.role === "employer" ? "/employer" : "/dashboard/profile?welcome=1"));
}

export async function signIn(_, form) {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { message: "Enter your email and password." };
  if (tooManyAttempts(email)) return { message: "Too many tries. Wait 15 minutes, then try again." };
  recordAttempt(email);

  const user = get("SELECT id, role, password FROM users WHERE email = ?", email);
  if (!(await checkPassword(password, user?.password))) {
    return { message: "That email and password don’t match an account." };
  }
  clearAttempts(email);
  await startSession(user.id);
  redirect(safePath(form.get("next")) || homeFor(user.role));
}

export async function signOut() {
  await endSession();
  redirect("/");
}

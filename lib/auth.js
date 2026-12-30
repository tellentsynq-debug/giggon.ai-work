import "server-only";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { get, run } from "@/lib/db";

const scrypt = promisify(scryptCallback);
const COOKIE = "giggy_session";
const DAYS = 30;
const digest = (token) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

/** Always does the full work, so a missing account takes as long as a wrong password. */
export async function checkPassword(password, stored) {
  const [salt, key] = (stored || `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const found = await scrypt(password, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(found, Buffer.from(key, "hex")) && Boolean(stored);
}

export async function startSession(userId) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  run("DELETE FROM sessions WHERE expires_at < ?", new Date().toISOString());
  run("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", digest(token), userId, expires.toISOString());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) run("DELETE FROM sessions WHERE token = ?", digest(token));
  jar.delete(COOKIE);
}

export const currentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return get(
    `SELECT u.id, u.role, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > ?`,
    digest(token),
    new Date().toISOString(),
  );
});

export const homeFor = (role) => (role === "employer" ? "/employer" : "/dashboard");

/** Every private page and every action goes through here. */
export async function requireUser(role, next) {
  const user = await currentUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  if (role && user.role !== role) redirect(`${homeFor(user.role)}?other=1`);
  return user;
}

const WINDOW = 15 * 60e3;
export function tooManyAttempts(key, limit = 8) {
  run("DELETE FROM login_attempts WHERE at < ?", Date.now() - WINDOW);
  return get("SELECT COUNT(*) AS n FROM login_attempts WHERE key = ?", key).n >= limit;
}
export const recordAttempt = (key) => run("INSERT INTO login_attempts (key, at) VALUES (?, ?)", key, Date.now());
export const clearAttempts = (key) => run("DELETE FROM login_attempts WHERE key = ?", key);

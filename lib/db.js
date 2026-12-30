import "server-only";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, role TEXT NOT NULL CHECK (role IN ('worker','employer')),
  name TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS login_attempts (key TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS login_attempts_key ON login_attempts(key, at);
CREATE TABLE IF NOT EXISTS profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', bio TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '', experience TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT '', min_pay REAL,
  skills TEXT NOT NULL DEFAULT '[]', days TEXT NOT NULL DEFAULT '[]', visible INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS companies (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS resumes (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, data BLOB NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY, employer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, category TEXT NOT NULL, city TEXT NOT NULL,
  type TEXT NOT NULL, experience TEXT NOT NULL, pay_min REAL NOT NULL, pay_max REAL, pay_unit TEXT NOT NULL DEFAULT 'hour',
  shift TEXT NOT NULL DEFAULT '', days TEXT NOT NULL DEFAULT '[]', schedule TEXT NOT NULL DEFAULT '', spots INTEGER NOT NULL DEFAULT 1,
  description TEXT NOT NULL, must_haves TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS jobs_open ON jobs(status, created_at);
CREATE INDEX IF NOT EXISTS jobs_employer ON jobs(employer_id);
CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  worker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id INTEGER REFERENCES resumes(id) ON DELETE SET NULL, note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied','reviewing','interview','hired','declined','withdrawn')),
  created_at TEXT NOT NULL, UNIQUE (job_id, worker_id)
);
CREATE INDEX IF NOT EXISTS applications_worker ON applications(worker_id);
CREATE TABLE IF NOT EXISTS application_events (
  id INTEGER PRIMARY KEY, application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE, status TEXT NOT NULL, at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS application_events_app ON application_events(application_id);
CREATE TABLE IF NOT EXISTS saved_jobs (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL, PRIMARY KEY (user_id, job_id)
);
CREATE TABLE IF NOT EXISTS searches (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  params TEXT NOT NULL, label TEXT NOT NULL, seen_at TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE (user_id, params)
);
CREATE TABLE IF NOT EXISTS time_entries (
  id INTEGER PRIMARY KEY, application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  clock_in TEXT NOT NULL, clock_out TEXT, minutes INTEGER, rate REAL,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running','submitted','approved','paid'))
);
CREATE TABLE IF NOT EXISTS invites (
  job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE, worker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL, PRIMARY KEY (job_id, worker_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_running_clock ON time_entries(application_id) WHERE status = 'running';
`;

function open() {
  const file = resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH || "data/app.db");
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  return db;
}

/** One connection per process, kept across dev reloads. Opened on first use so builds never touch it. */
const connection = () => (globalThis.__giggyDb ??= open());

export const all = (sql, ...args) => connection().prepare(sql).all(...args).map((row) => ({ ...row }));
export const get = (sql, ...args) => {
  const row = connection().prepare(sql).get(...args);
  return row ? { ...row } : null;
};
export const run = (sql, ...args) => connection().prepare(sql).run(...args);

export function transaction(work) {
  const db = connection();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export const now = () => new Date().toISOString();

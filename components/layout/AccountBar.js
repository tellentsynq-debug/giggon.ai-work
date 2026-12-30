"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { signOut } from "@/app/actions/auth";

const LINKS = {
  guest: [
    { label: "Find work", href: "/jobs" },
    { label: "Post a job", href: "/employer/jobs/new" },
    { label: "Sign in", href: "/login" },
    { label: "Create account", href: "/signup" },
  ],
  worker: [
    { label: "Find work", href: "/jobs" },
    { label: "My work", href: "/dashboard" },
    { label: "Profile and resume", href: "/dashboard/profile" },
  ],
  employer: [
    { label: "Hiring", href: "/employer" },
    { label: "Post a job", href: "/employer/jobs/new" },
    { label: "Find people", href: "/employer/candidates" },
    { label: "Company", href: "/employer/company" },
    { label: "All jobs", href: "/jobs" },
  ],
};

/** Links for searching and hiring. It sits under the site's navbar on every page but the home page. */
export default function AccountBar({ role }) {
  const pathname = usePathname();
  if (pathname === "/") return null;
  const itemClass = "relative flex h-12 shrink-0 items-center whitespace-nowrap px-3 text-[15px] font-medium";
  return (
    <nav aria-label="Your account" className="border-b border-line bg-surface">
      <div className="shell">
        <div className="-mx-3 flex overflow-x-auto [scrollbar-width:none]">
          {LINKS[role ?? "guest"].map((item) => {
            const here = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} aria-current={here ? "page" : undefined} className={`${itemClass} ${here ? "" : "text-muted transition-colors hover:text-ink"}`}>
                {item.label}
                {here && <motion.span layoutId="here" className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-ink" />}
              </Link>
            );
          })}
          {role && (
            <form action={signOut} className="ml-auto shrink-0">
              <button type="submit" className={`${itemClass} text-muted transition-colors hover:text-ink`}>
                Sign out
              </button>
            </form>
          )}
        </div>
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ActionForm, Field, FormMessage, Submit } from "@/components/ui/Form";
import Segmented from "@/components/ui/Segmented";
import { signIn, signUp } from "@/app/actions/auth";

const withNext = (path, next) => (next ? `${path}?next=${encodeURIComponent(next)}` : path);
const cardClass = "flex flex-col gap-6 rounded-stage border border-line bg-surface p-5 shadow-lift sm:p-8";

export function SignUpForm({ role: initial, next }) {
  const [role, setRole] = useState(initial);
  return (
    <ActionForm action={signUp} className={cardClass}>
      <Segmented
        label="I’m here to"
        options={[
          { value: "worker", label: "I want work" },
          { value: "employer", label: "I’m hiring" },
        ]}
        value={role}
        onChange={setRole}
      />
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="next" value={next} />
      <Field name="name" label="Your name" autoComplete="name" required />
      <AnimatePresence initial={false}>
        {role === "employer" && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="-m-1 overflow-hidden p-1">
            <Field name="company" label="Company name" autoComplete="organization" required />
          </motion.div>
        )}
      </AnimatePresence>
      <Field name="email" type="email" label="Email" autoComplete="email" required />
      <Field name="password" type="password" label="Password" hint="At least 10 characters." autoComplete="new-password" required />
      <div className="flex flex-col gap-3">
        <Submit busy="Creating your account…">Create account</Submit>
        <FormMessage />
      </div>
      <p className="text-[15px]">
        Already have an account?{" "}
        <Link href={withNext("/login", next)} className="font-semibold underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </ActionForm>
  );
}

export function SignInForm({ next }) {
  return (
    <ActionForm action={signIn} className={cardClass}>
      <input type="hidden" name="next" value={next} />
      <Field name="email" type="email" label="Email" autoComplete="email" required />
      <Field name="password" type="password" label="Password" autoComplete="current-password" required />
      <div className="flex flex-col gap-3">
        <Submit busy="Signing in…">Sign in</Submit>
        <FormMessage />
      </div>
      <p className="text-[15px]">
        New here?{" "}
        <Link href={withNext("/signup", next)} className="font-semibold underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </ActionForm>
  );
}

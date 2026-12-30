"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ActionForm, Chips, Field, FormMessage, Submit } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
import { applyToJob } from "@/app/actions/worker";

/** Applying punches the card: the form gives way to a stamped one. */
export default function ApplyForm({ jobId, title, resumes, applied }) {
  const [choice, setChoice] = useState(resumes[0] ? String(resumes[0].id) : "new");
  return (
    <AnimatePresence mode="wait" initial={false}>
      {applied ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, y: -60, rotate: -6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 16 }}
        >
          <div role="status" className="punch-card flex flex-col items-start gap-3 px-6 pb-7 pt-5">
            <span aria-hidden="true" className="punch-holes w-[85%]" />
            <span className="flex size-36 items-center justify-center overflow-hidden rounded-full bg-white">
              <Image src="/agents/clokky/booked.webp" alt="" width={800} height={800} sizes="160px" className="size-36 max-w-none" />
            </span>
            <span className="animate-stamp rounded-md border-[3px] border-agent px-3 py-1 text-xl font-bold text-agent" style={{ animationDelay: "0.35s" }}>
              Applied
            </span>
            <p className="pt-1 text-[15px] leading-6">
              Your application for {title} is with the employer. Its status updates in your work.
            </p>
            <ButtonLink href="/dashboard" size="sm">
              See my applications
            </ButtonLink>
          </div>
        </motion.div>
      ) : (
        <motion.div key="form" exit={{ opacity: 0, y: 40, scale: 0.96 }} transition={{ duration: 0.25 }}>
          <ActionForm action={applyToJob} className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 shadow-lift sm:p-6">
            <h2 className="display text-[1.875rem] leading-none">Apply</h2>
            <input type="hidden" name="job" value={jobId} />
            <Chips
              name="resume"
              legend="Resume"
              defaultValue={choice}
              onPick={setChoice}
              options={[
                ...resumes.map((r) => ({ value: String(r.id), label: r.name })),
                { value: "new", label: "Upload a new one" },
                { value: "none", label: "Apply without one" },
              ]}
            />
            {choice === "new" && <Field name="file" type="file" label="File" hint="PDF or Word, up to 5 MB." accept=".pdf,.doc,.docx" />}
            <Field name="note" label="Note to the employer" hint="Optional. Two or three sentences is plenty." rows={4} maxLength={1500} />
            <div className="flex flex-col gap-3">
              <Submit busy="Sending…">Send application</Submit>
              <FormMessage />
              <p className="text-sm leading-5 text-muted">The employer will see your name, email, phone number and profile.</p>
            </div>
          </ActionForm>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

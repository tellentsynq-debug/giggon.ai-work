"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Upload } from "lucide-react";
import { ActionButton, ActionForm, FieldMessage, FormMessage } from "@/components/ui/Form";
import { deleteResume, uploadResume } from "@/app/actions/worker";

const size = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** Drop a file or pick one. It uploads straight away. */
export default function Resumes({ resumes }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);
  return (
    <section aria-labelledby="resumes-title" className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
      <h2 id="resumes-title" className="text-lg font-semibold">
        Resumes
      </h2>
      <ul className="flex flex-col empty:hidden">
        <AnimatePresence initial={false}>
          {resumes.map((r) => (
            <motion.li
              key={r.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-b border-line"
            >
              <a href={`/api/resumes/${r.id}`} download className="flex min-h-12 items-center gap-3 pt-2 text-[15px] font-semibold">
                <FileText aria-hidden="true" className="size-5 shrink-0" />
                <span className="min-w-0 truncate underline-offset-4 hover:underline">{r.name}</span>
                <span className="ml-auto shrink-0 text-sm font-normal text-muted">{size(r.size)}</span>
              </a>
              <ActionButton
                action={deleteResume}
                fields={{ id: r.id }}
                confirm="Yes, remove it"
                className="-ml-4"
                formClassName="pb-1"
                aria-label={`Remove ${r.name}`}
              >
                Remove
              </ActionButton>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <ActionForm action={uploadResume} onDone={() => (input.current.value = "")} className="flex flex-col gap-3">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            if (!e.dataTransfer.files.length) return;
            input.current.files = e.dataTransfer.files;
            input.current.form.requestSubmit();
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-control border-2 border-dashed px-4 py-7 text-center transition duration-200 focus-within:border-ink ${
            over ? "scale-[1.02] border-ink bg-card" : "border-line-strong hover:border-ink"
          }`}
        >
          <Upload aria-hidden="true" className="size-5" />
          <span className="text-[15px] font-semibold">Add a resume</span>
          <span className="text-sm text-muted">Drop it here or choose a file. PDF or Word, up to 5 MB.</span>
          <input ref={input} type="file" name="file" accept=".pdf,.doc,.docx" onChange={(e) => e.target.files.length && e.target.form.requestSubmit()} className="sr-only" />
        </label>
        <FieldMessage name="file" />
        <FormMessage />
      </ActionForm>
      <p className="text-sm leading-5 text-muted">Only you, and employers you send one to, can open these. Removing one takes it off your applications too.</p>
    </section>
  );
}

"use client";

import { useState } from "react";
import { motion } from "motion/react";
import AgentMark from "@/components/brand/AgentMark";
import { ActionForm, Chips, Field, FormMessage, Submit } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { SETTLE } from "@/components/motion/Motion";
import { CityList, Group } from "@/components/account/ProfileForm";
import { saveJob } from "@/app/actions/employer";
import { missingFromPost, parsePost } from "@/lib/agent";
import { CATEGORIES, DAYS, EXPERIENCE, SHIFTS, TYPES } from "@/lib/options";

const choose = { value: "", label: "Choose one" };

export function JobForm({ job, submit }) {
  return (
    <ActionForm action={saveJob} className="flex flex-col gap-10">
      <CityList />
      {job.id && <input type="hidden" name="id" value={job.id} />}
      <Group title="The role">
        <Field name="title" label="Job title" defaultValue={job.title} maxLength={100} required />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="category" label="Kind of work" defaultValue={job.category} options={[choose, ...CATEGORIES]} />
          <Field name="type" label="Employment type" defaultValue={job.type} options={[choose, ...TYPES]} />
          <Field name="experience" label="Experience" defaultValue={job.experience} options={[choose, ...EXPERIENCE]} />
          <Field name="spots" label="People needed" inputMode="numeric" defaultValue={job.spots ?? 1} />
        </div>
        <Field name="description" label="What they’ll do" hint="A few plain sentences. Say what a day looks like." rows={6} defaultValue={job.description} maxLength={6000} />
        <Field name="must_haves" label="Must-haves" hint="One on each line. Every applicant is checked against these, so keep it to what matters." rows={3} defaultValue={(job.must_haves ?? []).join("\n")} />
      </Group>
      <Group title="Pay">
        <div className="grid gap-6 sm:grid-cols-3">
          <Field name="pay_min" label="From" inputMode="decimal" defaultValue={job.pay_min ?? ""} />
          <Field name="pay_max" label="Up to (optional)" inputMode="decimal" defaultValue={job.pay_max ?? ""} />
          <Field
            name="pay_unit"
            label="Per"
            defaultValue={job.pay_unit ?? "hour"}
            options={[
              { value: "hour", label: "An hour" },
              { value: "year", label: "A year" },
            ]}
          />
        </div>
      </Group>
      <Group title="Where and when">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="city" label="City" hint="Where people will show up." list="cities" defaultValue={job.city} />
          <Field name="schedule" label="Hours" hint="For example: 2 to 10 pm." defaultValue={job.schedule} maxLength={120} />
        </div>
        <Chips name="days" multiple legend="Days" defaultValue={job.days ?? []} options={DAYS} />
        <Chips name="shift" legend="Time of day" defaultValue={job.shift ?? ""} options={[{ value: "", label: "Varies" }, ...SHIFTS]} />
      </Group>
      <div className="on-ink sticky bottom-4 z-10 flex w-fit max-w-full flex-wrap items-center gap-4 rounded-card bg-ink p-2.5 pr-5 text-white shadow-device has-[p:empty]:pr-2.5">
        <Submit size="sm" variant="inverse" busy="Saving…">
          {submit}
        </Submit>
        <FormMessage />
      </div>
    </ActionForm>
  );
}

/** Say it, and the form below fills itself in. */
export function PostComposer({ say, city }) {
  const [text, setText] = useState(say);
  const [round, setRound] = useState(0);
  const [draft, setDraft] = useState(() => (say ? parsePost(say) : null));
  const missing = draft && [...missingFromPost(draft), "what they’ll do"];
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          setDraft(parsePost(text));
          setRound(round + 1);
        }}
        className="mb-12 rounded-stage border border-agent-line bg-agent-wash p-5 sm:p-8"
      >
        <label htmlFor="say" className="flex items-center gap-2 text-lg font-semibold text-agent-deep">
          <AgentMark className="size-5" />
          Say who you need
        </label>
        <textarea
          id="say"
          rows={2}
          maxLength={500}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Two forklift operators in Brampton, Friday 2 to 10 pm, $26 an hour, must have a forklift certificate"
          className="mt-4 w-full rounded-control border border-line-strong bg-surface p-4 text-lg leading-7 placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-4">
          <Button type="submit" size="sm">
            {draft ? "Write it again" : "Write the draft"}
          </Button>
          <p role="status" className="text-[15px] leading-6">
            {draft ? `Drafted below. Still needs ${new Intl.ListFormat("en-CA").format(missing)}.` : "Or skip this and fill in the form yourself."}
          </p>
        </div>
      </form>
      <motion.div key={round} initial={round ? { opacity: 0, y: 50 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: SETTLE }}>
        <JobForm job={{ ...draft, city: draft?.city || city }} submit="Post this job" />
      </motion.div>
    </>
  );
}

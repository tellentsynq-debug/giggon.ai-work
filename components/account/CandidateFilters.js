"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Form";
import { CATEGORIES } from "@/lib/options";

export default function CandidateFilters({ filters, jobs }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <form
      action="/employer/candidates"
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams([...new FormData(event.currentTarget)].filter(([, v]) => v));
        startTransition(() => router.replace(`/employer/candidates?${params}`, { scroll: false }));
      }}
      className="grid items-end gap-5 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto]"
    >
      <Field name="job" label="For your job" defaultValue={filters.job} options={[{ value: "", label: jobs.length ? "Any" : "No open jobs yet" }, ...jobs]} />
      <Field name="category" label="Kind of work" defaultValue={filters.category} options={[{ value: "", label: "Any kind" }, ...CATEGORIES]} />
      <Field name="city" label="City" list="cities" defaultValue={filters.city} />
      <Field name="skill" label="Skill" defaultValue={filters.skill} />
      <Button type="submit" className="min-h-13">
        {pending ? "Looking…" : "Search"}
      </Button>
    </form>
  );
}

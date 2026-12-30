import { Plus } from "lucide-react";
import { Reveal, Words } from "@/components/motion/Motion";
import { QUESTIONS } from "@/lib/content";

export default function Faq() {
  return (
    <section id="questions" aria-labelledby="faq-title" className="bg-surface">
      <div className="shell grid gap-x-10 gap-y-12 py-20 lg:grid-cols-12 lg:py-32">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <p className="kicker pb-5">Questions</p>
          <Words id="faq-title" text={"Fair\nquestions"} className="text-title font-bold" />
        </div>
        <Reveal className="border-t-2 border-ink lg:col-span-7">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="faq group border-b border-line" name="faq">
              <summary className="flex min-h-20 list-none items-center justify-between gap-6 py-6 text-xl font-semibold leading-7 tracking-[-0.025em] lg:text-2xl lg:leading-8">
                <span className="text-balance transition-transform duration-500 ease-expo group-hover:translate-x-2">{q}</span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors duration-300 group-open:border-ink group-open:bg-ink group-open:text-white group-hover:border-ink">
                  <Plus aria-hidden="true" className="size-5 transition-transform duration-500 ease-expo group-open:rotate-45" />
                </span>
              </summary>
              <p className="max-w-[42rem] pb-8 pr-10 text-lead text-muted">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

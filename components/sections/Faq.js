import { Plus } from "lucide-react";
import { QUESTIONS } from "@/lib/content";

export default function Faq() {
  return (
    <section id="questions" aria-labelledby="faq-title" className="border-t border-line bg-surface">
      <div className="shell grid gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <h2 id="faq-title" className="text-title font-bold lg:col-span-4">
          Fair questions
        </h2>
        <div className="border-t border-line lg:col-span-8">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-5 text-lg font-semibold leading-7 tracking-[-0.015em] lg:text-xl">
                <span className="text-balance">{q}</span>
                <Plus
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45"
                />
              </summary>
              <p className="max-w-[42rem] pb-7 pr-10 text-base leading-7 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

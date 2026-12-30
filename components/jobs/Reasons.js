import { Check, X } from "lucide-react";

/** Why something matched, and what didn’t. */
export function Reasons({ match, limit = 6 }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm leading-6">
      {match.hits.slice(0, limit).map((text) => (
        <li key={text} className="flex items-center gap-1.5">
          <Check aria-hidden="true" strokeWidth={2.6} className="size-4 shrink-0 text-agent" />
          {text}
        </li>
      ))}
      {match.misses.slice(0, limit).map((text) => (
        <li key={text} className="flex items-center gap-1.5 text-muted">
          <X aria-hidden="true" strokeWidth={2.6} className="size-4 shrink-0" />
          {text}
        </li>
      ))}
    </ul>
  );
}

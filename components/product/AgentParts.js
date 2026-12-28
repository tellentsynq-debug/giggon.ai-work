import { Check } from "lucide-react";
import AgentMark from "@/components/brand/AgentMark";

/** Spaced mono is reserved for the agent, in the app and here. */
export function AgentLabel({ children, mark = true, className = "text-agent" }) {
  return (
    <p className={`flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.06em] ${className}`}>
      {mark && <AgentMark />}
      {children}
    </p>
  );
}

export function UserBubble({ children, dark = false, className = "" }) {
  return (
    <p
      className={`ml-auto w-fit rounded-[20px_20px_6px_20px] px-4 py-3 text-[15px] leading-[22px] ${
        dark ? "bg-ink text-white" : "bg-fill text-ink"
      } ${className}`}
    >
      {children}
    </p>
  );
}

export function DoneItem({ children, pending = false }) {
  return (
    <li className={`flex items-start gap-2.5 text-sm leading-5 ${pending ? "text-muted" : ""}`}>
      <Check
        aria-hidden="true"
        strokeWidth={2.4}
        className={`mt-px size-[18px] shrink-0 ${pending ? "text-line-strong" : "text-agent"}`}
      />
      <span className="text-balance">{children}</span>
    </li>
  );
}

export function Avatar({ initials, picked = false }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
        picked ? "bg-agent-tint" : "border border-line-strong bg-fill"
      }`}
    >
      {initials}
    </span>
  );
}

export function FillBar({ filled, total }) {
  return (
    <div aria-hidden="true" className="flex flex-1 gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-2 flex-1 rounded-full transition-colors duration-500 ${i < filled ? "bg-ink" : "bg-line"}`}
        />
      ))}
    </div>
  );
}

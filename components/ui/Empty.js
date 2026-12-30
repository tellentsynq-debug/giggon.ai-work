import Image from "next/image";

/** An empty place with one of the agents and one clear next step. */
export default function Empty({ agent = "giggy", buddy = "think", title, children, action, className = "" }) {
  return (
    <div className={`flex flex-col items-center gap-3 rounded-stage bg-fill px-6 pb-10 pt-6 text-center ${className}`}>
      <Image src={`/agents/${agent}/${buddy}.webp`} alt="" width={800} height={800} sizes="200px" className="size-44 animate-arrive select-none" />
      <p className="display text-[2.25rem] leading-[0.95]">{title}</p>
      <p className="max-w-[30rem] text-[15px] leading-6 text-muted">{children}</p>
      {action && <div className="pt-3">{action}</div>}
    </div>
  );
}

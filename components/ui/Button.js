import Link from "next/link";

const base =
  "group/btn inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold transition duration-200 ease-settle hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

const variants = {
  primary: "bg-ink text-white hover:bg-ink-soft hover:shadow-lift",
  secondary: "border border-line-strong text-ink hover:border-ink",
  inverse: "bg-white text-ink hover:bg-card",
  quiet: "text-ink-soft hover:bg-fill",
};

const sizes = {
  sm: "min-h-11 px-4 py-2 text-sm",
  md: "min-h-14 px-6 py-3 text-base",
};

const classes = ({ variant = "primary", size = "md", className = "" }) =>
  `${base} ${variants[variant]} ${sizes[size]} ${className}`;

export function Button({ variant, size, className, type = "button", ...props }) {
  return <button type={type} className={classes({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }) {
  return <Link className={classes({ variant, size, className })} {...props} />;
}

/** Arrow that leans forward when its button or link is hovered. */
export function Arrow({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`size-4 shrink-0 transition-transform duration-300 ease-settle group-hover/btn:translate-x-1 ${className}`}>
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

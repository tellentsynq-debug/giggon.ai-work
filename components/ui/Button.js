const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors duration-200";

const variants = {
  primary: "bg-ink text-white hover:bg-ink-soft",
  secondary: "border border-line-strong text-ink hover:border-ink",
  inverse: "bg-white text-ink hover:bg-agent-tint",
};

const sizes = {
  sm: "h-11 px-4 text-sm",
  md: "h-14 px-6 text-base",
};

const classes = ({ variant = "primary", size = "md", className = "" }) =>
  `${base} ${variants[variant]} ${sizes[size]} ${className}`;

export function Button({ variant, size, className, type = "button", ...props }) {
  return <button type={type} className={classes({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }) {
  return <a className={classes({ variant, size, className })} {...props} />;
}

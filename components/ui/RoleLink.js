"use client";

import Link from "next/link";
import { useRole } from "@/components/RoleProvider";

const variants = {
  primary: "bg-ink text-white hover:bg-ink-soft",
  secondary: "border border-line-strong text-ink hover:border-ink",
};
const sizes = { sm: "h-11 px-4 text-sm", md: "h-14 px-6 text-base" };

/** Goes to the early-access form with the right side already chosen. */
export default function RoleLink({ role, onClick, variant = "primary", size = "md", className = "", ...props }) {
  const { setRole } = useRole();
  return (
    <Link
      href="/#early-access"
      onClick={() => {
        if (role) setRole(role);
        onClick?.();
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors duration-200 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

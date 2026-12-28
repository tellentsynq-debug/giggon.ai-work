"use client";

import { useRole } from "@/components/RoleProvider";
import { ButtonLink } from "./Button";

/** Goes to the sign-up form with the right side already chosen. */
export default function RoleLink({ role, onClick, ...props }) {
  const { setRole } = useRole();
  return (
    <ButtonLink
      href="#early-access"
      onClick={() => {
        if (role) setRole(role);
        onClick?.();
      }}
      {...props}
    />
  );
}

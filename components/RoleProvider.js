"use client";

import { createContext, useContext, useMemo, useState } from "react";

const RoleContext = createContext(null);

/** Remembers which side a visitor chose, so the sign-up form opens on it. */
export function RoleProvider({ children }) {
  const [role, setRole] = useState("worker");
  const value = useMemo(() => ({ role, setRole }), [role]);
  return <RoleContext value={value}>{children}</RoleContext>;
}

export const useRole = () => useContext(RoleContext);

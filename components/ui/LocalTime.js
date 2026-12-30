"use client";

import { useSyncExternalStore } from "react";

const formats = {
  date: { month: "short", day: "numeric" },
  time: { hour: "numeric", minute: "2-digit" },
  day: { weekday: "short", month: "short", day: "numeric" },
};
const nothing = () => () => {};

/** Shows a moment in the visitor's own time zone. The server doesn't know it, so it starts blank. */
export default function LocalTime({ at, as = "date" }) {
  const ready = useSyncExternalStore(nothing, () => true, () => false);
  return <time dateTime={at}>{ready ? new Intl.DateTimeFormat("en-CA", formats[as]).format(new Date(at)) : "\u00a0"}</time>;
}

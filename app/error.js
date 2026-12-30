"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, retry }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main id="main" className="shell flex min-h-[75dvh] flex-col items-start justify-center gap-5">
      <h1 className="text-display font-bold">That didn’t load.</h1>
      <p className="max-w-[30rem] text-lead text-muted">Something went wrong on our side. Nothing you saved is lost.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </main>
  );
}

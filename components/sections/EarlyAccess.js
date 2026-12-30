"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import Character from "@/components/brand/Character";
import Segmented from "@/components/ui/Segmented";
import { Button } from "@/components/ui/Button";
import { useRole } from "@/components/RoleProvider";
import { validateSignup } from "@/lib/signup";
import { Reveal, Words, Bleed } from "@/components/motion/Motion";
import { focusOnMount } from "@/lib/focus";

const ROLES = [
  { value: "worker", label: "I’m looking for work" },
  { value: "business", label: "I’m hiring" },
];

export default function EarlyAccess() {
  return (
    <Bleed id="early-access" aria-labelledby="access-title" className="overflow-hidden bg-sun">
      <div className="shell grid gap-x-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-12 pt-20 lg:col-span-6 lg:pt-28">
          <div className="flex flex-col gap-6">
            <p className="kicker -mb-1">Early access</p>
            <Words id="access-title" text="Get an agent on your side." className="text-title font-bold" />
            <p className="max-w-[27rem] text-lead">
              Tell us where you are. We’ll email you once, when Giggy opens in your city.
            </p>
          </div>
          <Character tip className="-mb-9 hidden h-[18rem] w-auto self-start lg:block" />
        </div>
        <Reveal y={80} className="pb-20 pt-10 lg:col-span-6 lg:py-28">
          <SignupForm />
        </Reveal>
      </div>
    </Bleed>
  );
}

function SignupForm() {
  const { role, setRole } = useRole();
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const formRef = useRef(null);

  const showErrors = (next) => {
    setErrors(next);
    setStatus("idle");
    formRef.current.elements[Object.keys(next)[0]]?.focus();
  };

  async function onSubmit(event) {
    event.preventDefault();
    const { values, errors: found } = validateSignup({
      ...Object.fromEntries(new FormData(event.currentTarget)),
      role,
    });
    setMessage("");
    if (Object.keys(found).length) return showErrors(found);

    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        setStatus("done");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (data.errors) return showErrors(data.errors);
      setMessage(data.error || "Something went wrong. Please try again.");
    } catch {
      setMessage("We couldn’t reach the server. Check your connection and try again.");
    }
    setStatus("idle");
  }

  if (status === "done") {
    return (
      <div
        role="status"
        tabIndex={-1}
        ref={focusOnMount}
        className="flex flex-col gap-4 rounded-stage border border-line bg-surface p-8 shadow-lift outline-none sm:p-10"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-ink text-white">
          <Check aria-hidden="true" strokeWidth={2.4} className="size-6" />
        </span>
        <p className="text-3xl font-bold tracking-[-0.03em]">You’re on the list.</p>
        <p className="text-lead text-muted">We’ll email you when Giggy opens in your city.</p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-6 rounded-stage border border-line bg-surface p-5 shadow-lift sm:p-10"
    >
      <Segmented label="I’m joining because" options={ROLES} value={role} onChange={setRole} />
      <Field
        name="email"
        label={role === "business" ? "Work email" : "Email"}
        type="email"
        autoComplete="email"
        placeholder="name@example.ca"
        error={errors.email}
      />
      <Field
        name="city"
        label={role === "business" ? "City you hire in" : "City you want to work in"}
        autoComplete="address-level2"
        placeholder="Mississauga"
        error={errors.city}
      />
      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={status === "sending"} className="w-full disabled:opacity-60">
          {status === "sending" ? "Sending…" : "Get early access"}
        </Button>
        <p role="alert" className="text-sm leading-5 text-ink empty:hidden">
          {message}
        </p>
      </div>
    </form>
  );
}

function Field({ name, label, error, type = "text", ...props }) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-[15px] font-semibold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`h-14 w-full rounded-control border bg-surface px-4 text-base placeholder:text-muted ${
          error ? "border-ink" : "border-muted hover:border-ink"
        }`}
        {...props}
      />
      {error && (
        <p id={errorId} className="flex items-center gap-2 text-sm leading-5">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-amber" />
          {error}
        </p>
      )}
    </div>
  );
}

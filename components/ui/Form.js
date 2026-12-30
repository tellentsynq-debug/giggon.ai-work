"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { Button } from "./Button";

const FormContext = createContext({ errors: {}, pending: false });

/**
 * Sends a form to a server action. Submitting by hand, not with the `action` prop,
 * keeps what people typed when the server sends back a correction.
 */
export function ActionForm({ action, onDone, children, className, ...props }) {
  const [state, dispatch, pending] = useActionState(action, null);
  const ref = useRef(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (state?.ok) done.current?.();
    const first = Object.keys(state?.errors ?? {})[0];
    if (first) {
      const target = ref.current?.elements[first];
      (target instanceof Element ? target : target?.[0])?.focus();
    }
  }, [state]);

  return (
    <form
      ref={ref}
      noValidate
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
        startTransition(() => dispatch(data));
      }}
      {...props}
    >
      <FormContext value={{ errors: state?.errors ?? {}, pending, state }}>{children}</FormContext>
    </form>
  );
}

export function FormMessage({ className = "" }) {
  const { state } = useContext(FormContext);
  return (
    <p role={state?.ok ? "status" : "alert"} className={`flex items-center gap-2 text-sm leading-5 empty:hidden ${className}`}>
      {state?.message && (
        <>
          {state.ok ? <Check aria-hidden="true" className="size-4 shrink-0 text-agent" strokeWidth={2.6} /> : <Dot />}
          {state.message}
        </>
      )}
    </p>
  );
}

const Dot = () => <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-amber" />;

export function Submit({ children, busy = "Saving…", ...props }) {
  const { pending } = useContext(FormContext);
  return (
    <Button type="submit" aria-disabled={pending} {...props} className={`${pending ? "opacity-60" : ""} ${props.className ?? ""}`}>
      {pending ? busy : children}
    </Button>
  );
}

function FieldError({ id, text }) {
  return (
    <AnimatePresence initial={false}>
      {text && (
        <motion.p
          id={id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-2 text-sm leading-5"
        >
          <Dot />
          {text}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** For controls that draw themselves, like the resume drop area. */
export function FieldMessage({ name }) {
  const { errors, pending } = useContext(FormContext);
  return pending ? <p role="status" className="text-sm">Uploading…</p> : <FieldError id={`${name}-error`} text={errors[name]} />;
}

const control = (error) =>
  `w-full rounded-control border bg-surface px-4 text-base transition-[border-color,box-shadow] duration-200 placeholder:text-muted focus:border-ink focus:shadow-[0_0_0_3px_var(--color-card)] focus:outline-none ${
    error ? "border-ink" : "border-line-strong hover:border-muted"
  }`;

export function Field({ name, id = name, label, hint, options, rows, className = "", ...props }) {
  const { errors } = useContext(FormContext);
  const error = errors[name];
  const about = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const shared = { id, name, "aria-invalid": Boolean(error), "aria-describedby": about, ...props };
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm leading-5 text-muted">
          {hint}
        </p>
      )}
      {options ? (
        <select className={`${control(error)} h-13`} {...shared}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea rows={rows} className={`${control(error)} py-3 leading-6`} {...shared} />
      ) : (
        <input className={`${control(error)} h-13 file:mr-4 file:h-full file:border-0 file:bg-transparent file:font-semibold`} {...shared} />
      )}
      <FieldError id={`${id}-error`} text={error} />
    </div>
  );
}

/** Radio or checkbox options drawn as chips. */
export function Chips({ name, legend, hint, options, defaultValue = [], multiple = false, className = "", onPick }) {
  const chosen = [defaultValue].flat();
  return (
    <fieldset className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <legend className="mb-2 text-[15px] font-semibold">{legend}</legend>
      {hint && <p className="-mt-2 text-sm leading-5 text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={o.value}
              defaultChecked={chosen.includes(o.value)}
              onChange={() => onPick?.(o.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-control border border-line-strong bg-surface px-4 text-sm font-semibold transition duration-200 ease-settle hover:border-ink active:scale-95 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-agent">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Switch({ name, label, hint, defaultChecked }) {
  return (
    <label className="flex cursor-pointer items-start gap-4">
      <input type="checkbox" role="switch" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-line-strong transition-colors duration-300 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform after:duration-300 after:ease-settle peer-checked:bg-ink peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-agent"
      />
      <span>
        <span className="block text-[15px] font-semibold">{label}</span>
        {hint && <span className="block text-sm leading-5 text-muted">{hint}</span>}
      </span>
    </label>
  );
}

/** One button, one server action. `confirm` asks for a second tap before anything is lost. */
export function ActionButton({ action, fields, children, confirm, busy = "Working…", formClassName, ...props }) {
  const [asking, setAsking] = useState(false);
  return (
    <ActionForm action={action} onDone={() => setAsking(false)} className={formClassName}>
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {confirm && !asking ? (
        <Button size="sm" variant="quiet" {...props} onClick={() => setAsking(true)}>
          {children}
        </Button>
      ) : confirm ? (
        <span className="flex flex-wrap items-center gap-2">
          <Submit size="sm" busy={busy} autoFocus>
            {confirm}
          </Submit>
          <Button size="sm" variant="quiet" onClick={() => setAsking(false)}>
            Keep it
          </Button>
        </span>
      ) : (
        <Submit size="sm" busy={busy} {...props}>
          {children}
        </Submit>
      )}
      <FormMessage className="mt-2" />
    </ActionForm>
  );
}

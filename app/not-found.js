import Character from "@/components/brand/Character";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-[75dvh] flex-col items-start justify-center gap-6 py-20">
      <Character className="h-24 w-auto" tip />
      <h1 className="text-title font-bold">This page didn’t show up.</h1>
      <p className="max-w-md text-lead text-muted">
        The link may be old or mistyped. The job may also have been taken down.
      </p>
      <ButtonLink href="/jobs">See open jobs</ButtonLink>
    </main>
  );
}

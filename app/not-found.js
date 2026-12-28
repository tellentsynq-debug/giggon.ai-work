import Character from "@/components/brand/Character";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="shell flex min-h-dvh flex-col items-start justify-center gap-6 py-20">
      <Character className="h-24 w-auto" tip />
      <h1 className="text-title font-bold">This page didn’t show up.</h1>
      <p className="max-w-md text-lead text-muted">
        The link may be old or mistyped. Everything about giggon.ai is on the home page.
      </p>
      <ButtonLink href="/">Go to the home page</ButtonLink>
    </main>
  );
}

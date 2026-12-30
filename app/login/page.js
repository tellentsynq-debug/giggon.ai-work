import { redirect } from "next/navigation";
import AuthPage from "@/components/account/AuthPage";
import { SignInForm } from "@/components/account/AuthForms";
import { currentUser, homeFor } from "@/lib/auth";
import { safePath } from "@/lib/validate";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const next = safePath((await searchParams).next);
  const user = await currentUser();
  if (user) redirect(next || homeFor(user.role));
  return (
    <AuthPage title="Back on the clock." text="Your matches, applications and hours are where you left them." agent="clokky" buddy="clock" stage="#f4a56e">
      <SignInForm next={next} />
    </AuthPage>
  );
}

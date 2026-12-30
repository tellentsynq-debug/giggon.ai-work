import { redirect } from "next/navigation";
import AuthPage from "@/components/account/AuthPage";
import { SignUpForm } from "@/components/account/AuthForms";
import { currentUser, homeFor } from "@/lib/auth";
import { safePath } from "@/lib/validate";

export const metadata = { title: "Create account", description: "Make an account to apply for work or to hire." };

export default async function SignupPage({ searchParams }) {
  const params = await searchParams;
  const next = safePath(params.next);
  const user = await currentUser();
  if (user) redirect(next || homeFor(user.role));
  const role = params.role === "employer" || (!params.role && next.startsWith("/employer")) ? "employer" : "worker";
  return (
    <AuthPage title="Get your card." text="One account for finding work, showing up and tracking what you’re owed. Or for hiring the people who do." buddy="hello" stage="#f5c542">
      <SignUpForm role={role} next={next} />
    </AuthPage>
  );
}

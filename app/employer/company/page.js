import Page from "@/components/motion/Page";
import { PageHead } from "@/components/account/Parts";
import { ActionForm, Field, FormMessage, Submit } from "@/components/ui/Form";
import { saveCompany } from "@/app/actions/employer";
import { requireUser } from "@/lib/auth";
import { getCompany } from "@/lib/data";

export const metadata = { title: "Company", robots: { index: false } };

export default async function CompanyPage() {
  const user = await requireUser("employer", "/employer/company");
  const company = getCompany(user.id);
  return (
    <Page className="mx-auto w-full max-w-[44rem] px-5 pb-24 pt-8 lg:pt-12">
      <PageHead title="Your company">People see this on every job you post.</PageHead>
      <ActionForm action={saveCompany} className="flex flex-col gap-6">
        <Field name="name" label="Company name" defaultValue={company.name} autoComplete="organization" required />
        <Field name="city" label="City" defaultValue={company.city} />
        <Field name="website" label="Website" inputMode="url" defaultValue={company.website} placeholder="example.ca" />
        <Field name="about" label="About" hint="What you do and what it’s like to work there." rows={6} maxLength={2000} defaultValue={company.about} />
        <div className="flex flex-wrap items-center gap-4">
          <Submit>Save company</Submit>
          <FormMessage />
        </div>
      </ActionForm>
    </Page>
  );
}

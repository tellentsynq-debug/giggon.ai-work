"use client";

import { ActionForm, Chips, Field, FormMessage, Submit, Switch } from "@/components/ui/Form";
import { saveProfile } from "@/app/actions/worker";
import { CATEGORIES, CITIES, DAYS, EXPERIENCE, TYPES } from "@/lib/options";

export const Group = ({ title, children }) => (
  <section className="flex flex-col gap-6 border-t border-line pt-7">
    <h2 className="display text-[1.875rem] leading-none">{title}</h2>
    {children}
  </section>
);

export const CityList = () => (
  <datalist id="cities">
    {CITIES.map((city) => (
      <option key={city} value={city} />
    ))}
  </datalist>
);

const any = { value: "", label: "Anything" };

export default function ProfileForm({ user, profile }) {
  return (
    <ActionForm action={saveProfile} className="flex flex-col gap-10">
      <CityList />
      <Group title="The work you want">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="category" label="Kind of work" defaultValue={profile.category} options={[any, ...CATEGORIES]} />
          <Field name="city" label="City" list="cities" autoComplete="address-level2" defaultValue={profile.city} />
          <Field name="min_pay" label="Lowest hourly pay" hint="In dollars. Only you see this." inputMode="decimal" defaultValue={profile.min_pay ?? ""} />
          <Field name="type" label="Employment type" hint="Leave open to see more." defaultValue={profile.type} options={[any, ...TYPES]} />
        </div>
        <Chips name="experience" legend="Your experience" defaultValue={profile.experience} options={EXPERIENCE.map((e) => (e.value === "none" ? { ...e, label: "Just starting" } : e))} />
        <Chips name="days" multiple legend="Days you’re free" defaultValue={profile.days} options={DAYS} />
      </Group>
      <Group title="About you">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field name="name" label="Name" autoComplete="name" defaultValue={user.name} required />
          <Field name="phone" type="tel" label="Phone" autoComplete="tel" defaultValue={profile.phone} />
        </div>
        <Field name="headline" label="In one line" hint="For example: forklift operator, four years on reach trucks." defaultValue={profile.headline} maxLength={120} />
        <Field name="skills" label="Skills and certificates" hint="Separate them with commas. Employers’ must-haves are checked against this list." rows={3} defaultValue={profile.skills.join(", ")} />
        <Field name="bio" label="Anything else worth knowing" rows={4} maxLength={1000} defaultValue={profile.bio} />
      </Group>
      <Group title="Being found">
        <Switch
          name="visible"
          label="Let employers find me"
          hint="They see your first name, city, skills and the days you’re free, and can invite you to a job. Your surname, contact details and resume stay hidden until you apply."
          defaultChecked={profile.visible}
        />
      </Group>
      <div className="on-ink sticky bottom-4 z-10 flex w-fit max-w-full flex-wrap items-center gap-4 rounded-card bg-ink p-2.5 pr-5 text-white shadow-device has-[p:empty]:pr-2.5">
        <Submit size="sm" variant="inverse">Save profile</Submit>
        <FormMessage />
      </div>
    </ActionForm>
  );
}

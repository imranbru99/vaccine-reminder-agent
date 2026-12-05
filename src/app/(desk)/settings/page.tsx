import { PageIntro, SavedNote } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { one } from "@/lib/format";
import type { Query } from "@/lib/types";

export const metadata = { title: "Password" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  return (
    <div className="stack">
      <PageIntro kicker="Password" title="Change the password" lede="Use 8 to 72 characters. This does not change the card or any visit." />
      <SavedNote flag={one(query.saved)} text="Password changed." />
      <PasswordForm />
    </div>
  );
}

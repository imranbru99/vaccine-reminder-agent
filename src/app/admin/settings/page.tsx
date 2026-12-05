import { ErrorNote, PageIntro, SavedNote } from "@/components/bits";
import { errorText, one } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Settings" };

export default async function SettingsAdminPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, clinicName, enabled] = await Promise.all([
    getSetting("companyName", "Visit Card"),
    getSetting("supportEmail", "hello@visitcard.test"),
    getSetting("clinicName", "North Quay Clinic"),
    getSetting("cardEnabled", "true"),
  ]);
  return (
    <div className="stack">
      <PageIntro
        kicker="Settings"
        title="Clinic settings"
        lede="cardEnabled controls whether VISIT_DUE writes a notice. Turning it off does not change a visit name, date, or status."
      />
      <SavedNote flag={one(query.saved)} text="Settings saved." />
      <ErrorNote text={errorText(one(query.error))} />
      <form className="panel fields" action={saveSettings}>
        <label>
          Product name
          <input name="companyName" defaultValue={companyName} maxLength={80} />
        </label>
        <label>
          Clinic name
          <input name="clinicName" defaultValue={clinicName} maxLength={80} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={supportEmail} />
        </label>
        <label className="check">
          <input type="checkbox" name="cardEnabled" defaultChecked={enabled === "true"} />
          cardEnabled — write in-app notices for due visits
        </label>
        <button className="btn" type="submit">Save settings</button>
      </form>
    </div>
  );
}

import { PageIntro } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Privacy"
        title="What this install stores"
        lede="Visit Card keeps account details, cards, visits, notices, and the audit trail on this clinic's own database."
      />
      <h2>Accounts</h2>
      <p>An account stores a name, email, password hash, phone, address, role, and whether VISIT_DUE notices are allowed. Passwords are hashed with bcrypt. The session is a signed cookie.</p>
      <h2>Cards and visits</h2>
      <p>A card stores the printed name, a chart code, a clinic note, and an optional link to one account. A visit stores a name, a due date, a status of due, done, or skipped, a note, and the time a mark was saved.</p>
      <h2>Other rows</h2>
      <p>Notices, audit lines, contact messages, journal posts, quotes, plans, media paths, settings, and jobs stay on the same SQLite file. CSV export contains the visits the signed-in role is allowed to see.</p>
      <h2>What we do not store</h2>
      <p>There is no government schedule, no diagnosis field, and no statement about whether a visit works. Confirm anything clinical with your clinician.</p>
    </article>
  );
}

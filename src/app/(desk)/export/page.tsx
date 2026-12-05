import { PageIntro } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.visits") || can(user, "cards.read.all");
  return (
    <div className="stack">
      <PageIntro
        kicker="CSV"
        title="Download visits"
        lede="The file lists chart code, person, visit name, due date, status, note, and linked email. It is a copy of stored rows."
      />
      <div className="card-grid">
        <article className="card">
          <h2>Your rows</h2>
          <p>Visits on cards you are allowed to see.</p>
          <p>
            <a className="btn" href="/api/visits/export">
              Download
            </a>
          </p>
          <p>
            <a href="/api/visits/export?status=due">Due only</a>
          </p>
        </article>
        <article className="card">
          <h2>Done and skipped</h2>
          <p>Filter one status if you are preparing a desk note.</p>
          <p>
            <a href="/api/visits/export?status=done">Done</a> · <a href="/api/visits/export?status=skipped">Skipped</a>
          </p>
        </article>
        <article className="card">
          <h2>Every card</h2>
          {all ? (
            <p>
              <a className="btn" href="/api/visits/export?scope=all">
                Download all
              </a>
            </p>
          ) : (
            <p>Your role can export the linked card only.</p>
          )}
        </article>
      </div>
    </div>
  );
}

import { PageIntro, StatusPill } from "@/components/bits";

export const metadata = { title: "Statuses" };

export default function StatusesPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Statuses"
        title="Due, done, or skipped"
        lede="Three words. They describe the row on the clinic card, not a health score."
      />
      <div className="card-grid">
        <section className="card">
          <h2>
            <StatusPill status="due" />
          </h2>
          <p>The visit is still open. The due date is the day the clinic typed. If that day has passed, the status stays due until someone marks it.</p>
        </section>
        <section className="card">
          <h2>
            <StatusPill status="done" />
          </h2>
          <p>Someone marked the row done and the time of that mark is stored. The app does not record a clinical outcome.</p>
        </section>
        <section className="card">
          <h2>
            <StatusPill status="skipped" />
          </h2>
          <p>Someone marked the row skipped. The name and the original due date stay. Ask your clinician what a skip means for you.</p>
        </section>
      </div>
    </article>
  );
}

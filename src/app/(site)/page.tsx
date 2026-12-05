import Link from "next/link";
import { ConfirmNote, VisitPass } from "@/components/bits";
import { NO_EFFICACY } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, quotes] = await Promise.all([
    publicBrand(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const sampleDay = new Date();

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <p className="kicker">{brand.clinicName}</p>
          <h1>The clinic writes the visit. The card keeps the date.</h1>
          <p className="lede">
            {brand.companyName} is {brand.clinicName}&apos;s own list of visit names and due dates. A row is due, done, or
            skipped. {NO_EFFICACY}
          </p>
          <ConfirmNote />
          <div className="action-row">
            <Link className="btn" href="/login">
              Sign in
            </Link>
            <Link className="btn btn-line" href="/the-card">
              See the card
            </Link>
          </div>
        </div>
        <div>
          <VisitPass
            clinicName={brand.clinicName}
            linked={false}
            person={{
              displayName: "Example person",
              chartCode: "VC-0000",
              clinicNote: "Sample only. A real card uses the name and dates your clinic typed.",
            }}
            visits={[
              { id: "sample-due", name: "Spring review the clinic wrote", dueOn: sampleDay, status: "due" },
              { id: "sample-done", name: "Front-desk check the clinic marked done", dueOn: sampleDay, status: "done" },
              { id: "sample-skip", name: "Leaflet chat the clinic marked skipped", dueOn: sampleDay, status: "skipped" },
            ]}
          />
          <p className="muted">This drawing is not a saved record and it is not a government timetable.</p>
        </div>
      </section>

      <section className="card-grid">
        <article className="card">
          <h2>A name and a date</h2>
          <p>Staff type the visit name exactly as the clinic wants it on the card, then set the due date.</p>
        </article>
        <article className="card">
          <h2>Three marks</h2>
          <p>Due means the row is still open. Done and skipped are marks the desk or the person stored.</p>
        </article>
        <article className="card">
          <h2>A quiet notice</h2>
          <p>The VISIT_DUE job writes an in-app notice only when the cardEnabled flag is on.</p>
        </article>
      </section>

      {quotes.length ? (
        <section className="card-grid">
          {quotes.map((quote) => (
            <blockquote className="card" key={quote.id}>
              <p className="quote">“{quote.quote}”</p>
              <p className="muted">
                {quote.name} · {quote.role}
              </p>
            </blockquote>
          ))}
        </section>
      ) : null}
    </div>
  );
}

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { canEditPerson, canViewPerson, canWriteAllCards } from "@/lib/access";
import { ConfirmNote, ErrorNote, PageIntro, SavedNote, StatusPill } from "@/components/bits";
import { errorText, formatDay, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deletePerson } from "@/server/visit-actions";
import { requireUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Card" };

export default async function PersonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const [{ id }, query, user] = await Promise.all([params, searchParams, requireUser()]);
  const person = await prisma.person.findUnique({
    where: { id },
    include: { user: true, visits: { orderBy: { dueOn: "asc" } } },
  });
  if (!person) notFound();
  if (!canViewPerson(user, person.userId)) redirect("/forbidden");

  return (
    <div className="stack">
      <PageIntro kicker={person.chartCode} title={person.displayName} lede={person.clinicNote || "No clinic note yet."} />
      <ConfirmNote />
      <SavedNote flag={one(query.saved)} text="Saved." />
      <ErrorNote text={errorText(one(query.error))} />
      <p>
        Linked account: {person.user ? `${person.user.name} · ${person.user.email}` : "None"}. Status: {person.active ? "active" : "inactive"}.
      </p>
      <div className="action-row">
        {canEditPerson(user, person.userId) ? (
          <Link className="btn" href={`/people/${person.id}/edit`}>
            Edit card
          </Link>
        ) : null}
        <Link className="btn btn-line" href={`/visits/new?person=${person.id}`}>
          Load a visit
        </Link>
      </div>
      <table className="ledger">
        <thead>
          <tr>
            <th>Visit</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {person.visits.map((visit) => (
            <tr key={visit.id}>
              <td>
                <Link href={`/visits/${visit.id}`}>{visit.name}</Link>
              </td>
              <td>{formatDay(visit.dueOn)}</td>
              <td>
                <StatusPill status={visit.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {person.visits.length === 0 ? <p>No visits are loaded on this card.</p> : null}
      {canWriteAllCards(user) ? (
        <form className="panel" action={deletePerson}>
          <h2>Remove this card</h2>
          <p>Visits on the card are removed with it. The linked account stays.</p>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            I confirm this card should be removed
          </label>
          <button className="btn btn-line" type="submit">
            Remove card
          </button>
        </form>
      ) : null}
    </div>
  );
}

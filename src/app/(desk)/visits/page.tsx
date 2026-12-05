import Link from "next/link";
import { canWriteCards, visitWhere } from "@/lib/access";
import { PageIntro, StatusPill } from "@/components/bits";
import { isStatus } from "@/lib/dates";
import { formatDay, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import type { Prisma } from "@prisma/client";
import type { Query } from "@/lib/types";

export const metadata = { title: "Visits" };

export default async function VisitsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireUser();
  const query = await searchParams;
  const status = one(query.status);
  const where: Prisma.VisitWhereInput = { ...visitWhere(user) };
  if (isStatus(status)) where.status = status;
  const visits = await prisma.visit.findMany({
    where,
    include: { person: true },
    orderBy: [{ dueOn: "asc" }, { name: "asc" }],
  });

  return (
    <div className="stack">
      <PageIntro kicker="Visits" title="Names and due dates" lede="Filter the rows you are allowed to see. The words are the ones stored on the card." />
      <div className="action-row">
        <Link className="btn btn-ghost" href="/visits">All</Link>
        <Link className="btn btn-ghost" href="/visits?status=due">Due</Link>
        <Link className="btn btn-ghost" href="/visits?status=done">Done</Link>
        <Link className="btn btn-ghost" href="/visits?status=skipped">Skipped</Link>
        {canWriteCards(user) ? (
          <Link className="btn" href="/visits/new">
            Load a visit
          </Link>
        ) : null}
      </div>
      <table className="ledger">
        <thead>
          <tr>
            <th>Visit</th>
            <th>Card</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((visit) => (
            <tr key={visit.id}>
              <td>
                <Link href={`/visits/${visit.id}`}>{visit.name}</Link>
              </td>
              <td>
                <Link href={`/people/${visit.personId}`}>{visit.person.displayName}</Link>
              </td>
              <td>{formatDay(visit.dueOn)}</td>
              <td>
                <StatusPill status={visit.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {visits.length === 0 ? <p>No visits match this filter.</p> : null}
    </div>
  );
}

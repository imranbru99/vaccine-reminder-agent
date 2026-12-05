import Link from "next/link";
import { canWriteCards, personWhere } from "@/lib/access";
import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "People" };

export default async function PeoplePage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireUser();
  const query = await searchParams;
  const people = await prisma.person.findMany({
    where: personWhere(user),
    include: { user: { select: { email: true } }, _count: { select: { visits: true } } },
    orderBy: { displayName: "asc" },
  });

  return (
    <div className="stack">
      <PageIntro kicker="People" title="Cards by person" lede="Each row is one card. A visit count is the number of names loaded, not a health score." />
      <SavedNote flag={one(query.saved)} text="The card list is up to date." />
      {canWriteCards(user) ? (
        <Link className="btn" href="/people/new">
          Open a card
        </Link>
      ) : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Chart</th>
            <th>Account</th>
            <th>Visits</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => (
            <tr key={person.id}>
              <td>
                <Link href={`/people/${person.id}`}>{person.displayName}</Link>
              </td>
              <td>{person.chartCode}</td>
              <td>{person.user?.email ?? "Unlinked"}</td>
              <td>{person._count.visits}</td>
              <td>{person.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {people.length === 0 ? <p>No cards are visible for this account.</p> : null}
    </div>
  );
}

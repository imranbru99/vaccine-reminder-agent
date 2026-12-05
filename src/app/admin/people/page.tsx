import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "All cards" };

export default async function AdminPeoplePage() {
  const people = await prisma.person.findMany({
    include: { user: true, _count: { select: { visits: true } } },
    orderBy: { displayName: "asc" },
  });
  return (
    <div className="stack">
      <PageIntro kicker="Cards" title="Every card" lede="Open a row to edit it on the desk. Removing a card is done from that person's page." />
      <Link className="btn" href="/people/new">Open a card</Link>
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
              <td><Link href={`/people/${person.id}`}>{person.displayName}</Link></td>
              <td>{person.chartCode}</td>
              <td>{person.user?.email ?? "Unlinked"}</td>
              <td>{person._count.visits}</td>
              <td>{person.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

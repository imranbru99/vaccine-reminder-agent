import Link from "next/link";
import { PageIntro, StatusPill } from "@/components/bits";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "All visits" };

export default async function AdminVisitsPage() {
  const visits = await prisma.visit.findMany({
    include: { person: true },
    orderBy: [{ dueOn: "asc" }, { name: "asc" }],
  });
  return (
    <div className="stack">
      <PageIntro kicker="Visits" title="Every visit on the install" lede="Names and dates are the ones the clinic stored." />
      <Link className="btn" href="/visits/new">Load a visit</Link>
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
              <td><Link href={`/visits/${visit.id}`}>{visit.name}</Link></td>
              <td>{visit.person.chartCode}</td>
              <td>{formatDay(visit.dueOn)}</td>
              <td><StatusPill status={visit.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

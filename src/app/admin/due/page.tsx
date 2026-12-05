import Link from "next/link";
import { PageIntro, StatusPill } from "@/components/bits";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "Due visits" };

export default async function AdminDuePage() {
  const visits = await prisma.visit.findMany({
    where: { status: "due" },
    include: { person: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <div className="stack">
      <PageIntro kicker="Due" title="Open visits" lede="Queue VISIT_DUE from Jobs if you want notices while cardEnabled is on." />
      <table className="ledger">
        <thead>
          <tr>
            <th>Visit</th>
            <th>Person</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((visit) => (
            <tr key={visit.id}>
              <td><Link href={`/visits/${visit.id}`}>{visit.name}</Link></td>
              <td>{visit.person.displayName}</td>
              <td>{formatDay(visit.dueOn)}</td>
              <td><StatusPill status={visit.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {visits.length === 0 ? <p>No visit is marked due.</p> : null}
    </div>
  );
}

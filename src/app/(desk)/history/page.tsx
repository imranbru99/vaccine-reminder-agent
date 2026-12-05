import Link from "next/link";
import { visitWhere } from "@/lib/access";
import { PageIntro, StatusPill } from "@/components/bits";
import { formatDay, formatDayTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "History" };

export default async function HistoryPage() {
  const user = await requireUser();
  const visits = await prisma.visit.findMany({
    where: { ...visitWhere(user), status: { in: ["done", "skipped"] } },
    include: { person: true },
    orderBy: { markedAt: "desc" },
  });

  return (
    <div className="stack">
      <PageIntro kicker="History" title="Done and skipped marks" lede="Open rows stay on the due list. This page shows visits someone has already marked." />
      <table className="ledger">
        <thead>
          <tr>
            <th>Visit</th>
            <th>Card</th>
            <th>Due date</th>
            <th>Marked</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((visit) => (
            <tr key={visit.id}>
              <td>
                <Link href={`/visits/${visit.id}`}>{visit.name}</Link>
              </td>
              <td>{visit.person.displayName}</td>
              <td>{formatDay(visit.dueOn)}</td>
              <td>{visit.markedAt ? formatDayTime(visit.markedAt) : "—"}</td>
              <td>
                <StatusPill status={visit.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {visits.length === 0 ? <p>No done or skipped visits yet.</p> : null}
    </div>
  );
}

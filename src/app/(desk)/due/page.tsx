import Link from "next/link";
import { visitWhere } from "@/lib/access";
import { PageIntro, StatusPill } from "@/components/bits";
import { endOfDay } from "@/lib/dates";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Due" };

export default async function DuePage() {
  const user = await requireUser();
  const visits = await prisma.visit.findMany({
    where: { ...visitWhere(user), status: "due" },
    include: { person: true },
    orderBy: { dueOn: "asc" },
  });
  const todayEnd = endOfDay(new Date()).getTime();

  return (
    <div className="stack">
      <PageIntro
        kicker="Due"
        title="Visits still marked due"
        lede="These rows are open. A date that has arrived does not change the status by itself."
      />
      <table className="ledger">
        <thead>
          <tr>
            <th>Visit</th>
            <th>Card</th>
            <th>Due</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((visit) => (
            <tr key={visit.id}>
              <td>
                <Link href={`/visits/${visit.id}`}>{visit.name}</Link>
              </td>
              <td>{visit.person.chartCode}</td>
              <td>{formatDay(visit.dueOn)}</td>
              <td>{visit.dueOn.getTime() <= todayEnd ? "Today or earlier" : "Later"}</td>
              <td>
                <StatusPill status={visit.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {visits.length === 0 ? <p>Nothing you can see is still marked due.</p> : null}
    </div>
  );
}

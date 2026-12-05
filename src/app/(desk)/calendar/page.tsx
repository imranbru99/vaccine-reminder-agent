import Link from "next/link";
import { visitWhere } from "@/lib/access";
import { PageIntro, StatusPill } from "@/components/bits";
import { endOfDay, monthGrid, monthKey, parseDay, shiftMonth } from "@/lib/dates";
import { formatMonth, isoDate, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Calendar" };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireUser();
  const query = await searchParams;
  const requested = one(query.month);
  const anchor = /^\d{4}-\d{2}$/.test(requested) ? parseDay(`${requested}-01`) ?? new Date() : new Date();
  const days = monthGrid(anchor);
  const visits = await prisma.visit.findMany({
    where: {
      ...visitWhere(user),
      dueOn: { gte: days[0], lte: endOfDay(days[days.length - 1]) },
    },
    include: { person: true },
    orderBy: { dueOn: "asc" },
  });
  const prev = monthKey(shiftMonth(anchor, -1));
  const next = monthKey(shiftMonth(anchor, 1));

  return (
    <div className="stack">
      <PageIntro kicker="Calendar" title={formatMonth(anchor)} lede="Visits sit on the due date the clinic stored. Colour is not the only cue. Each row also has a status word." />
      <div className="action-row">
        <Link className="btn btn-line" href={`/calendar?month=${prev}`}>
          Previous
        </Link>
        <Link className="btn btn-line" href={`/calendar?month=${next}`}>
          Next
        </Link>
      </div>
      <div className="day-grid" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <strong key={day}>{day}</strong>
        ))}
      </div>
      <div className="day-grid">
        {days.map((day) => {
          const key = isoDate(day);
          const rows = visits.filter((visit) => isoDate(visit.dueOn) === key);
          const outside = day.getMonth() !== anchor.getMonth();
          return (
            <article className={`card day-cell${outside ? " day-out" : ""}`} key={key}>
              <strong>{day.getDate()}</strong>
              {rows.map((visit) => (
                <p key={visit.id}>
                  <Link href={`/visits/${visit.id}`}>{visit.name}</Link> <StatusPill status={visit.status} />
                </p>
              ))}
            </article>
          );
        })}
      </div>
    </div>
  );
}

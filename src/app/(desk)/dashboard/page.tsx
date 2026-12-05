import Link from "next/link";
import { cardCounts, visitWhere } from "@/lib/access";
import { ConfirmNote, PageIntro, VisitPass } from "@/components/bits";
import { countLine, formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";
import { cardEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { endOfDay } from "@/lib/dates";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [brand, enabled, stats, own, nextDue] = await Promise.all([
    publicBrand(),
    cardEnabled(),
    cardCounts(visitWhere(user)),
    prisma.person.findUnique({
      where: { userId: user.id },
      include: { visits: { orderBy: { dueOn: "asc" } } },
    }),
    prisma.visit.findFirst({
      where: { ...visitWhere(user), status: "due" },
      orderBy: { dueOn: "asc" },
      include: { person: true },
    }),
  ]);
  const passed = nextDue && nextDue.dueOn.getTime() <= endOfDay(new Date()).getTime();

  return (
    <div className="stack">
      <PageIntro kicker={brand.clinicName} title={`Hello, ${user.name}`} lede={countLine(stats)} />
      <ConfirmNote />
      <div className="stat-row">
        <article className="card stat">
          <b>{stats.due}</b>Due
        </article>
        <article className="card stat">
          <b>{stats.done}</b>Done
        </article>
        <article className="card stat">
          <b>{stats.skipped}</b>Skipped
        </article>
        <article className="card stat">
          <b>{enabled ? "On" : "Off"}</b>cardEnabled
        </article>
      </div>
      <p className="muted">
        When cardEnabled is off, a VISIT_DUE job does not write a notice. {passed && nextDue ? `Next open row: ${nextDue.name} on ${formatDay(nextDue.dueOn)} for ${nextDue.person.displayName}.` : "No due visit is waiting in the rows you can see."}
      </p>
      {own ? (
        <VisitPass clinicName={brand.clinicName} person={own} visits={own.visits} />
      ) : (
        <div className="panel">
          <h2>No card is linked to this account</h2>
          <p>Open one for yourself, or ask the desk to link a chart code.</p>
          <Link className="btn" href="/people/new">
            Open a card
          </Link>
        </div>
      )}
    </div>
  );
}

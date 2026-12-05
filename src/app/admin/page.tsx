import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { cardEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Workshop" };

export default async function AdminHome() {
  await requireDesk();
  const [people, visits, users, pending, unread, enabled, recent] = await Promise.all([
    prisma.person.count(),
    prisma.visit.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.notification.count({ where: { read: false } }),
    cardEnabled(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: true } }),
  ]);
  const count = (status: string) => visits.find((row) => row.status === status)?._count._all ?? 0;

  return (
    <div className="stack">
      <PageIntro
        kicker="Workshop"
        title="Clinic desk"
        lede="Cards, visits, accounts, and the VISIT_DUE queue. Staff cannot edit roles or delete users."
      />
      <div className="stat-row">
        <article className="card stat"><b>{people}</b>Cards</article>
        <article className="card stat"><b>{count("due")}</b>Due</article>
        <article className="card stat"><b>{count("done")}</b>Done</article>
        <article className="card stat"><b>{count("skipped")}</b>Skipped</article>
      </div>
      <p>
        {users} accounts · {pending} jobs waiting · {unread} unread notices · cardEnabled is {enabled ? "on" : "off"}.
      </p>
      <div className="action-row">
        <Link className="btn" href="/admin/people">Cards</Link>
        <Link className="btn btn-line" href="/admin/jobs">Jobs</Link>
        <Link className="btn btn-ghost" href="/admin/settings">Flag</Link>
      </div>
      <h2>Recent audit</h2>
      <ul>
        {recent.map((row) => (
          <li key={row.id}>
            {row.action} · {row.entity} · {row.actor?.email ?? "system"}
          </li>
        ))}
      </ul>
    </div>
  );
}

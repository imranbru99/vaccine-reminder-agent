import { PageIntro } from "@/components/bits";
import { formatDayTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  return (
    <div className="stack">
      <PageIntro kicker="Notices" title="Notices across accounts" lede="VISIT_DUE writes these when cardEnabled is on and the person allows them." />
      {notes.map((note) => (
        <article className="panel" key={note.id}>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <p className="muted">
            {note.user.email} · {formatDayTime(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
        </article>
      ))}
      {notes.length === 0 ? <p>No notices yet.</p> : null}
    </div>
  );
}

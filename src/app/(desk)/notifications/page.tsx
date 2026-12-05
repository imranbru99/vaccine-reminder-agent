import { PageIntro } from "@/components/bits";
import { formatDayTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  const unread = notes.filter((note) => !note.read).length;

  return (
    <div className="stack">
      <PageIntro kicker="Notices" title="In-app notes" lede={`${unread} unread. A VISIT_DUE notice lists visit names still marked due. It is not a clinical instruction.`} />
      {unread ? (
        <form action={markAllNotifications}>
          <button className="btn btn-line" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notes.map((note) => (
        <article className="panel" key={note.id}>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <p className="muted">
            {formatDayTime(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
          {note.read ? null : (
            <form action={markNotification}>
              <input type="hidden" name="id" value={note.id} />
              <button className="btn" type="submit">
                Mark read
              </button>
            </form>
          )}
        </article>
      ))}
      {notes.length === 0 ? <p>No notices yet. They appear when a VISIT_DUE job runs with cardEnabled on.</p> : null}
    </div>
  );
}

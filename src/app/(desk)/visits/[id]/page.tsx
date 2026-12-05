import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { canEditPerson, canViewPerson } from "@/lib/access";
import { ConfirmNote, ErrorNote, PageIntro, SavedNote, StatusPill } from "@/components/bits";
import { endOfDay } from "@/lib/dates";
import { errorText, formatDay, formatDayTime, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deleteVisit, markVisit } from "@/server/visit-actions";
import { requireUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Visit" };

export default async function VisitPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const [{ id }, query, user] = await Promise.all([params, searchParams, requireUser()]);
  const visit = await prisma.visit.findUnique({ where: { id }, include: { person: true } });
  if (!visit) notFound();
  if (!canViewPerson(user, visit.person.userId)) redirect("/forbidden");
  const datePassed = visit.status === "due" && visit.dueOn.getTime() <= endOfDay(new Date()).getTime();
  const editable = canEditPerson(user, visit.person.userId);

  return (
    <div className="stack">
      <PageIntro kicker={visit.person.chartCode} title={visit.name} lede={`${visit.person.displayName} · due ${formatDay(visit.dueOn)}`} />
      <ConfirmNote />
      <SavedNote flag={one(query.saved)} text="The visit was saved. The name stays as typed unless you edit it." />
      <ErrorNote text={errorText(one(query.error))} />
      <p>
        Status <StatusPill status={visit.status} />
        {visit.markedAt ? ` · marked ${formatDayTime(visit.markedAt)}` : " · no mark time yet"}
      </p>
      {datePassed ? <p>The due date is today or earlier, and the status is still due.</p> : null}
      {visit.note ? <p>{visit.note}</p> : <p className="muted">No note on this visit.</p>}
      <div className="action-row">
        <Link className="btn btn-line" href={`/people/${visit.personId}`}>
          Back to the card
        </Link>
        {editable ? (
          <Link className="btn" href={`/visits/${visit.id}/edit`}>
            Edit name or date
          </Link>
        ) : null}
      </div>
      {editable ? (
        <form className="panel fields" action={markVisit}>
          <h2>Mark the row</h2>
          <input type="hidden" name="id" value={visit.id} />
          <label>
            Note
            <textarea name="note" defaultValue={visit.note} maxLength={400} />
          </label>
          <div className="mark-row">
            <button className="btn" name="status" value="done" type="submit">
              Mark done
            </button>
            <button className="btn btn-line" name="status" value="skipped" type="submit">
              Mark skipped
            </button>
            <button className="btn btn-ghost" name="status" value="due" type="submit">
              Mark due
            </button>
          </div>
          <p className="muted">A mark does not say whether the visit works. Confirm it with your clinician.</p>
        </form>
      ) : null}
      {editable ? (
        <form className="panel" action={deleteVisit}>
          <h2>Remove this visit</h2>
          <input type="hidden" name="id" value={visit.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            I confirm this visit should leave the card
          </label>
          <button className="btn btn-line" type="submit">
            Remove visit
          </button>
        </form>
      ) : null}
    </div>
  );
}

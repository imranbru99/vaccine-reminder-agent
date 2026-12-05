import { notFound, redirect } from "next/navigation";
import { canEditPerson, visiblePeople } from "@/lib/access";
import { PageIntro } from "@/components/bits";
import { VisitForm } from "@/components/forms";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit visit" };

export default async function EditVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const visit = await prisma.visit.findUnique({ where: { id }, include: { person: true } });
  if (!visit) notFound();
  if (!canEditPerson(user, visit.person.userId)) redirect("/forbidden");
  const people = (await visiblePeople(user)).filter((person) => person.active || person.id === visit.personId);

  return (
    <div className="stack">
      <PageIntro kicker="Visits" title="Edit the visit" lede="Change the name or the due date the clinic wrote. Marking done or skipped is also on the visit page." />
      <VisitForm
        people={people}
        visit={{
          id: visit.id,
          personId: visit.personId,
          name: visit.name,
          dueOn: isoDate(visit.dueOn),
          status: visit.status,
          note: visit.note,
        }}
      />
    </div>
  );
}

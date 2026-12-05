import { notFound, redirect } from "next/navigation";
import { canEditPerson, canWriteAllCards } from "@/lib/access";
import { PageIntro } from "@/components/bits";
import { PersonForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit card" };

export default async function EditPersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const person = await prisma.person.findUnique({ where: { id } });
  if (!person) notFound();
  if (!canEditPerson(user, person.userId)) redirect("/forbidden");
  const assign = canWriteAllCards(user);
  const taken = await prisma.person.findMany({
    where: { userId: { not: null }, NOT: { id: person.id } },
    select: { userId: true },
  });
  const accounts = assign
    ? await prisma.user.findMany({
        where: { active: true, id: { notIn: taken.flatMap((row) => (row.userId ? [row.userId] : [])) } },
        select: { id: true, name: true, email: true },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <div className="stack">
      <PageIntro kicker={person.chartCode} title="Edit the card" lede="Change the printed name or the clinic note. The chart code stays." />
      <PersonForm
        canAssign={assign}
        accounts={accounts}
        person={{
          id: person.id,
          displayName: person.displayName,
          chartCode: person.chartCode,
          clinicNote: person.clinicNote,
          active: person.active,
          userId: person.userId,
        }}
      />
    </div>
  );
}

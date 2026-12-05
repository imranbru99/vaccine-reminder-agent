import { personWhere } from "@/lib/access";
import { ConfirmNote, Empty, PageIntro, VisitPass } from "@/components/bits";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Board" };

export default async function BoardPage() {
  const user = await requireUser();
  const [brand, people] = await Promise.all([
    publicBrand(),
    prisma.person.findMany({
      where: personWhere(user),
      include: { visits: { orderBy: { dueOn: "asc" } } },
      orderBy: { displayName: "asc" },
    }),
  ]);

  return (
    <div className="stack">
      <PageIntro
        kicker="Board"
        title="Cards on the desk"
        lede={user.role === "USER" ? "You see the card linked to you." : "Staff see every card on this install."}
      />
      <ConfirmNote />
      {people.length === 0 ? (
        <Empty title="No cards yet" body="Open a card and the clinic can load visit names onto it." href="/people/new" action="Open a card" />
      ) : (
        <div className="pass-grid">
          {people.map((person) => (
            <VisitPass key={person.id} clinicName={brand.clinicName} person={person} visits={person.visits} />
          ))}
        </div>
      )}
    </div>
  );
}

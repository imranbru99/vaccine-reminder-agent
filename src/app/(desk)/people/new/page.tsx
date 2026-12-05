import { canWriteAllCards, canWriteCards } from "@/lib/access";
import { PageIntro } from "@/components/bits";
import { PersonForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Open a card" };

export default async function NewPersonPage() {
  const user = await requireUser();
  if (!canWriteCards(user)) {
    return <p>Your role cannot open a card.</p>;
  }
  const assign = canWriteAllCards(user);
  const taken = await prisma.person.findMany({ where: { userId: { not: null } }, select: { userId: true } });
  const accounts = assign
    ? await prisma.user.findMany({
        where: { active: true, id: { notIn: taken.flatMap((row) => (row.userId ? [row.userId] : [])) } },
        select: { id: true, name: true, email: true },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <div className="stack">
      <PageIntro
        kicker="People"
        title="Open a card"
        lede={assign ? "Link an account or leave the card on the desk until someone signs in." : "This card will be linked to you. A chart code is assigned when you save."}
      />
      <PersonForm accounts={accounts} canAssign={assign} />
    </div>
  );
}

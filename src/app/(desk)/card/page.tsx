import Link from "next/link";
import { ConfirmNote, Empty, PageIntro, VisitPass } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Card" };

export default async function CardPage() {
  const user = await requireUser();
  const [brand, person] = await Promise.all([
    publicBrand(),
    prisma.person.findUnique({
      where: { userId: user.id },
      include: { visits: { orderBy: { dueOn: "asc" } } },
    }),
  ]);

  return (
    <div className="stack">
      <PageIntro kicker="Card" title="Your visit card" lede="This is the card linked to the account you used to sign in." />
      <ConfirmNote />
      {person ? (
        <>
          <div className="action-row no-print">
            <PrintButton />
            <Link className="btn btn-line" href={`/people/${person.id}`}>
              Card details
            </Link>
            <Link className="btn btn-ghost" href={`/visits/new?person=${person.id}`}>
              Load a visit
            </Link>
          </div>
          <VisitPass clinicName={brand.clinicName} person={person} visits={person.visits} />
        </>
      ) : (
        <Empty
          title="This account has no card yet"
          body="A member can open one card. Staff can also create cards for other people from the people list."
          href="/people/new"
          action="Open a card"
        />
      )}
    </div>
  );
}

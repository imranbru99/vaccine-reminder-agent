import { canEditPerson, canWriteCards, visiblePeople } from "@/lib/access";
import { PageIntro } from "@/components/bits";
import { VisitForm } from "@/components/forms";
import { todayInputValue } from "@/lib/dates";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Load a visit" };

export default async function NewVisitPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireUser();
  const query = await searchParams;
  if (!canWriteCards(user)) return <p>Your role cannot load a visit.</p>;
  const people = (await visiblePeople(user)).filter((person) => person.active && canEditPerson(user, person.userId));
  const requested = one(query.person);
  const defaultPersonId = people.some((person) => person.id === requested) ? requested : people[0]?.id;

  return (
    <div className="stack">
      <PageIntro
        kicker="Visits"
        title="Load a visit onto a card"
        lede="Type the visit name the clinic wrote and the due date they chose. Leave the status as due unless the desk already marked it."
      />
      {people.length === 0 ? (
        <p>Open a card before loading a visit.</p>
      ) : (
        <VisitForm people={people} defaultPersonId={defaultPersonId} defaultDue={todayInputValue()} />
      )}
    </div>
  );
}

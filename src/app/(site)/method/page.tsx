import { PageIntro } from "@/components/bits";

export const metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Method"
        title="How VISIT_DUE and cardEnabled work"
        lede="The job counts open rows. It does not change them, and it does not fetch a timetable."
      />
      <h2>What the job looks for</h2>
      <p>
        A VISIT_DUE job reads visits whose status is due, whose due date is today or earlier, and whose card is active.
        A payload may name one card. An empty payload covers every active card.
      </p>
      <h2>The flag</h2>
      <p>
        cardEnabled is a setting. When it is true, and the card is linked to an active account that allows notices, the
        job writes one in-app notice listing the visit names still marked due. When the flag is false, the job records
        the count and writes no notice.
      </p>
      <h2>What it refuses to do</h2>
      <p>
        It does not mark a visit done. It does not invent the next name. It does not call a row overdue in a clinical
        sense. It does not say the visit works. Confirm the date with your clinician.
      </p>
    </article>
  );
}

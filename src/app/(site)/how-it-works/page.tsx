import { ConfirmNote, PageIntro } from "@/components/bits";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="How it works"
        title="From a handwritten card to a row"
        lede="Four steps. None of them choose a visit for you."
      />
      <ConfirmNote />
      <h2>1. Open the card</h2>
      <p>The clinic creates a person, or a member registers and receives a blank card with a chart code such as VC-1842.</p>
      <h2>2. Type the visit</h2>
      <p>Staff copy the visit name the clinic wants on the card and pick the due date. The status starts as due unless the desk already knows it was done or skipped.</p>
      <h2>3. Mark it later</h2>
      <p>Due, done, or skipped. Marking changes the status and, for done or skipped, stores the time of the mark. The visit name stays as typed.</p>
      <h2>4. Let the job look</h2>
      <p>VISIT_DUE searches for rows still marked due on or before today. With cardEnabled on, a linked account that allows notices gets one in-app note. The status is left alone.</p>
    </article>
  );
}

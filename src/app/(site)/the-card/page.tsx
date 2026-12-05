import { ConfirmNote, PageIntro } from "@/components/bits";

export const metadata = { title: "The card" };

export default function TheCardPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="The card"
        title="What is printed on a Visit Card"
        lede="A white card with a sky band, a chart code, a name, a note, and the visit lines the clinic loaded."
      />
      <ConfirmNote />
      <h2>Band</h2>
      <p>The sky band shows the clinic name and the words Visit Card. The chart code sits on the right, like VC-1842.</p>
      <h2>Name and note</h2>
      <p>The name is the one the clinic wants on the card. It can differ from the account name. The note is free text from the desk, such as where the card was opened.</p>
      <h2>Lines</h2>
      <p>Each line is a visit: the name the clinic wrote, the due date, and a pill that says Due, Done, or Skipped. Open a line to change the mark. The line does not contain a claim about protection.</p>
    </article>
  );
}

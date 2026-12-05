import { PageIntro } from "@/components/bits";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Terms"
        title="How to use this desk"
        lede="Visit Card is a record the clinic maintains. It is not a clinician and it is not an official timetable."
      />
      <p>Use the card to store visit names and due dates the clinic has already chosen. Do not treat a status mark as permission to skip or attend a visit. Confirm the list with your clinician.</p>
      <p>Staff may load and mark visits. Staff may not edit role permissions or delete accounts. Admins may. Do not share a password. Do not put a private note about another person into a public journal post.</p>
      <p>The VISIT_DUE job writes an in-app notice when cardEnabled is on. A notice is a reminder that a row is still marked due. It is not an instruction and it does not say that a visit works.</p>
      <p>This demo install does not take payment. Plan prices on the public page are labels only. Software contact: Imran Ahmed, me@imrandev.bd.</p>
    </article>
  );
}

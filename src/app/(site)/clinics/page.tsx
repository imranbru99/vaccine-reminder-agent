import { PageIntro } from "@/components/bits";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "Clinics" };

export default async function ClinicsPage() {
  const brand = await publicBrand();
  return (
    <article className="prose">
      <PageIntro
        kicker="Clinics"
        title={`${brand.clinicName} keeps its own list`}
        lede="This install is set up for one clinic desk. The visits on a card are the ones that desk typed."
      />
      <p>
        {brand.clinicName} sits on Harbourside Walk in Bristol for this demo. The desk loads a person, prints a chart
        code, and adds the visit names it wants that person to see. Another clinic would use its own names. Visit Card
        does not share one national list between them.
      </p>
      <p>
        Staff at the desk can open cards, load visits, export CSV, and queue VISIT_DUE. They cannot edit roles or delete
        user accounts. An admin can. Members sign in and see the card linked to them.
      </p>
      <p>Mail for this clinic install is {brand.supportEmail}. Confirm any date with your clinician before you travel.</p>
    </article>
  );
}

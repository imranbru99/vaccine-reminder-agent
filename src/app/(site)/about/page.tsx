import { ConfirmNote, PageIntro } from "@/components/bits";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="prose">
      <PageIntro
        kicker="About"
        title={`${brand.companyName} is a clinic desk, not a national timetable`}
        lede={`${brand.clinicName} uses this install to keep the visit names it types onto a person's card.`}
      />
      <ConfirmNote />
      <p>
        A card has a chart code, the name printed for that person, a clinic note, and a list of visits. Each visit has a
        name, a due date, and a status of due, done, or skipped. That is the whole clinical record this app stores.
      </p>
      <p>
        The list belongs to the clinic that typed it. Visit Card does not download a government schedule, does not invent
        the next visit, and does not describe whether a visit works. If a date looks wrong, confirm it with your clinician.
      </p>
      <p>
        Accounts are admin, staff, or member. Staff can load visits and run the VISIT_DUE job. Staff cannot edit role
        permissions or delete accounts. Members see the card linked to their sign-in.
      </p>
      <h2>Who to write to</h2>
      <p>
        Software contact is Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>, and{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>. Clinic mail for this install is {brand.supportEmail}.
      </p>
    </article>
  );
}

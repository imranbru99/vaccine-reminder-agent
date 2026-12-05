import { ConfirmNote, PageIntro, SavedNote } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { one } from "@/lib/format";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [query, user, brand] = await Promise.all([searchParams, getSessionUser(), publicBrand()]);
  return (
    <div className="split">
      <div>
        <PageIntro
          kicker="Contact"
          title="Write to the desk"
          lede={`Clinic mail is ${brand.supportEmail}. Software questions go to Imran Ahmed at me@imrandev.bd.`}
        />
        <ConfirmNote />
        <SavedNote flag={one(query.saved)} text="The message is in the workshop inbox." />
        <ContactForm name={user?.name ?? ""} email={user?.email ?? ""} />
      </div>
      <aside className="panel">
        <h2>What to include</h2>
        <p>Name the chart code if you have one. Say which visit row you mean. Do not send a request for a clinical decision through this form.</p>
        <p>
          GitHub: <a href="https://github.com/imranbru99">imranbru99</a>
        </p>
      </aside>
    </div>
  );
}

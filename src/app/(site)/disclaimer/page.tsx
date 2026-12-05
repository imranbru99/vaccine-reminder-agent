import { PageIntro } from "@/components/bits";
import { CONFIRM, NO_EFFICACY } from "@/lib/copy";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Disclaimer" title="Read this before you trust a row" lede={CONFIRM} />
      <p>{NO_EFFICACY}</p>
      <p>
        Visit Card is software for a clinic&apos;s own list. It is not an official immunisation schedule from a government or
        a health authority. It does not decide who should attend, which visit comes next, or what a skipped row means for
        a person.
      </p>
      <p>
        If a name or a date disagrees with what your clinician said, follow the clinician. Use the card as the copy the
        desk stored, then ask.
      </p>
      <p>Software contact: Imran Ahmed, me@imrandev.bd, https://github.com/imranbru99.</p>
    </article>
  );
}

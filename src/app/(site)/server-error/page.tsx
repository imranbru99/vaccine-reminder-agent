import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "If a page fails" };

export default function ServerErrorPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="If a page fails"
        title="A failed view does not rewrite the card"
        lede="Visit Card does not publish a separate /500 address. If a page cannot finish, the error view offers Try again."
      />
      <p>
        Saved visits, marks, and notices stay in the database. Refresh, or use Try again on the error view. If the card
        still will not open, sign in once more. The session cookie lasts seven days.
      </p>
      <p>
        This page is ordinary content so the desk can read what to do. It is not an error response. Write to Imran Ahmed
        at me@imrandev.bd if the same page fails after a retry.
      </p>
      <p>
        <Link href="/">Return home</Link>
      </p>
    </article>
  );
}

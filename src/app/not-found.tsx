import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Missing</p>
      <h1>That page is not on the card</h1>
      <p className="lede">The address does not match a public page, a visit, or a workshop ledger.</p>
      <Link className="btn" href="/">
        Back to Visit Card
      </Link>
    </main>
  );
}

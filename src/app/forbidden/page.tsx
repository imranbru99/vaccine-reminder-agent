import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Desk</p>
      <h1>That action is not on your role</h1>
      <p className="lede">
        Staff can read cards, load visits, and run VISIT_DUE. Staff cannot edit role permissions or delete accounts. Ask an
        admin if you need one of those.
      </p>
      <Link className="btn" href="/dashboard">
        Back to the desk
      </Link>
    </main>
  );
}

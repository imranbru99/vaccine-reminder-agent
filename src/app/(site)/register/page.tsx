import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="split">
      <div>
        <PageIntro
          kicker="Register"
          title="Open a blank card"
          lede="The account is a member. A card is created with your name and a chart code. No visit is invented for you."
        />
        <RegisterForm />
      </div>
      <aside className="panel">
        <h2>Already on the list?</h2>
        <p>If the clinic already linked a card to an email, sign in instead of opening a second card.</p>
        <Link className="btn btn-line" href="/login">
          Sign in
        </Link>
      </aside>
    </div>
  );
}

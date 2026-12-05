import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { one } from "@/lib/format";
import type { Query } from "@/lib/types";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const next = one(query.next);
  const safe = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/dashboard";
  return (
    <div className="split">
      <div>
        <PageIntro
          kicker="Sign in"
          title="Open your card"
          lede="Use the clinic account you were given. A member sees one card. Staff see the board."
        />
        <LoginForm next={safe} />
      </div>
      <aside className="panel">
        <h2>Demo accounts</h2>
        <table className="ledger">
          <thead>
            <tr>
              <th>Role</th>
              <th>Email</th>
              <th>Password</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Admin</td>
              <td>admin@visitcard.test</td>
              <td>Admin12345!</td>
            </tr>
            <tr>
              <td>Staff</td>
              <td>staff@visitcard.test</td>
              <td>Staff12345!</td>
            </tr>
            <tr>
              <td>Member</td>
              <td>user@visitcard.test</td>
              <td>User12345!</td>
            </tr>
          </tbody>
        </table>
        <p className="muted">The member card is seeded with one visit still marked due.</p>
      </aside>
    </div>
  );
}

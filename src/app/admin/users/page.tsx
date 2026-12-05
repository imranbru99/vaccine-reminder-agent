import Link from "next/link";
import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Accounts" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({
    include: { role: true, person: true },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack">
      <PageIntro kicker="Accounts" title="People who can sign in" lede="Staff can edit accounts except admins. Staff cannot delete an account." />
      <SavedNote flag={one(query.saved)} text="Account list updated." />
      <Link className="btn" href="/admin/users/new">New account</Link>
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Card</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
              <td>{user.email}</td>
              <td>{user.role.name}</td>
              <td>{user.person?.chartCode ?? "—"}</td>
              <td>{user.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  await requirePermission("users.read");
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack">
      <PageIntro kicker="Roles" title="Admin, staff, and member" lede="Editing permissions needs roles.write. The seeded staff role does not have it." />
      <table className="ledger">
        <thead>
          <tr>
            <th>Role</th>
            <th>Accounts</th>
            <th>Permissions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td><Link href={`/admin/roles/${role.id}`}>{role.name}</Link></td>
              <td>{role._count.users}</td>
              <td>{role._count.permissions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

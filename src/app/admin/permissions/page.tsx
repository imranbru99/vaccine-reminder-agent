import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { key: "asc" },
  });
  return (
    <div className="stack">
      <PageIntro kicker="Permissions" title="What each key allows" lede="users.delete and roles.write are withheld from the seeded staff role." />
      {permissions.map((permission) => (
        <article className="panel" key={permission.id}>
          <h2>{permission.name}</h2>
          <p className="muted">{permission.key}</p>
          <p>{permission.description}</p>
          <p>Roles: {permission.roles.map((row) => row.role.name).join(", ") || "None"}</p>
        </article>
      ))}
    </div>
  );
}

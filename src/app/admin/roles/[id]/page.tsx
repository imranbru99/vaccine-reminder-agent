import { notFound } from "next/navigation";
import { ErrorNote, PageIntro, SavedNote } from "@/components/bits";
import { errorText, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Role" };

export default async function RoleDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write");

  return (
    <div className="stack">
      <PageIntro kicker="Role" title={role.name} lede={role.description} />
      <SavedNote flag={one(query.saved)} text="Role saved." />
      <ErrorNote text={errorText(one(query.error))} />
      {role.name === "ADMIN" ? (
        <p>The admin role always passes permission checks on this install, so an admin cannot lock the desk by clearing boxes.</p>
      ) : null}
      {editable ? (
        <form className="panel fields" action={saveRole}>
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required minLength={8} />
          </label>
          <fieldset className="stack">
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label className="check" key={permission.id}>
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
                <span>
                  <strong>{permission.name}</strong> · {permission.key}
                  <br />
                  <span className="muted">{permission.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">Save role</button>
        </form>
      ) : (
        <ul>
          {permissions.filter((permission) => held.has(permission.id)).map((permission) => (
            <li key={permission.id}>
              {permission.name} · {permission.key}
            </li>
          ))}
        </ul>
      )}
      {editable ? null : <p className="muted">Staff can read this role and cannot save changes.</p>}
    </div>
  );
}

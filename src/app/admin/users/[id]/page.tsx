import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorNote, PageIntro, SavedNote } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { errorText, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Account" };

export default async function UserDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true, person: true } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  const canEdit = can(actor, "users.write") && (actor.role === "ADMIN" || user.role.name !== "ADMIN");

  return (
    <div className="stack">
      <PageIntro kicker={user.role.name} title={user.name} lede={user.email} />
      <SavedNote flag={one(query.saved)} text="Account saved." />
      <ErrorNote text={errorText(one(query.error))} />
      <p>
        Card: {user.person ? <Link href={`/people/${user.person.id}`}>{user.person.chartCode}</Link> : "none"}. Notices:{" "}
        {user.notifyOnVisit ? "allowed" : "off"}.
      </p>
      {canEdit ? (
        <UserForm
          roles={choices}
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            roleId: user.roleId,
            active: user.active,
            notifyOnVisit: user.notifyOnVisit,
          }}
        />
      ) : (
        <p>Staff cannot edit an admin account.</p>
      )}
      {can(actor, "users.delete") ? (
        <form className="panel" action={deleteUser}>
          <h2>Delete account</h2>
          <p>The card stays and becomes unlinked. Staff do not see this form.</p>
          <input type="hidden" name="id" value={user.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            I confirm this account should be deleted
          </label>
          <button className="btn btn-line" type="submit">Delete account</button>
        </form>
      ) : (
        <p className="muted">Your role cannot delete accounts.</p>
      )}
    </div>
  );
}

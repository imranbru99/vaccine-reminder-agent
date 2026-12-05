"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { savePerson, saveVisit } from "@/server/visit-actions";
import type { AccountOption, FormState, PersonOption } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name on the account
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <p className="muted">A blank card is opened with this account. The clinic loads visit names and due dates later.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a card"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={8} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnVisit,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnVisit: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Account name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnVisit" defaultChecked={notifyOnVisit} />
        Write an in-app notice when a VISIT_DUE job finds a due visit on my card
      </label>
      <p className="muted">This does not rename the card. The card keeps the name the clinic printed.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function PersonForm({
  person,
  accounts,
  canAssign,
}: {
  person?: { id: string; displayName: string; chartCode: string; clinicNote: string; active: boolean; userId: string | null };
  accounts: AccountOption[];
  canAssign: boolean;
}) {
  const [state, action, pending] = useActionState(savePerson, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {person ? <input type="hidden" name="id" value={person.id} /> : null}
      {person ? <p className="muted">Chart code {person.chartCode}. It stays with this card.</p> : null}
      <label>
        Name printed on the card
        <input name="displayName" defaultValue={person?.displayName ?? ""} required minLength={2} maxLength={80} />
      </label>
      <label>
        Clinic note
        <textarea name="clinicNote" defaultValue={person?.clinicNote ?? ""} maxLength={500} />
      </label>
      {canAssign ? (
        <>
          <label>
            Linked account
            <select name="userId" defaultValue={person?.userId ?? ""}>
              <option value="">No linked account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name} · {account.email}
                </option>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" name="active" defaultChecked={person ? person.active : true} />
            Card is active
          </label>
        </>
      ) : (
        <input type="hidden" name="active" value="on" />
      )}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : person ? "Save card" : "Open card"}
      </button>
    </form>
  );
}

export function VisitForm({
  visit,
  people,
  defaultPersonId,
  defaultDue = "",
}: {
  visit?: { id: string; personId: string; name: string; dueOn: string; status: string; note: string };
  people: PersonOption[];
  defaultPersonId?: string;
  defaultDue?: string;
}) {
  const [state, action, pending] = useActionState(saveVisit, initial);
  const personId = visit?.personId || defaultPersonId || people[0]?.id || "";
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {visit?.id ? <input type="hidden" name="id" value={visit.id} /> : null}
      <label>
        Card
        <select name="personId" defaultValue={personId} required>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.displayName} · {person.chartCode}
            </option>
          ))}
        </select>
      </label>
      <label>
        Visit name the clinic wrote
        <input name="name" defaultValue={visit?.name ?? ""} required minLength={2} maxLength={120} />
      </label>
      <div className="inline-fields">
        <label>
          Due date
          <input name="dueOn" type="date" defaultValue={visit?.dueOn || defaultDue} required />
        </label>
        <label>
          Status
          <select name="status" defaultValue={visit?.status ?? "due"}>
            <option value="due">Due</option>
            <option value="done">Done</option>
            <option value="skipped">Skipped</option>
          </select>
        </label>
      </div>
      <label>
        Note
        <textarea name="note" defaultValue={visit?.note ?? ""} maxLength={400} />
      </label>
      <p className="muted">Type the words the clinic used. Visit Card does not supply a government timetable.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : visit?.id ? "Save visit" : "Load visit"}
      </button>
    </form>
  );
}

export function UserForm({
  user,
  roles,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnVisit: boolean;
  };
  roles: Array<{ id: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={user?.name ?? ""} required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={user?.email ?? ""} required />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={user?.phone ?? ""} maxLength={40} />
        </label>
        <label>
          Role
          <select name="roleId" defaultValue={user?.roleId ?? roles[0]?.id}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Address
        <input name="address" defaultValue={user?.address ?? ""} maxLength={180} />
      </label>
      <label>
        {user ? "Replacement password (leave blank to keep the current one)" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} maxLength={72} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user ? user.active : true} />
        Account is active
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnVisit" defaultChecked={user ? user.notifyOnVisit : true} />
        Allow VISIT_DUE notices
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : user ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={post?.title ?? ""} required minLength={4} maxLength={140} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug ?? ""} maxLength={80} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={post?.excerpt ?? ""} required minLength={8} maxLength={280} />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={post?.content ?? ""} required minLength={20} maxLength={12000} />
      </label>
      <label>
        Author name
        <input name="authorName" defaultValue={post?.authorName ?? "Visit Card"} maxLength={80} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post ? post.published : true} />
        Published
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : post ? "Save post" : "Publish post"}
      </button>
    </form>
  );
}

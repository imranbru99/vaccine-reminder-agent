import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <PageIntro kicker="Quotes" title="Home page quotes" lede="Keep quotes about the desk. Do not claim that a visit works." />
      <SavedNote flag={one(query.saved)} text="Quotes updated." />
      {one(query.error) === "fields" ? <p className="note-bad">Check the name, role, and quote.</p> : null}
      {rows.map((row) => (
        <form className="panel fields" action={saveTestimonial} key={row.id}>
          <input type="hidden" name="id" value={row.id} />
          <label>Name<input name="name" defaultValue={row.name} /></label>
          <label>Role<input name="role" defaultValue={row.role} /></label>
          <label>Quote<textarea name="quote" defaultValue={row.quote} /></label>
          <label>Sort<input name="sortOrder" type="number" defaultValue={row.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="published" defaultChecked={row.published} />Published</label>
          <button className="btn" type="submit">Save quote</button>
        </form>
      ))}
      {rows.map((row) => (
        <form action={deleteTestimonial} key={`del-${row.id}`}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">Remove {row.name}</button>
        </form>
      ))}
      <form className="panel fields" action={saveTestimonial}>
        <h2>Add a quote</h2>
        <label>Name<input name="name" required /></label>
        <label>Role<input name="role" required /></label>
        <label>Quote<textarea name="quote" required /></label>
        <label>Sort<input name="sortOrder" type="number" defaultValue={rows.length + 1} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked />Published</label>
        <button className="btn" type="submit">Add quote</button>
      </form>
    </div>
  );
}

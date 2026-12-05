import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Plans" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <PageIntro kicker="Plans" title="Published prices" lede="These labels do not take payment." />
      <SavedNote flag={one(query.saved)} text="Plans updated." />
      {one(query.error) === "fields" ? <p className="note-bad">Check the plan fields.</p> : null}
      {plans.map((plan) => (
        <form className="panel fields" key={plan.id} action={savePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <label>Name<input name="name" defaultValue={plan.name} /></label>
          <div className="inline-fields">
            <label>Price<input name="price" defaultValue={plan.price} /></label>
            <label>Period<input name="period" defaultValue={plan.period} /></label>
          </div>
          <label>Description<textarea name="description" defaultValue={plan.description} /></label>
          <label>Features, one per line<textarea name="features" defaultValue={plan.features} /></label>
          <label>Sort<input name="sortOrder" type="number" defaultValue={plan.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />Highlight</label>
          <button className="btn" type="submit">Save plan</button>
        </form>
      ))}
      {plans.map((plan) => (
        <form action={deletePlan} key={`del-${plan.id}`}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-ghost" type="submit">Remove {plan.name}</button>
        </form>
      ))}
      <form className="panel fields" action={savePlan}>
        <h2>Add a plan</h2>
        <label>Name<input name="name" required /></label>
        <label>Price<input name="price" required /></label>
        <label>Period<input name="period" defaultValue="month" /></label>
        <label>Description<textarea name="description" required /></label>
        <label>Features<textarea name="features" /></label>
        <button className="btn" type="submit">Add plan</button>
      </form>
    </div>
  );
}

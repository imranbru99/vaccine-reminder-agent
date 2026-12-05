import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Plans"
        title="Desk sizes"
        lede="These figures describe the install. This copy does not take payment and does not unlock a clinical claim."
      />
      <div className="plan-grid">
        {plans.map((plan) => (
          <article className="card" key={plan.id} style={plan.highlighted ? { borderColor: "#0284c7" } : undefined}>
            <p className="kicker">{plan.highlighted ? "Desk favourite" : "Plan"}</p>
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong> / {plan.period}
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      {plans.length === 0 ? <p>No plans are published yet.</p> : null}
    </div>
  );
}

import { PageIntro } from "@/components/bits";

export const metadata = { title: "Export" };

export default function AdminExportPage() {
  return (
    <div className="stack">
      <PageIntro kicker="CSV" title="Export every card" lede="The workshop download includes every visit on this install." />
      <p>
        <a className="btn" href="/api/visits/export?scope=all">Download all visits</a>
      </p>
      <p>
        <a href="/api/visits/export?scope=all&status=due">Due only</a>
      </p>
    </div>
  );
}

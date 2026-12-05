import { PageIntro } from "@/components/bits";
import { CONFIRM } from "@/lib/copy";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <article className="prose">
      <PageIntro kicker="Guide" title="Using the desk" lede={CONFIRM} />
      <h2>Members</h2>
      <p>Open Card to see the chart linked to you. Load a visit only with the name and date the clinic gave you. Mark it due, done, or skipped when the desk asks you to record that mark.</p>
      <h2>Staff</h2>
      <p>Use People to open cards, Visits to load names, and the workshop to queue VISIT_DUE. You cannot edit role permissions or delete accounts. Those actions stay with an admin.</p>
      <h2>The flag</h2>
      <p>cardEnabled lives in workshop settings. Off means the job writes no notice. On means a linked person who allows notices gets one in-app note. The visit status does not change either way.</p>
      <h2>CSV</h2>
      <p>Export from the CSV page. Open it in a spreadsheet. Do not treat the file as an official schedule.</p>
    </article>
  );
}

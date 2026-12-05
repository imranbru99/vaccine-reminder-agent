import Link from "next/link";
import { ErrorNote, PageIntro, SavedNote } from "@/components/bits";
import { errorText, formatDayTime, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { enqueueVisitDueJob, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.person.findMany({ where: { active: true }, orderBy: { displayName: "asc" } }),
  ]);
  const saved = one(query.saved);
  const processed = one(query.processed);

  return (
    <div className="stack">
      <PageIntro kicker="Jobs" title="VISIT_DUE queue" lede="The job finds visits still marked due. It writes a notice only when cardEnabled is on." />
      <SavedNote
        flag={saved}
        text={
          saved === "queued"
            ? "A matching VISIT_DUE job is already waiting."
            : processed
              ? `Processed ${processed}. Completed ${one(query.completed)}. Failed ${one(query.failed)}.`
              : "Job queued."
        }
      />
      <ErrorNote text={errorText(one(query.error))} />
      <form className="panel fields" action={enqueueVisitDueJob}>
        <label>
          Card
          <select name="personId" defaultValue="">
            <option value="">Every active card</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.displayName} · {person.chartCode}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">Queue VISIT_DUE</button>
      </form>
      <form action={processJobs}>
        <button className="btn btn-line" type="submit">Process due jobs</button>
      </form>
      <table className="ledger">
        <thead>
          <tr>
            <th>Type</th>
            <th>Status</th>
            <th>When</th>
            <th>By</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td><Link href={`/admin/jobs/${job.id}`}>{job.type}</Link></td>
              <td>{job.status}</td>
              <td>{formatDayTime(job.createdAt)}</td>
              <td>{job.createdBy?.email ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

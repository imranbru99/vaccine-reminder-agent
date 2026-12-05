import { notFound } from "next/navigation";
import { PageIntro, SavedNote } from "@/components/bits";
import { formatDayTime, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <div className="stack">
      <PageIntro kicker={job.status} title={job.type} lede={job.createdBy ? `Queued by ${job.createdBy.email}` : "Queued without an account"} />
      <SavedNote flag={one(query.saved)} text="Job saved." />
      <dl className="panel">
        <dt>Payload</dt>
        <dd><code>{job.payload}</code></dd>
        <dt>Attempts</dt>
        <dd>{job.attempts}</dd>
        <dt>Run at</dt>
        <dd>{formatDayTime(job.runAt)}</dd>
        <dt>Updated</dt>
        <dd>{formatDayTime(job.updatedAt)}</dd>
        <dt>Result</dt>
        <dd>{job.result || "—"}</dd>
        <dt>Last error</dt>
        <dd>{job.lastError || "—"}</dd>
      </dl>
    </div>
  );
}

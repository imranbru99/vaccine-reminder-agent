import { writeAudit } from "@/lib/audit";
import { endOfDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { cardEnabled } from "@/lib/settings";

export function parseVisitDuePayload(payload: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Job payload must be an object.");
  }
  const raw = parsed as { personId?: unknown };
  if (raw.personId == null || raw.personId === "") return { personId: undefined };
  if (typeof raw.personId !== "string" || raw.personId.length < 8) {
    throw new Error("personId is not a card id.");
  }
  return { personId: raw.personId };
}

export async function applyVisitDue(personId: string | undefined, actorId: string | null) {
  const visits = await prisma.visit.findMany({
    where: {
      status: "due",
      dueOn: { lte: endOfDay(new Date()) },
      person: { active: true, ...(personId ? { id: personId } : {}) },
    },
    include: { person: { include: { user: true } } },
    orderBy: [{ dueOn: "asc" }, { name: "asc" }],
  });

  const enabled = await cardEnabled();
  if (!enabled) {
    return `cardEnabled is off. VISIT_DUE found ${visits.length} due visit(s). No notice was written. Statuses were not changed.`;
  }

  const groups = new Map<string, typeof visits>();
  for (const visit of visits) {
    const list = groups.get(visit.personId) ?? [];
    list.push(visit);
    groups.set(visit.personId, list);
  }

  let notices = 0;
  let quiet = 0;
  for (const group of groups.values()) {
    const person = group[0].person;
    const account = person.user;
    if (!account || !account.active || !account.notifyOnVisit) {
      quiet += 1;
      continue;
    }
    const names = group.map((visit) => visit.name).join("; ");
    await prisma.notification.create({
      data: {
        userId: account.id,
        title: "A visit on your card is still due",
        body: `${person.displayName} (${person.chartCode}) has ${group.length} visit(s) still marked due: ${names}. Confirm the date with your clinician. This is the clinic's own list, not a government schedule.`,
      },
    });
    notices += 1;
    await writeAudit(actorId, "visit.due.notice", "Person", person.id, `VISIT_DUE notice for ${group.length} visit(s) on ${person.chartCode}.`);
  }

  return `VISIT_DUE found ${visits.length} due visit(s) across ${groups.size} card(s). Wrote ${notices} notice(s) because cardEnabled is on. ${quiet} card(s) had no linked account or had notices turned off. Statuses were not changed.`;
}

export async function enqueueVisitDue(personId: string | undefined, createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "VISIT_DUE", status: "pending" },
    select: { payload: true },
  });
  const target = personId ?? "";
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { personId?: string };
      return (parsed.personId ?? "") === target;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "VISIT_DUE",
      payload: JSON.stringify(personId ? { personId } : {}),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "VISIT_DUE") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseVisitDuePayload(payload);
  return applyVisitDue(parsed.personId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}

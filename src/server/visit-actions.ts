"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditPerson, canWriteAllCards, canWriteCards } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { makeChartCode } from "@/lib/chart";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText, parseVisit } from "@/lib/validators";
import { requireUser } from "@/server/session";

function touch() {
  revalidatePath("/dashboard");
  revalidatePath("/card");
  revalidatePath("/board");
  revalidatePath("/people");
  revalidatePath("/visits");
  revalidatePath("/due");
  revalidatePath("/calendar");
  revalidatePath("/history");
  revalidatePath("/admin");
}

export async function savePerson(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteCards(actor)) return { error: "You cannot edit cards." };

  const id = String(formData.get("id") || "");
  const displayName = cleanText(formData.get("displayName"), 80);
  const clinicNote = cleanText(formData.get("clinicNote"), 500);
  const active = String(formData.get("active") || "") === "on";
  if (displayName.length < 2) return { error: "Enter the name printed on the card." };

  const assignAll = canWriteAllCards(actor);

  if (id) {
    const existing = await prisma.person.findUnique({ where: { id } });
    if (!existing) return { error: "That card was not found." };
    if (!canEditPerson(actor, existing.userId)) return { error: "That card is not yours to edit." };

    let userId = existing.userId;
    if (assignAll) {
      const requested = String(formData.get("userId") || "");
      if (!requested) {
        userId = null;
      } else {
        const account = await prisma.user.findFirst({ where: { id: requested, active: true } });
        if (!account) return { error: "Choose an active account, or leave the card unlinked." };
        const clash = await prisma.person.findFirst({ where: { userId: account.id, NOT: { id } } });
        if (clash) return { error: "That account already has a card." };
        userId = account.id;
      }
    }

    await prisma.person.update({
      where: { id },
      data: { displayName, clinicNote, active: assignAll ? active : existing.active, userId },
    });
    await writeAudit(actor.id, "person.update", "Person", id, `Updated card ${existing.chartCode}.`);
    touch();
    redirect(`/people/${id}?saved=1`);
  }

  let userId: string | null = actor.id;
  if (assignAll) {
    const requested = String(formData.get("userId") || "");
    if (!requested) {
      userId = null;
    } else {
      const account = await prisma.user.findFirst({ where: { id: requested, active: true } });
      if (!account) return { error: "Choose an active account, or leave the card unlinked." };
      const clash = await prisma.person.findFirst({ where: { userId: account.id } });
      if (clash) return { error: "That account already has a card." };
      userId = account.id;
    }
  } else {
    const clash = await prisma.person.findUnique({ where: { userId: actor.id } });
    if (clash) return { error: "You already have a card." };
  }

  const created = await prisma.person.create({
    data: {
      displayName,
      clinicNote,
      active: true,
      userId,
      chartCode: await makeChartCode(),
    },
  });
  await writeAudit(actor.id, "person.create", "Person", created.id, `Opened card ${created.chartCode}.`);
  touch();
  redirect(`/people/${created.id}?saved=1`);
}

export async function deletePerson(formData: FormData) {
  const actor = await requireUser();
  if (!canWriteAllCards(actor)) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/people/${id}?error=confirm`);
  const person = await prisma.person.findUnique({ where: { id } });
  if (!person) redirect("/people");
  await prisma.person.delete({ where: { id } });
  await writeAudit(actor.id, "person.delete", "Person", id, `Removed card ${person.chartCode}. Visits on that card were removed with it.`);
  touch();
  redirect("/people?saved=1");
}

export async function saveVisit(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteCards(actor)) return { error: "You cannot edit visits." };
  const parsed = parseVisit(formData);
  if (!parsed.ok) return { error: parsed.error };

  const person = await prisma.person.findUnique({ where: { id: parsed.data.personId } });
  if (!person || !person.active) return { error: "Choose an active card." };
  if (!canEditPerson(actor, person.userId)) return { error: "That card is not yours to edit." };

  const id = String(formData.get("id") || "");
  const markedAt = parsed.data.status === "due" ? null : new Date();

  if (id) {
    const existing = await prisma.visit.findUnique({ where: { id }, include: { person: true } });
    if (!existing) return { error: "That visit was not found." };
    if (!canEditPerson(actor, existing.person.userId)) return { error: "That visit is not yours to edit." };
    if (!canWriteAllCards(actor) && existing.personId !== person.id) {
      return { error: "Keep the visit on your own card." };
    }
    await prisma.visit.update({
      where: { id },
      data: {
        personId: person.id,
        name: parsed.data.name,
        dueOn: parsed.data.dueOn,
        status: parsed.data.status,
        note: parsed.data.note,
        markedAt: parsed.data.status === "due" ? null : existing.markedAt ?? markedAt,
      },
    });
    await writeAudit(actor.id, "visit.update", "Visit", id, `Updated ${parsed.data.name} on ${person.chartCode}.`);
    touch();
    redirect(`/visits/${id}?saved=1`);
  }

  const created = await prisma.visit.create({
    data: {
      personId: person.id,
      name: parsed.data.name,
      dueOn: parsed.data.dueOn,
      status: parsed.data.status,
      note: parsed.data.note,
      markedAt,
    },
  });
  await writeAudit(actor.id, "visit.create", "Visit", created.id, `Loaded ${parsed.data.name} onto ${person.chartCode}.`);
  touch();
  redirect(`/visits/${created.id}?saved=1`);
}

export async function markVisit(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  const note = cleanText(formData.get("note"), 400);
  if (status !== "due" && status !== "done" && status !== "skipped") redirect(`/visits/${id}?error=status`);
  const visit = await prisma.visit.findUnique({ where: { id }, include: { person: true } });
  if (!visit) redirect("/visits");
  if (!canEditPerson(actor, visit.person.userId)) redirect("/forbidden");
  await prisma.visit.update({
    where: { id },
    data: {
      status,
      note,
      markedAt: status === "due" ? null : new Date(),
    },
  });
  await writeAudit(actor.id, "visit.mark", "Visit", id, `Marked ${visit.name} ${status}. The visit name stayed the same.`);
  touch();
  redirect(`/visits/${id}?saved=1`);
}

export async function deleteVisit(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const visit = await prisma.visit.findUnique({ where: { id }, include: { person: true } });
  if (!visit) redirect("/visits");
  if (!canEditPerson(actor, visit.person.userId)) redirect("/forbidden");
  if (formData.get("confirm") !== "on") redirect(`/visits/${id}?error=confirm`);
  await prisma.visit.delete({ where: { id } });
  await writeAudit(actor.id, "visit.delete", "Visit", id, `Removed ${visit.name} from ${visit.person.chartCode}.`);
  touch();
  redirect(`/people/${visit.personId}?saved=1`);
}

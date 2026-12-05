import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllCards(user: SessionUser) {
  return can(user, "cards.read.all");
}

export function canWriteAllCards(user: SessionUser) {
  return can(user, "cards.write.all");
}

export function canWriteCards(user: SessionUser) {
  return can(user, "cards.write.own") || can(user, "cards.write.all");
}

export function canReadCards(user: SessionUser) {
  return can(user, "cards.read.own") || can(user, "cards.read.all");
}

export function personWhere(user: SessionUser): Prisma.PersonWhereInput {
  return seesAllCards(user) ? {} : { userId: user.id };
}

export function visitWhere(user: SessionUser): Prisma.VisitWhereInput {
  return seesAllCards(user) ? {} : { person: { userId: user.id } };
}

export function canViewPerson(user: SessionUser, ownerId: string | null) {
  if (seesAllCards(user)) return true;
  return can(user, "cards.read.own") && ownerId === user.id;
}

export function canEditPerson(user: SessionUser, ownerId: string | null) {
  if (canWriteAllCards(user)) return true;
  return can(user, "cards.write.own") && ownerId === user.id;
}

export async function visiblePeople(user: SessionUser) {
  return prisma.person.findMany({
    where: personWhere(user),
    orderBy: { displayName: "asc" },
    select: { id: true, displayName: true, chartCode: true, userId: true, active: true },
  });
}

export async function cardCounts(where: Prisma.VisitWhereInput) {
  const [due, done, skipped] = await Promise.all([
    prisma.visit.count({ where: { AND: [where, { status: "due" }] } }),
    prisma.visit.count({ where: { AND: [where, { status: "done" }] } }),
    prisma.visit.count({ where: { AND: [where, { status: "skipped" }] } }),
  ]);
  return { due, done, skipped, total: due + done + skipped };
}

import { NextResponse } from "next/server";
import { visitWhere } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const status = url.searchParams.get("status") || "";
  if (scope === "all" && !can(user, "export.visits") && !can(user, "cards.read.all")) {
    return new NextResponse("Not allowed", { status: 403 });
  }
  const where: Prisma.VisitWhereInput = scope === "all" ? {} : visitWhere(user);
  if (status) {
    if (!["due", "done", "skipped"].includes(status)) {
      return new NextResponse("Unknown status", { status: 400 });
    }
    where.status = status;
  }
  const rows = await prisma.visit.findMany({
    where,
    include: { person: { include: { user: { select: { email: true } } } } },
    orderBy: [{ dueOn: "asc" }, { name: "asc" }],
  });
  const csv = toCsv([
    ["chart_code", "person", "visit", "due_on", "status", "note", "linked_email"],
    ...rows.map((row) => [
      row.person.chartCode,
      row.person.displayName,
      row.name,
      isoDate(row.dueOn),
      row.status,
      row.note,
      row.person.user?.email ?? "",
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="visit-card.csv"',
    },
  });
}

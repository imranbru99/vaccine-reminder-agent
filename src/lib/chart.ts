import { prisma } from "@/lib/db";

export async function makeChartCode() {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = `VC-${Math.floor(1000 + Math.random() * 9000)}`;
    const found = await prisma.person.findUnique({ where: { chartCode: code } });
    if (!found) return code;
  }
  return `VC-${Date.now().toString().slice(-8)}`;
}

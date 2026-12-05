import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function cardEnabled() {
  return (await getSetting("cardEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, clinicName] = await Promise.all([
    getSetting("companyName", "Visit Card"),
    getSetting("supportEmail", "hello@visitcard.test"),
    getSetting("clinicName", "North Quay Clinic"),
  ]);
  return { companyName, supportEmail, clinicName };
}

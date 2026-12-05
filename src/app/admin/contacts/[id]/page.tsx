import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { formatDayTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id }, include: { user: true } });
  if (!message) notFound();
  return (
    <article className="stack">
      <PageIntro kicker={formatDayTime(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <p>{message.message}</p>
      <p className="muted">{message.user ? `Signed in as ${message.user.email}` : "Sent without a session."}</p>
    </article>
  );
}

import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { formatDayTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <PageIntro kicker="Messages" title="Contact form" lede="Messages sent from the public page." />
      <table className="ledger">
        <thead>
          <tr>
            <th>Subject</th>
            <th>From</th>
            <th>When</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((message) => (
            <tr key={message.id}>
              <td><Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link></td>
              <td>{message.name}</td>
              <td>{formatDayTime(message.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {messages.length === 0 ? <p>No messages yet.</p> : null}
    </div>
  );
}

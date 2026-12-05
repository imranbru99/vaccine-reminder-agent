import { PageIntro, SavedNote } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireUser();
  const query = await searchParams;
  const person = await prisma.person.findUnique({ where: { userId: user.id } });
  return (
    <div className="stack">
      <PageIntro
        kicker="Profile"
        title="Account details"
        lede="The account name can differ from the name printed on the card. Saving here does not rename the card."
      />
      <SavedNote flag={one(query.saved)} text="Profile saved." />
      <p>
        Signed in as {user.email} · {user.role}
        {person ? ` · card ${person.chartCode}` : " · no card linked"}
      </p>
      <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnVisit={user.notifyOnVisit} />
    </div>
  );
}

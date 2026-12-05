import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <div className="stack">
      <PageIntro kicker="Journal" title="New post" lede="Explain how the card is used. Do not describe whether a visit works." />
      <PostForm />
    </div>
  );
}

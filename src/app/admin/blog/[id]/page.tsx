import { notFound } from "next/navigation";
import { ErrorNote, PageIntro, SavedNote } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { errorText, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="stack">
      <PageIntro kicker={post.slug} title="Edit post" />
      <SavedNote flag={one(query.saved)} text="Post saved." />
      <ErrorNote text={errorText(one(query.error))} />
      <PostForm
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          authorName: post.authorName,
          published: post.published,
        }}
      />
      <form className="panel" action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          I confirm this post should be removed
        </label>
        <button className="btn btn-line" type="submit">Remove post</button>
      </form>
    </div>
  );
}

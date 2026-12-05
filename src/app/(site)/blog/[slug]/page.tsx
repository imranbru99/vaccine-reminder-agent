import { notFound } from "next/navigation";
import { ConfirmNote } from "@/components/bits";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <article className="prose">
      <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      <ConfirmNote />
      {post.content.split("\n\n").map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
    </article>
  );
}

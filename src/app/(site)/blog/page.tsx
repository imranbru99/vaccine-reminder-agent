import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="stack">
      <PageIntro
        kicker="Journal"
        title="Notes from the card desk"
        lede="These posts explain how a clinic list is stored. They are not a schedule and they do not describe whether a visit works."
      />
      {posts.length === 0 ? <p>No posts are published yet.</p> : null}
      {posts.map((post) => (
        <article className="panel" key={post.id}>
          <p className="kicker">{formatDay(post.publishedAt)}</p>
          <h2>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>
          <p>{post.excerpt}</p>
          <p className="muted">{post.authorName}</p>
        </article>
      ))}
    </div>
  );
}

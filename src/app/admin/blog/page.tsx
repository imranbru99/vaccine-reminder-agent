import Link from "next/link";
import { PageIntro, SavedNote } from "@/components/bits";
import { formatDay, one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Journal admin" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div className="stack">
      <PageIntro kicker="Journal" title="Posts" lede="Published posts appear on the public journal. Keep them free of efficacy claims." />
      <SavedNote flag={one(query.saved)} text="Journal updated." />
      <Link className="btn" href="/admin/blog/new">New post</Link>
      <table className="ledger">
        <thead>
          <tr>
            <th>Title</th>
            <th>Slug</th>
            <th>Updated</th>
            <th>Live</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
              <td>{post.slug}</td>
              <td>{formatDay(post.updatedAt)}</td>
              <td>{post.published ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

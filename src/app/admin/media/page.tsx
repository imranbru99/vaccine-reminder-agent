import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import type { Query } from "@/lib/types";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <PageIntro kicker="Media" title="Path register" lede="Rows point at files already in this app. The form does not upload a binary." />
      <SavedNote flag={one(query.saved)} text="Media register updated." />
      {one(query.error) === "fields" ? <p className="note-bad">Check the name, path, and mime type.</p> : null}
      {assets.map((asset) => (
        <form className="panel fields" key={asset.id} action={saveMedia}>
          {asset.path.startsWith("/") ? (
            <p>
              <a href={asset.path}>{asset.name}</a>
            </p>
          ) : null}
          <input type="hidden" name="id" value={asset.id} />
          <label>Name<input name="name" defaultValue={asset.name} /></label>
          <label>Path<input name="path" defaultValue={asset.path} /></label>
          <label>Mime<input name="mime" defaultValue={asset.mime} /></label>
          <label>Note<textarea name="note" defaultValue={asset.note} /></label>
          <button className="btn" type="submit">Save row</button>
        </form>
      ))}
      {assets.map((asset) => (
        <form action={deleteMedia} key={`del-${asset.id}`}>
          <input type="hidden" name="id" value={asset.id} />
          <button className="btn btn-ghost" type="submit">Remove {asset.name}</button>
        </form>
      ))}
      <form className="panel fields" action={saveMedia}>
        <h2>Add a path</h2>
        <label>Name<input name="name" required /></label>
        <label>Path<input name="path" required placeholder="/brand/card-band.svg" /></label>
        <label>Mime<input name="mime" required placeholder="image/svg+xml" /></label>
        <label>Note<textarea name="note" /></label>
        <button className="btn" type="submit">Add row</button>
      </form>
    </div>
  );
}

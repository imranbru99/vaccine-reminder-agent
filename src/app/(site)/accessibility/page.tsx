import { PageIntro } from "@/components/bits";

export const metadata = { title: "Access" };

export default function AccessPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Access"
        title="How the pages are built to be read"
        lede="Sky and white is the palette. Status is also written in words, not colour alone."
      />
      <p>A skip link moves to the main content. Buttons and fields show a sky focus ring. The night sky theme keeps the same contrast idea on a deep blue ground.</p>
      <p>Due, done, and skipped each use a text pill. The card chart code is text, not only a stamp. Tables use header cells. Forms have visible labels.</p>
      <p>The card can be printed. Navigation is hidden in print so the visit list is the page. If a control is hard to use, write to me@imrandev.bd.</p>
    </article>
  );
}

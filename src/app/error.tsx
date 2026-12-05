"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Visit Card</p>
      <h1>This page did not finish</h1>
      <p>The desk hit a problem while drawing this view. Saved visits stay on the card. This page is not a clinical instruction.</p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}

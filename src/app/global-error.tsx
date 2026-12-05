"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Segoe UI, sans-serif", padding: "2rem", background: "#f4f9fd", color: "#0c4a6e" }}>
        <main id="main">
          <p>Visit Card</p>
          <h1>The app hit a problem</h1>
          <p>Try again. A saved card is not changed by this screen, and this screen is not a clinical instruction.</p>
          {error.digest ? <p>Reference {error.digest}</p> : null}
          <button type="button" onClick={() => reset()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}

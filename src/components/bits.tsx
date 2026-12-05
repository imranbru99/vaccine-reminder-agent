import Link from "next/link";
import { CONFIRM } from "@/lib/copy";
import { isoDate, statusLabel } from "@/lib/dates";

export function Logo({ light = false }: { light?: boolean }) {
  const ink = light ? "currentColor" : "#0369a1";
  return (
    <Link href="/" className="brand" style={light ? { color: "inherit" } : undefined}>
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <rect x="5" y="6" width="26" height="24" rx="4" fill={light ? "transparent" : "#ffffff"} stroke={ink} strokeWidth="2" />
        <path d="M5 14h26" stroke="#0284c7" strokeWidth="6" />
        <path d="M10 21h12M10 25h8" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <strong>
        Visit <span>Card</span>
      </strong>
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function SavedNote({ flag, text }: { flag?: string; text: string }) {
  if (!flag) return null;
  return (
    <p className="note-ok" role="status">
      {text}
    </p>
  );
}

export function ErrorNote({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function ConfirmNote() {
  return (
    <p className="confirm" role="note">
      {CONFIRM}
    </p>
  );
}

export function Empty({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      <p className="muted">{body}</p>
      {href && action ? (
        <Link className="btn" href={href}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  return <span className={`pill pill-${status}`}>{statusLabel(status)}</span>;
}

export function VisitPass({
  clinicName,
  person,
  visits,
  linked = true,
}: {
  clinicName: string;
  person: { displayName: string; chartCode: string; clinicNote: string };
  visits: Array<{ id: string; name: string; dueOn: Date; status: string }>;
  linked?: boolean;
}) {
  return (
    <article className="pass" aria-label={`${person.displayName} visit card`}>
      <header className="pass-band">
        <div>
          <p className="pass-kicker">{clinicName}</p>
          <strong>Visit Card</strong>
        </div>
        <span className="chart">{person.chartCode}</span>
      </header>
      <div className="perforation" aria-hidden="true" />
      <div className="pass-body">
        <h2>{person.displayName}</h2>
        <ConfirmNote />
        {person.clinicNote ? <p>{person.clinicNote}</p> : <p className="muted">No clinic note on this card yet.</p>}
        {visits.length === 0 ? (
          <p>No visits are loaded on this card.</p>
        ) : (
          <ul className="pass-list">
            {visits.map((visit) => (
              <li key={visit.id} className="pass-row">
                {linked ? <Link href={`/visits/${visit.id}`}>{visit.name}</Link> : <span>{visit.name}</span>}
                <time dateTime={isoDate(visit.dueOn)}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(visit.dueOn)}</time>
                <StatusPill status={visit.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

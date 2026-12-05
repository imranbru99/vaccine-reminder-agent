import Link from "next/link";
import { Logo } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";

const PUBLIC = [
  ["/about", "About"],
  ["/the-card", "The card"],
  ["/statuses", "Statuses"],
  ["/method", "Method"],
  ["/clinics", "Clinics"],
  ["/features", "Features"],
  ["/pricing", "Plans"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user, companyName }: { user: SessionUser | null; companyName: string }) {
  return (
    <header className="skybar">
      <div className="skybar-row">
        <Logo />
        <span className="sr-only">{companyName}</span>
        <nav className="skybar-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} className="sky-tab" href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Open card
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <p style={{ maxWidth: "40rem", margin: 0 }}>
          Visit Card keeps the visit names and due dates a clinic types onto a person&apos;s card. Confirm the list with
          your clinician. It is not an official government schedule, and it does not say whether a visit works. Software
          contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Clinic mail: {supportEmail}.
        </p>
        <nav aria-label="Footer" className="footer-nav">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/accessibility">Access</Link>
          <Link href="/server-error">If a page fails</Link>
          <a href="https://github.com/imranbru99">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/card", "Card"],
  ["/board", "Board"],
  ["/people", "People"],
  ["/visits", "Visits"],
  ["/due", "Due"],
  ["/calendar", "Calendar"],
  ["/history", "History"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Password"],
] as const;

function navCurrent(path: string, href: string) {
  if (href === "/admin" || href === "/dashboard") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo light />
        <p className="who">{user.name}</p>
        <p className="role-line">{user.role}</p>
        <nav aria-label="Clinic desk">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={navCurrent(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin">
              Workshop
            </Link>
          ) : null}
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="face">
        <div className="face-pad">{children}</div>
      </div>
    </div>
  );
}

const ADMIN = [
  ["/admin", "Overview"],
  ["/admin/people", "Cards"],
  ["/admin/visits", "Visits"],
  ["/admin/due", "Due"],
  ["/admin/export", "CSV"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/audit", "Audit"],
  ["/admin/jobs", "Jobs"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/notifications", "Notices"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plans"],
  ["/admin/media", "Media"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="band">
        <strong>Visit Card workshop</strong>
        <div className="bar-actions">
          <span>{user.name}</span>
          <ThemeToggle />
          <Link className="btn btn-ghost" href="/dashboard">
            Back to the desk
          </Link>
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
      <div className="desk">
        <aside className="rail">
          <nav aria-label="Workshop">
            {ADMIN.map(([href, label]) => (
              <Link key={href} className="nav-link" href={href} aria-current={navCurrent(path, href) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="ledger-pad">{children}</div>
      </div>
    </div>
  );
}

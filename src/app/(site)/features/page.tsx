import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "Features" };

const FEATURES = [
  ["Cards", "Each person has one card with a chart code, a printed name, and a clinic note.", "/the-card"],
  ["Visits", "A visit is a name, a due date, and a status the clinic or the person marked.", "/statuses"],
  ["Desk and workshop", "Members see their card. Staff and admins see the clinic board.", "/clinics"],
  ["CSV", "Download the visits you can see, or every card if your role allows it.", "/how-it-works"],
  ["VISIT_DUE", "A job looks for visits still marked due on or before today and can write a notice.", "/method"],
  ["cardEnabled", "When the flag is off, the job still counts due visits and writes no notice.", "/method"],
  ["Roles", "Admin, staff, and member. Staff cannot edit roles or delete users.", "/faq"],
  ["Audit", "Sign-in, card edits, marks, and job runs are written to the audit log.", "/privacy"],
  ["Journal", "The clinic can publish notes about how the card is used.", "/blog"],
];

export default function FeaturesPage() {
  return (
    <div>
      <PageIntro
        kicker="Features"
        title="What the desk can do"
        lede="Every feature stores or shows a name, a date, or a mark. None of them recommend a visit or describe a result."
      />
      <div className="card-grid">
        {FEATURES.map(([title, body, href]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
            <Link href={href}>Read more</Link>
          </article>
        ))}
      </div>
    </div>
  );
}

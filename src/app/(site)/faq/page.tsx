import { PageIntro } from "@/components/bits";

export const metadata = { title: "FAQ" };

const ITEMS = [
  ["Is this a government schedule?", "No. The clinic types each visit name and due date. Visit Card does not import an official timetable."],
  ["Does a done mark mean the visit worked?", "No. Done means someone marked the row done. The app does not describe whether a visit works."],
  ["What statuses exist?", "Due, done, and skipped. There is no other clinical status."],
  ["Who can delete an account?", "Only a role with users.delete. The seeded staff role does not have it. Admins do."],
  ["Who can edit roles?", "Only a role with roles.write. Staff do not have it. The admin role still passes every check so an admin cannot lock the desk."],
  ["What does VISIT_DUE do?", "It finds visits still marked due whose date is today or earlier. If cardEnabled is on, it writes an in-app notice. It does not change the status."],
  ["What if cardEnabled is off?", "The job reports how many due visits it found and writes no notice."],
  ["Can a member see every card?", "No. A member sees the card linked to their account. Staff and admins see the board."],
];

export default function FaqPage() {
  return (
    <div className="stack">
      <PageIntro kicker="FAQ" title="Questions the desk hears" lede="Short answers about the card, the marks, and the job." />
      {ITEMS.map(([question, answer]) => (
        <details className="faq" key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

import bcrypt from "bcryptjs";
import { startOfDay } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.person.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Visit Card install, including role permissions, account deletion, the cardEnabled flag, and every card.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Clinic desk. Load visit names and due dates, run VISIT_DUE, and edit the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal card. See the visits the clinic loaded and mark them due, done, or skipped.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@visitcard.test",
      passwordHash: adminHash,
      name: "Leila Okonkwo",
      phone: "0117 496 2200",
      address: "14 Harbourside Walk, Bristol",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@visitcard.test",
      passwordHash: staffHash,
      name: "Jonah Hale",
      phone: "0117 496 2214",
      address: "14 Harbourside Walk, Bristol",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@visitcard.test",
      passwordHash: userHash,
      name: "Mara Ellison",
      phone: "0117 496 2288",
      address: "9 Quay Lane, Bristol",
      notifyOnVisit: true,
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Visit Card" },
      { key: "supportEmail", value: "hello@visitcard.test" },
      { key: "clinicName", value: "North Quay Clinic" },
      { key: "cardEnabled", value: "true" },
    ],
  });

  const person = await prisma.person.create({
    data: {
      userId: member.id,
      displayName: "Mara Ellison",
      chartCode: "VC-1842",
      clinicNote: "Card opened at North Quay Clinic. The visit line is the clinic's own list.",
      active: true,
    },
  });

  await prisma.visit.create({
    data: {
      personId: person.id,
      name: "Spring review the clinic wrote on the card",
      dueOn: startOfDay(new Date()),
      status: "due",
      note: "North Quay Clinic wrote this name and today's date on the card. Confirm it with your clinician.",
    },
  });

  await prisma.job.create({
    data: {
      type: "VISIT_DUE",
      payload: JSON.stringify({ personId: person.id }),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();

  await prisma.job.create({
    data: {
      type: "VISIT_DUE",
      payload: JSON.stringify({}),
      status: "pending",
      createdById: admin.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "VISIT_DUE",
      payload: "{",
      status: "failed",
      attempts: 1,
      lastError: "Job payload is not valid JSON.",
      createdById: admin.id,
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "what-a-card-stores",
      title: "What a visit card stores",
      excerpt: "A chart code, a printed name, a clinic note, and visits with a name, a due date, and a status.",
      authorName: "Visit Card",
      published: true,
      content: article([
        "North Quay Clinic keeps one card per person. The card has a chart code such as VC-1842, the name the clinic wants printed, and a short note from the desk.",
        "Each visit line is a name the clinic typed, the due date they chose, and a status of due, done, or skipped. Visit Card does not add a fourth status and does not invent the next line.",
        "The list is the clinic's own. It is not an official government schedule. Confirm the name and the date with your clinician.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "due-done-skipped",
      title: "Due, done, and skipped",
      excerpt: "A mark records what the desk stored. It does not describe whether a visit works.",
      authorName: "Visit Card",
      published: true,
      content: article([
        "Due means the row is still open. If the date is today or earlier, the status stays due until a person marks it.",
        "Done and skipped store the time of the mark and leave the visit name unchanged. Neither word is a result, a score, or a claim that a visit works.",
        "If you are unsure which mark to choose, leave the row due and ask the clinician who wrote the card.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "when-the-job-writes-a-notice",
      title: "When VISIT_DUE writes a notice",
      excerpt: "The job looks for due visits on or before today. A notice is written only while cardEnabled is on.",
      authorName: "Visit Card",
      published: true,
      content: article([
        "VISIT_DUE reads active cards for visits whose status is due and whose due date is today or earlier. A payload can name one card, or cover every card.",
        "If cardEnabled is on, and the card is linked to an active account that allows notices, one in-app notice lists those visit names. If the flag is off, the job records the count and writes nothing.",
        "The job does not change a status, does not fetch a government timetable, and does not say whether the visit works.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Helen Ward",
        role: "Card holder",
        quote: "I can see the visit name North Quay typed and the date beside it. I still confirm it at the desk.",
        sortOrder: 1,
      },
      {
        name: "Samir Iqbal",
        role: "Member",
        quote: "Done means I marked the row. The card has never told me the visit worked.",
        sortOrder: 2,
      },
      {
        name: "Adele Frost",
        role: "Desk staff",
        quote: "I can load visits and run VISIT_DUE. I cannot edit roles or delete an account.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "One card",
        price: "£0",
        period: "month",
        description: "One person, visit names, due dates, and due, done, or skipped marks.",
        features: "Own card\nDue, done, and skipped\nCSV of your visits",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Clinic desk",
        price: "£18",
        period: "month",
        description: "The whole board for one clinic. This copy does not take payment.",
        features: "Every card on the install\nVISIT_DUE notices when cardEnabled is on\nStaff without role edits or account deletion",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Two sites",
        price: "£42",
        period: "month",
        description: "A label for a second clinic install. Each install keeps its own list.",
        features: "Separate clinic name\nSeparate cardEnabled flag\nNo shared government timetable",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Card band",
        path: "/brand/card-band.svg",
        mime: "image/svg+xml",
        note: "Sky band used on the printed card.",
      },
      {
        name: "Chart stamp",
        path: "/brand/chart-stamp.svg",
        mime: "image/svg+xml",
        note: "Stamp shown beside a chart code in desk notes.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Priya Sen",
      email: "priya.sen@example.com",
      subject: "Chart code on the printed card",
      message: "The card I was handed says VC-1842. I want to confirm the spring review line is the one the clinic typed, not a national list.",
      userId: member.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.card",
      entity: "Person",
      entityId: person.id,
      detail: "Seeded VC-1842 for Mara Ellison with one visit still marked due.",
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

export const PERMISSIONS = [
  {
    key: "cards.read.own",
    name: "Read own card",
    description: "View the signed-in person's card, visit names, and due dates.",
  },
  {
    key: "cards.write.own",
    name: "Edit own card",
    description: "Add visits on the signed-in person's card and mark them due, done, or skipped.",
  },
  {
    key: "cards.read.all",
    name: "Read every card",
    description: "View every person's card on this clinic install.",
  },
  {
    key: "cards.write.all",
    name: "Edit every card",
    description: "Load visit names and due dates onto any card, and mark status. This does not change a role.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. The card can remain. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the VISIT_DUE queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due VISIT_DUE jobs and enqueue a card check.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change clinic settings, including the cardEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.visits",
    name: "Export every card",
    description: "Download a CSV of every person's visits.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["cards.read.own", "cards.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

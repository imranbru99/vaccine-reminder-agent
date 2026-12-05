export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnVisit: boolean;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string };

export type Query = Record<string, string | string[] | undefined>;

export type AccountOption = { id: string; name: string; email: string };

export type PersonOption = { id: string; displayName: string; chartCode: string; userId: string | null; active: boolean };

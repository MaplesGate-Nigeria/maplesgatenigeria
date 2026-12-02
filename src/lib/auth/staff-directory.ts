// Staff directory for the admin's Users module. Server-only; one service-role RPC (public.admin_staff_directory,
// execute granted to service_role only) reads Auth accounts, verified TOTP factors and profiles together.
// Callers must have passed requireStaff(["admin"]) first.
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isStaffRole, type StaffRole } from "./roles";

export type StaffState = "invited" | "setup" | "active" | "suspended";
export type StaffMember = {
  id: string;
  email: string;
  name: string;
  role: StaffRole | null;
  active: boolean;
  twoStep: boolean;
  state: StaffState;
  lastSignIn: string | null;
  createdAt: string;
};

type Row = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: string | null;
  is_active: boolean;
  two_step: boolean;
  last_sign_in_at: string | null;
  created_at: string;
};

function toMember(r: Row): StaffMember {
  const state: StaffState = !r.is_active ? "suspended" : !r.last_sign_in_at ? "invited" : r.two_step ? "active" : "setup";
  return {
    id: r.id,
    email: r.email ?? "",
    name: r.display_name || (r.email ?? "").split("@")[0],
    role: isStaffRole(r.role) ? r.role : null,
    active: r.is_active,
    twoStep: r.two_step,
    state,
    lastSignIn: r.last_sign_in_at,
    createdAt: r.created_at,
  };
}

export async function listStaff(): Promise<StaffMember[]> {
  const { data, error } = await createAdminClient().rpc("admin_staff_directory");
  if (error) throw new Error("Couldn't load staff accounts.");
  return (data as Row[])
    .map(toMember)
    .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === "admin" ? -1 : 1));
}

export async function getStaffMember(id: string): Promise<StaffMember | null> {
  const { data, error } = await createAdminClient().rpc("admin_staff_directory", { target: id });
  if (error) throw new Error("Couldn't load that account.");
  const row = (data as Row[])[0];
  return row ? toMember(row) : null;
}

export const STATE_LABEL: Record<StaffState, string> = {
  invited: "Invited",
  setup: "Setting up",
  active: "Active",
  suspended: "Suspended",
};
export const STATE_HINT: Record<StaffState, string> = {
  invited: "Hasn't opened their invite link yet.",
  setup: "Signed in, but hasn't finished two-step sign-in set-up.",
  active: "Signed in with two-step sign-in on.",
  suspended: "Can't open the admin until reactivated.",
};

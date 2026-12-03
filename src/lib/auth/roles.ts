// Roles for the present setup (owner decision, 2026-12-02): staff only, admin + editor, taken from the Project Setup
// and Delivery Guide's Users module ("Editor, Admin"). The guide's other user types (business, customer, user) are
// left out while the shop is a quote catalogue with no customer accounts; a customer role comes back with checkout
// (docs/DECISIONS.md, [Deviation]).
// The role lives in Supabase app_metadata.role, written server-side only (service key), so users can't change it.
export const STAFF_ROLES = ["admin", "editor"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Products and categories: both roles. Shop settings (and later Users, Finance): admin only. */
export const CATALOG_ROLES: StaffRole[] = ["admin", "editor"];
export const SETTINGS_ROLES: StaffRole[] = ["admin"];
/** Deleting products, categories and enquiries: admin only (owner, 2026-12-03). Editors archive instead. */
export const DELETE_ROLES: StaffRole[] = ["admin"];

export function isStaffRole(role: unknown): role is StaffRole {
  return typeof role === "string" && (STAFF_ROLES as readonly string[]).includes(role);
}

export const ROLE_LABEL: Record<StaffRole, string> = { admin: "Admin", editor: "Editor" };

// One staff member: role, access links, two-step reset, suspend / reactivate and delete (admins only).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteStaff, resetTwoStep, setActive } from "@/app/admin/users/actions";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { ResendLinkForm, RoleForm } from "@/components/admin/UserForms";
import { Badge, dangerButton, dateTimeFmt, eyebrow, Flash, PageHeader, Panel, smallButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { getStaffMember, STATE_HINT, STATE_LABEL } from "@/lib/auth/staff-directory";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "User" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

const DONE: Record<string, string> = {
  suspended: "Access suspended. They're signed out of the admin on their next page load.",
  reactivated: "Access restored.",
  "two-step": "Two-step sign-in reset. They'll set it up again the next time they sign in.",
};
const ERRORS: Record<string, string> = {
  self: "You can't change your own account here. Ask another admin.",
  "last-admin": "They're the only active admin. Make someone else an admin first.",
  failed: "That didn't work. Try again.",
};

export default async function UserPage({ params, searchParams }: PageProps<"/admin/users/[id]">) {
  const { user } = await requireStaff(["admin"]);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const member = await getStaffMember(id);
  if (!member) notFound();

  const self = member.id === user.id;
  let lastAdmin = false;
  if (member.role === "admin" && member.active) {
    const { count } = await createAdminClient().from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin").eq("is_active", true).neq("id", id);
    lastAdmin = (count ?? 0) === 0;
  }
  const locked = self ? "You can't change your own role. Ask another admin." : lastAdmin ? "The only active admin can't be made an editor. Make someone else an admin first." : undefined;
  const done = typeof sp.done === "string" ? DONE[sp.done] : undefined;
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;

  return (
    <>
      <PageHeader
        title={member.name}
        crumbs={[{ href: "/admin/users", label: "Users" }]}
        lede={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{member.email}</span>
            <Badge tone={member.state === "active" ? "live" : member.state === "suspended" ? "critical" : member.state === "setup" ? "attention" : "neutral"}>{STATE_LABEL[member.state]}</Badge>
            {self && <span className="text-[13px] font-medium text-navy-600">(this is you)</span>}
          </span>
        }
      />
      {done && <Flash>{done}</Flash>}
      {error && <Flash tone="error">{error}</Flash>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Panel title="Role" description="What they can do in the admin. Changes apply on their next page load.">
            <RoleForm userId={member.id} role={member.role ?? "editor"} locked={locked} />
          </Panel>

          <Panel title="Sign-in link" description={member.state === "invited" ? "Their invite hasn't been used. Send a fresh one if it expired (links last one hour)." : "Send a link to choose a new password, e.g. if they've forgotten it."}>
            <ResendLinkForm userId={member.id} fresh={member.state === "invited"} />
          </Panel>

          {!self && (
            <Panel title="Two-step sign-in" description={member.twoStep ? "On. Reset it if they've lost the phone with their authenticator app; they'll scan a new QR code at their next sign-in." : "Not set up yet. They'll be asked to set it up when they next sign in."}>
              {member.twoStep && (
                <form action={resetTwoStep}>
                  <input type="hidden" name="id" value={member.id} />
                  <ConfirmSubmit message={`Reset two-step sign-in for ${member.name}? They'll need to set it up again.`} className={smallButton}>
                    Reset two-step sign-in
                  </ConfirmSubmit>
                </form>
              )}
            </Panel>
          )}
        </div>

        <div className="space-y-5">
          <Panel title="Summary">
            <dl className="space-y-3 text-[14px]">
              <div>
                <dt className={eyebrow}>Role</dt>
                <dd className="mt-0.5 font-semibold text-navy-900">{member.role ? ROLE_LABEL[member.role] : "No access"}</dd>
              </div>
              <div>
                <dt className={eyebrow}>Status</dt>
                <dd className="mt-0.5 text-navy-800">{STATE_HINT[member.state]}</dd>
              </div>
              <div>
                <dt className={eyebrow}>Two-step sign-in</dt>
                <dd className="mt-0.5 text-navy-800">{member.twoStep ? "On" : "Not set up"}</dd>
              </div>
              <div>
                <dt className={eyebrow}>Last sign-in</dt>
                <dd className="mt-0.5 tabular-nums text-navy-800">{member.lastSignIn ? dateTimeFmt.format(new Date(member.lastSignIn)) : "Never"}</dd>
              </div>
              <div>
                <dt className={eyebrow}>Added</dt>
                <dd className="mt-0.5 tabular-nums text-navy-800">{dateTimeFmt.format(new Date(member.createdAt))}</dd>
              </div>
            </dl>
          </Panel>

          {!self && (
            <Panel title="Access" description={member.active ? "Suspend to block the admin without deleting the account." : "Suspended: they can't open the admin."}>
              <form action={setActive}>
                <input type="hidden" name="id" value={member.id} />
                <input type="hidden" name="active" value={member.active ? "false" : "true"} />
                {member.active ? (
                  lastAdmin ? (
                    <p className="text-[13px] text-navy-600">(The only active admin can&apos;t be suspended.)</p>
                  ) : (
                    <ConfirmSubmit message={`Suspend ${member.name}? They lose access straight away.`} className={smallButton}>Suspend access</ConfirmSubmit>
                  )
                ) : (
                  <ConfirmSubmit message={`Restore access for ${member.name}?`} className={smallButton}>Reactivate</ConfirmSubmit>
                )}
              </form>
            </Panel>
          )}

          {!self && !lastAdmin && (
            <Panel title="Delete user" description="Removes the account for good. Products they edited stay as they are.">
              <form action={deleteStaff}>
                <input type="hidden" name="id" value={member.id} />
                <ConfirmSubmit message={`Delete ${member.name} (${member.email})? This can't be undone.`} className={dangerButton}>Delete user</ConfirmSubmit>
              </form>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

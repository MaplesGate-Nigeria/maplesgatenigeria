// Users (admins only): everyone who can open the admin, with role, status and two-step state, plus the invite form.
import type { Metadata } from "next";
import Link from "next/link";
import { IconChevron, IconLock } from "@/components/admin/icons";
import { InviteForm } from "@/components/admin/UserForms";
import { Badge, dateFmt, eyebrow, Flash, PageHeader, Panel } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { listStaff, STATE_HINT, STATE_LABEL, type StaffState } from "@/lib/auth/staff-directory";

export const metadata: Metadata = { title: "Users" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

const STATE_TONE: Record<StaffState, "live" | "neutral" | "attention" | "critical"> = {
  active: "live",
  setup: "attention",
  invited: "neutral",
  suspended: "critical",
};

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  const { user } = await requireStaff(["admin"]);
  const { deleted } = await searchParams;
  const staff = await listStaff();
  const admins = staff.filter((s) => s.role === "admin" && s.active).length;

  return (
    <>
      <PageHeader title="Users" lede="Everyone who can sign in to this admin. Invite people by email, change what they can do, or remove their access." />
      {deleted && <Flash>User deleted. They can no longer sign in.</Flash>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel
          flush
          title={`${staff.length} ${staff.length === 1 ? "person" : "people"}`}
          description={`${admins} active admin${admins === 1 ? "" : "s"}. Two-step sign-in is required for everyone.`}
        >
          <ul className="divide-y divide-navy-100 border-t border-navy-100">
            {staff.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/users/${s.id}`} className="group flex items-center gap-3 px-4 py-3 hover:bg-navy-50 md:px-5">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-navy-100 text-[12px] font-bold text-navy-900">
                    {s.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14px] font-semibold text-navy-900">{s.name}</span>
                      {s.id === user.id && <span className="text-[12px] font-medium text-navy-600">(you)</span>}
                    </span>
                    <span className="block truncate text-[13px] text-navy-600">{s.email}</span>
                  </span>
                  <span className="hidden w-[84px] text-[13px] font-semibold text-navy-800 sm:block">{s.role ? ROLE_LABEL[s.role] : "No access"}</span>
                  <span className="hidden w-[104px] md:block" title={STATE_HINT[s.state]}>
                    <Badge tone={STATE_TONE[s.state]}>{STATE_LABEL[s.state]}</Badge>
                  </span>
                  <span className="hidden w-[118px] text-right text-[13px] tabular-nums text-navy-600 lg:block">
                    {s.lastSignIn ? dateFmt.format(new Date(s.lastSignIn)) : "Never signed in"}
                  </span>
                  <IconChevron className="size-4 shrink-0 text-navy-400 group-hover:text-navy-900" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-navy-100 px-4 py-3 md:px-5">
            {(Object.keys(STATE_LABEL) as StaffState[]).map((k) => (
              <span key={k} className="text-[12px] text-navy-600">
                <span className="font-semibold text-navy-800">{STATE_LABEL[k]}</span> ({STATE_HINT[k].replace(/\.$/, "").toLowerCase()})
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Invite someone" description="They'll get a branded email with a link to set their password." className="xl:sticky xl:top-20">
          <InviteForm />
          <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-navy-600">
            <IconLock className="mt-0.5 size-3.5 shrink-0" />
            <span>
              <span className={eyebrow}>Security</span> Links work once and expire in an hour. New staff must set up two-step sign-in before the admin opens.
            </span>
          </p>
        </Panel>
      </div>
    </>
  );
}

// One enquiry: everything the visitor sent, ways to reply (email, call, WhatsApp), and the team's follow-up: status
// and an internal note. Admins can delete it.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEnquiry, setEnquiryStatus, updateEnquiry } from "@/app/admin/enquiries/actions";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { EnquiryStatusBadge } from "@/components/admin/EnquiryStatusBadge";
import { IconExternal } from "@/components/admin/icons";
import { dangerButton, dateTimeFmt, eyebrow, Flash, hint, inkButton, input, label, PageHeader, Panel, select, smallButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { STAFF_ROLES } from "@/lib/auth/roles";
import {
  contactMethodLabel,
  ENQUIRY_COLUMNS,
  ENQUIRY_STATUSES,
  kindLabel,
  mapEnquiry,
  timelineLabel,
  whatsappNumber,
} from "@/lib/enquiries/schema";

export const metadata: Metadata = { title: "Enquiry" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

export default async function EnquiryPage({ params, searchParams }: PageProps<"/admin/enquiries/[id]">) {
  const { supabase, user } = await requireStaff(STAFF_ROLES);
  const { id } = await params;
  const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const { data: row } = await supabase.from("enquiries").select(ENQUIRY_COLUMNS).eq("id", id).maybeSingle();
  if (!row) notFound();
  const e = mapEnquiry(row);
  const { data: handler } = e.handledBy
    ? await supabase.from("profiles").select("display_name").eq("id", e.handledBy).maybeSingle()
    : { data: null };

  const quote = e.kind === "quote";
  const first = e.name.split(/\s+/)[0];
  const subject = quote ? `Your quote request: ${e.productName ?? "Maplesgate Nigeria"}` : "Your message to Maplesgate Nigeria";
  const mailto = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hello ${first},\n\n`)}`;
  const wa = whatsappNumber(e.phone);
  const waText = quote ? `Hello ${first}, this is Maplesgate Nigeria about your quote request for ${e.productName ?? "our product"}.` : `Hello ${first}, this is Maplesgate Nigeria replying to your message.`;

  const rows: [string, React.ReactNode][] = [
    ...(quote
      ? ([
          ["Product", e.productSlug ? (
            <Link key="p" href={`/shop/${e.productSlug}`} target="_blank" className="inline-flex items-center gap-1 underline decoration-navy-300 underline-offset-4 hover:decoration-navy-900">
              {e.productName} <IconExternal className="size-3.5" />
            </Link>
          ) : e.productName ?? "—"],
          ["Quantity", e.details.quantity ?? "—"],
          ["Delivery location", e.details.location ?? "—"],
          ["Timeline", e.details.timeline ? timelineLabel(e.details.timeline) : "—"],
          ["Preferred contact", e.details.contactMethod ? contactMethodLabel(e.details.contactMethod) : "—"],
        ] as [string, React.ReactNode][])
      : []),
    ["Name", e.name],
    ...(e.company ? ([["Company", e.company]] as [string, React.ReactNode][]) : []),
    ["Email", <a key="e" href={`mailto:${e.email}`} className="underline decoration-navy-300 underline-offset-4 hover:decoration-navy-900">{e.email}</a>],
    ["Phone", e.phone ? <a key="t" href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="underline decoration-navy-300 underline-offset-4 hover:decoration-navy-900">{e.phone}</a> : "—"],
  ];

  return (
    <>
      <PageHeader
        title={quote ? `Quote: ${e.productName ?? "product"}` : `Message from ${e.name}`}
        crumbs={[{ href: "/admin/enquiries", label: "Enquiries" }]}
        lede={
          <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
            <EnquiryStatusBadge status={e.status} />
            <span>{kindLabel(e.kind)} · received {dateTimeFmt.format(new Date(e.createdAt))}</span>
          </span>
        }
      />
      {saved && <Flash>Saved.</Flash>}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Panel title="What they sent">
            <dl className="divide-y divide-navy-100 border-y border-navy-100 text-[14px]">
              {rows.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-navy-600">{k}</dt>
                  <dd className="font-semibold text-navy-900">{v}</dd>
                </div>
              ))}
            </dl>
            {e.message && (
              <div className="mt-4">
                <p className={eyebrow}>Message</p>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-navy-900">{e.message}</p>
              </div>
            )}
            <p className="mt-4 text-[12px] text-navy-600">
              {e.sourcePath ? `Sent from ${e.sourcePath}. ` : ""}
              {e.notifiedAt ? `Admins were emailed at ${dateTimeFmt.format(new Date(e.notifiedAt))}.` : "The admin email hasn't gone out (check the Resend set-up)."}
            </p>
          </Panel>

          <Panel title="Reply" description="(Opens your email app, phone or WhatsApp. Then set the status so the team knows it's handled.)">
            <div className="flex flex-wrap gap-2">
              <a href={mailto} className={inkButton}>Reply by email</a>
              {e.phone && <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className={smallButton}>Call {e.phone}</a>}
              {wa && (
                <a href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className={smallButton}>
                  WhatsApp <IconExternal className="size-3.5" />
                </a>
              )}
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Follow-up">
            {e.status === "new" && (
              <form action={setEnquiryStatus} className="mb-4">
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="status" value="in_progress" />
                <button type="submit" className={`${inkButton} w-full justify-center`}>I&apos;m handling this</button>
              </form>
            )}
            <form action={updateEnquiry} className="space-y-4">
              <input type="hidden" name="id" value={e.id} />
              <label className="block">
                <span className={label}>Status</span>
                <select name="status" defaultValue={e.status} className={select}>
                  {ENQUIRY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
              <label className="block">
                <span className={label}>Internal note</span>
                <textarea name="note" rows={5} maxLength={5000} defaultValue={e.staffNote ?? ""} className={`${input} resize-y`} />
                <span className={hint}>(Only staff see this. E.g. &ldquo;Called, sending a quote Friday.&rdquo;)</span>
              </label>
              <button type="submit" className={smallButton}>Save</button>
            </form>
            {e.handledAt && (
              <p className="mt-4 border-t border-navy-100 pt-3 text-[12px] text-navy-600">
                Last updated by {handler?.display_name || "a staff member"} on {dateTimeFmt.format(new Date(e.handledAt))}.
              </p>
            )}
          </Panel>

          {user.role === "admin" && (
            <Panel title="Delete" description="(Removes the enquiry for everyone. This can't be undone.)">
              <form action={deleteEnquiry}>
                <input type="hidden" name="id" value={e.id} />
                <ConfirmSubmit message={`Delete this enquiry from ${e.name}? This can't be undone.`} className={dangerButton}>
                  Delete enquiry
                </ConfirmSubmit>
              </form>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

// Enquiries: everything visitors send from the website (Contact form, product quote requests), newest first, as a
// ruled table with status and type filters. Every admin is also emailed about each one as it arrives.
import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryStatusBadge } from "@/components/admin/EnquiryStatusBadge";
import { dateTimeFmt, Flash, input, PageHeader, select, smallButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { STAFF_ROLES } from "@/lib/auth/roles";
import { ENQUIRY_COLUMNS, ENQUIRY_KINDS, ENQUIRY_STATUSES, kindLabel, mapEnquiry } from "@/lib/enquiries/schema";

export const metadata: Metadata = { title: "Enquiries" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { supabase } = await requireStaff(STAFF_ROLES);
  const sp = await searchParams;
  const status = ENQUIRY_STATUSES.some((s) => s.value === one(sp.status)) ? one(sp.status) : "";
  const kind = ENQUIRY_KINDS.some((k) => k.value === one(sp.kind)) ? one(sp.kind) : "";
  const q = one(sp.q).trim().slice(0, 80);

  let query = supabase.from("enquiries").select(ENQUIRY_COLUMNS).order("created_at", { ascending: false }).limit(300);
  if (status) query = query.eq("status", status);
  if (kind) query = query.eq("kind", kind);
  if (q) {
    const term = q.replace(/[%_,()\\]/g, " ");
    query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%,company.ilike.%${term}%,product_name.ilike.%${term}%`);
  }
  const [{ data, error }, { count: newCount }] = await Promise.all([
    query,
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  const enquiries = (data ?? []).map(mapEnquiry);
  const filtered = Boolean(status || kind || q);

  return (
    <>
      <PageHeader
        title="Enquiries"
        lede={
          newCount
            ? `${newCount} new ${newCount === 1 ? "enquiry needs" : "enquiries need"} a reply. Messages and quote requests from the website land here, and every admin is emailed.`
            : "Messages and quote requests from the website land here, and every admin is emailed about each one."
        }
      />
      {sp.deleted && <Flash>Enquiry deleted.</Flash>}
      {error && <Flash tone="error">Couldn&apos;t load enquiries. Refresh to try again.</Flash>}

      <form className="mb-4 grid gap-2 rounded-xl bg-white p-3 shadow-card sm:grid-cols-2 lg:grid-cols-[1fr_170px_190px_auto] lg:items-center" role="search">
        <label className="block">
          <span className="sr-only">Search enquiries</span>
          <input name="q" type="search" defaultValue={q} placeholder="(search by name, email, phone, company or product)" className={`${input} mt-0`} />
        </label>
        <label className="block">
          <span className="sr-only">Status</span>
          <select name="status" defaultValue={status} className={`${select} mt-0`}>
            <option value="">(any status)</option>
            {ENQUIRY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Type</span>
          <select name="kind" defaultValue={kind} className={`${select} mt-0`}>
            <option value="">(any type)</option>
            {ENQUIRY_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
          </select>
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" className={smallButton}>Apply filters</button>
          {filtered && <Link href="/admin/enquiries" className="self-center text-[14px] font-medium text-navy-700 underline-offset-4 hover:underline">Clear</Link>}
        </div>
      </form>

      {enquiries.length === 0 ? (
        <div className="rounded-xl bg-white px-6 py-14 text-center shadow-card">
          <p className="text-[17px] font-bold text-navy-900">{filtered ? "No enquiries match those filters." : "No enquiries yet."}</p>
          {!filtered && <p className="mt-2 text-[15px] text-navy-700">When someone sends the Contact form or asks for a quote on a product, it appears here.</p>}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-card">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="border-b border-navy-100 bg-navy-50/60 text-navy-600">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">From</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Type</th>
                <th scope="col" className="px-4 py-2.5 font-medium">About</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {enquiries.map((e) => (
                <tr key={e.id} className={`group relative hover:bg-navy-50 ${e.status === "new" ? "font-semibold" : ""}`}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/enquiries/${e.id}`} className="block text-[14px] text-navy-900 after:absolute after:inset-0">
                      {e.name}
                    </Link>
                    <span className="block truncate font-normal text-navy-600">{e.email}</span>
                  </td>
                  <td className="px-4 py-3 font-normal text-navy-800">{kindLabel(e.kind)}</td>
                  <td className="max-w-[340px] px-4 py-3 font-normal text-navy-800">
                    <span className="line-clamp-2">
                      {e.kind === "quote"
                        ? `${e.productName ?? "Product"}${e.details.quantity ? ` × ${e.details.quantity}` : ""}${e.details.location ? ` · ${e.details.location}` : ""}`
                        : e.message}
                    </span>
                  </td>
                  <td className="px-4 py-3"><EnquiryStatusBadge status={e.status} /></td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-normal tabular-nums text-navy-700">{dateTimeFmt.format(new Date(e.createdAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

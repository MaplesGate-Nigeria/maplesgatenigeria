"use server";

// Enquiry follow-up: status and an internal note (both staff roles), delete (admins only). The visitor's own fields
// can't be changed: the column grants allow updates to status, staff_note, handled_by and handled_at only.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/dal";
import { SETTINGS_ROLES, STAFF_ROLES } from "@/lib/auth/roles";
import { ENQUIRY_STATUSES } from "@/lib/enquiries/schema";

const updateInput = z.object({
  id: z.uuid(),
  status: z.enum(ENQUIRY_STATUSES.map((s) => s.value) as [string, ...string[]]),
  note: z.string().trim().max(5000),
});

export async function updateEnquiry(formData: FormData) {
  const { supabase, user } = await requireStaff(STAFF_ROLES);
  const v = updateInput.parse({ id: formData.get("id"), status: formData.get("status"), note: formData.get("note") ?? "" });
  const handled = v.status !== "new";
  const { data, error } = await supabase
    .from("enquiries")
    .update({
      status: v.status,
      staff_note: v.note || null,
      handled_by: handled ? user.id : null,
      handled_at: handled ? new Date().toISOString() : null,
    })
    .eq("id", v.id)
    .select("id");
  if (error || !data?.length) throw new Error("Couldn't save the enquiry.");
  revalidatePath("/admin/enquiries");
  redirect(`/admin/enquiries/${v.id}?saved=1`);
}

/** One-click status change from the enquiry page (e.g. "Mark as closed"). */
export async function setEnquiryStatus(formData: FormData) {
  const { supabase, user } = await requireStaff(STAFF_ROLES);
  const id = z.uuid().parse(formData.get("id"));
  const status = updateInput.shape.status.parse(formData.get("status"));
  const handled = status !== "new";
  const { data, error } = await supabase
    .from("enquiries")
    .update({ status, handled_by: handled ? user.id : null, handled_at: handled ? new Date().toISOString() : null })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) throw new Error("Couldn't update the enquiry.");
  revalidatePath("/admin/enquiries");
  redirect(`/admin/enquiries/${id}?saved=1`);
}

export async function deleteEnquiry(formData: FormData) {
  const { supabase } = await requireStaff(SETTINGS_ROLES);
  const id = z.uuid().parse(formData.get("id"));
  const { data, error } = await supabase.from("enquiries").delete().eq("id", id).select("id");
  if (error || !data?.length) throw new Error("Couldn't delete the enquiry.");
  revalidatePath("/admin/enquiries");
  redirect("/admin/enquiries?deleted=1");
}

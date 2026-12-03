// Enquiries from the website's forms: validation (shared by the server actions) and the labels the forms, the admin
// and the notification email use. Table: public.enquiries (supabase/migrations/20261203100000_enquiries.sql).
import { z } from "zod";

export const ENQUIRY_KINDS = [
  { value: "contact", label: "Contact message" },
  { value: "quote", label: "Quote request" },
] as const;
export type EnquiryKind = (typeof ENQUIRY_KINDS)[number]["value"];

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "in_progress", label: "In progress" },
  { value: "closed", label: "Closed" },
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]["value"];

// Quote follow-up questions. Plain, factual options; nothing implies stock, prices or delivery promises.
export const TIMELINES = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-month", label: "Within a month" },
  { value: "1-3-months", label: "In 1 to 3 months" },
  { value: "later", label: "Later than 3 months" },
  { value: "researching", label: "Just researching" },
] as const;

export const CONTACT_METHODS = [
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
] as const;

export const kindLabel = (v: string) => ENQUIRY_KINDS.find((k) => k.value === v)?.label ?? v;
export const statusLabel = (v: string) => ENQUIRY_STATUSES.find((k) => k.value === v)?.label ?? v;
export const timelineLabel = (v: string) => TIMELINES.find((k) => k.value === v)?.label ?? v;
export const contactMethodLabel = (v: string) => CONTACT_METHODS.find((k) => k.value === v)?.label ?? v;

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (max: number, msg: string) => text(max).min(1, msg);
const optional = (max: number) =>
  text(max)
    .optional()
    .transform((v) => (v ? v : null));

const base = {
  name: required(200, "Please enter your name."),
  email: z.string().trim().max(320).pipe(z.email("Please enter a valid email address.")),
  phone: text(60).refine((v) => v.replace(/\D/g, "").length >= 7, "Please enter a phone number we can reach you on."),
};

export const contactInput = z.object({
  ...base,
  message: required(5000, "Please write a short message."),
});

export const quoteInput = z.object({
  ...base,
  company: optional(200),
  productSlug: required(300, "Missing product."),
  quantity: z.coerce
    .number({ error: "Please enter how many you need." })
    .int("Please enter a whole number.")
    .min(1, "Please enter at least 1.")
    .max(100000, "Please enter a smaller number."),
  location: required(200, "Please tell us where it's needed (city and state)."),
  timeline: z.enum(TIMELINES.map((t) => t.value) as [string, ...string[]], { error: "Please choose a timeline." }),
  contactMethod: z.enum(CONTACT_METHODS.map((t) => t.value) as [string, ...string[]], { error: "Please choose how we should contact you." }),
  message: optional(5000),
});

export type QuoteDetails = { quantity: number; location: string; timeline: string; contactMethod: string };

/** Field errors keyed by input name, or a form-level error. */
export type EnquiryState = { ok: true; name: string } | { ok: false; error?: string; fields?: Record<string, string> } | null;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export type Enquiry = {
  id: string;
  kind: EnquiryKind;
  status: EnquiryStatus;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  productId: string | null;
  productName: string | null;
  productSlug: string | null;
  details: Partial<QuoteDetails>;
  sourcePath: string | null;
  staffNote: string | null;
  handledBy: string | null;
  handledAt: string | null;
  notifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export const ENQUIRY_COLUMNS =
  "id, kind, status, name, email, phone, company, message, product_id, product_name, product_slug, details, source_path, staff_note, handled_by, handled_at, notified_at, created_at, updated_at";

export function mapEnquiry(r: Record<string, unknown>): Enquiry {
  return {
    id: String(r.id),
    kind: r.kind as EnquiryKind,
    status: r.status as EnquiryStatus,
    name: String(r.name ?? ""),
    email: String(r.email ?? ""),
    phone: (r.phone as string | null) ?? null,
    company: (r.company as string | null) ?? null,
    message: (r.message as string | null) ?? null,
    productId: (r.product_id as string | null) ?? null,
    productName: (r.product_name as string | null) ?? null,
    productSlug: (r.product_slug as string | null) ?? null,
    details: (r.details as Partial<QuoteDetails>) ?? {},
    sourcePath: (r.source_path as string | null) ?? null,
    staffNote: (r.staff_note as string | null) ?? null,
    handledBy: (r.handled_by as string | null) ?? null,
    handledAt: (r.handled_at as string | null) ?? null,
    notifiedAt: (r.notified_at as string | null) ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

/** Digits-only number for wa.me links (Nigerian local numbers 0XXXXXXXXXX become 234XXXXXXXXXX). */
export function whatsappNumber(phone: string | null) {
  if (!phone) return null;
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = `234${d.slice(1)}`;
  return d.length >= 8 ? d : null;
}

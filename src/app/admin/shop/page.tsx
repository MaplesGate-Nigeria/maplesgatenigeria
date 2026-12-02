import type { Metadata } from "next";
import { ShopModeForm } from "@/components/admin/ShopModeForm";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { SETTINGS_ROLES } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Shop settings" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

export default async function ShopSettingsPage() {
  const { supabase } = await requireStaff(SETTINGS_ROLES);
  const { data } = await supabase.from("shop_settings").select("shop_mode").maybeSingle();
  return (
    <>
      <PageHeader title="Shop settings" lede="Choose what visitors see on the website's Shop page." />
      <Panel className="max-w-[720px]" title="Visibility" description="(Changes apply to the public site straight away.)">
        <ShopModeForm mode={data?.shop_mode === "comingSoon" ? "comingSoon" : "catalog"} />
      </Panel>
      <p className="mt-4 max-w-[720px] text-[13px] leading-relaxed text-navy-600">
        Online checkout (Paystack or Flutterwave) is a later phase. Until then, every product page offers a quote request.
      </p>
    </>
  );
}

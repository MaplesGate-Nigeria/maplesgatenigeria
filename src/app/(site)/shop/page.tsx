// Shop: PLACEHOLDER (owner decision, 2026-11-20). The live shop only holds theme demo products ($0 items), so none
// are carried over and none are invented. TODO(cms): products and product categories in the in-house CMS, with the
// SiteSettings "shop mode" toggle (comingSoon | catalog); catalog mode lists products with a quote CTA. Checkout is
// a later phase (see docs/PLAN.md). No SVGs on this page (owner decision): no illustration, no banner contours. Drop noindex once real products are published.
import type { Metadata } from "next";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ComingSoon } from "@/components/site/ComingSoon";
import { PageBanner } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";

export const metadata: Metadata = {
  title: "Shop",
  description: "The Maplesgate Nigeria shop is coming soon.",
  robots: { index: false, follow: true },
};

export default function ShopPage() {
  return (
    <>
      <PageBanner title="Shop." crumb="Shop" texture={false} />
      <ComingSoon
        title="The shop is coming soon."
        body="Buying online is on the way. In the meantime, every product line below is available today: tell us what you need and an engineer will size it and send you a quote."
        rowsTitle="Product lines available now"
        rows={[
          { label: "Power Generating Sets", body: "Diesel and gas gensets from 10 kVA to 2 MVA.", href: "/services/power-generating-sets" },
          { label: "Equipment & Machinery", body: "Earthmoving, cranes, concrete, mining and more: sales, service and spares.", href: "/services/equipment-machinery" },
          { label: "Agricultural Equipment", body: "Tractors from 45 to 130 HP and a full range of implements.", href: "/services/agricultural-equipment" },
          { label: "Solar systems", body: "Mini-grids, water pumping and lease-to-own options.", href: "/services#solar" },
        ]}
      />
      <div aria-hidden className="h-44 bg-white md:h-56" />
      <ClosingBand>
        <PartnerCta />
      </ClosingBand>
    </>
  );
}

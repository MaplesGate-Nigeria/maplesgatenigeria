// Shop. Catalogue mode lists the products published in the admin (/admin/products), grouped by category as ruled
// directories (no card grids). While the admin's shop mode is "Coming soon", or nothing is published yet, it shows
// the coming-soon page. Nothing here is invented: every product comes from the CMS.
// Checkout (Paystack/Flutterwave) is a later phase; each product offers a quote request instead.
// No SVGs on this page (owner decision): no illustration, no banner contours.
import type { Metadata } from "next";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ComingSoon } from "@/components/site/ComingSoon";
import { PageBanner } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";
import { ShopCatalog } from "@/components/shop/ShopCatalog";
import { getPublishedProducts, getShopMode } from "@/lib/shop/queries";

async function getShop() {
  const [mode, products] = await Promise.all([getShopMode(), getPublishedProducts()]);
  return { live: mode === "catalog" && products.length > 0, products };
}

export async function generateMetadata(): Promise<Metadata> {
  const { live, products } = await getShop();
  return live
    ? {
        title: "Shop",
        description: `Browse ${products.length} product${products.length === 1 ? "" : "s"} from Maplesgate Nigeria: solar, generators, equipment and agricultural machinery. Request a quote online.`,
      }
    : { title: "Shop", description: "The Maplesgate Nigeria shop is coming soon.", robots: { index: false, follow: true } };
}

export default async function ShopPage() {
  const { live, products } = await getShop();
  return (
    <>
      <PageBanner title="Shop." crumb="Shop" texture={false} />
      {live ? (
        <ShopCatalog products={products} />
      ) : (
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
      )}
      <div aria-hidden className="h-44 bg-white md:h-56" />
      <ClosingBand>
        <PartnerCta />
      </ClosingBand>
    </>
  );
}

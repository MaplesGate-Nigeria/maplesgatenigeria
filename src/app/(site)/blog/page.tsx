// Blog: PLACEHOLDER (owner decision, 2026-11-20). The live blog only holds theme demo posts, so none are carried
// over and none are invented. No SVGs on this page (owner decision): no illustration, no banner contours. The banner uses the owner's sunset photo
// (blogPhoto, 2026-11-25). TODO(cms): replace with posts from the in-house CMS (listing: featured post + editorial
// grid; article pages with Lexical rich text, categories, SEO), and drop noindex once the first post is published.
import type { Metadata } from "next";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ComingSoon } from "@/components/site/ComingSoon";
import { PageBanner, blogPhoto } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";

export const metadata: Metadata = {
  title: "Blog",
  description: "News and articles from Maplesgate Nigeria are on the way.",
  robots: { index: false, follow: true },
};

export default function BlogPage() {
  return (
    <>
      <PageBanner title="Blog." crumb="Blog" photo={blogPhoto} />
      <ComingSoon
        title="Articles are on the way."
        body="We're preparing articles on solar power, generators and equipment for homes, businesses and communities in Nigeria. Until they're published, explore our services or talk to an engineer."
        rowsTitle="Explore in the meantime"
        rows={[
          { label: "Solar services", body: "Mini-grids, water pumping, lease-to-own, EPC and site assessments.", href: "/services#solar" },
          { label: "Power Generating Sets", body: "Diesel and gas gensets, 10 kVA – 2 MVA.", href: "/services/power-generating-sets" },
          { label: "About Maplesgate", body: "Our mission, vision and goals.", href: "/about" },
        ]}
      />
      <div aria-hidden className="h-44 bg-white md:h-56" />
      <ClosingBand>
        <PartnerCta />
      </ClosingBand>
    </>
  );
}

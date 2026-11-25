// "Interested in partnering with us on your next project?": the live site's closing call to action on About and
// Services (verbatim). Two tones:
// · dark (default): split layout on the closing navy band (Services and the sub-pages)
// · light: centred on white, as on the live About page (its "Contact Us" button kept as the primary)
// The original "Contact Us" link is always present; the WhatsApp outcome CTA sits beside it.
import Link from "next/link";
import { IconArrow } from "@/components/ui/icons";
import { heroSlides, partnerCta, site } from "@/content/site";

const whatsapp = heroSlides[1].cta;

export function PartnerCta({ tone = "dark" }: { tone?: "dark" | "light" }) {
  if (tone === "light") {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-h2 font-black text-ink">
          {partnerCta.title.slice(0, -1)}
          <span className="text-signal">?</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-navy-700">{partnerCta.body}</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Link
            href={partnerCta.link.href}
            className="group inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover"
          >
            {partnerCta.link.label}
            <IconArrow className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </Link>
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="text-[16px] font-semibold text-signal-ink underline underline-offset-4 hover:text-signal-ink-hover">
            {whatsapp.label}
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="grid items-end gap-8 pb-4 pt-10 md:pt-14 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <h2 className="max-w-[20ch] text-h2 font-black text-white">
          {partnerCta.title.slice(0, -1)}
          <span className="text-signal">?</span>
        </h2>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-navy-100">{partnerCta.body}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 lg:col-span-4 lg:justify-end">
        <a
          href={site.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {whatsapp.short}
          <IconArrow className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </a>
        <Link href={partnerCta.link.href} className="text-[16px] font-semibold text-white underline underline-offset-4 hover:text-signal">
          {partnerCta.link.label}
        </Link>
      </div>
    </div>
  );
}

// Footer, structured like the live site: brand mark + contact block, then link columns.
// Navy is the only dark surface on the site (paper-first rule).
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { FooterSkyline } from "@/components/art/FooterSkyline";
import { footerLinks, home, site } from "@/content/site";
import { IconClock, IconPhone, IconPin } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";

// Current year for the copyright line. Cache Components forbids a bare `new Date()` during prerender, so the date is
// read inside a cached component: pages stay static, and the cache refreshes daily, so the year rolls over on its
// own within a day of 1 January.
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function Footer() {
  const t = home.closing.title; // "Lighting the way, nationwide" (verbatim)
  const cut = t.lastIndexOf(" ");
  return (
    <footer data-chapter className="text-navy-200">
      {/* Silhouette skyline in a dusk sky that deepens from the page white into the footer navy (no hard edge) */}
      <FooterSkyline className="footer-skyline block h-[clamp(170px,24vw,340px)] w-full" />
      <div className="tex-grain bg-navy-950">
      <Container className="pt-6 md:pt-8">
        <p className="text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] font-black leading-none tracking-[-0.03em] text-white">
          {t.slice(0, cut + 1)}
          <span className="text-signal">{t.slice(cut + 1)}.</span>
        </p>
      </Container>
      <Container className="grid gap-12 py-14 md:grid-cols-12 md:py-16">
        <div className="md:col-span-5">
          <Image src="/brand/mark.png" alt="Maplesgate" width={72} height={72} className="size-[72px]" />
          <ul className="mt-8 space-y-4 text-[15px]">
            <li className="flex gap-3">
              <IconPin className="mt-0.5 size-5 shrink-0 text-signal" />
              <span>
                <span className="block font-bold text-white">{site.officeLabel}</span>
                {site.address}
              </span>
            </li>
            <li className="flex gap-3">
              <IconClock className="mt-0.5 size-5 shrink-0 text-signal" />
              <span>{site.hours}</span>
            </li>
            <li className="flex gap-3">
              <IconPhone className="mt-0.5 size-5 shrink-0 text-signal" />
              <span className="flex flex-col gap-1 tabular-nums">
                {site.phones.map((p) => (
                  <a key={p.href} href={p.href} className="hover:text-white">
                    {p.label}
                  </a>
                ))}
              </span>
            </li>
          </ul>
        </div>
        {footerLinks.map((col) => (
          <nav key={col.title} aria-label={col.title} className="md:col-span-2">
            <h2 className="text-[17px] font-bold text-white">{col.title}</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container className="flex flex-col gap-3 border-t border-navy-800 py-6 text-[13px] text-navy-400 sm:flex-row sm:justify-between">
        <span>Maplesgate Nigeria © <CopyrightYear />. All rights reserved.</span>
        <span className="flex gap-6">
          <Link href="/terms" className="hover:text-white">Terms of Use</Link>
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
        </span>
      </Container>
      </div>
    </footer>
  );
}

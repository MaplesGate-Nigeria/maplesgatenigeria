// Product page: gallery, price (or "Price on request"), availability, power rating (generators), description, spec
// table and a Technical documentation section (the PDF datasheet, then a quote button below it; owner, 2026-12-04),
// with a quote request as the main action (checkout is a later phase). Static, and refreshed when an editor saves.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtImage, artKeyFor, artLabel, IllustrationTag } from "@/components/shop/art";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { IconArrow, IconChat } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { QuoteRequest } from "@/components/shop/QuoteRequest";
import { PageBanner, shopPhoto } from "@/components/site/PageBanner";
import { site } from "@/content/site";
import { mediaUrl } from "@/lib/media";
import { kvaLabel } from "@/lib/shop/kva";
import { getPublishedProduct, getPublishedProducts, getShopMode } from "@/lib/shop/queries";
import { paragraphs, priceLabel, stockLabel } from "@/lib/shop/schema";
import { siteUrl } from "@/lib/site-url";

// Cache Components needs at least one param at build; the placeholder renders a 404.
const NONE = "__none__";

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: NONE }];
}

async function load(slug: string) {
  if (slug === NONE || (await getShopMode()) !== "catalog") return null;
  return getPublishedProduct(slug);
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = await load((await params).slug);
  if (!product) return { title: "Product not found" };
  const cover = product.images[0];
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.summary || undefined,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: cover ? { images: [{ url: siteUrl(mediaUrl(cover.key)), width: cover.width, height: cover.height, alt: cover.alt }] } : undefined,
  };
}

const AVAILABILITY: Record<string, string> = {
  in_stock: "https://schema.org/InStock",
  low_stock: "https://schema.org/LimitedAvailability",
  on_order: "https://schema.org/PreOrder",
  out_of_stock: "https://schema.org/OutOfStock",
};

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const product = await load((await params).slug);
  if (!product) notFound();
  const p = product;
  const art = artKeyFor(p.category, p);
  const rating = kvaLabel(p.kvaMin, p.kvaMax);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.summary ?? undefined,
    // No photos: leave image out rather than point search engines at a drawing.
    image: p.images.length ? p.images.map((i) => siteUrl(mediaUrl(i.key))) : undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers:
      !p.priceOnRequest && p.priceNgn != null
        ? { "@type": "Offer", priceCurrency: "NGN", price: p.priceNgn, availability: AVAILABILITY[p.stockStatus], url: siteUrl(`/shop/${p.slug}`) }
        : undefined,
  };

  return (
    <>
      <span hidden data-no-skyline />
      <PageBanner title={`${p.name}.`} crumb={p.name} trail={[{ label: "Shop", href: "/shop" }]} photo={shopPhoto} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="bg-paper">
        <Container className="grid items-start gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ProductGallery
              images={p.images}
              fallback={
                <>
                  <ArtImage artKey={art} alt={artLabel(art)} eager className="absolute inset-0 size-full p-6 md:p-10" />
                  <IllustrationTag className="bottom-3 left-3" />
                </>
              }
            />
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="font-mono text-[13px] uppercase tracking-[0.14em] text-navy-600">
              {[p.category ? [p.category.parent?.name, p.category.name].filter(Boolean).join(" › ") : null, p.brand].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-4 text-[32px] font-black leading-none tabular-nums text-ink">{priceLabel(p)}</p>
            <p className="mt-3 inline-flex items-center gap-2 text-[15px] font-semibold text-navy-900">
              <span aria-hidden className={`size-2.5 rounded-full ${p.stockStatus === "out_of_stock" ? "bg-navy-300" : "bg-signal"}`} />
              {stockLabel(p.stockStatus)}
            </p>
            {rating && (
              <p className="mt-2 text-[15px] text-navy-800">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-navy-600">Power rating</span>{" "}
                <span className="font-semibold tabular-nums text-navy-900">{rating}</span>
              </p>
            )}
            {p.summary && <p className="mt-6 text-lede text-navy-800">{p.summary}</p>}

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <QuoteRequest product={{ slug: p.slug, name: p.name }} openOnHash />
              <a
                href={`${site.whatsappHref}?text=${encodeURIComponent(`Hello Maplesgate, I'd like a quote for: ${p.name}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[16px] font-semibold text-signal-ink underline-offset-4 hover:underline"
              >
                <IconChat className="size-5" />
                Ask on WhatsApp
              </a>
            </div>

            {p.datasheet && (
              <a href="#technical-documentation" className="group mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-navy-800 hover:text-signal-ink">
                Technical sheet (PDF)
                <IconArrow className="size-4 rotate-90 transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
              </a>
            )}
          </div>
        </Container>

        {(paragraphs(p.description).length > 0 || p.specs.length > 0) && (
          <Container className="grid gap-12 border-t border-navy-200 py-16 md:py-20 lg:grid-cols-12 lg:gap-16">
            {paragraphs(p.description).length > 0 && (
              <div className="lg:col-span-7">
                <h2 className="text-h3 font-bold text-navy-900">About this product</h2>
                <div className="mt-5 max-w-[68ch] space-y-4 text-[17px] leading-relaxed text-navy-700">
                  {paragraphs(p.description).map((para, i) => (
                    <p key={i} className="whitespace-pre-line">{para}</p>
                  ))}
                </div>
              </div>
            )}
            {p.specs.length > 0 && (
              <div className={paragraphs(p.description).length ? "lg:col-span-5" : "lg:col-span-8"}>
                <h2 className="text-h3 font-bold text-navy-900">Specifications</h2>
                <dl className="mt-5 border-t-[1.5px] border-navy-900">
                  {p.specs.map((s, i) => (
                    <div key={`${s.key}-${i}`} className="grid grid-cols-[1fr_auto] gap-6 border-b border-navy-200 py-3 text-[15px]">
                      <dt className="text-navy-700">{s.key}</dt>
                      <dd className="text-right font-semibold tabular-nums text-navy-900">
                        {s.value}
                        {s.unit && <span className="ml-1 font-normal text-navy-600">{s.unit}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Container>
        )}

        {/* Technical documentation: the PDF when there is one, then the quote button below it (owner, 2026-12-04). */}
        <div id="technical-documentation" className="scroll-mt-24">
          <Container className="grid gap-10 border-t border-navy-200 py-16 md:py-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="text-h3 font-bold text-navy-900">Technical documentation</h2>
              <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-navy-700">
                {p.datasheet
                  ? "The technical sheet for this product, as a PDF. It opens in a new tab."
                  : "No technical sheet is published for this product yet. Ask for one in your quote request."}
              </p>
            </div>
            <div className="lg:col-span-8">
              {p.datasheet && (
                <a
                  href={mediaUrl(p.datasheet.key)}
                  target="_blank"
                  rel="noopener"
                  className="group flex items-center justify-between gap-6 border-y-[1.5px] border-navy-900 py-5"
                >
                  <span className="min-w-0">
                    <span className="block text-[18px] font-bold text-navy-900 group-hover:text-signal-ink">{p.datasheet.name}</span>
                    <span className="mt-1 block font-mono text-[12px] uppercase tracking-[0.1em] text-navy-600">
                      Datasheet · PDF · {(p.datasheet.size / 1024 / 1024).toFixed(1)}MB
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold text-signal-ink">
                    Download
                    <IconArrow className="size-5 rotate-90 transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
                  </span>
                </a>
              )}
              <div className={p.datasheet ? "mt-8" : ""}>
                <QuoteRequest product={{ slug: p.slug, name: p.name }} />
              </div>
            </div>
          </Container>
        </div>

        <Container className="pb-20">
          <Link href="/shop" className="group inline-flex items-center gap-2 text-[15px] font-semibold text-navy-800 hover:text-signal-ink">
            <IconArrow className="size-4 rotate-180 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none" />
            All products
          </Link>
        </Container>
      </section>
    </>
  );
}

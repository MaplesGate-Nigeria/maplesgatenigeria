// Text for /llms.txt (a short guide to the site for AI assistants, per llmstxt.org) and /llms-full.txt (the same
// plus the services and the full published catalogue). Built only from the site's own published copy and catalogue
// data; claims still marked CONFIRM in src/content are left out.
import { faqs, servicesPage, site, solarIntro, solarServices } from "@/content/site";
import { agriPage, gensetsPage, machineryPage } from "@/content/subpages";
import { abs, categoryTrail, liveProducts, PUBLIC_PAGES } from "@/lib/seo";
import { priceLabel, stockLabel, type Product } from "@/lib/shop/schema";

const SUMMARY = `${site.legalName} supplies and services power generating sets (diesel and gas, 10 kVA to 2 MVA), industrial and construction equipment, agricultural machinery, and solar energy systems including mini-grids, solar water pumping and EPC services, for homes, businesses, farms, institutions and communities in Nigeria.`;

function contact() {
  return [
    `- Head office: ${site.address}`,
    `- Phone: ${site.phones.map((p) => p.label).join(", ")}`,
    `- WhatsApp: ${site.whatsappHref}`,
    `- Contact form: ${abs("/contact")}`,
    `- Quotes: every product page in the shop has a "Request a quote" form. The website does not take payments.`,
  ].join("\n");
}

function shopSection(products: Product[]) {
  if (!products.length) return "";
  const cats = new Map<string, { name: string; count: number }>();
  for (const p of products) {
    const top = p.category?.parent ?? p.category;
    if (!top) continue;
    const c = cats.get(top.slug) ?? { name: top.name, count: 0 };
    c.count++;
    cats.set(top.slug, c);
  }
  return [
    "## Shop",
    "",
    `- [Shop catalogue](${abs("/shop")}): ${products.length} products. Prices are on request unless shown; ask for a quote on each product page.`,
    ...[...cats.entries()].map(([slug, c]) => `- [${c.name}](${abs(`/shop#${slug}`)}): ${c.count} products`),
    "",
  ].join("\n");
}

export async function llmsTxt() {
  const products = await liveProducts();
  return [
    `# ${site.name}`,
    "",
    `> ${SUMMARY}`,
    "",
    "## Pages",
    "",
    ...PUBLIC_PAGES.map((p) => `- [${p.title}](${abs(p.path)}): ${p.about}`),
    "",
    shopSection(products),
    "## Contact",
    "",
    contact(),
    "",
    "## Optional",
    "",
    `- [Full text for AI assistants](${abs("/llms-full.txt")}): services in detail and the full product catalogue with specifications.`,
    "",
  ].join("\n");
}

const list = (items: readonly string[]) => items.map((i) => `- ${i}`).join("\n");

function productBlock(p: Product) {
  const lines = [`### ${p.name}`, "", `- URL: ${abs(`/shop/${p.slug}`)}`];
  const trail = categoryTrail(p);
  if (trail) lines.push(`- Category: ${trail}`);
  if (p.brand) lines.push(`- Brand: ${p.brand}`);
  lines.push(`- Price: ${priceLabel(p)}`, `- Availability: ${stockLabel(p.stockStatus)}`);
  if (p.summary) lines.push("", p.summary);
  if (p.specs.length) lines.push("", "Specifications:", ...p.specs.map((s) => `- ${s.key}: ${s.value}${s.unit ? ` ${s.unit}` : ""}`));
  return lines.join("\n");
}

export async function llmsFullTxt() {
  const products = await liveProducts();
  // Brands are left out on purpose: authorised-dealer status for each one is still to be confirmed (src/content/subpages.ts).
  const groups = (gs: readonly { title: string; items: readonly string[] }[]) => gs.flatMap((g) => ["", `${g.title}:`, list(g.items)]);
  const sub = [
    [`### ${gensetsPage.crumb}`, "", gensetsPage.intro, ...groups(gensetsPage.lists)],
    [`### ${machineryPage.crumb}`, "", ...machineryPage.intro, ...groups(machineryPage.products)],
    [`### ${agriPage.crumb}`, "", ...agriPage.intro, ...groups(agriPage.tractors.map((t) => ({ title: `${t.title} (${t.spec})`, items: t.models }))),...groups([agriPage.implements])],
  ].map((lines) => lines.join("\n"));
  return [
    await llmsTxt(),
    "---",
    "",
    "## Solar services",
    "",
    solarIntro.body,
    "",
    ...solarServices.map((s) => `- ${s.title}: ${s.summary}`),
    "",
    "## Power and equipment",
    "",
    ...servicesPage.equipment.map((e) => `- [${e.title}](${abs(e.href)}): ${e.body}`),
    "",
    sub.join("\n\n"),
    "",
    "## Frequently asked questions",
    "",
    ...faqs.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, ""]),
    products.length ? `## Product catalogue (${products.length} products)\n\nSpecifications, where listed, are the manufacturer's published figures for the model named; confirm the exact configuration when requesting a quote. Products without a photo show a labelled illustration.\n\n${products.map(productBlock).join("\n\n")}\n` : "",
  ].join("\n");
}

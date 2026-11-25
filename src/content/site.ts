// Typed fixture content, taken VERBATIM from maplesgatenigeria.com.
// Only edits allowed by docs/PLAN.md: typo/spacing fixes and replacing banned vague CTAs.
// Becomes the CMS seed data later. CONFIRM = pending client (docs/CONTENT_GAPS.md).

export const site = {
  name: "Maplesgate Nigeria",
  legalName: "Maplesgate Nigeria Limited",
  // Home slider, verbatim
  positioning:
    "Maplesgate is a clean-tech utility company that uses solar energy to generate clean, safe, cost effective and sustainable electricity in urban and rural areas.",
  // Contact details supplied by the owner (2026-11-25): Lagos head office replaces the old Abuja address, and three
  // phone lines. `phone` is the main number for single call buttons; `phones` lists all three where there's room.
  phone: "0802 240 0397",
  phoneHref: "tel:+2348022400397",
  phones: [
    { label: "0802 240 0397", href: "tel:+2348022400397" },
    { label: "0806 153 6515", href: "tel:+2348061536515" },
    { label: "0811 295 8505", href: "tel:+2348112958505" },
  ],
  whatsappHref: "https://wa.me/2348061536515", // stays on 0806 153 6515 (owner, 2026-11-25). CONFIRM: number is on WhatsApp
  officeLabel: "Head Office",
  address: "1, Muri Okunola Street, Off Ligali Ayorinde Street, Victoria Island, Lagos.",
  // embedSrc is Google's direct /maps/embed URL (no redirect, so no X-Frame-Options block); it resolves to
  // "Prime Complex, 1 Muri Okunola St, Victoria Island" (6.4318, 3.4358). href opens directions in Google Maps.
  map: {
    embedSrc: "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s1+Muri+Okunola+Street,+Victoria+Island,+Lagos!6i17",
    href: "https://www.google.com/maps/search/?api=1&query=1+Muri+Okunola+Street%2C+Victoria+Island%2C+Lagos",
  },
  hours: "Monday – Friday: 9.00am – 5pm", // footer, verbatim. CONFIRM: header says Mon–Sat 9AM–6PM
} as const;

export type NavItem = { label: string; href: string; note?: string; children?: readonly NavItem[] };

// Main menu in the live site's exact order (Home · Blog · About · Contact · Services ▾) so returning visitors aren't
// confused (owner decision). Blog links to a placeholder page until the in-house CMS powers it (the live blog only holds
// theme demo posts, so none are carried over). Shop isn't in the live menu (the live header only has a cart icon),
// so it sits at the right of the header beside the CTA, where that cart was (see `shopLink`); it's also a
// placeholder until the in-house CMS handles products. The Services dropdown carries the live sub-pages; the live "Green
// Energy and Solar System" page is empty, so it points at the solar section.
export const nav: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "Power Generating Sets", note: "Diesel and gas gensets, 10 kVA – 2 MVA", href: "/services/power-generating-sets" },
      { label: "Equipment & Machinery", note: "Sales, service and spares", href: "/services/equipment-machinery" },
      { label: "Agricultural Equipment", note: "Tractors and implements", href: "/services/agricultural-equipment" },
      { label: "Green Energy and Solar System", note: "Mini-grids, pumping, EPC and more", href: "/services#solar" },
    ],
  },
];

// Where the live header's cart icon was: beside the CTA, not in the menu
export const shopLink = { label: "Shop", href: "/shop" } as const;

// Top bar, verbatim (CONFIRM: footer says Mon–Fri 9am–5pm)
export const topbar = {
  hours: "Mon - Sat 9AM - 6PM",
  phone: "0802 240 0397", // owner, 2026-11-25 (was the live site's (+234)8061536515)
  // The live site links to the bare social homepages (facebook.com etc.): no real accounts. CONFIRM handles.
  social: [] as { label: string; href: string }[],
};

// Hero slider: the 4 slides of the live home page slider, verbatim, in site order.
// The site's "Discover More" button is a banned vague CTA, so each slide gets a named CTA from the plan.
// Background: one day→night→day video shared by all slides (see heroVideo below).
export const heroSlides = [
  {
    key: "village",
    title: "Powering Africa's Future, Today.",
    body: "Clean and reliable solar energy solutions for homes, businesses, and communities.",
    cta: { label: "Get started", short: "Get started", href: "/contact#message" }, // owner: replaces "Get a free site assessment"; /assessment isn't built yet, so it opens the message form
  },
  {
    key: "fumes",
    title: "Escape the fumes, embrace the future",
    body: "Replace your noisy, polluting generator with clean, silent solar power from MaplesgateNigeria.",
    cta: { label: "Talk to an engineer on WhatsApp", short: "WhatsApp an engineer", href: "https://wa.me/2348061536515" },
  },
  {
    key: "progress",
    title: "Powering progress across Nigeria",
    body: "From homes and businesses to farms and schools, MaplesgateNigeria provides customized solar solutions for every need.",
    cta: { label: "Explore solar services", short: "Explore solar services", href: "/services#solar" },
  },
  {
    key: "nationwide",
    title: "Lighting the way, nationwide",
    body: "MaplesgateNigeria - Your trusted partner for a brighter, more sustainable Nigeria.",
    cta: { label: "Get started", short: "Get started", href: "/contact#message" }, // owner: replaces "Get a free site assessment"; /assessment isn't built yet, so it opens the message form
  },
] as const;

// Hero background video (owner-supplied; AI-generated, logged as an owner override in docs/DECISIONS.md).
// Built from art-direction/concepts/erasio_maplesgate-hero.mp4 with ffmpeg: forward → 1.2s hold → reverse,
// played once. Three sizes × two codecs; posters render first. Re-run the ffmpeg recipe in docs/ASSETS.md to replace.
export const heroVideo = {
  alt: "A house with rooftop solar panels as day turns to night and back to day",
  posters: {
    mobile: "/hero/video/hero-mobile.poster.webp",
    "720": "/hero/video/hero-720.poster.webp",
    "1080": "/hero/video/hero-1080.poster.webp",
  },
  sources: {
    mobile: { av1: "/hero/video/hero-mobile.av1.mp4", h264: "/hero/video/hero-mobile.h264.mp4" },
    "720": { av1: "/hero/video/hero-720.av1.mp4", h264: "/hero/video/hero-720.h264.mp4" },
    "1080": { av1: "/hero/video/hero-1080.av1.mp4", h264: "/hero/video/hero-1080.h264.mp4" },
  },
} as const;


// Home page sections below the slider, verbatim
export const welcome = {
  eyebrow: "Welcome to MaplesGate Nigeria Company",
  title: "We provide clean and reliable solar energy solutions for homes, businesses, and communities.",
} as const;

export const whoWeAre = {
  title: "Who We are",
  body: "We have a competent team of professionals which enables us offer comprehensive and flexible services spanning several sectors of project development. We also collaborate with other firms to produce a complete project development package.",
  cta: { label: "About Maplesgate", href: "/about" }, // site: "Learn More" (banned vague CTA)
  // The site's play button opens a theme-demo video (EF "Eight Education Street" time-lapse), not Maplesgate's.
  videoUrl: null as string | null, // CONFIRM: client video
} as const;

export const transform = {
  years: "5", // CONFIRM: site also claims 4, 40 (combined) and 50
  yearsLabel: "Years",
  yearsSub: "of Experience",
  title: "We transform reality",
  p1: "We provide world class services and energy solutions and ensure customer's peace of mind through best business practices, credible skills, support system and responsibility.",
  p2: "Our objective is to serve customers to the utmost by providing them with the best-in-class electric generators, reliable door to door delivery, and after sales service at competitive market prices.",
} as const;

export const experts = {
  title: "We are experts at building large-scale works",
  body: "We have a dedicated team of certified professionals across technical and management roles with over 40 years of combined experience.",
  cards: [
    {
      title: "Mini-Grids / Rural Electrification",
      body: "We design, build, deploy and manage solar mini-grid systems within off-grid rural communities in Nigeria and sell the power generated directly to the homes and businesses of the community residents.",
    },
    {
      title: "Health & Safety Equipment / Disinfectant Chamber",
      // Verbatim from the live site (owner decision). NOTE: the live card repeats the mini-grid paragraph word
      // for word, a content error. CONFIRM real copy with the client (docs/CONTENT_GAPS.md).
      body: "We design, build, deploy and manage solar mini-grid systems within off-grid rural communities in Nigeria and sell the power generated directly to the homes and businesses of the community residents." as string | null,
    },
    {
      title: "Energizing Education & Healthcare",
      body: "With our hybrid solution, education and health institutions can deliver their services without relying on the national grid or generators. This delivers clean and cheap energy to these two often undervalued sectors. This solution is offered to schools and hospitals nationwide.",
    },
  ],
} as const;

export const trusted = {
  title: "Trusted by forward-thinking companies & teams in Nigeria",
  // CONFIRM: these are real clients and logo use is permitted
  logos: [
    { name: "Dangote Sugar", src: "/legacy/client-1.png" },
    { name: "7up", src: "/legacy/client-2.png" },
    { name: "Hypo", src: "/legacy/client-3.png" },
    { name: "Olam", src: "/legacy/client-4.png" },
  ],
} as const;

export const reach = {
  title: "5+ years of experience working in the country's Energy sectors.",
  cards: [
    { title: "Contact", body: "We look forward to hearing from your inquiry.", link: "Keep in Touch", href: "/contact" },
    { title: "Locations", body: "We operate from across Nigeria.", link: "View Map", href: "/contact#map" },
    { title: "Services", body: "Our products are Solar Mini-Grids and Rural Electrification.", link: "Suppliers Portal", href: "/contact" }, // CONFIRM: no portal exists
    { title: "Support", body: "Everything you need to know to become a partner.", link: "Help & Support", href: "/contact" },
  ],
} as const;

export const footerLinks = [
  { title: "About Us", links: [{ label: "Our Company", href: "/about" }, { label: "Services", href: "/services" }, { label: "Careers", href: "/about#careers" }] },
  { title: "Our Projects", links: [{ label: "Abuja", href: "/case-studies" }, { label: "Lagos", href: "/case-studies" }, { label: "Port Harcourt", href: "/case-studies" }] }, // CONFIRM offices/projects
  { title: "Contact Us", links: [{ label: "Contact", href: "/contact" }, { label: "Help Desk", href: "/contact" }, { label: "Commercial", href: "/contact" }] },
] as const;

// Legacy home object (kept for sections still referencing it)
export const home = {
  hero: { title: "Powering Africa's Future, Today." },
  fumes: {
    title: "Escape the fumes, embrace the future",
    body: "Replace your noisy, polluting generator with clean, silent solar power from MaplesgateNigeria.",
  },
  educationHealthcare: {
    title: "Energizing Education & Healthcare",
    body: "With our hybrid solution, education and health institutions can deliver their services without relying on the national grid or generators. This delivers clean and cheap energy to these two often undervalued sectors. This solution is offered to schools and hospitals nationwide.",
  },
  objective:
    "Our objective is to serve customers to the utmost by providing them with the best-in-class electric generators, reliable door to door delivery, and after sales service at competitive market prices.",
  faq: {
    title: "Got some questions?",
    intro: "The following are frequently asked questions we get asked about.",
  },
  closing: {
    title: "Lighting the way, nationwide",
    body: "MaplesgateNigeria - Your trusted partner for a brighter, more sustainable Nigeria.",
  },
} as const;

// Services page, verbatim
export const solarIntro = {
  title: "Tailored Solar Solutions for Every Need.",
  body: "We understand that no two energy needs are exactly alike. That's why we offer a comprehensive range of solar energy solutions designed to meet the specific requirements of homes, businesses, and communities across Nigeria.",
} as const;

export type SolarService = { slug: string; title: string; summary: string };

export const solarServices: SolarService[] = [
  {
    slug: "mini-grids",
    title: "Solar Mini-Grids & Rural Electrification",
    summary:
      "Bring clean and reliable power to off-grid communities with our expertly designed and managed solar mini-grid systems.",
  },
  {
    slug: "water-pumping",
    title: "Solar Powered Water Pumping Solutions",
    summary:
      "Access clean water for irrigation and domestic use with our efficient and sustainable solar water pumping.",
  },
  {
    slug: "lease-to-own",
    title: "Lease-to-Own Programs",
    summary: "Make the switch to solar energy more accessible with our flexible lease-to-own options.",
  },
  {
    slug: "epc",
    title: "Engineering, Procurement & Construction (EPC) Services",
    summary:
      "Leverage our experienced engineers for comprehensive design and construction services for your solar project.",
  },
  {
    slug: "site-assessment",
    title: "Site Assessments & Pipeline Development",
    summary:
      "Planning a solar project in Nigeria? Leverage our local expertise for site assessments and pipeline development.",
  },
  {
    slug: "education-healthcare",
    title: "HHS Energizing Education & Healthcare",
    // The services-page blurb for this item is theme filler ("Engineering Centers in North America and Europe"),
    // so the real description from the home page is used instead.
    summary:
      "With our hybrid solution, education and health institutions can deliver their services without relying on the national grid or generators.",
  },
];

// Power & Equipment division pages: titles from the site menu; lines taken from each page
export const divisions = [
  {
    code: "A",
    title: "Power Generating Sets – Diesel and Gas Gensets",
    line: "Sales and Servicing of Power Generating Sets 10kVA to 2MVA Diesel and Gas Gensets.",
    spec: "10 kVA – 2 MVA",
    href: "/power-equipment/gensets",
  },
  {
    code: "B",
    title: "Equipment & Machinery",
    line: "A preferred one-stop solution partner for the marketing and distribution of industrial machinery and heavy equipment.",
    spec: "3S · Sales · Service · Spares",
    href: "/power-equipment/machinery",
  },
  {
    code: "C",
    title: "Agricultural Equipment",
    line: "Every farmer knows the importance of having quality farming equipment that is in good working order at all times.",
    spec: "Tractors 45 – 130 HP",
    href: "/power-equipment/agriculture",
  },
] as const;

// About page (maplesgatenigeria.com/about), verbatim and in page order. Edits: spacing/punctuation only, and the
// vague "Learn More" / "Contact Us" buttons swapped for outcome CTAs (originals noted). Theme demo photos and the
// AI "team" photo on the live page are not used (fabricated / not Maplesgate's work); our line art replaces them.
// The live /about-us URL is an empty page (footer only) and has no content.
export const aboutPage = {
  banner: "About our company.",
  statement: "Comprehensive Solar Energy Solutions for Homes, Businesses, and Communities.",
  intro: {
    title: "Harnessing the Power of the Sun for a Brighter Nigeria",
    p1: "The leading clean-technology company dedicated to transforming Nigeria’s energy landscape through innovative and sustainable solar solutions. We believe in the immense potential of solar power to illuminate homes, empower businesses, and energize communities across the nation.",
    p2: "Driven by a team of passionate and experienced professionals, we offer a comprehensive range of solar energy services, from reliable mini-grids for rural electrification to customized solutions for homes, businesses, farms, and schools. We are committed to excellence in design, installation, and maintenance, ensuring our clients experience the long-term benefits of clean, reliable, and cost-effective solar power.",
    cta: { label: "Explore our services", href: "/services" }, // site: "Learn More" (vague CTA, linked to #)
  },
  pillars: [
    {
      label: "Mission",
      title: "Empowering Nigerians with Clean Energy Solutions",
      body: "We believe in the transformative potential of solar energy to empower individuals, businesses, and communities, fostering a brighter future for all.",
    },
    {
      label: "Vision",
      title: "Leading the Way in Sustainable Energy for Nigeria",
      body: "We envision a Nigeria where clean and reliable solar energy is the primary source of power, driving economic growth, social progress, and environmental sustainability.",
    },
    {
      label: "Goals",
      title: "Promoting Environmental Sustainability",
      body: "Committed to reducing Nigeria's carbon footprint by advocating for the widespread adoption of solar energy, mitigating the effects of climate change.",
    },
  ],
  // then: the experts section + 3 cards and "Trusted by" (same content as Home), then the partner call to action
} as const;

// Closing call to action on both About and Services (verbatim)
export const partnerCta = {
  title: "Interested in partnering with us on your next project?",
  body: "We’d love to hear from you. Please reach out, and a team member will contact you as soon as possible.",
  link: { label: "Contact Us", href: "/contact" }, // kept as the secondary link; primary is the WhatsApp outcome CTA
} as const;

// Services page (maplesgatenigeria.com/services), verbatim and in page order (intro + the 6 solar services above
// in solarIntro / solarServices). The live page has no content images.
export const servicesPage = {
  banner: "Our services.",
  // Power & Equipment row, in the live order. Headings were all caps on the live page.
  equipment: [
    {
      title: "Agricultural Equipment",
      body: "Our goal is to enhance agricultural productivity, reduce downtime, and ensure your operations run smoothly with high-quality equipment and expert support.",
      spec: "Tractors 45 – 130 HP", // from the division page
      href: "/services/agricultural-equipment",
    },
    {
      title: "Equipment & Machinery",
      body: "We specialize in providing top-quality equipment and machinery designed to boost productivity, reduce downtime, and optimize operations across various industries.", // site: lower-case "we"
      spec: "3S · Sales · Service · Spares",
      href: "/services/equipment-machinery",
    },
    {
      title: "Power Generating Sets – Diesel and Gas Gensets",
      body: "We provide high-performance diesel and gas generators designed to meet your power needs.",
      spec: "10 kVA – 2 MVA",
      href: "/services/power-generating-sets",
    },
  ],
  benefits: {
    title: "Benefits of Choosing Maplesgate Nigeria.",
    body: "Sustainable development is a way to conduct our business that considers meeting the needs of all stakeholders, today and in the future.",
    items: [
      {
        title: "Unmatched Experience",
        // CONFIRM: "4 years" contradicts the site's other claims (5+, 40 combined, 50); see CONTENT_GAPS
        body: "With over 4 years of combined experience, our team of skilled professionals delivers exceptional service and unrivaled expertise in solar energy solutions.",
      },
      {
        title: "Commitment to Quality",
        // CONFIRM: which certifications? Only real ones can be named (CONTENT_GAPS)
        body: "We are certified by leading industry standards, ensuring your solar system is built with the highest quality materials and adheres to the strictest safety regulations.",
      },
      {
        title: "Environmental Responsibility",
        body: "By choosing solar power with Maplesgate Nigeria, you're actively contributing to a cleaner, healthier environment for generations to come.",
      },
      {
        title: "Sustainable Future",
        body: "Our solar solutions are designed for long-term durability and performance, ensuring a reliable and sustainable energy source for your home, business, or community.",
      },
    ],
  },
} as const;

// FAQ, verbatim
export const faqs = [
  {
    q: "What are the benefits of solar power?",
    a: "Solar power is clean, reliable, and cost-effective. It reduces your dependence on fossil fuels, helps protect the environment, and can save you money on your electricity bills in the long run.",
  },
  {
    q: "Is solar power a good fit for my home or business?",
    a: "Solar power is a great option for many homes and businesses in Nigeria. We offer free consultations to assess your needs and determine if solar is right for you.",
  },
  {
    q: "How much does solar power cost?",
    a: "The cost of solar power varies depending on the size of your system and your energy needs. However, with government incentives and falling solar panel prices, solar power is becoming increasingly affordable.",
  },
  {
    q: "How does solar power maintenance work?",
    a: "MaplesgateNigeria offers comprehensive operation and maintenance (O&M) packages to ensure your solar system runs smoothly and efficiently.",
  },
] as const;

// Process journey ("The Line"): every line verbatim from the live WP site.
// The heading is the WP timeline heading; the theme-demo milestones (1930–1982, "NY Railway") are NOT used,
// and the "For the last 50 years" line is left out (it contradicts the site's other experience claims).
export const journey = {
  title: "A part of us is left behind at each project we carry out, and this is something that makes us proud",
  steps: [
    {
      key: "assess",
      label: "Assess",
      body: "Planning a solar project in Nigeria? Leverage our local expertise for site assessments and pipeline development.",
      href: "/solar/site-assessment",
      link: "Site assessments",
    },
    {
      key: "design",
      label: "Design",
      body: "Leverage our experienced engineers for comprehensive design and construction services for your solar project.",
      href: "/solar/epc",
      link: "Engineering, procurement & construction",
    },
    {
      key: "build",
      label: "Build & Deploy",
      body: "We design, build, deploy and manage solar mini-grid systems within off-grid rural communities in Nigeria and sell the power generated directly to the homes and businesses of the community residents.",
      href: "/solar/mini-grids",
      link: "Solar mini-grids",
    },
    {
      key: "manage",
      label: "Manage",
      body: "MaplesgateNigeria offers comprehensive operation and maintenance (O&M) packages to ensure your solar system runs smoothly and efficiently.",
      href: "/contact",
      link: "Ask about O&M packages",
    },
  ],
} as const;

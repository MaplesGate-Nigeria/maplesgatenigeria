// Contact page (maplesgatenigeria.com/contact), verbatim and in page order, footer excluded. Layout replicates the
// owner's concept (art-direction/concepts/about page.png, a capture of the live Contact page).
// · Testimonials removed (owner decision): the live section repeats one identical quote under three stock avatars,
//   so it is not verifiable proof.
// · The form is a front-end DUMMY for now (owner decision): it validates and shows a clear "preview" notice but
//   sends nothing. It will be wired to our own form backend (Supabase) + Resend (with Turnstile and rate limiting) when the
//   backend lands. See docs/DECISIONS.md.
// Edits: typos/grammar and vague buttons only (originals noted).

export const contactPage = {
  banner: "Keep in touch.",
  statement: "We provide clean and reliable solar energy solutions for homes, businesses, and communities.",
  statementBody: "We are confident in the products which we supply and know we can rely on their quality and performance.",
  services: [
    { title: "Solar Mini-Grids", body: "We design, install, and manage solar mini-grid systems" },
    { title: "Solar Powered Water", body: "Provide a sustainable and efficient way to access clean water for irrigation" },
    { title: "HHS Utilities", body: "Hybrid solar solutions ensure reliable power for schools and hospitals" },
    { title: "Engineering Services", body: "We provide comprehensive design, procurement, and construction (EPC) services" },
  ],
  panel: {
    eyebrow: "Learn More About Maplesgate Nigeria", // site: "Mapelgates" (typo)
    title: "We will help you find an affordable solar power solution", // site: "…solutions"
    body: "We are the leading national solar system supplier, which includes: solar mini-grids, HHS utilities and energized agriculture.",
    cta: { label: "About Maplesgate", href: "/about" }, // site: "Learn More"
  },
  faqTitle: "Check out the questions we frequently get asked about.",
  form: {
    eyebrow: "Send a message",
    title: "For inquiries, discover products or services", // site: "For inquiries, discover, products or services"
    fields: { name: "Your Name", email: "Your Email", phone: "Telephone", message: "Comment" },
    submit: "Send message", // site: "Submit"
  },
  mission: {
    title: "Our mission is to empower Nigerians with Clean Energy Solutions.", // site: "…is to empowering…"
    body: "Transform Nigeria's energy landscape by providing clean, sustainable, and affordable solar power solutions.",
  },
} as const;

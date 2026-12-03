// Terms of Use and Privacy Policy (owner request, 2026-12-03), written to match how this site actually works:
// enquiries stored in Supabase and emailed to admins (src/app/(site)/actions.ts), Turnstile on forms and staff
// sign-in, built-in cookieless analytics (src/app/api/collect), hashed IPs only, staff-only auth cookies, the Google
// map embed on /contact, no online payments. If any of that changes, change these texts in the same commit.
// Company details from the 2026 profile and src/content/site.ts. Owner/lawyer review before launch (docs/NEXT_ACTIONS.md).

export type LegalBlock = string | { list: string[] };
export type LegalSection = { id: string; title: string; body: LegalBlock[] };
export type LegalDoc = { title: string; crumb: string; description: string; updated: string; intro: string; sections: LegalSection[] };

const UPDATED = "3 December 2026";

export const privacyPolicy: LegalDoc = {
  title: "Privacy Policy.",
  crumb: "Privacy Policy",
  description: "How Maplesgate Nigeria Limited collects, uses and protects personal information when you use maplesgatenigeria.com.",
  updated: UPDATED,
  intro:
    "This policy explains what personal information we collect when you use maplesgatenigeria.com or send us an enquiry through it, why we collect it, who we share it with and the choices you have. We handle personal information in line with the Nigeria Data Protection Act 2023.",
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      body: [
        "Maplesgate Nigeria Limited (“Maplesgate”, “we”, “us”) runs this website and is responsible for the personal information collected through it. Our head office is at 1, Muri Okunola Street, Off Ligali Ayorinde Street, Victoria Island, Lagos.",
        "You can reach us about anything in this policy through the Contact page, or by phone on 0802 240 0397, 0806 153 6515 or 0811 295 8505.",
      ],
    },
    {
      id: "what-you-give-us",
      title: "Information you give us",
      body: [
        "When you send the Contact form we receive your name, email address, phone number and your message.",
        "When you request a quote for a product we receive the product, the quantity, the delivery location, when you need it, your name, your company (if you add it), your email address, your phone number, how you prefer to be contacted (phone, WhatsApp or email) and any message you add.",
        "If you call us, message us on WhatsApp or email us, we receive whatever you choose to share in that conversation.",
      ],
    },
    {
      id: "collected-automatically",
      title: "Information collected automatically",
      body: [
        {
          list: [
            "Visit statistics. When you open a page we record the page, the website that linked you to us, any campaign tags in the link (such as utm_source), your approximate country as reported by our hosting network, and whether you are on a phone, tablet or computer. We do not use cookies for this and we do not store your IP address. Instead, we turn your IP address, your browser’s description of itself and the date into a one-way code that changes every day. That lets us count visits without identifying you or recognising you on a later day.",
            "Form protection. When you send a form we keep a one-way code made from your IP address (not the address itself), your browser’s description of itself and the page you sent it from. We use these to stop spam and abuse and to limit repeated submissions.",
            "Bot checks. Our forms and staff sign-in page use Cloudflare Turnstile, which processes technical signals from your browser to tell people from automated programs.",
            "Server logs. Our hosting and network providers process standard request details, such as IP address and browser type, to deliver the site and keep it secure.",
          ],
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      body: [
        "We do not set cookies on visitors for analytics or advertising, so there is no cookie banner to accept.",
        "Staff who sign in to manage the website use cookies that are strictly necessary to keep them signed in.",
        "The map on our Contact page is provided by Google. When it loads, Google may receive information from your browser and may set its own cookies, under Google’s privacy policy.",
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use your information",
      body: [
        {
          list: [
            "To reply to your message or quote request, prepare quotations and follow up by the method you chose.",
            "To manage our relationship with you and keep a record of what was asked and agreed.",
            "To understand how the website is used, in aggregate, so we can improve it.",
            "To protect the website, our staff and our visitors against spam, fraud and attacks.",
            "To meet our legal and regulatory obligations.",
          ],
        },
        "We do not sell your personal information. We do not use it to make automated decisions that have legal or similarly significant effects on you. We do not send marketing emails unless you have agreed to receive them.",
      ],
    },
    {
      id: "legal-bases",
      title: "Our legal bases",
      body: [
        "Under the Nigeria Data Protection Act 2023 we rely on: the steps you ask us to take before entering into a contract (for example, preparing a quotation you requested); our legitimate interests in running, securing and improving the website and keeping business records, balanced against your rights; compliance with legal obligations; and your consent where we ask for it. Where we rely on consent, you can withdraw it at any time.",
      ],
    },
    {
      id: "sharing",
      title: "Who we share it with",
      body: [
        "Your enquiry is seen by the Maplesgate staff who handle enquiries, and each new enquiry is emailed to our administrators. We also use service providers who process information on our behalf and only on our instructions:",
        {
          list: [
            "Supabase, which hosts our database and staff sign-in.",
            "Vercel, which hosts the website.",
            "Cloudflare, which runs our domain, stores files used on the site and provides Turnstile bot checks.",
            "Resend, which delivers our emails.",
            "Upstash, which may be used to limit how often requests can be made.",
          ],
        },
        "If you choose to contact us on WhatsApp, WhatsApp’s own terms and privacy policy apply to that conversation. If the Contact page map loads, Google receives the information described under Cookies.",
        "We may disclose information where the law requires it, to protect our rights or the safety of others, or as part of a sale or reorganisation of our business, in which case the information would remain protected under this policy.",
      ],
    },
    {
      id: "international-transfers",
      title: "Transfers outside Nigeria",
      body: [
        "Some of our service providers store or process information outside Nigeria, for example in the United Kingdom, the European Union or the United States. When that happens we rely on the safeguards the Nigeria Data Protection Act 2023 allows, such as adequate data protection in the destination country or contractual protections with the provider.",
      ],
    },
    {
      id: "retention",
      title: "How long we keep it",
      body: [
        {
          list: [
            "Enquiries: for as long as we need them to respond, to manage any business that follows and to keep the records the law requires (for example, tax and accounting records). After that we delete them.",
            "Visit statistics: these do not identify you, and we keep them to compare how the website is used over time.",
            "Form-protection codes: kept with the enquiry they belong to.",
            "Staff accounts: for as long as the person works with us.",
          ],
        },
      ],
    },
    {
      id: "security",
      title: "How we protect it",
      body: [
        "The website is served over an encrypted connection. Enquiries can only be opened by authorised staff, who sign in with a password and a second verification step, and our database only lets staff with the right role see them. No system is completely secure, but we work to protect your information and will notify the Nigeria Data Protection Commission and affected people of a breach where the law requires.",
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      body: [
        "Under the Nigeria Data Protection Act 2023 you can ask us to:",
        {
          list: [
            "tell you whether we hold personal information about you and give you a copy;",
            "correct information that is inaccurate or incomplete;",
            "delete information we no longer have a valid reason to keep;",
            "restrict or stop using your information, including objecting to processing based on our legitimate interests;",
            "give you your information in a commonly used format or send it to another organisation, where that applies;",
            "stop processing that relies on your consent, by withdrawing it.",
          ],
        },
        "To make a request, contact us using the details above. We may need to confirm your identity before we act, and we will respond within the time the law allows. You also have the right to complain to the Nigeria Data Protection Commission.",
      ],
    },
    {
      id: "children",
      title: "Children",
      body: ["This website is meant for businesses and adults. It is not directed at children under 18, and we do not knowingly collect their personal information."],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: ["We may update this policy when our website or the law changes. The date at the top shows when it was last updated."],
    },
  ],
};

export const termsOfUse: LegalDoc = {
  title: "Terms of Use.",
  crumb: "Terms of Use",
  description: "The terms that apply when you use maplesgatenigeria.com, browse the product catalogue or request a quote from Maplesgate Nigeria Limited.",
  updated: UPDATED,
  intro:
    "These terms apply when you use maplesgatenigeria.com, including the shop catalogue and the contact and quote-request forms. By using the website you agree to them. If you do not agree, please do not use the website.",
  sections: [
    {
      id: "about-us",
      title: "About us",
      body: [
        "The website is run by Maplesgate Nigeria Limited (“Maplesgate”, “we”, “us”), whose head office is at 1, Muri Okunola Street, Off Ligali Ayorinde Street, Victoria Island, Lagos.",
      ],
    },
    {
      id: "product-information",
      title: "Product and service information",
      body: [
        "Information on the website is for general guidance and may change without notice. Product descriptions, specifications, photos, prices and availability are given in good faith but are not a promise that a product will match them exactly.",
        {
          list: [
            "Where specifications are shown, they are the manufacturer’s published figures for the model or version named. The exact specification can vary by build, configuration or market.",
            "Where we have no photo of a product, we show a drawing marked “Illustration”. Some photos show a model from the same range rather than the exact model listed.",
            "Prices, where shown, are indicative and in Nigerian naira. “Price on request” means the price will be given in a quotation.",
          ],
        },
        "Please confirm the exact specification, price and availability with us in writing before you buy.",
      ],
    },
    {
      id: "quotes",
      title: "Quote requests",
      body: [
        "A quote request sent through the website is not an order and does not bind you or us. We will reply with a quotation or with questions. A contract only exists when you accept a written quotation or agreement from us, and the terms in that document (including price, delivery, installation, warranty and payment) govern the sale. The website does not take payments.",
      ],
    },
    {
      id: "acceptable-use",
      title: "Using the website",
      body: [
        "You agree to give accurate information when you contact us and to use the website lawfully. You must not:",
        {
          list: [
            "try to gain unauthorised access to the website, its systems or other people’s information, or test its security without our written permission;",
            "interfere with the website’s operation, overload it, or use automated tools to copy or collect content in a way that disrupts it;",
            "send spam, misleading or abusive messages through our forms, or pretend to be someone else;",
            "upload or send anything unlawful, harmful or that infringes someone else’s rights.",
          ],
        },
        "We may block access or remove submissions that break these terms.",
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      body: [
        "The website’s content, design, drawings and the Maplesgate name and logo belong to Maplesgate or the people who licensed them to us. You may view and print pages for your own use or your organisation’s internal use. You may not copy, republish or sell the content for commercial purposes without our written permission.",
        "Manufacturer names, model names and trademarks shown on the website belong to their owners. We use them to identify the products we supply; their use does not mean the manufacturer endorses this website.",
      ],
    },
    {
      id: "other-websites",
      title: "Links to other websites and services",
      body: [
        "The website links to or embeds services run by others, such as WhatsApp and Google Maps. We are not responsible for their content or how they handle information; their own terms and policies apply.",
      ],
    },
    {
      id: "availability",
      title: "Availability of the website",
      body: [
        "We work to keep the website available and accurate, but we do not guarantee that it will always be available, uninterrupted or free of errors. We may change, suspend or withdraw any part of it at any time.",
      ],
    },
    {
      id: "liability",
      title: "Our responsibility to you",
      body: [
        "To the extent the law allows, the website is provided “as is”, and we are not liable for indirect or consequential losses, or for loss of profit, business or data, arising from your use of the website or reliance on its content. Our responsibility for any product or service we supply is set out in the written quotation or agreement for that sale.",
        "Nothing in these terms limits any liability that cannot be limited under Nigerian law, or your rights under the Federal Competition and Consumer Protection Act 2018.",
      ],
    },
    {
      id: "privacy",
      title: "Privacy",
      body: ["Our Privacy Policy explains how we handle personal information you give us or that we collect when you use the website."],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      body: ["We may update these terms from time to time. The date at the top shows when they were last updated, and the version on the website when you use it applies."],
    },
    {
      id: "law",
      title: "Governing law",
      body: ["These terms are governed by the laws of the Federal Republic of Nigeria. The courts of Lagos State have jurisdiction over any dispute about them."],
    },
    {
      id: "contact",
      title: "Contact",
      body: ["Questions about these terms can be sent through the Contact page, or by phone on 0802 240 0397, 0806 153 6515 or 0811 295 8505."],
    },
  ],
};

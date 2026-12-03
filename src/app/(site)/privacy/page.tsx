// Privacy Policy (owner request, 2026-12-03). Text in src/content/legal.ts, written to match how the site works.
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { privacyPolicy } from "@/content/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: privacyPolicy.description,
};

export default function PrivacyPage() {
  return <LegalPage doc={privacyPolicy} current="/privacy" />;
}

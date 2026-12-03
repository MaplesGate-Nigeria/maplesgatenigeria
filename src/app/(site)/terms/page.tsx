// Terms of Use (owner request, 2026-12-03). Text in src/content/legal.ts, written to match how the site works.
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { termsOfUse } from "@/content/legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: termsOfUse.description,
};

export default function TermsPage() {
  return <LegalPage doc={termsOfUse} current="/terms" />;
}

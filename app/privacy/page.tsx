import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import LegalPage from "@/views/LegalPage";
import { PRIVACY_DOCUMENT } from "@/views/legal";

export const metadata: Metadata = {
  title: PRIVACY_DOCUMENT.seoTitle,
  description: PRIVACY_DOCUMENT.description,
  alternates: { canonical: PRIVACY_DOCUMENT.path },
};

export default function PrivacyPage() {
  return (
    <>
      <JsonLd description={PRIVACY_DOCUMENT.description} canonicalPath={PRIVACY_DOCUMENT.path} />
      <LegalPage kind="privacy" />
    </>
  );
}

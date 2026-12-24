import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import LegalPage from "@/views/LegalPage";
import { POLICY_DOCUMENT } from "@/views/legal";

export const metadata: Metadata = {
  title: POLICY_DOCUMENT.seoTitle,
  description: POLICY_DOCUMENT.description,
  alternates: { canonical: POLICY_DOCUMENT.path },
};

export default function PolicyPage() {
  return (
    <>
      <JsonLd description={POLICY_DOCUMENT.description} canonicalPath={POLICY_DOCUMENT.path} />
      <LegalPage kind="policy" />
    </>
  );
}

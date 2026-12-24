import type { Metadata } from "next";
import HomeWorld from "@/components/HomeWorld";
import JsonLd from "@/components/JsonLd";
import { DEFAULT_DESCRIPTION, WORLD_TITLE } from "@/seo/site";

export const metadata: Metadata = {
  title: WORLD_TITLE,
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/#/world" },
  openGraph: {
    title: WORLD_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/#/world",
    images: ["/og.svg"],
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd canonicalPath="/#/world" />
      <HomeWorld />
    </>
  );
}

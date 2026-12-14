import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { CareersPageClient } from "@/components/showcase/CareersPageClient";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: `Careers at ${brand.name}`,
  description: `Open roles in flavor formulation, cold-chain operations, retail growth, and digital across Mumbai, Bengaluru, Delhi NCR, and Pune.`,
  openGraph: {
    title: `Careers at ${brand.name}`,
    description: `Build India's next iconic craft sparkling beverage brand with ${brand.name}.`,
    type: "website",
  },
};

export default function CareersPage() {
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl },
      { "@type": "ListItem", position: 2, name: "Careers", item: `${canonicalUrl}/careers` },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CareersPageClient />
    </ShowcaseShell>
  );
}

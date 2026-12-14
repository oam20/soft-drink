import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ProductCatalogClient } from "@/components/shop/ProductCatalogClient";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Products & Packs",
  description: `Shop ${brand.name} craft sparkling beverages—Citrus Spark and Botanical Cola in slim cans, glass bottles, 6-packs, and 24-can cases across India.`,
  openGraph: {
    title: `Products & Packs · ${brand.name}`,
    description: `Explore ${brand.name} sparkling drinks with tax-inclusive INR pricing and India-wide delivery checks.`,
  },
};

export default function ProductsPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Products", item: `${siteUrl}/products` },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductCatalogClient />
    </ShowcaseShell>
  );
}

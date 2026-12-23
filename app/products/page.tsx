import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ProductCatalogClient } from "@/components/shop/ProductCatalogClient";

export const metadata: Metadata = {
  title: {
    absolute: "Our Drinks — ZUKO",
  },
  description:
    "Two vibrant flavours with added dietary fiber, bottled in tall transparent glass with brushed gold caps. Choose Lemon & Ginger, Cranberry, or The ZUKO Duo Pack.",
  openGraph: {
    title: "Our Drinks — ZUKO",
    description:
      "Explore ZUKO Lemon & Ginger, Cranberry, and The ZUKO Duo Pack.",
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

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { brand } from "@/config/brand";
import { showcaseProducts } from "@/config/showcase-data";
import { productSkuMeta } from "@/config/phase2-data";
import { API_BASE_URL, type ApiProduct } from "@/lib/api-client";
import { apiProductToShowcaseFallback } from "@/lib/catalog-mapper";

async function resolveProductBySlug(slug: string) {
  const staticMatch = showcaseProducts.find((p) => p.slug === slug);
  if (staticMatch) return staticMatch;

  try {
    const res = await fetch(
      `${API_BASE_URL}/products/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const apiProd = (await res.json()) as ApiProduct;
    return apiProductToShowcaseFallback(apiProd);
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return showcaseProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await resolveProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} (${product.variantLabel})`,
    description: `${product.description} Inclusive of all taxes in INR.`,
    openGraph: {
      title: `${product.name} · ${brand.name}`,
      description: product.description,
      images: [{ url: product.image }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await resolveProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const meta = productSkuMeta[product.id];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${brand.name} ${product.name} (${product.variantLabel})`,
    image: product.image,
    description: product.description,
    sku: meta?.sku ?? product.id,
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "INR",
      price: (product.pricePaise / 100).toFixed(2),
      availability:
        product.inStock && product.stockCount > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Products", item: `${siteUrl}/products` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${siteUrl}/products/${product.slug}`,
      },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} />
    </ShowcaseShell>
  );
}

import { brandAsset, slugifyProductName } from "@/config/brand";
import { productSkuMeta } from "@/config/phase2-data";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import type { ApiProduct } from "./api-client";

export function apiProductToShowcaseFallback(apiProd: ApiProduct): ShowcaseProduct {
  const firstVariant = apiProd.variants[0];
  const primaryImage = apiProd.media?.[0]?.url || brandAsset("can-citrus.svg");
  const isCola = apiProd.name.toLowerCase().includes("cola");
  const isPack = (firstVariant?.pack_qty ?? 1) > 1;
  return {
    id: firstVariant?.id ?? apiProd.id,
    variantId: firstVariant?.id,
    sku: firstVariant?.sku,
    slug: apiProd.slug,
    name: apiProd.name,
    line: isCola ? "Botanical Cola" : "Citrus Spark",
    category: isPack ? "packs" : isCola ? "cola" : "citrus",
    variantLabel: firstVariant?.label ?? "250 ml Slim Can",
    sizeMl: firstVariant?.size_ml ?? 250,
    packQty: firstVariant?.pack_qty ?? 1,
    mrpPaise: firstVariant?.mrp_paise ?? 6000,
    pricePaise: firstVariant?.price_paise ?? 5500,
    badge: firstVariant?.stock_state === "low_stock" ? "Low Stock" : "New",
    tagline: apiProd.tagline || "Craft Sparkling Beverage",
    description:
      apiProd.description ||
      "Small-batch sparkling craft beverage formulated in India.",
    ingredients: apiProd.ingredients || "Carbonated Water, Cane Sugar, Botanical Extracts.",
    nutritionPer100ml: {
      energy: apiProd.nutrition?.energy ?? "36 kcal",
      carbs: apiProd.nutrition?.carbs ?? "8.8 g",
      sugars: apiProd.nutrition?.sugars ?? "8.5 g",
      sodium: apiProd.nutrition?.sodium ?? "12 mg",
    },
    themeBg: apiProd.theme_color || "#0E0E10",
    themeAccent: "#0E0E10",
    themeInk: "#FFFFFF",
    image: primaryImage,
    inStock: firstVariant ? firstVariant.stock_state !== "out_of_stock" : true,
    stockCount:
      firstVariant?.available_qty ??
      (firstVariant?.stock_state === "out_of_stock" ? 0 : 50),
  };
}

export function mergeApiProductsWithShowcase(
  apiProducts: ApiProduct[],
): ShowcaseProduct[] {
  if (!apiProducts.length) return showcaseProducts;

  const variantBySku = new Map<
    string,
    { product: ApiProduct; variant: ApiProduct["variants"][number] }
  >();
  const productByNameSlug = new Map<string, ApiProduct>();
  const matchedProductIds = new Set<string>();

  for (const prod of apiProducts) {
    productByNameSlug.set(slugifyProductName(prod.name), prod);
    productByNameSlug.set(prod.slug, prod);
    for (const variant of prod.variants) {
      variantBySku.set(variant.sku, { product: prod, variant });
    }
  }

  const merged: ShowcaseProduct[] = showcaseProducts.map((sp) => {
    const sku = productSkuMeta[sp.id]?.sku;
    const skuMatch = sku ? variantBySku.get(sku) : undefined;
    const prodMatch =
      skuMatch?.product ??
      productByNameSlug.get(sp.slug) ??
      productByNameSlug.get(slugifyProductName(sp.name));

    if (!prodMatch) return sp;
    matchedProductIds.add(prodMatch.id);

    const primaryImage = prodMatch.media?.[0]?.url || sp.image;
    const variant = skuMatch?.variant;

    return {
      ...sp,
      variantId: variant?.id ?? sp.variantId,
      sku: variant?.sku ?? sp.sku ?? productSkuMeta[sp.id]?.sku,
      name: variant && prodMatch.variants.length === 1 ? prodMatch.name : sp.name,
      tagline: prodMatch.tagline || sp.tagline,
      description: prodMatch.description || sp.description,
      ingredients: prodMatch.ingredients || sp.ingredients,
      themeBg: prodMatch.theme_color || sp.themeBg,
      image: primaryImage,
      mrpPaise: variant ? variant.mrp_paise : sp.mrpPaise,
      pricePaise: variant ? variant.price_paise : sp.pricePaise,
      inStock: variant ? variant.stock_state !== "out_of_stock" : sp.inStock,
      stockCount:
        variant?.available_qty ??
        (variant?.stock_state === "out_of_stock" ? 0 : sp.stockCount),
    };
  });

  // Include newly created active products from admin console
  for (const prod of apiProducts) {
    if (matchedProductIds.has(prod.id)) continue;
    merged.push(apiProductToShowcaseFallback(prod));
  }

  return merged;
}

import { productAsset, slugifyProductName } from "@/config/brand";
import { productSkuMeta } from "@/config/phase2-data";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import type { ApiProduct } from "./api-client";

export function apiProductToShowcaseFallback(apiProd: ApiProduct): ShowcaseProduct {
  const firstVariant = apiProd.variants[0];
  const isCranberry = apiProd.name.toLowerCase().includes("cranberry");
  const primaryImage =
    apiProd.media?.[0]?.url ||
    (isCranberry
      ? productAsset("zuko-cranberry.png")
      : productAsset("zuko-lemon-ginger.png"));
  return {
    id: firstVariant?.id ?? apiProd.id,
    variantId: firstVariant?.id,
    sku: firstVariant?.sku,
    slug: apiProd.slug,
    name: apiProd.name,
    line: isCranberry ? "ZUKO Cranberry" : "ZUKO Lemon & Ginger",
    category: isCranberry ? "cranberry" : "lemon-ginger",
    variantLabel: firstVariant?.label ?? "300 ml Glass Bottle",
    sizeMl: firstVariant?.size_ml ?? 300,
    packQty: firstVariant?.pack_qty ?? 1,
    mrpPaise: firstVariant?.mrp_paise ?? 14000,
    pricePaise: firstVariant?.price_paise ?? 12000,
    badge:
      firstVariant?.stock_state === "low_stock"
        ? "Low Stock"
        : isCranberry
          ? "02 — Bold & Fruity"
          : "01 — Zesty & Bright",
    tagline:
      apiProd.tagline ||
      (isCranberry
        ? "Vibrant Cranberry & Added Dietary Fiber"
        : "Bright Lemon, Earthy Ginger & Dietary Fiber"),
    description:
      apiProd.description ||
      "Refreshing functional fiber drink bottled in transparent glass.",
    ingredients:
      apiProd.ingredients ||
      "Carbonated Water, Fruit Juice Concentrate, Soluble Dietary Fiber, Natural Botanical Flavours.",
    nutritionPer100ml: {
      energy: apiProd.nutrition?.energy ?? "28 kcal",
      carbs: apiProd.nutrition?.carbs ?? "6.4 g",
      sugars: apiProd.nutrition?.sugars ?? "5.2 g",
      sodium: apiProd.nutrition?.sodium ?? "10 mg",
    },
    themeBg: apiProd.theme_color || (isCranberry ? "#F6DDE5" : "#F4CE45"),
    themeAccent: isCranberry ? "#B93457" : "#292723",
    themeInk: "#292723",
    image: primaryImage,
    inStock: firstVariant ? firstVariant.stock_state !== "out_of_stock" : true,
    stockCount:
      firstVariant?.available_qty ??
      (firstVariant?.stock_state === "out_of_stock" ? 0 : 100),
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
    const variant = skuMatch?.variant ?? prodMatch.variants[0];

    return {
      ...sp,
      variantId: variant?.id ?? sp.variantId,
      sku: variant?.sku ?? sp.sku ?? productSkuMeta[sp.id]?.sku,
      name: variant && prodMatch.variants.length === 1 ? prodMatch.name : sp.name,
      variantLabel: variant?.label ?? sp.variantLabel,
      sizeMl: variant?.size_ml ?? sp.sizeMl,
      packQty: variant?.pack_qty ?? sp.packQty,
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

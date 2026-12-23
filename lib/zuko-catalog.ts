import type { ApiCartLine } from "./api-client";
import { productAsset } from "@/config/brand";
import { ShowcaseProduct } from "@/config/showcase-data";

export type ZukoFlavourKind = "lemon" | "cranberry" | "duo";

const ZUKO_ROUTE_PREFIXES = [
  "/",
  "/products",
  "/about",
  "/why-fiber",
  "/contact",
  "/cart",
  "/checkout",
  "/orders",
  "/account",
  "/login",
  "/register",
] as const;

export interface ZukoCartItemVisual {
  badge: string;
  badgeClass: string;
  thumbBgClass: string;
  fallbackImage: string;
}

/** Maps a cart or order line item to its matching ZUKO flavour badge, tint, and image fallback. */
export function getZukoCartItemVisual(
  item: Pick<ApiCartLine, "product_name" | "sku">
): ZukoCartItemVisual {
  const lower = `${item.product_name} ${item.sku}`.toLowerCase();
  if (lower.includes("cranberry")) {
    return {
      badge: "Cranberry",
      badgeClass: "bg-[#B93457] text-white",
      thumbBgClass: "bg-[#F6DDE5]",
      fallbackImage: productAsset("zuko-cranberry.png"),
    };
  }
  if (lower.includes("duo") || lower.includes("pack") || lower.includes("case")) {
    return {
      badge: "Both Flavours",
      badgeClass: "bg-[#292723] text-white",
      thumbBgClass: "bg-[#EDE5D8]",
      fallbackImage: productAsset("zuko-duo.png"),
    };
  }
  return {
    badge: "Lemon & Ginger",
    badgeClass: "bg-[#F4CE45] text-[#292723]",
    thumbBgClass: "bg-[#F4CE45]/35",
    fallbackImage: productAsset("zuko-lemon-ginger.png"),
  };
}

/** Returns true for routes redesigned with the ZUKO Stitch theme. */
export function isZukoRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return ZUKO_ROUTE_PREFIXES.some((prefix) =>
    prefix === "/"
      ? pathname === "/"
      : pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Matches a live backend catalog product for ZUKO Lemon & Ginger or ZUKO Cranberry
 * while falling back cleanly to the active catalog SKUs.
 */
export function findZukoCatalogProduct(
  liveProducts: ShowcaseProduct[],
  kind: ZukoFlavourKind
): ShowcaseProduct | undefined {
  if (kind === "lemon") {
    return (
      liveProducts.find(
        (p) => p.slug.includes("lemon") || p.name.toLowerCase().includes("lemon")
      ) ?? liveProducts[0]
    );
  }
  if (kind === "cranberry") {
    return (
      liveProducts.find(
        (p) =>
          p.slug.includes("cranberry") || p.name.toLowerCase().includes("cranberry")
      ) ?? liveProducts[1] ?? liveProducts[0]
    );
  }
  return (
    liveProducts.find(
      (p) =>
        p.slug.includes("duo") ||
        p.name.toLowerCase().includes("duo") ||
        p.packQty > 1
    ) ?? liveProducts[0]
  );
}

/** Resolves the SKU to send to `/api/v1/cart/items` for a ZUKO product action. */
export function resolveZukoSku(
  liveProducts: ShowcaseProduct[],
  kind: ZukoFlavourKind
): string {
  const matched = findZukoCatalogProduct(liveProducts, kind);
  if (matched?.sku) return matched.sku;
  if (kind === "cranberry") return "ZUK-CRN-300-01";
  return "ZUK-LEM-300-01";
}

/** Resolves the pair of single-bottle SKUs for The ZUKO Duo Pack. */
export function resolveZukoDuoSkus(
  liveProducts: ShowcaseProduct[]
): [string, string] {
  return [
    resolveZukoSku(liveProducts, "lemon"),
    resolveZukoSku(liveProducts, "cranberry"),
  ];
}

/** Computes live database-backed quantity, bottle size, and pricing for The ZUKO Duo Pack. */
export function getZukoDuoSummary(liveProducts: ShowcaseProduct[]) {
  const lemon = findZukoCatalogProduct(liveProducts, "lemon");
  const cranberry = findZukoCatalogProduct(liveProducts, "cranberry");
  const lemonQty = lemon?.packQty ?? 1;
  const cranberryQty = cranberry?.packQty ?? 1;
  const totalBottles = lemonQty + cranberryQty;
  const bottleSizeMl = lemon?.sizeMl ?? cranberry?.sizeMl ?? 300;
  const pricePaise =
    (lemon?.pricePaise ?? 12000) + (cranberry?.pricePaise ?? 12000);
  const mrpPaise =
    (lemon?.mrpPaise ?? 14000) + (cranberry?.mrpPaise ?? 14000);

  return {
    totalBottles,
    bundleLabel: `${totalBottles} × ${bottleSizeMl} ml Bottles (${lemonQty} Lemon & Ginger + ${cranberryQty} Cranberry)`,
    pricePaise,
    mrpPaise,
    inStock: Boolean(lemon?.inStock ?? true) && Boolean(cranberry?.inStock ?? true),
  };
}

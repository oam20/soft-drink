import type { ApiCartLine } from "./api-client";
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
  if (lower.includes("cranberry") || lower.includes("cola")) {
    return {
      badge: "Cranberry",
      badgeClass: "bg-[#B93457] text-white",
      thumbBgClass: "bg-[#F6DDE5]",
      fallbackImage: "/images/zuko/cart/image_2.png",
    };
  }
  if (lower.includes("duo") || lower.includes("pack") || lower.includes("case")) {
    return {
      badge: "Both Flavours",
      badgeClass: "bg-[#292723] text-white",
      thumbBgClass: "bg-[#EDE5D8]",
      fallbackImage: "/images/zuko/cart/image_3.png",
    };
  }
  return {
    badge: "Lemon & Ginger",
    badgeClass: "bg-[#F4CE45] text-[#292723]",
    thumbBgClass: "bg-[#F4CE45]/35",
    fallbackImage: "/images/zuko/cart/image_1.png",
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
 * Matches a live backend catalog product for ZUKO Lemon & Ginger, Cranberry,
 * or the Duo Pack while falling back cleanly to the active catalog SKUs.
 */
export function findZukoCatalogProduct(
  liveProducts: ShowcaseProduct[],
  kind: ZukoFlavourKind
): ShowcaseProduct | undefined {
  if (kind === "lemon") {
    return (
      liveProducts.find(
        (p) =>
          p.slug.includes("lemon") ||
          p.name.toLowerCase().includes("lemon") ||
          p.slug.includes("citrus")
      ) ?? liveProducts[0]
    );
  }
  if (kind === "cranberry") {
    return (
      liveProducts.find(
        (p) =>
          p.slug.includes("cranberry") ||
          p.name.toLowerCase().includes("cranberry") ||
          p.slug.includes("cola")
      ) ?? liveProducts[1]
    );
  }
  return (
    liveProducts.find(
      (p) =>
        p.slug.includes("duo") ||
        p.name.toLowerCase().includes("duo") ||
        p.packQty > 1
    ) ??
    liveProducts[2] ??
    liveProducts[0]
  );
}

/** Resolves the SKU to send to `/api/v1/cart/items` for a ZUKO product action. */
export function resolveZukoSku(
  liveProducts: ShowcaseProduct[],
  kind: ZukoFlavourKind
): string {
  const matched = findZukoCatalogProduct(liveProducts, kind);
  if (matched?.sku) return matched.sku;
  if (kind === "cranberry") return "SOL-COL-250-01";
  if (kind === "duo") return "SOL-CIT-250-06";
  return "SOL-CIT-250-01";
}

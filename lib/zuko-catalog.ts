import { ShowcaseProduct } from "@/config/showcase-data";

export type ZukoFlavourKind = "lemon" | "cranberry" | "duo";

const ZUKO_ROUTE_PREFIXES = ["/", "/products", "/about", "/why-fiber", "/contact", "/cart"] as const;

/** Returns true for routes redesigned with the ZUKO Stitch theme. */
export function isZukoRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return ZUKO_ROUTE_PREFIXES.some((prefix) =>
    prefix === "/" ? pathname === "/" : pathname === prefix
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

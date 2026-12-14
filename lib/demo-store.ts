"use client";

import { create } from "zustand";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import { productSkuMeta } from "@/config/phase2-data";
import { ApiCart, ApiCartLine, cartApi } from "./api-client";

export interface DemoCartItem {
  product: ShowcaseProduct;
  qty: number;
  serverLineId?: string;
}

type CartCacheSyncListener = (cart: ApiCart) => void;
let cartCacheSyncListener: CartCacheSyncListener | null = null;
let lastServerSyncAt = 0;

export function registerCartCacheSyncListener(
  listener: CartCacheSyncListener | null,
): void {
  cartCacheSyncListener = listener;
}

export function getLastCartServerSyncAt(): number {
  return lastServerSyncAt;
}

interface DemoState {
  items: DemoCartItem[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: ShowcaseProduct | null;
  activeHeroSlideIndex: number;
  setActiveHeroSlideIndex: (index: number) => void;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setQuickViewProduct: (product: ShowcaseProduct | null) => void;
  hydrateFromServerCart: (lines: ApiCartLine[], syncedAt?: number) => void;
  addToCart: (product: ShowcaseProduct, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

function mapServerLineToDemoItem(line: ApiCartLine): DemoCartItem {
  const matched =
    showcaseProducts.find((p) => productSkuMeta[p.id]?.sku === line.sku) ??
    showcaseProducts.find(
      (p) =>
        p.slug === line.product_slug && p.variantLabel === line.variant_label
    );
  if (matched) {
    return {
      product: {
        ...matched,
        id: matched.id,
        name: line.product_name || matched.name,
        variantLabel: line.variant_label || matched.variantLabel,
        pricePaise: line.unit_price_paise,
        image: line.image_url || matched.image,
        inStock: line.max_qty > 0,
        stockCount: line.max_qty,
      },
      qty: line.qty,
      serverLineId: line.id,
    };
  }
  const fallbackProduct: ShowcaseProduct = {
    id: line.variant_id,
    slug: line.product_slug,
    name: line.product_name,
    line: line.product_name.toLowerCase().includes("cola")
      ? "Botanical Cola"
      : "Citrus Spark",
    category:
      line.variant_label.toLowerCase().includes("pack") ||
      line.variant_label.toLowerCase().includes("case")
        ? "packs"
        : "citrus",
    variantLabel: line.variant_label,
    sizeMl: 250,
    packQty: 1,
    mrpPaise: line.unit_price_paise,
    pricePaise: line.unit_price_paise,
    badge: "In Bag",
    tagline: line.variant_label,
    description: "",
    ingredients: "",
    nutritionPer100ml: { energy: "", carbs: "", sugars: "", sodium: "" },
    themeBg: "#121216",
    themeAccent: "#F4F1EA",
    themeInk: "#FFFFFF",
    image: line.image_url || showcaseProducts[0].image,
    inStock: line.max_qty > 0,
    stockCount: line.max_qty,
  };
  return { product: fallbackProduct, qty: line.qty, serverLineId: line.id };
}

export const useDemoStore = create<DemoState>((set, get) => ({
  items: [],
  isCartOpen: false,
  isSearchOpen: false,
  quickViewProduct: null,
  activeHeroSlideIndex: 0,
  setActiveHeroSlideIndex: (index) => set({ activeHeroSlideIndex: index }),
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
  setQuickViewProduct: (product) => set({ quickViewProduct: product }),
  hydrateFromServerCart: (lines, syncedAt) => {
    lastServerSyncAt = Math.max(lastServerSyncAt, syncedAt ?? Date.now());
    set({
      items: lines.map(mapServerLineToDemoItem),
    });
  },
  addToCart: (product, qty = 1) => {
    lastServerSyncAt = Date.now();
    const sku = productSkuMeta[product.id]?.sku;
    if (sku && typeof window !== "undefined") {
      void cartApi
        .addItem({ sku, qty })
        .then((cart) => {
          get().hydrateFromServerCart(cart.items);
          cartCacheSyncListener?.(cart);
        })
        .catch(() => undefined);
    }
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id ? { ...i, qty: Math.min(24, i.qty + qty) } : i
          ),
          isCartOpen: true,
        };
      }
      return {
        items: [...state.items, { product, qty }],
        isCartOpen: true,
      };
    });
  },
  updateQty: (productId, qty) => {
    lastServerSyncAt = Date.now();
    const existing = get().items.find((i) => i.product.id === productId);
    if (existing?.serverLineId && typeof window !== "undefined") {
      const req =
        qty <= 0
          ? cartApi.removeItem(existing.serverLineId)
          : cartApi.updateQty(existing.serverLineId, qty);
      void req
        .then((cart) => {
          get().hydrateFromServerCart(cart.items);
          cartCacheSyncListener?.(cart);
        })
        .catch(() => undefined);
    }
    set((state) => ({
      items:
        qty <= 0
          ? state.items.filter((i) => i.product.id !== productId)
          : state.items.map((i) => (i.product.id === productId ? { ...i, qty } : i)),
    }));
  },
  removeItem: (productId) => {
    lastServerSyncAt = Date.now();
    const existing = get().items.find((i) => i.product.id === productId);
    if (existing?.serverLineId && typeof window !== "undefined") {
      void cartApi
        .removeItem(existing.serverLineId)
        .then((cart) => {
          get().hydrateFromServerCart(cart.items);
          cartCacheSyncListener?.(cart);
        })
        .catch(() => undefined);
    }
    set((state) => ({
      items: state.items.filter((i) => i.product.id !== productId),
    }));
  },
  clearCart: () => {
    lastServerSyncAt = Date.now();
    set({ items: [] });
  },
}));

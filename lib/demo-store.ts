"use client";

import { create } from "zustand";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import { productSkuMeta } from "@/config/phase2-data";
import { cartApi } from "./api-client";

export interface DemoCartItem {
  product: ShowcaseProduct;
  qty: number;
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
  addToCart: (product: ShowcaseProduct, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

export const useDemoStore = create<DemoState>((set) => ({
  items: [{ product: showcaseProducts[0], qty: 2 }],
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
  addToCart: (product, qty = 1) => {
    const sku = productSkuMeta[product.id]?.sku;
    if (sku && typeof window !== "undefined") {
      void cartApi.addItem({ sku, qty }).catch(() => undefined);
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
  updateQty: (productId, qty) =>
    set((state) => ({
      items:
        qty <= 0
          ? state.items.filter((i) => i.product.id !== productId)
          : state.items.map((i) => (i.product.id === productId ? { ...i, qty } : i)),
    })),
  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.product.id !== productId),
    })),
  clearCart: () => set({ items: [] }),
}));

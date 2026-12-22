"use client";

import { create } from "zustand";
import { ShowcaseProduct } from "@/config/showcase-data";

interface DemoState {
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
}

export const useDemoStore = create<DemoState>((set) => ({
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
}));

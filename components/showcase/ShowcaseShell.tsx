"use client";

import { useEffect, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { heroSlides } from "@/config/showcase-data";
import { cartApi, queryKeys } from "@/lib/api-client";
import {
  getLastCartServerSyncAt,
  registerCartCacheSyncListener,
  useDemoStore,
} from "@/lib/demo-store";
import { useMotionTier } from "@/lib/use-motion-tier";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { SearchModal } from "./SearchModal";
import { CartDrawer } from "./CartDrawer";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

export function ShowcaseShell({ children }: { children: ReactNode }) {
  const activeIndex = useDemoStore((s) => s.activeHeroSlideIndex);
  const hydrateFromServerCart = useDemoStore((s) => s.hydrateFromServerCart);
  const tier = useMotionTier();
  const queryClient = useQueryClient();

  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
    retry: false,
  });

  useEffect(() => {
    registerCartCacheSyncListener((cart) => {
      queryClient.setQueryData(queryKeys.cart, cart);
    });
    return () => registerCartCacheSyncListener(null);
  }, [queryClient]);

  useEffect(() => {
    if (
      cartQuery.data &&
      cartQuery.dataUpdatedAt > getLastCartServerSyncAt()
    ) {
      hydrateFromServerCart(cartQuery.data.items, cartQuery.dataUpdatedAt);
    }
  }, [cartQuery.data, cartQuery.dataUpdatedAt, hydrateFromServerCart]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Steady Fixed Ambient Gradient Layers — soft opacity crossfade synced to active hero slide */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        {heroSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 ${
                tier === "none"
                  ? ""
                  : "transition-opacity duration-[1100ms] ease-in-out"
              } ${isActive ? "opacity-100" : "opacity-0"}`}
              style={{ background: slide.pageGradient }}
            />
          );
        })}
      </div>

      <SiteHeader />
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <SiteFooter />
      <SearchModal />
      <CartDrawer />
      <ProductQuickViewModal />
    </div>
  );
}

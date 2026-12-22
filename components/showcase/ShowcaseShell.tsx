"use client";

import { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { heroSlides } from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";
import { useMotionTier } from "@/lib/use-motion-tier";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { SearchModal } from "./SearchModal";
import { CartDrawer } from "./CartDrawer";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

export function ShowcaseShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeIndex = useDemoStore((s) => s.activeHeroSlideIndex);
  const tier = useMotionTier();

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-clip ${
        isHome ? "" : "bg-white text-[#0E0E10]"
      }`}
    >
      {/* Steady Fixed Ambient Gradient Layers on Homepage Only */}
      {isHome && (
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
      )}

      <SiteHeader />
      <main id="main-content" className={`relative z-10 flex-1 ${isHome ? "" : "bg-white"}`}>
        {children}
      </main>
      <SiteFooter />
      <SearchModal />
      <CartDrawer />
      <ProductQuickViewModal />
    </div>
  );
}

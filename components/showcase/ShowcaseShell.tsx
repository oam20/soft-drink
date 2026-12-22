"use client";

import { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isZukoRoute } from "@/lib/zuko-catalog";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { SearchModal } from "./SearchModal";
import { CartDrawer } from "./CartDrawer";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

export function ShowcaseShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isZukoPage = isZukoRoute(pathname);

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-clip ${
        isZukoPage
          ? "font-zuko-body bg-[#FFF9EF] text-[#292723] selection:bg-[#F4CE45] selection:text-[#292723]"
          : "bg-white text-[#0E0E10]"
      }`}
    >
      <SiteHeader />
      <main id="main-content" className={`relative z-10 flex-1 ${isZukoPage ? "" : "bg-white"}`}>
        {children}
      </main>
      <SiteFooter />
      <SearchModal />
      <CartDrawer />
      <ProductQuickViewModal />
    </div>
  );
}

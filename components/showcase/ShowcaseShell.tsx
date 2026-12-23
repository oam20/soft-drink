"use client";

import { type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { SearchModal } from "./SearchModal";
import { CartDrawer } from "./CartDrawer";

export function ShowcaseShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FFF9EF] font-zuko-body text-[#292723] selection:bg-[#F4CE45] selection:text-[#292723]">
      <SiteHeader />
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <SiteFooter />
      <SearchModal />
      <CartDrawer />
    </div>
  );
}

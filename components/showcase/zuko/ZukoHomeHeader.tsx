"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cartApi, queryKeys } from "@/lib/api-client";
import { useDemoStore } from "@/lib/demo-store";

const ZUKO_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Our Drinks", href: "/products" },
  { label: "Our Story", href: "/about" },
  { label: "Why Fiber", href: "/why-fiber" },
  { label: "Contact", href: "/contact" },
] as const;

export function ZukoHomeHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isCartOpen, openCart, openSearch } = useDemoStore();
  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
    retry: false,
  });
  const totalQty = cartQuery.data?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/products") return pathname === "/products" || pathname.startsWith("/products/");
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* SECTION 01 — ANNOUNCEMENT BAR */}
      <div className="bg-[#F4CE45] px-4 py-2 text-center text-[#292723]">
        <p className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.12em]">
          MEET YOUR NEW FAVOURITE FIBER DRINK.
        </p>
      </div>

      {/* SECTION 02 — MAIN NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-[#CBC6BD]/40 bg-[#FFF9EF]/90 backdrop-blur-md transition-colors duration-150">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 lg:px-16">
          {/* Left: ZUKO Wordmark */}
          <Link
            href="/"
            aria-label="ZUKO Home"
            className="flex items-center gap-1 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#292723]"
          >
            <span className="select-none font-zuko-display text-[32px] font-bold leading-[38px] tracking-[-0.4px] text-[#292723]">
              ZUKO
            </span>
          </Link>

          {/* Center: Primary Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-8 lg:flex">
            {ZUKO_NAV_LINKS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "font-zuko-display text-[14px] font-bold leading-[18px] tracking-[0.6px] text-[#B93457] underline decoration-2 underline-offset-8"
                      : "font-zuko-display text-[14px] font-bold leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:text-[#B93457]"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Utility Icons & Shop Now CTA */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search ZUKO"
              className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#FFFDF8] text-[#292723] transition-colors duration-150 hover:bg-[#EDE5D8] focus-visible:outline-2 focus-visible:outline-[#292723] sm:inline-flex"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href="/account"
              aria-current={pathname === "/account" ? "page" : undefined}
              aria-label="Account"
              className={`hidden h-11 w-11 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#292723] sm:inline-flex ${
                pathname === "/account"
                  ? "bg-[#F4CE45] text-[#292723]"
                  : "bg-[#FFFDF8] text-[#292723] hover:bg-[#EDE5D8]"
              }`}
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-expanded={isCartOpen}
              aria-label={`Open shopping bag (${totalQty} items)`}
              className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#292723] ${
                isCartOpen || pathname === "/cart"
                  ? "bg-[#F4CE45] text-[#292723]"
                  : "bg-[#EDE5D8] text-[#292723] hover:bg-[#F4CE45]"
              }`}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#B93457] font-zuko-display text-[12px] font-bold leading-[14px] text-white tabular-nums">
                {totalQty}
              </span>
            </button>

            <Link
              href={pathname === "/products" ? "/products#duo-pack" : "/products"}
              className="hidden items-center justify-center rounded-full bg-[#292723] px-6 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#292723] md:inline-flex"
            >
              Shop Now
            </Link>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#EDE5D8] text-[#292723] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#CBC6BD]/40 bg-[#FFF9EF] px-5 py-6 lg:hidden">
            <nav className="flex flex-col gap-4" aria-label="Mobile Navigation">
              {ZUKO_NAV_LINKS.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "font-zuko-display text-[20px] font-bold leading-[26px] text-[#B93457]"
                        : "font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723]"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="flex items-center gap-3 pt-1 sm:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openSearch();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#EDE5D8] px-4 py-2 font-zuko-display text-[12px] font-bold uppercase text-[#292723]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Search</span>
                </button>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#EDE5D8] px-4 py-2 font-zuko-display text-[12px] font-bold uppercase text-[#292723]"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  <span>Account</span>
                </Link>
              </div>
              <Link
                href={pathname === "/products" ? "/products#duo-pack" : "/products"}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white"
              >
                Shop Now
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

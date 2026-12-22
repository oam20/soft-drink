"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Globe,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { brand } from "@/config/brand";
import { NavItem, siteConfig } from "@/config/site";
import { useDemoStore } from "@/lib/demo-store";
import { cartApi, queryKeys } from "@/lib/api-client";
import { useMotionTier } from "@/lib/use-motion-tier";
import { isZukoRoute } from "@/lib/zuko-catalog";
import { ZukoAuthHeader } from "./zuko/ZukoAuthHeader";
import { ZukoCheckoutHeader } from "./zuko/ZukoCheckoutHeader";
import { ZukoHomeHeader } from "./zuko/ZukoHomeHeader";

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === "/checkout") {
    return <ZukoCheckoutHeader />;
  }
  if (pathname === "/login") {
    return <ZukoAuthHeader badgeLabel="Secure Sign In" />;
  }
  if (pathname === "/register") {
    return <ZukoAuthHeader badgeLabel="Secure Sign Up" />;
  }
  if (isZukoRoute(pathname)) {
    return <ZukoHomeHeader />;
  }
  return <InnerSiteHeader />;
}

function InnerSiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const tier = useMotionTier();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [activeSubLinkLabel, setActiveSubLinkLabel] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { openCart, openSearch } = useDemoStore();
  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
    retry: false,
  });
  const totalQty = cartQuery.data?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;

  // Sticky at top: transparent at rest, milky glassmorphism on scroll
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenuId(null);
        setActiveSubLinkLabel(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleOpenMenu = (id: string) => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    if (activeMenuId !== id) {
      setActiveSubLinkLabel(null);
    }
    setActiveMenuId(id);
  };

  const handleScheduleClose = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    closeTimeout.current = setTimeout(() => {
      setActiveMenuId(null);
      setActiveSubLinkLabel(null);
    }, 140);
  };

  const activeNavItem: NavItem | undefined = siteConfig.nav.find(
    (item) => item.id === activeMenuId && item.megaMenu
  );

  const activeSubLink = activeNavItem?.megaMenu?.links.find(
    (link) => link.label === activeSubLinkLabel && link.children?.length
  );

  const isExpanded = Boolean(activeNavItem?.megaMenu);

  return (
    <>
      {/* Dimmed Backdrop Scrim outside the expanded header */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="header-backdrop"
            aria-hidden="true"
            initial={tier === "none" ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={tier === "none" ? undefined : { opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={() => {
              setActiveMenuId(null);
              setActiveSubLinkLabel(null);
            }}
            onMouseEnter={handleScheduleClose}
            className="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] lg:block"
          />
        )}
      </AnimatePresence>

      <header className="fixed inset-x-0 top-0 z-50 w-full">
        <div
          className={`transition-all duration-300 ease-out ${
            isExpanded
              ? "rounded-b-[28px] bg-white shadow-[0_24px_60px_rgba(14,14,16,0.14)]"
              : !isHome
                ? "border-b border-zinc-200/90 bg-white/95 shadow-[0_4px_20px_rgba(14,14,16,0.05)] backdrop-blur-md"
                : isScrolled
                  ? "rounded-b-[28px] border-b border-white/55 bg-white/65 shadow-[0_10px_34px_rgba(14,14,16,0.07)] backdrop-blur-2xl backdrop-saturate-150"
                  : "border-b border-transparent bg-transparent"
          }`}
          onMouseLeave={handleScheduleClose}
        >
          {/* Top Navigation Row */}
          <div className="relative mx-auto flex h-20 max-w-[1640px] items-center justify-between px-4 sm:px-6 lg:h-[88px] lg:px-8">
            {/* Left: Mobile Hamburger Circle + Desktop Logo & Region Pill */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${
                  isHome
                    ? "border border-[#0E0E10]/75 bg-white/30 text-[#0E0E10] backdrop-blur-xs"
                    : "border border-zinc-300 bg-white text-[#0E0E10] hover:bg-zinc-50"
                }`}
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link
                href="/"
                className="absolute left-1/2 flex min-h-[44px] -translate-x-1/2 items-center rounded-lg px-1 lg:static lg:translate-x-0"
                aria-label={`${brand.name} Home`}
              >
                <Image
                  src={brand.logo.dark}
                  alt={brand.name}
                  width={168}
                  height={38}
                  priority
                  className="h-8 w-auto sm:h-9 lg:h-10"
                />
              </Link>

              <span
                className={`hidden items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold text-[var(--brand-ink)] lg:inline-flex ${
                  isHome
                    ? "border border-black/30 bg-white/25 backdrop-blur-xs"
                    : "border border-zinc-300 bg-white"
                }`}
              >
                <Globe className="h-4 w-4" />
                <span>IN</span>
              </span>
            </div>

            {/* Right: Navigation + Black Circular Search + Bag */}
            <div className="flex items-center gap-2 lg:gap-4">
              <nav aria-label="Primary" className="hidden items-center gap-2 lg:flex">
                {siteConfig.nav.map((item) => {
                  const hasMega = Boolean(item.megaMenu);
                  const isActive = activeMenuId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="relative flex items-center"
                      onMouseEnter={() =>
                        hasMega ? handleOpenMenu(item.id) : setActiveMenuId(null)
                      }
                    >
                      {hasMega ? (
                        <button
                          type="button"
                          aria-expanded={isActive}
                          aria-controls={`mega-panel-${item.id}`}
                          onClick={() =>
                            setActiveMenuId(isActive ? null : item.id)
                          }
                          onFocus={() => handleOpenMenu(item.id)}
                          className={`relative inline-flex min-h-[48px] items-center gap-1 px-4 py-2 text-[15px] font-semibold transition-colors lg:text-base ${
                            isActive
                              ? "text-[#0E0E10]"
                              : "text-[#0E0E10]/85 hover:text-[#0E0E10]"
                          }`}
                        >
                          <span>{item.label}</span>
                          {isActive && (
                            <motion.span
                              layoutId="headerNavUnderline"
                              className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-[#0E0E10]"
                            />
                          )}
                        </button>
                      ) : (
                        <Link
                          href={item.href}
                          onMouseEnter={() => setActiveMenuId(null)}
                          className="inline-flex min-h-[48px] items-center px-4 py-2 text-[15px] font-semibold text-[#0E0E10]/85 transition-colors hover:text-[#0E0E10] lg:text-base"
                        >
                          {item.label}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </nav>

              {/* Solid Black Circular Search Button */}
              <button
                type="button"
                onClick={openSearch}
                aria-label="Open search"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0E0E10] text-white shadow-md transition-transform hover:scale-105 lg:h-12 lg:w-12"
              >
                <Search className="h-4 w-4 lg:h-5 lg:w-5" />
              </button>

              {/* Account Link (Desktop) */}
              <Link
                href="/account"
                aria-label="Account and Admin"
                className={`hidden h-12 w-12 items-center justify-center rounded-full transition-colors lg:inline-flex ${
                  isHome
                    ? "border border-black/20 bg-white/75 text-[#0E0E10] backdrop-blur-md hover:bg-white"
                    : "border border-zinc-300 bg-white text-[#0E0E10] hover:bg-zinc-50"
                }`}
              >
                <User className="h-4.5 w-4.5" />
              </Link>

              {/* Bag Pill (Desktop header; on mobile lives cleanly in drawer + badge if items > 0) */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open shopping bag (${totalQty} items)`}
                className={`relative hidden h-12 items-center gap-2 rounded-full px-5 text-base font-bold text-[var(--brand-ink)] transition-colors lg:inline-flex ${
                  isHome
                    ? "border border-black/20 bg-white/75 backdrop-blur-md hover:bg-white"
                    : "border border-zinc-300 bg-white hover:bg-zinc-50"
                }`}
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--brand-primary)] px-1.5 text-xs font-bold text-white">
                  {totalQty}
                </span>
              </button>
            </div>
          </div>

          {/* Expanded Mega-Menu Drawer — persistent smooth height wrapper + smooth inner crossfade */}
          <AnimatePresence initial={false}>
            {activeNavItem?.megaMenu && (
              <motion.div
                key="mega-drawer"
                initial={tier === "none" ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={tier === "none" ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => handleOpenMenu(activeNavItem.id)}
                onMouseLeave={handleScheduleClose}
                className="hidden overflow-hidden border-t border-zinc-200/80 lg:block"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeNavItem.id}
                    id={`mega-panel-${activeNavItem.id}`}
                    initial={tier === "none" ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={tier === "none" ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="mx-auto grid max-w-[1640px] grid-cols-12 gap-8 px-6 py-9 lg:px-8"
                  >
                    {/* Left: Rounded Editorial Image */}
                    <div className="col-span-3">
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-zinc-100 shadow-sm">
                        <Image
                          src={activeNavItem.megaMenu.image}
                          alt={activeNavItem.megaMenu.title}
                          fill
                          sizes="360px"
                          className="object-cover"
                        />
                      </div>
                    </div>

                    {/* Middle: Title, Blurb, and Black "Learn More →" Pill */}
                    <div className="col-span-3 flex flex-col justify-between pr-4">
                      <div>
                        <h3 className="text-3xl font-bold tracking-tight text-[#0E0E10]">
                          {activeNavItem.megaMenu.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                          {activeNavItem.megaMenu.blurb}
                        </p>
                      </div>

                      <div className="mt-6">
                        <Link
                          href={activeNavItem.megaMenu.ctaHref}
                          onClick={() => setActiveMenuId(null)}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.03] hover:bg-zinc-800"
                        >
                          <span>{activeNavItem.megaMenu.ctaLabel}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>

                    {/* Right: Clean Vertical Link List + Smooth Sub-Column */}
                    <div className="col-span-6 grid grid-cols-12 border-l border-zinc-200 pl-8">
                      <ul className="col-span-6 space-y-1">
                        {activeNavItem.megaMenu.links.map((sub) => {
                          const hasChildren = Boolean(sub.children?.length);
                          const isSubActive = activeSubLinkLabel === sub.label;
                          return (
                            <li
                              key={sub.label}
                              onMouseEnter={() =>
                                setActiveSubLinkLabel(hasChildren ? sub.label : null)
                              }
                            >
                              <Link
                                href={sub.href}
                                onClick={() => setActiveMenuId(null)}
                                onFocus={() =>
                                  setActiveSubLinkLabel(hasChildren ? sub.label : null)
                                }
                                className={`group flex min-h-[40px] items-center justify-between rounded-lg px-3 py-1.5 text-[15px] font-medium transition-colors ${
                                  isSubActive
                                    ? "bg-zinc-100 font-semibold text-[#0E0E10]"
                                    : "text-zinc-600 hover:bg-zinc-50 hover:text-[#0E0E10]"
                                }`}
                              >
                                <span>{sub.label}</span>
                                {hasChildren && (
                                  <ChevronRight className="h-4 w-4 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#0E0E10]" />
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Secondary Sub-Links Column */}
                      <div className="col-span-6 pl-6">
                        <AnimatePresence mode="wait">
                          {activeSubLink?.children && (
                            <motion.div
                              key={activeSubLink.label}
                              initial={tier === "none" ? false : { opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={tier === "none" ? undefined : { opacity: 0, x: -4 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="border-l border-zinc-200 pl-6"
                            >
                              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
                                {activeSubLink.label}
                              </p>
                              <ul className="space-y-1.5">
                                {activeSubLink.children.map((child) => (
                                  <li key={child.label}>
                                    <Link
                                      href={child.href}
                                      onClick={() => setActiveMenuId(null)}
                                      className="flex min-h-[38px] items-center rounded-lg px-2 py-1 text-sm font-medium text-zinc-600 transition-colors hover:text-[#0E0E10]"
                                    >
                                      {child.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer with Accordion (FR-SH-02) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-[60] flex flex-col bg-white/95 backdrop-blur-xl lg:hidden"
        >
          <div className="flex h-20 items-center justify-between border-b border-black/10 px-4">
            <Image
              src={brand.logo.dark}
              alt={brand.name}
              width={132}
              height={30}
              className="h-7 w-auto"
            />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-[var(--brand-ink)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <ul className="space-y-2">
              {siteConfig.nav.map((item) => {
                const hasMega = Boolean(item.megaMenu);
                const isExpanded = mobileAccordion === item.id;
                return (
                  <li key={item.id} className="border-b border-zinc-200/70 pb-2">
                    {hasMega ? (
                      <div>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setMobileAccordion(isExpanded ? null : item.id)
                          }
                          className="flex min-h-[48px] w-full items-center justify-between py-2 text-left text-lg font-bold text-[var(--brand-ink)]"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`h-5 w-5 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isExpanded && item.megaMenu && (
                          <div className="space-y-2 pb-3 pl-2">
                            {item.megaMenu.links.map((sub) => (
                              <Link
                                key={sub.label}
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-[44px] items-center rounded-xl bg-black/5 px-4 py-2 text-sm font-bold text-[var(--brand-ink)]"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[48px] items-center py-2 text-lg font-bold text-[var(--brand-ink)]"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 space-y-3">
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-black/20 text-sm font-semibold text-[var(--brand-ink)]"
              >
                <User className="h-4 w-4" />
                <span>Account &amp; Sign In</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openCart();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-black/20 text-sm font-semibold text-[var(--brand-ink)]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Shopping Bag ({totalQty})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openSearch();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-black/20 text-sm font-semibold text-[var(--brand-ink)]"
              >
                <Search className="h-4 w-4" />
                <span>Search Products &amp; Stories</span>
              </button>
              <Link
                href="/#products"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-ink)] text-sm font-bold text-white"
              >
                <span>Shop Launch Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { formatINR, showcaseProducts } from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";

const ZUKO_SEARCH_PAGES = [
  { id: "home", label: "Home", href: "/" },
  { id: "products", label: "Our Drinks", href: "/products" },
  { id: "about", label: "Our Story", href: "/about" },
  { id: "why-fiber", label: "Why Fiber", href: "/why-fiber" },
  { id: "track", label: "Track Order", href: "/orders/track" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

export function SearchModal() {
  const { isSearchOpen, closeSearch } = useDemoStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) closeSearch();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isSearchOpen) closeSearch();
        else useDemoStore.getState().openSearch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, closeSearch]);

  if (!isSearchOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedProducts = showcaseProducts.filter(
    (p) =>
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.variantLabel.toLowerCase().includes(q)
  );
  const matchedPages = ZUKO_SEARCH_PAGES.filter(
    (item) => !q || item.label.toLowerCase().includes(q)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search ZUKO drinks and pages"
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#292723]/55 p-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[32px] border border-[#CBC6BD]/60 bg-[#FFFDF8] text-[#292723] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#CBC6BD]/40 bg-[#FFF9EF] px-5 py-3.5">
          <Search className="h-5 w-5 text-[#615E57]" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Lemon & Ginger, Cranberry, or pages..."
            className="h-10 w-full bg-transparent font-zuko-body text-base text-[#292723] placeholder:text-[#7A776F] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#292723] transition-colors hover:bg-[#F4CE45]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto p-6">
          {/* Products */}
          {matchedProducts.length > 0 && (
            <div>
              <p className="font-zuko-display text-[12px] font-bold uppercase tracking-wider text-[#615E57]">
                Our Drinks ({matchedProducts.length})
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {matchedProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={closeSearch}
                    className="flex min-h-[60px] items-center gap-3 rounded-[20px] border border-[#CBC6BD]/50 bg-[#FFF9EF] p-3 text-left transition-colors hover:border-[#292723] hover:bg-[#F4CE45]/35"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={44}
                      height={56}
                      className="h-12 w-10 shrink-0 rounded-[8px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-zuko-display text-sm font-bold text-[#292723]">
                        {product.name}
                      </p>
                      <p className="font-zuko-body text-xs text-[#615E57]">
                        {product.variantLabel} · {formatINR(product.pricePaise)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Pages */}
          {matchedPages.length > 0 && (
            <div>
              <p className="font-zuko-display text-[12px] font-bold uppercase tracking-wider text-[#615E57]">
                Pages
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {matchedPages.map((page) => (
                  <Link
                    key={page.id}
                    href={page.href}
                    onClick={closeSearch}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 font-zuko-display text-xs font-bold uppercase tracking-wider text-[#292723] transition-colors hover:bg-[#F4CE45]"
                  >
                    {page.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {matchedProducts.length === 0 && matchedPages.length === 0 && (
            <p className="py-8 text-center font-zuko-body text-sm text-[#615E57]">
              No matches for &ldquo;{query}&rdquo;. Try &ldquo;Lemon&rdquo;, &ldquo;Cranberry&rdquo;, or &ldquo;Why Fiber&rdquo;.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

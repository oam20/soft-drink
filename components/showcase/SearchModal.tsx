"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowRight } from "lucide-react";
import { formatINR, newsItems, showcaseProducts } from "@/config/showcase-data";
import { siteConfig } from "@/config/site";
import { useDemoStore } from "@/lib/demo-store";

export function SearchModal() {
  const { isSearchOpen, closeSearch, setQuickViewProduct } = useDemoStore();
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
  const matchedNews = newsItems.filter(
    (n) =>
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.category.toLowerCase().includes(q)
  );
  const matchedPages = siteConfig.nav.filter(
    (item) => !q || item.label.toLowerCase().includes(q)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search products, news, and pages"
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--brand-border)] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--brand-border)] px-5 py-3.5">
          <Search className="h-5 w-5 text-zinc-400" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search drinks, packs, news, or pages..."
            className="h-10 w-full bg-transparent text-base text-[var(--brand-ink)] placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto p-5">
          {/* Products */}
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--brand-ink-muted)]">
              Products ({matchedProducts.length})
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {matchedProducts.slice(0, 4).map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    closeSearch();
                    setQuickViewProduct(product);
                  }}
                  className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[var(--brand-border)] p-2.5 text-left transition-colors hover:bg-[var(--brand-surface-alt)]"
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={40}
                    height={50}
                    className="h-11 w-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[var(--brand-ink)]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[var(--brand-ink-muted)]">
                      {product.variantLabel} · {formatINR(product.pricePaise)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* News */}
          {matchedNews.length > 0 && (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--brand-ink-muted)]">
                News & Dispatches
              </p>
              <div className="mt-2 space-y-1.5">
                {matchedNews.map((item) => (
                  <Link
                    key={item.id}
                    href="/#news"
                    onClick={closeSearch}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[var(--brand-ink)] hover:bg-[var(--brand-surface-alt)]"
                  >
                    <span className="truncate pr-3">{item.title}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Pages */}
          {matchedPages.length > 0 && (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--brand-ink-muted)]">
                Sections & Pages
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {matchedPages.map((page) => (
                  <Link
                    key={page.id}
                    href={page.href}
                    onClick={closeSearch}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--brand-border)] px-4 text-xs font-bold text-[var(--brand-ink)] hover:bg-[var(--brand-surface-alt)]"
                  >
                    {page.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {matchedProducts.length === 0 &&
            matchedNews.length === 0 &&
            matchedPages.length === 0 && (
              <p className="py-8 text-center text-sm text-[var(--brand-ink-muted)]">
                No matches for &ldquo;{query}&rdquo;. Try &ldquo;Lemon&rdquo;, &ldquo;Cranberry&rdquo;, or &ldquo;Fiber&rdquo;.
              </p>
            )}
        </div>
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, X, ArrowRight } from "lucide-react";
import { formatINR } from "@/config/showcase-data";
import { productSkuMeta } from "@/config/phase2-data";
import { cartApi, queryKeys } from "@/lib/api-client";
import { useDemoStore } from "@/lib/demo-store";

export function ProductQuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, openCart } = useDemoStore();
  const queryClient = useQueryClient();
  const addMutation = useMutation({
    mutationFn: (sku: string) => cartApi.addItem({ sku, qty: 1 }),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart);
      setQuickViewProduct(null);
      openCart();
    },
  });

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const stockLabel =
    product.stockCount === 0
      ? "Out of stock"
      : product.stockCount <= 10
        ? `Low stock (${product.stockCount} left)`
        : "In stock · Ready to ship";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} preview`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close product quick view"
          className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[var(--brand-ink)] shadow-sm hover:bg-zinc-100"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Visual */}
        <div
          className="flex flex-col items-center justify-center p-8 md:col-span-5"
          style={{ backgroundColor: product.themeBg }}
        >
          <Image
            src={product.image}
            alt={product.name}
            width={220}
            height={280}
            className="h-60 w-auto drop-shadow-xl"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: product.themeBg,
                  color: product.themeInk,
                }}
              >
                {product.badge}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                {stockLabel}
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-black text-[var(--brand-ink)]">
              {product.name}
            </h2>
            <p className="text-sm font-semibold text-[var(--brand-ink-muted)]">
              {product.variantLabel} · {product.tagline}
            </p>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="text-2xl font-black text-[var(--brand-ink)]">
                {formatINR(product.pricePaise)}
              </span>
              {product.mrpPaise > product.pricePaise && (
                <span className="text-sm line-through text-zinc-400">
                  MRP {formatINR(product.mrpPaise)}
                </span>
              )}
              <span className="text-xs text-[var(--brand-ink-muted)]">
                (incl. of all taxes)
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--brand-ink-muted)]">
              {product.description}
            </p>

            <div className="mt-4 rounded-2xl bg-[var(--brand-surface-alt)] p-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--brand-ink)]">
                Ingredients & Nutrition (per 100 ml)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--brand-ink-muted)]">
                {product.ingredients}
              </p>
              <div className="mt-2.5 grid grid-cols-4 gap-2 border-t border-zinc-200 pt-2.5 text-center text-[11px]">
                <div>
                  <span className="block text-zinc-500">Energy</span>
                  <strong className="text-[var(--brand-ink)]">
                    {product.nutritionPer100ml.energy}
                  </strong>
                </div>
                <div>
                  <span className="block text-zinc-500">Carbs</span>
                  <strong className="text-[var(--brand-ink)]">
                    {product.nutritionPer100ml.carbs}
                  </strong>
                </div>
                <div>
                  <span className="block text-zinc-500">Sugars</span>
                  <strong className="text-[var(--brand-ink)]">
                    {product.nutritionPer100ml.sugars}
                  </strong>
                </div>
                <div>
                  <span className="block text-zinc-500">Sodium</span>
                  <strong className="text-[var(--brand-ink)]">
                    {product.nutritionPer100ml.sodium}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={addMutation.isPending || !(product.sku || productSkuMeta[product.id]?.sku)}
              onClick={() => {
                const sku = product.sku || productSkuMeta[product.id]?.sku;
                if (sku) addMutation.mutate(sku);
              }}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--brand-ink)] px-6 text-sm font-bold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{addMutation.isPending ? "Adding..." : "Add to Bag"}</span>
            </button>
            <Link
              href={`/products/${product.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-[var(--brand-border)] px-5 text-sm font-bold text-[var(--brand-ink)] hover:bg-[var(--brand-surface-alt)]"
            >
              <span>Full Page</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

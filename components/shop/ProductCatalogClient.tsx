"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, Plus, ShieldCheck } from "lucide-react";
import { formatINR } from "@/config/showcase-data";
import { productSkuMeta } from "@/config/phase2-data";
import { cartApi, queryKeys } from "@/lib/api-client";
import { useDemoStore } from "@/lib/demo-store";
import { useLiveCatalogProducts } from "@/lib/use-live-catalog";
import { useMotionTier } from "@/lib/use-motion-tier";

type TabId = "all" | "citrus" | "cola" | "packs";

export function ProductCatalogClient() {
  const tier = useMotionTier();
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const openCart = useDemoStore((s) => s.openCart);
  const queryClient = useQueryClient();
  const liveProducts = useLiveCatalogProducts({ allowStaticFallback: false });
  const addMutation = useMutation({
    mutationFn: ({ sku, qty }: { sku: string; qty: number }) =>
      cartApi.addItem({ sku, qty }),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart);
      openCart();
    },
  });

  const tabs: ReadonlyArray<{ id: TabId; label: string }> = [
    { id: "all", label: `All Formats (${liveProducts.length})` },
    { id: "citrus", label: "Citrus Spark" },
    { id: "cola", label: "Botanical Cola" },
    { id: "packs", label: "6-Packs & Cases" },
  ];

  const items =
    activeTab === "all"
      ? liveProducts
      : liveProducts.filter((p) => p.category === activeTab);

  return (
    <div className="mx-auto max-w-[1640px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0E0E10]/65">
          ONLINE STORE · INDIA (INR)
        </p>
        <h1 className="mt-3 font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E0E10] text-[clamp(2.25rem,5vw,4.35rem)]">
          Crafted Drinks &amp; Chill Packs
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base font-medium text-[#0E0E10]/75 sm:text-lg">
          Two signature sparkling lines across single slim cans, 600 ml glass reserve bottles, 6-pack chill cartons, and 24-can party cases. All prices are inclusive of GST.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-[44px] rounded-full px-6 py-2.5 text-sm font-bold transition-colors ${
                active
                  ? "text-white"
                  : "border border-white/60 bg-white/45 text-[#0E0E10] backdrop-blur-md hover:bg-white/75"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="catalogTabPill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#0E0E10]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => {
          const meta = productSkuMeta[product.id];
          const isLowStock = product.stockCount > 0 && product.stockCount <= 10;
          const isOut = !product.inStock || product.stockCount === 0;

          return (
            <motion.article
              key={product.id}
              layout={tier !== "none"}
              whileHover={tier === "full" ? { y: -6 } : undefined}
              className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/65 bg-white/60 p-6 shadow-lg backdrop-blur-2xl transition-shadow hover:shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: product.themeBg,
                      color: product.themeInk,
                    }}
                  >
                    {product.badge}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                      isOut
                        ? "bg-red-100 text-red-700"
                        : isLowStock
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {isOut
                      ? "Out of stock"
                      : isLowStock
                        ? `Low stock (${product.stockCount} left)`
                        : "In stock"}
                  </span>
                </div>

                <Link
                  href={`/products/${product.slug}`}
                  className="my-6 flex items-center justify-center rounded-2xl py-2"
                >
                  <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-white/70 shadow-inner transition-transform duration-300 group-hover:scale-105">
                    <Image
                      src={product.image}
                      alt={`${product.name} ${product.variantLabel}`}
                      width={170}
                      height={210}
                      className="h-40 w-auto drop-shadow-lg transition-transform duration-300 group-hover:rotate-[8deg] group-hover:scale-110"
                    />
                  </div>
                </Link>

                <p className="text-xs font-bold uppercase tracking-wider text-[#0E0E10]/55">
                  {product.line} · {product.variantLabel}
                </p>
                <Link href={`/products/${product.slug}`}>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0E0E10] group-hover:text-[var(--brand-primary)]">
                    {product.name}
                  </h2>
                </Link>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0E0E10]/75">
                  {product.description}
                </p>
              </div>

              <div className="mt-6 border-t border-black/10 pt-5">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#0E0E10]">
                        {formatINR(product.pricePaise)}
                      </span>
                      {product.mrpPaise > product.pricePaise && (
                        <span className="text-sm text-[#0E0E10]/45 line-through">
                          MRP {formatINR(product.mrpPaise)}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#0E0E10]/60">
                      Inclusive of all taxes · SKU {meta?.sku}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isOut}
                    onClick={() => {
                      if (product.sku) {
                        addMutation.mutate({ sku: product.sku, qty: 1 });
                      }
                    }}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0E0E10] px-5 text-sm font-bold text-white shadow-md transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {addMutation.isPending ? "Adding..." : isOut ? "Sold Out" : product.sku ? "Add to Bag" : "Unavailable"}
                    </span>
                  </button>
                  <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1 rounded-full border border-[#0E0E10]/20 bg-white/75 px-4 text-sm font-bold text-[#0E0E10] transition-colors hover:bg-white"
                  >
                    <span>Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Store Locator & Partnerships Banner */}
      <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-[28px] border border-white/60 bg-white/55 p-8 shadow-lg backdrop-blur-2xl sm:flex-row">
        <div className="flex items-start gap-4">
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0E0E10] text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0E0E10]">
              Want Cold Cans Locally or Hosting an Event?
            </h2>
            <p className="mt-1 text-sm text-[#0E0E10]/75">
              Find chilled { /* nearby */ }stockists near you with our interactive map, or reach our partnerships team for custom inquiries.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/stores"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[#0E0E10] px-7 py-3 text-sm font-bold text-white shadow-md transition-transform hover:-translate-y-0.5"
          >
            <span>Find Near You</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/contact?topic=partnerships"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full border border-[#0E0E10]/20 bg-white/80 px-6 py-3 text-sm font-bold text-[#0E0E10] transition-colors hover:bg-white"
          >
            <span>Partnerships</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, LayoutGrid, Plus } from "lucide-react";
import {
  ShowcaseProduct,
  formatINR,
} from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";
import { cartApi, queryKeys } from "@/lib/api-client";
import { useLiveCatalogProducts } from "@/lib/use-live-catalog";
import { useMotionTier } from "@/lib/use-motion-tier";
import { Reveal } from "./Reveal";

interface MarqueeToken {
  key: string;
  displayLabel: string;
  product: ShowcaseProduct;
}

function MarqueeBrandUnit({
  token,
  onSelect,
  tabIndex,
}: {
  token: MarqueeToken;
  onSelect: (p: ShowcaseProduct) => void;
  tabIndex?: number;
}) {
  const { product, displayLabel } = token;

  return (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={() => onSelect(product)}
      aria-label={`Inspect ${product.name} (${product.variantLabel}) — ${formatINR(product.pricePaise)}`}
      className="group inline-flex shrink-0 items-center gap-4 rounded-full px-2 py-4 text-left transition-colors focus-visible:outline-2 sm:gap-8 sm:px-3 sm:py-5 lg:gap-10"
    >
      {/* Giant Muted Wordmark floating over steady gradient */}
      <span className="select-none whitespace-nowrap text-[clamp(1.75rem,6vw,5.75rem)] font-bold leading-none tracking-[-0.03em] text-[#0E0E10]/30 transition-colors duration-300 group-hover:text-[#0E0E10] group-focus-visible:text-[#0E0E10]">
        {displayLabel}
        <sup className="ml-0.5 text-[0.38em] font-semibold align-super opacity-80">
          ™
        </sup>
      </span>

      {/* Circular Frosted Product Medallion */}
      <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-visible rounded-full border border-white/60 bg-white/55 backdrop-blur-md transition-all duration-300 group-hover:scale-105 sm:h-32 sm:w-32 lg:h-40 lg:w-40">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full opacity-0 shadow-xl transition-all duration-300 group-hover:scale-105 group-hover:opacity-100 group-focus-visible:opacity-100"
          style={{ backgroundColor: product.themeBg }}
        />

        <Image
          src={product.image}
          alt={`${product.name} ${product.variantLabel}`}
          width={150}
          height={190}
          className="relative z-10 h-[86%] w-auto object-contain drop-shadow-md transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-[11deg] group-hover:scale-125 group-hover:drop-shadow-2xl group-focus-visible:rotate-[11deg] group-focus-visible:scale-125"
        />

        {/* Centered "Explore ↗" black pill on hover/hold */}
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 inline-flex -translate-x-1/2 -translate-y-1/2 scale-90 items-center gap-1 whitespace-nowrap rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-bold text-white opacity-0 shadow-xl transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
          <span>Explore</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </span>
    </button>
  );
}

export function ProductMarqueeSection() {
  const tier = useMotionTier();
  const [showGridView, setShowGridView] = useState(false);
  const { setQuickViewProduct, openCart } = useDemoStore();
  const queryClient = useQueryClient();
  const liveProducts = useLiveCatalogProducts();
  const addMutation = useMutation({
    mutationFn: (sku: string) => cartApi.addItem({ sku, qty: 1 }),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart);
      openCart();
    },
  });

  const isStatic = tier === "none" || showGridView;

  const lemonProd = liveProducts[0];
  const cranberryProd = liveProducts[1] ?? liveProducts[0];

  const row1Tokens: MarqueeToken[] = [
    { key: "r1-1", displayLabel: "ZUKO Lemon & Ginger", product: lemonProd },
    { key: "r1-2", displayLabel: "ZUKO Cranberry", product: cranberryProd },
    { key: "r1-3", displayLabel: "Bright Lemon", product: lemonProd },
    { key: "r1-4", displayLabel: "Bold Cranberry", product: cranberryProd },
  ];

  const row2Tokens: MarqueeToken[] = [
    { key: "r2-1", displayLabel: "Added Dietary Fiber", product: cranberryProd },
    { key: "r2-2", displayLabel: "ZUKO Duo", product: lemonProd },
    { key: "r2-3", displayLabel: "300 ml Glass", product: cranberryProd },
    { key: "r2-4", displayLabel: "Earthy Ginger", product: lemonProd },
  ];

  const row3Tokens: MarqueeToken[] = [
    { key: "r3-1", displayLabel: "Feel-Good Pour", product: lemonProd },
    { key: "r3-2", displayLabel: "Tart Cranberry", product: cranberryProd },
    { key: "r3-3", displayLabel: "Glass Bottled", product: lemonProd },
    { key: "r3-4", displayLabel: "Daily Fiber", product: cranberryProd },
  ];

  return (
    <section
      id="products"
      aria-labelledby="products-marquee-heading"
      className="relative overflow-hidden py-16 sm:py-24"
    >
      {/* Clean Centered Oversized Heading matching reference */}
      <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <h2
            id="products-marquee-heading"
            className="font-semibold leading-[1.1] tracking-[-0.03em] text-[#0E0E10] text-[clamp(1.9rem,6.2vw,4.5rem)] lg:leading-[1.08]"
          >
            Say &ldquo;Hello&rdquo; to the Drinks
          </h2>
        </Reveal>
      </div>

      {isStatic ? (
        <div className="mx-auto mt-12 max-w-[1640px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {liveProducts.map((product) => (
              <motion.div
                key={product.id}
                layout={tier !== "none"}
                whileHover={tier === "full" ? { y: -6 } : undefined}
                className="group flex flex-col justify-between rounded-[28px] border border-white/60 bg-white/75 p-6 shadow-lg backdrop-blur-xl transition-shadow hover:shadow-2xl"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ backgroundColor: product.themeBg, color: product.themeInk }}
                  >
                    {product.badge}
                  </span>
                  <span className="text-xs font-bold text-[#0E0E10]/65">
                    {product.variantLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setQuickViewProduct(product)}
                  className="my-6 flex w-full items-center justify-center"
                >
                  <span className="relative flex h-44 w-44 items-center justify-center rounded-full bg-black/5 transition-colors duration-300 group-hover:bg-black/10">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={160}
                      height={200}
                      className="h-36 w-auto drop-shadow-md transition-transform duration-300 group-hover:rotate-[8deg] group-hover:scale-110"
                    />
                  </span>
                </button>

                <div>
                  <h3 className="text-xl font-black text-[#0E0E10]">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#0E0E10]/70">
                    {product.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-black text-[#0E0E10]">
                        {formatINR(product.pricePaise)}
                      </span>
                      <span className="text-xs text-[#0E0E10]/45 line-through">
                        {formatINR(product.mrpPaise)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (product.sku) addMutation.mutate(product.sku);
                      }}
                      disabled={addMutation.isPending || !product.sku}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0E0E10] px-5 py-2 text-xs font-extrabold text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{addMutation.isPending ? "Adding..." : "Add to Bag"}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowGridView(false)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E0E10] px-8 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-zinc-800"
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Back to Marquee</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="marquee-group mt-10 space-y-8 overflow-hidden py-8">
          {/* Row 1 — pauses independently on hover/focus */}
          <div className="animate-marquee-left items-center">
            <div className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
              {row1Tokens.map((token) => (
                <MarqueeBrandUnit
                  key={`${token.key}-a`}
                  token={token}
                  onSelect={setQuickViewProduct}
                />
              ))}
            </div>
            <div
              className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
              aria-hidden="true"
            >
              {row1Tokens.map((token) => (
                <MarqueeBrandUnit
                  key={`${token.key}-b`}
                  token={token}
                  onSelect={setQuickViewProduct}
                  tabIndex={-1}
                />
              ))}
            </div>
          </div>

          {/* Row 2 — pauses independently on hover/focus */}
          <div className="animate-marquee-right items-center">
            <div className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
              {row2Tokens.map((token) => (
                <MarqueeBrandUnit
                  key={`${token.key}-a`}
                  token={token}
                  onSelect={setQuickViewProduct}
                />
              ))}
            </div>
            <div
              className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
              aria-hidden="true"
            >
              {row2Tokens.map((token) => (
                <MarqueeBrandUnit
                  key={`${token.key}-b`}
                  token={token}
                  onSelect={setQuickViewProduct}
                  tabIndex={-1}
                />
              ))}
            </div>
          </div>

          {/* Row 3 — pauses independently on hover/focus */}
          <div className="animate-marquee-left-slow items-center">
            <div className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
              {row3Tokens.map((token) => (
                <MarqueeBrandUnit
                  key={`${token.key}-a`}
                  token={token}
                  onSelect={setQuickViewProduct}
                />
              ))}
            </div>
            <div
              className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
              aria-hidden="true"
            >
              {row3Tokens.map((token) => (
                <MarqueeBrandUnit
                  key={`${token.key}-b`}
                  token={token}
                  onSelect={setQuickViewProduct}
                  tabIndex={-1}
                />
              ))}
            </div>
          </div>

          {/* Bottom Centered CTA ("Meet the Rest") */}
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setShowGridView(true)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E0E10] px-8 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-zinc-800"
            >
              <span>Meet the Rest</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

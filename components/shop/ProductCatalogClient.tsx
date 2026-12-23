"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { productAsset } from "@/config/brand";
import { formatINR } from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";
import { useAddToBagMutation } from "@/lib/use-cart-mutations";
import { useLiveCatalogProducts } from "@/lib/use-live-catalog";
import {
  findZukoCatalogProduct,
  getZukoDuoSummary,
  resolveZukoDuoSkus,
  resolveZukoSku,
} from "@/lib/zuko-catalog";

export function ProductCatalogClient() {
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const openCart = useDemoStore((s) => s.openCart);
  const liveProducts = useLiveCatalogProducts();
  const lemonProduct = findZukoCatalogProduct(liveProducts, "lemon");
  const cranberryProduct = findZukoCatalogProduct(liveProducts, "cranberry");
  const lemonSlug = lemonProduct?.slug ?? "zuko-lemon-ginger";
  const cranberrySlug = cranberryProduct?.slug ?? "zuko-cranberry";
  const duoSummary = getZukoDuoSummary(liveProducts);

  const addMutation = useAddToBagMutation({
    catalog: liveProducts,
    onOpenCart: openCart,
    onSuccess: () => setCartNotice(null),
    onError: (msg) => setCartNotice(msg),
  });

  return (
    <div className="bg-[#FFF9EF] font-zuko-body text-[#292723]">
      {/* Page Hero */}
      <section className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-5 text-center lg:px-16">
          <span className="rounded-full bg-[#EDE5D8] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
            OUR DRINKS
          </span>
          <h1 className="max-w-4xl font-zuko-display text-[32px] font-extrabold uppercase leading-[36px] tracking-[-0.6px] text-[#292723] text-balance lg:text-[72px] lg:leading-[76px] lg:tracking-[-1.8px]">
            MEET YOUR ZUKO DUO.
          </h1>
          <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#615E57] text-pretty">
            Two vibrant flavours with added dietary fiber, bottled in tall transparent glass with
            brushed gold caps. Choose your favourite or enjoy both.
          </p>
          {cartNotice && (
            <p
              role="status"
              className="mt-2 rounded-full bg-[#EDE5D8] px-4 py-1.5 text-sm font-medium text-[#292723]"
            >
              {cartNotice}
            </p>
          )}
        </div>
      </section>

      {/* Two Product Cards */}
      <section className="bg-[#FFFDF8] py-[72px] lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-5 lg:grid-cols-2 lg:px-16">
          {/* Lemon & Ginger */}
          <article className="group relative flex flex-col justify-between gap-6 rounded-[32px] bg-[#F4CE45] p-8 text-[#292723] transition-transform duration-200 hover:-translate-y-1">
            <div className="flex flex-col gap-2">
              <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#292723]">
                01 — ZESTY &amp; BRIGHT
              </span>
              <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
                ZUKO LEMON &amp; GINGER
              </h2>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#292723]">
                A refreshing blend of lemon and ginger with a bright, zesty personality and added
                dietary fiber.
              </p>
            </div>

            <div className="flex justify-center py-4">
              <Image
                src={lemonProduct?.image || productAsset("zuko-lemon-ginger.png")}
                alt="ZUKO Lemon and Ginger bottle"
                width={576}
                height={768}
                priority
                className="aspect-[3/4] w-72 rounded-[24px] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-col gap-2 rounded-[24px] bg-[#FFF9EF] p-6">
              <div className="flex items-center justify-between">
                <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                  Bottle Size
                </span>
                <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  {lemonProduct?.variantLabel ?? "300 ml Glass Bottle"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                  Price
                </span>
                <span className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723] tabular-nums">
                  {formatINR(lemonProduct?.pricePaise ?? 12000)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={addMutation.isPending}
                onClick={() =>
                  addMutation.mutate([
                    { sku: resolveZukoSku(liveProducts, "lemon"), qty: 1 },
                  ])
                }
                className="relative z-10 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                <span>ADD LEMON &amp; GINGER TO BAG</span>
              </button>

              <Link
                href={`/products/${lemonSlug}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#292723] bg-transparent px-8 py-3.5 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:bg-[#292723] hover:text-white after:absolute after:inset-0 after:z-0 after:rounded-[32px]"
              >
                <span>VIEW PRODUCT DETAILS</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Cranberry */}
          <article className="group relative flex flex-col justify-between gap-6 rounded-[32px] bg-[#F6DDE5] p-8 text-[#292723] transition-transform duration-200 hover:-translate-y-1">
            <div className="flex flex-col gap-2">
              <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#292723]">
                02 — BOLD &amp; FRUITY
              </span>
              <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
                ZUKO CRANBERRY
              </h2>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#292723]">
                A vibrant cranberry flavour for a deliciously fruity everyday refreshment with added
                dietary fiber.
              </p>
            </div>

            <div className="flex justify-center py-4">
              <Image
                src={cranberryProduct?.image || productAsset("zuko-cranberry.png")}
                alt="ZUKO Cranberry bottle"
                width={576}
                height={768}
                priority
                className="aspect-[3/4] w-72 rounded-[24px] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-col gap-2 rounded-[24px] bg-[#FFF9EF] p-6">
              <div className="flex items-center justify-between">
                <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                  Bottle Size
                </span>
                <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  {cranberryProduct?.variantLabel ?? "300 ml Glass Bottle"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                  Price
                </span>
                <span className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723] tabular-nums">
                  {formatINR(cranberryProduct?.pricePaise ?? 12000)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={addMutation.isPending}
                onClick={() =>
                  addMutation.mutate([
                    { sku: resolveZukoSku(liveProducts, "cranberry"), qty: 1 },
                  ])
                }
                className="relative z-10 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B93457] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                <span>ADD CRANBERRY TO BAG</span>
              </button>

              <Link
                href={`/products/${cranberrySlug}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#B93457] bg-transparent px-8 py-3.5 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#B93457] transition-colors duration-150 hover:bg-[#B93457] hover:text-white after:absolute after:inset-0 after:z-0 after:rounded-[32px]"
              >
                <span>VIEW PRODUCT DETAILS</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Duo Pack Feature */}
      <section id="duo-pack" className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-16">
          <div className="grid grid-cols-1 items-center gap-8 rounded-[32px] bg-[#EDE5D8] p-8 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-6">
              <Image
                src={productAsset("zuko-duo.png")}
                alt="The ZUKO Duo Pack"
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-[32px] object-cover"
              />
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-6">
              <span className="rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
                THE ZUKO DUO PACK
              </span>
              <h2 className="font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
                THE PERFECT PAIR.
              </h2>
              <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57]">
                Why choose one when you can enjoy both? Stock your fridge with Lemon &amp; Ginger
                and Cranberry together.
              </p>

              <div className="flex w-full flex-col gap-2 rounded-[24px] bg-[#FFF9EF] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                    Bundle Quantity
                  </span>
                  <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                    {duoSummary.bundleLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                    Price
                  </span>
                  <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                    <span className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723] tabular-nums">
                      {formatINR(duoSummary.pricePaise)}
                    </span>
                    {duoSummary.mrpPaise > duoSummary.pricePaise && (
                      <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57] line-through tabular-nums">
                        {formatINR(duoSummary.mrpPaise)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={addMutation.isPending}
                onClick={() =>
                  addMutation.mutate(
                    resolveZukoDuoSkus(liveProducts).map((sku) => ({ sku, qty: 1 }))
                  )
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60 sm:w-auto"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                <span>SHOP THE DUO</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

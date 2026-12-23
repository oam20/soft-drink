"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BadgeCheck,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { formatINR } from "@/config/showcase-data";
import { authApi, cartApi, queryKeys } from "@/lib/api-client";
import { useLiveCatalogProducts } from "@/lib/use-live-catalog";
import { getZukoCartItemVisual, resolveZukoSku } from "@/lib/zuko-catalog";

export function ZukoCartClient() {
  const [promoCode, setPromoCode] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const liveProducts = useLiveCatalogProducts();

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    retry: false,
  });

  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, qty }: { itemId: string; qty: number }) =>
      qty <= 0 ? cartApi.removeItem(itemId) : cartApi.updateQty(itemId, qty),
    onSuccess: (cart) => {
      setCartNotice(null);
      queryClient.setQueryData(queryKeys.cart, cart);
    },
    onError: () => {
      setCartNotice("Unable to update item quantity right now.");
    },
  });

  const addMutation = useMutation({
    mutationFn: (sku: string) => cartApi.addItem({ sku, qty: 1 }),
    onSuccess: (cart) => {
      setCartNotice(null);
      queryClient.setQueryData(queryKeys.cart, cart);
    },
    onError: () => {
      setCartNotice("Could not add to bag right now. Please try again shortly.");
    },
  });

  const items = cartQuery.data?.items ?? [];
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotalPaise = cartQuery.data?.summary.subtotal_paise ?? 0;
  const shippingPaise = cartQuery.data?.summary.shipping_paise ?? 0;
  const totalPaise = cartQuery.data?.summary.total_paise ?? 0;

  const handlePromoSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    setPromoFeedback("Promo codes are validated at checkout.");
  };

  return (
    <div className="flex-1 bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        {/* Page Title & Continue Shopping */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#CBC6BD]/40 pb-6 md:flex-row md:items-end">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57] transition-colors duration-150 hover:text-[#B93457]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Continue Shopping</span>
            </Link>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
                YOUR ZUKO BAG
              </h1>
              <span className="rounded-full bg-[#EDE5D8] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] tabular-nums">
                {totalCount} {totalCount === 1 ? "Item" : "Items"}
              </span>
            </div>
          </div>

          <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
            Chilled glass-bottle refreshment, packed to order.
          </p>
        </div>

        {cartNotice && (
          <p
            role="status"
            className="rounded-[24px] bg-[#F6DDE5] px-5 py-3 text-sm font-medium text-[#292723]"
          >
            {cartNotice}
          </p>
        )}

        {/* Cart Grid: Items (Left 8 cols) + Summary (Right 4 cols) */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Bag Items + Empty State + Pair With Your Sip */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            {items.length > 0 ? (
              <section aria-label="Items in your bag" className="flex flex-col gap-4">
                {items.map((item) => {
                  const visual = getZukoCartItemVisual(item);
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col items-start gap-6 rounded-[32px] bg-[#FFFDF8] p-6 sm:flex-row sm:items-center"
                    >
                      <div className={`w-24 shrink-0 rounded-[24px] p-2 sm:w-28 ${visual.thumbBgClass}`}>
                        <Image
                          src={item.image_url || visual.fallbackImage}
                          alt={item.product_name}
                          width={160}
                          height={213}
                          className="aspect-[3/4] w-full rounded-[8px] object-cover"
                        />
                      </div>

                      <div className="flex w-full flex-1 flex-col gap-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`self-start rounded-full px-2.5 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] ${visual.badgeClass}`}
                            >
                              {visual.badge}
                            </span>
                            <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                              {item.product_name}
                            </h2>
                            <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                              {item.variant_label} · Added dietary fiber
                            </p>
                          </div>
                          <span className="font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723] tabular-nums">
                            {formatINR(item.line_total_paise)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-1">
                          <div className="inline-flex items-center gap-2 rounded-full bg-[#EDE5D8] p-1">
                            <button
                              type="button"
                              disabled={updateMutation.isPending}
                              onClick={() =>
                                updateMutation.mutate({
                                  itemId: item.id,
                                  qty: item.qty - 1,
                                })
                              }
                              aria-label={`Decrease quantity of ${item.product_name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9EF] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45] disabled:opacity-50"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center font-zuko-display text-[14px] font-bold text-[#292723] tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              disabled={updateMutation.isPending}
                              onClick={() =>
                                updateMutation.mutate({
                                  itemId: item.id,
                                  qty: item.qty + 1,
                                })
                              }
                              aria-label={`Increase quantity of ${item.product_name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9EF] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45] disabled:opacity-50"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={updateMutation.isPending}
                            onClick={() =>
                              updateMutation.mutate({ itemId: item.id, qty: 0 })
                            }
                            className="inline-flex items-center gap-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57] transition-colors duration-150 hover:text-[#BA1A1A] disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            ) : (
              <section className="flex flex-col items-center gap-4 rounded-[32px] bg-[#FFFDF8] p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4CE45]/40 text-[#292723]">
                  <ShoppingBag className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="font-zuko-display text-[32px] font-bold uppercase leading-[38px] text-[#292723]">
                  YOUR ZUKO BAG IS EMPTY
                </h2>
                <p className="max-w-md font-zuko-body text-[16px] leading-[24px] text-[#615E57] text-pretty">
                  Ready for a refreshing sip? Explore ZUKO Lemon &amp; Ginger, Cranberry, or The
                  ZUKO Duo Pack.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                  <Link
                    href="/products"
                    className="inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105"
                  >
                    Explore Our Drinks
                  </Link>
                </div>
              </section>
            )}

            {/* Add More Sips Strip */}
            <section aria-label="Add another flavour" className="flex flex-col gap-4">
              <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                PAIR WITH YOUR SIP
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-4 rounded-[32px] bg-[#F4CE45]/35 p-6">
                  <div className="flex items-center gap-4">
                    <Image
                      src="/images/zuko/cart/image_1.png"
                      alt="ZUKO Lemon and Ginger"
                      width={96}
                      height={128}
                      className="aspect-[3/4] w-14 shrink-0 rounded-[8px] object-cover"
                    />
                    <div className="flex flex-col gap-1">
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                        Lemon &amp; Ginger
                      </span>
                      <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                        Zesty citrus &amp; fiber
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={addMutation.isPending}
                    onClick={() =>
                      addMutation.mutate(resolveZukoSku(liveProducts, "lemon"))
                    }
                    className="shrink-0 rounded-full bg-[#292723] px-4 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150 hover:bg-[#B93457] disabled:opacity-60"
                  >
                    Add +
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[32px] bg-[#F6DDE5] p-6">
                  <div className="flex items-center gap-4">
                    <Image
                      src="/images/zuko/cart/image_2.png"
                      alt="ZUKO Cranberry"
                      width={96}
                      height={128}
                      className="aspect-[3/4] w-14 shrink-0 rounded-[8px] object-cover"
                    />
                    <div className="flex flex-col gap-1">
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                        Cranberry
                      </span>
                      <span className="font-zuko-body text-[14px] leading-[20px] text-[#292723]">
                        Bold fruit &amp; fiber
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={addMutation.isPending}
                    onClick={() =>
                      addMutation.mutate(resolveZukoSku(liveProducts, "cranberry"))
                    }
                    className="shrink-0 rounded-full bg-[#B93457] px-4 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150 hover:bg-[#292723] disabled:opacity-60"
                  >
                    Add +
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside
            aria-label="Order Summary"
            className="sticky top-28 flex flex-col gap-6 rounded-[32px] bg-[#FFFDF8] p-8 lg:col-span-4"
          >
            <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
              ORDER SUMMARY
            </h2>

            {/* Promo Code */}
            <form className="flex flex-col gap-1" onSubmit={handlePromoSubmit}>
              <label
                htmlFor="promo-input"
                className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
              >
                Promo Code
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="promo-input"
                  name="promo"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter code"
                  className="w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-2 font-zuko-body text-[14px] leading-[20px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#EDE5D8] px-6 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p className="pt-1 font-zuko-body text-[14px] leading-[20px] text-[#615E57]" role="status">
                  {promoFeedback}
                </p>
              )}
            </form>

            {/* Totals */}
            <div className="flex flex-col gap-2 border-b border-t border-[#CBC6BD]/40 py-4">
              <div className="flex items-center justify-between gap-4">
                <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  Subtotal ({totalCount} {totalCount === 1 ? "item" : "items"})
                </span>
                <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                  {formatINR(subtotalPaise)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  Shipping
                </span>
                <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                  {items.length === 0
                    ? "Calculated at checkout"
                    : shippingPaise === 0
                      ? "FREE"
                      : formatINR(shippingPaise)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723]">
                Estimated Total
              </span>
              <span className="font-zuko-display text-[24px] font-bold leading-[30px] text-[#292723] tabular-nums">
                {formatINR(totalPaise)}
              </span>
            </div>

            {items.length > 0 ? (
              meQuery.data ? (
                <Link
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
                >
                  Proceed to Checkout
                </Link>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login?next=/checkout"
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
                  >
                    Sign In to Order
                  </Link>
                  <p className="text-center font-zuko-body text-[12px] leading-[18px] text-[#615E57]">
                    Please sign in to place an order. Your bag stays saved.
                  </p>
                </div>
              )
            ) : (
              <Link
                href="/products"
                className="inline-flex w-full items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
              >
                Explore Our Drinks
              </Link>
            )}

            {/* Trust & Packaging Notes */}
            <div className="flex flex-col gap-2 border-t border-[#CBC6BD]/40 pt-2">
              <div className="flex items-center gap-2 text-[#615E57]">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#292723]" aria-hidden="true" />
                <span className="font-zuko-body text-[14px] leading-[20px]">
                  Premium transparent glass bottles
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#615E57]">
                <Truck className="h-4 w-4 shrink-0 text-[#292723]" aria-hidden="true" />
                <span className="font-zuko-body text-[14px] leading-[20px]">
                  Carefully packed for safe delivery
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

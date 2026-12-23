"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatINR } from "@/config/showcase-data";
import { ApiCartLine, authApi, cartApi, queryKeys } from "@/lib/api-client";
import { useDemoStore } from "@/lib/demo-store";
import { useLiveCatalogProducts } from "@/lib/use-live-catalog";
import { getZukoCartItemVisual, resolveZukoSku } from "@/lib/zuko-catalog";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useDemoStore();
  const [drawerNotice, setDrawerNotice] = useState<string | null>(null);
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
    enabled: isCartOpen,
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, qty }: { itemId: string; qty: number }) =>
      qty <= 0 ? cartApi.removeItem(itemId) : cartApi.updateQty(itemId, qty),
    onSuccess: (cart) => {
      setDrawerNotice(null);
      queryClient.setQueryData(queryKeys.cart, cart);
    },
    onError: () => {
      setDrawerNotice("Unable to update bag item right now.");
    },
  });

  const addMutation = useMutation({
    mutationFn: (sku: string) => cartApi.addItem({ sku, qty: 1 }),
    onSuccess: (cart) => {
      setDrawerNotice(null);
      queryClient.setQueryData(queryKeys.cart, cart);
    },
    onError: () => {
      setDrawerNotice("Could not add to bag right now.");
    },
  });

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const items = cartQuery.data?.items ?? [];
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotalPaise = cartQuery.data?.summary.subtotal_paise ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your ZUKO Bag"
      className="fixed inset-0 z-[70] flex justify-end bg-[#292723]/55 backdrop-blur-xs"
      onClick={closeCart}
    >
      <aside
        aria-label="Your ZUKO Bag"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col justify-between border-l border-[#CBC6BD]/40 bg-[#FFF9EF] font-zuko-body text-[#292723]"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#CBC6BD]/40 bg-[#FFFDF8] px-8 py-6">
          <div className="flex items-center gap-2">
            <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
              YOUR BAG
            </h2>
            <span className="rounded-full bg-[#F4CE45] px-2.5 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#292723] tabular-nums">
              {totalCount} {totalCount === 1 ? "Item" : "Items"}
            </span>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close your bag"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE5D8] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-8 py-6">
          {drawerNotice && (
            <p
              role="status"
              className="rounded-[24px] bg-[#F6DDE5] px-4 py-2 text-sm font-medium text-[#292723]"
            >
              {drawerNotice}
            </p>
          )}

          {items.length > 0 ? (
            <div className="flex flex-col gap-4">
              {items.map((item: ApiCartLine) => {
                const visual = getZukoCartItemVisual(item);
                return (
                  <article
                    key={item.id}
                    className="flex items-start gap-4 rounded-[32px] bg-[#FFFDF8] p-4"
                  >
                    <div className={`w-16 shrink-0 rounded-[24px] p-1 ${visual.thumbBgClass}`}>
                      <Image
                        src={item.image_url || visual.fallbackImage}
                        alt={item.product_name}
                        width={96}
                        height={128}
                        className="aspect-[3/4] w-full rounded-[8px] object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] ${visual.badgeClass}`}
                        >
                          {visual.badge}
                        </span>
                        <button
                          type="button"
                          disabled={updateMutation.isPending}
                          onClick={() => updateMutation.mutate({ itemId: item.id, qty: 0 })}
                          aria-label={`Remove ${item.product_name}`}
                          className="text-[#615E57] transition-colors duration-150 hover:text-[#BA1A1A] disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <h3 className="font-zuko-display text-[16px] font-bold uppercase leading-[22px] text-[#292723]">
                        {item.product_name}
                      </h3>
                      <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                        {item.variant_label}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="inline-flex items-center gap-1 rounded-full bg-[#EDE5D8] p-1">
                          <button
                            type="button"
                            disabled={updateMutation.isPending}
                            onClick={() =>
                              updateMutation.mutate({ itemId: item.id, qty: item.qty - 1 })
                            }
                            aria-label={`Decrease quantity of ${item.product_name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF9EF] text-[#292723] transition-colors hover:bg-[#F4CE45] disabled:opacity-50"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-zuko-display text-[12px] font-bold leading-[16px] text-[#292723] tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            disabled={updateMutation.isPending}
                            onClick={() =>
                              updateMutation.mutate({ itemId: item.id, qty: item.qty + 1 })
                            }
                            aria-label={`Increase quantity of ${item.product_name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF9EF] text-[#292723] transition-colors hover:bg-[#F4CE45] disabled:opacity-50"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                          {formatINR(item.line_total_paise)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-[32px] bg-[#FFFDF8] p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4CE45]/40 text-[#292723]">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] text-[#292723]">
                YOUR BAG IS EMPTY
              </h3>
              <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                Add a bottle of ZUKO Lemon &amp; Ginger, Cranberry, or The Duo Pack to get started.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="w-full rounded-full bg-[#292723] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white"
              >
                Explore Our Drinks
              </Link>
            </div>
          )}

          {/* Quick Add-On Strip */}
          <div className="flex flex-col gap-2 border-t border-[#CBC6BD]/40 pt-4">
            <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
              ADD ANOTHER SIP
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between gap-1 rounded-[24px] bg-[#F4CE45]/35 p-2.5">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.5px] text-[#292723]">
                  Lemon &amp; Ginger
                </span>
                <button
                  type="button"
                  disabled={addMutation.isPending}
                  onClick={() => addMutation.mutate(resolveZukoSku(liveProducts, "lemon"))}
                  className="shrink-0 rounded-full bg-[#292723] px-2.5 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] text-white disabled:opacity-60"
                >
                  + Add
                </button>
              </div>
              <div className="flex items-center justify-between gap-1 rounded-[24px] bg-[#F6DDE5] p-2.5">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.5px] text-[#292723]">
                  Cranberry
                </span>
                <button
                  type="button"
                  disabled={addMutation.isPending}
                  onClick={() => addMutation.mutate(resolveZukoSku(liveProducts, "cranberry"))}
                  className="shrink-0 rounded-full bg-[#B93457] px-2.5 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] text-white disabled:opacity-60"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="flex flex-col gap-4 border-t border-[#CBC6BD]/40 bg-[#FFFDF8] px-8 py-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                Subtotal ({totalCount} {totalCount === 1 ? "item" : "items"})
              </span>
              <span className="font-zuko-display text-[24px] font-bold leading-[30px] text-[#292723] tabular-nums">
                {formatINR(subtotalPaise)}
              </span>
            </div>
            <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
              Shipping &amp; taxes calculated at checkout.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {items.length > 0 ? (
              meQuery.data ? (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full rounded-full bg-[#292723] px-8 py-4 text-center font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
                >
                  Proceed to Checkout
                </Link>
              ) : (
                <Link
                  href="/login?next=/checkout"
                  onClick={closeCart}
                  className="w-full rounded-full bg-[#292723] px-8 py-4 text-center font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
                >
                  Sign In to Order
                </Link>
              )
            ) : (
              <Link
                href="/products"
                onClick={closeCart}
                className="w-full rounded-full bg-[#292723] px-8 py-4 text-center font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
              >
                Shop Launch Flavours
              </Link>
            )}
            <Link
              href="/cart"
              onClick={closeCart}
              className="w-full rounded-full border-2 border-[#292723] px-6 py-2 text-center font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#292723] hover:text-white"
            >
              View Full Bag
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

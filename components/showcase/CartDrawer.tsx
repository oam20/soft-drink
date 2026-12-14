"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { formatINR } from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";

export function CartDrawer() {
  const { items, isCartOpen, closeCart, updateQty, removeItem } = useDemoStore();

  if (!isCartOpen) return null;

  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.product.pricePaise * item.qty,
    0
  );
  const freeShippingThresholdPaise = 49900; // ₹499
  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= freeShippingThresholdPaise ? 0 : 4900;
  const totalPaise = subtotalPaise + shippingPaise;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag preview"
      className="fixed inset-0 z-[70] flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={closeCart}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--brand-border)] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--brand-primary)]" />
            <h2 className="text-lg font-black text-[var(--brand-ink)]">
              Your Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="border-b border-zinc-100 bg-[var(--brand-surface-alt)] px-5 py-3 text-xs font-medium text-[var(--brand-ink)]">
          {subtotalPaise >= freeShippingThresholdPaise ? (
            <span>Unlocked complimentary India-wide delivery!</span>
          ) : (
            <span>
              Add{" "}
              <strong>{formatINR(freeShippingThresholdPaise - subtotalPaise)}</strong>{" "}
              more for free delivery.
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-zinc-300" />
              <p className="mt-3 text-base font-bold text-[var(--brand-ink)]">
                Your bag is empty
              </p>
              <p className="mt-1 text-sm text-[var(--brand-ink-muted)]">
                Add Citrus Spark or Botanical Cola from the showcase to preview checkout.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, qty }) => (
                <li
                  key={product.id}
                  className="flex gap-3.5 rounded-2xl border border-[var(--brand-border)] p-3"
                >
                  <div
                    className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl p-1"
                    style={{ backgroundColor: product.themeBg }}
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={56}
                      height={72}
                      className="h-16 w-auto"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[var(--brand-ink)]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[var(--brand-ink-muted)]">
                          {product.variantLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--brand-border)]">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, qty - 1)}
                          aria-label="Decrease quantity"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-l-full hover:bg-zinc-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, qty + 1)}
                          aria-label="Increase quantity"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-r-full hover:bg-zinc-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-black text-[var(--brand-ink)]">
                        {formatINR(product.pricePaise * qty)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[var(--brand-border)] bg-white p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[var(--brand-ink-muted)]">
                <dt>Subtotal (incl. GST)</dt>
                <dd className="font-semibold text-[var(--brand-ink)]">
                  {formatINR(subtotalPaise)}
                </dd>
              </div>
              <div className="flex justify-between text-[var(--brand-ink-muted)]">
                <dt>Estimated Shipping</dt>
                <dd className="font-semibold text-[var(--brand-ink)]">
                  {shippingPaise === 0 ? "FREE" : formatINR(shippingPaise)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-zinc-100 pt-2 text-base font-black text-[var(--brand-ink)]">
                <dt>Total</dt>
                <dd>{formatINR(totalPaise)}</dd>
              </div>
            </dl>

            <p className="mt-3 rounded-xl bg-zinc-50 px-3 py-2 text-[11px] text-[var(--brand-ink-muted)]">
              Final totals, pincode serviceability, and GST breakup are confirmed on the server at checkout.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Link
                href="/products"
                onClick={closeCart}
                className="flex min-h-[48px] items-center justify-center rounded-full border border-zinc-200 text-xs font-bold uppercase tracking-wider text-[var(--brand-ink)] hover:bg-zinc-50"
              >
                Add More
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--brand-ink)] text-sm font-bold text-white transition-colors hover:bg-zinc-800"
              >
                <span>Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

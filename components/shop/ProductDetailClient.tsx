"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  MapPin,
  Minus,
  Package,
  Plus,
  Truck,
} from "lucide-react";
import { brand } from "@/config/brand";
import {
  ShowcaseProduct,
  formatINR,
  showcaseProducts,
} from "@/config/showcase-data";
import {
  PincodeResult,
  checkPincodeServiceability,
  productSkuMeta,
} from "@/config/phase2-data";
import { API_BASE_URL, cartApi, catalogApi, queryKeys } from "@/lib/api-client";
import { apiProductToShowcaseFallback } from "@/lib/catalog-mapper";
import { useDemoStore } from "@/lib/demo-store";

export function ProductDetailClient({
  product,
}: {
  product: ShowcaseProduct;
}) {
  const liveProductQuery = useQuery({
    queryKey: queryKeys.catalogProduct(product.slug),
    queryFn: () => catalogApi.getProduct(product.slug),
    retry: false,
  });

  const liveMedia = liveProductQuery.data?.media;
  const meta = productSkuMeta[product.id];
  const baseGallery = meta?.gallery ?? [
    { src: product.image, alt: product.name, label: "Product" },
  ];
  const gallery =
    liveMedia && liveMedia.length > 0
      ? liveMedia.map((m, idx) => ({
          src: m.url,
          alt: m.alt || product.name,
          label: idx === 0 ? "Primary" : `View ${idx + 1}`,
        }))
      : baseGallery;

  const resolvedProduct: ShowcaseProduct | null = liveProductQuery.data
    ? {
        ...apiProductToShowcaseFallback(liveProductQuery.data),
        image: liveMedia?.[0]?.url || apiProductToShowcaseFallback(liveProductQuery.data).image,
      }
    : null;

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [pinInput, setPinInput] = useState("");
  const [pinResult, setPinResult] = useState<PincodeResult | null>(null);

  const openCart = useDemoStore((s) => s.openCart);
  const queryClient = useQueryClient();
  const addMutation = useMutation({
    mutationFn: (quantity: number) =>
      cartApi.addItem({ sku: resolvedProduct?.sku ?? meta?.sku, qty: quantity }),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKeys.cart, cart);
      openCart();
    },
  });
  const siblingVariants = showcaseProducts.filter((p) => p.line === product.line);

  if (liveProductQuery.isLoading) {
    return (
      <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-32 text-center text-sm text-[#0E0E10]/70">
        Loading product details...
      </div>
    );
  }

  if (!resolvedProduct) {
    return (
      <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-32 text-center text-sm text-red-700">
        Product details are temporarily unavailable. Please try again shortly.
      </div>
    );
  }

  const isLowStock = resolvedProduct.stockCount > 0 && resolvedProduct.stockCount <= 10;
  const isOut = !resolvedProduct.inStock || resolvedProduct.stockCount === 0;
  const savingsPaise = Math.max(0, resolvedProduct.mrpPaise - resolvedProduct.pricePaise);

  const lookupPincode = async (rawPin: string) => {
    const clean = rawPin.trim();
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setPinResult(checkPincodeServiceability(clean));
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/pincodes/${clean}`);
      if (res.ok) {
        const info = (await res.json()) as {
          city: string;
          state: string;
          serviceable: boolean;
          delivery_days_min?: number | null;
          delivery_days_max?: number | null;
        };
        const days =
          info.delivery_days_min && info.delivery_days_max
            ? `${info.delivery_days_min}–${info.delivery_days_max} business days`
            : "2–4 business days";
        setPinResult({
          validFormat: true,
          serviceable: info.serviceable,
          city: info.city,
          state: info.state,
          estimatedDays: days,
          message: info.serviceable
            ? `Serviceable in ${info.city}, ${info.state} · Estimated delivery in ${days}.`
            : `Delivery is not yet active for PIN ${clean}.`,
        });
        return;
      }
    } catch {
      // Fallback transparently to local metro database when backend API is offline
    }
    setPinResult(checkPincodeServiceability(clean));
  };

  const handlePincodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    void lookupPincode(pinInput);
  };

  const handleQuickPin = (pin: string) => {
    setPinInput(pin);
    void lookupPincode(pin);
  };

  return (
    <div className="mx-auto max-w-[1640px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E0E10]/65">
        <Link href="/" className="hover:text-[#0E0E10]">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#0E0E10]">
          Products
        </Link>
        <span>/</span>
        <span className="text-[#0E0E10]">{product.name}</span>
      </nav>

      <div className="mt-4">
        <Link
          href="/products"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/60 bg-white/50 px-5 text-xs font-bold uppercase tracking-wider text-[#0E0E10] backdrop-blur-md hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Drinks</span>
        </Link>
      </div>

      {/* Main Product Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[32px] border border-white/65 bg-white/60 p-6 shadow-xl backdrop-blur-2xl sm:p-10">
            <div
              className="relative flex aspect-square max-h-[480px] w-full items-center justify-center overflow-hidden rounded-3xl"
              style={{
                backgroundColor:
                  selectedImageIdx === 0 ? product.themeBg : "#111113",
              }}
            >
              <Image
                src={gallery[selectedImageIdx]?.src ?? product.image}
                alt={gallery[selectedImageIdx]?.alt ?? product.name}
                fill={selectedImageIdx !== 0}
                width={selectedImageIdx === 0 ? 340 : undefined}
                height={selectedImageIdx === 0 ? 420 : undefined}
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
                className={
                  selectedImageIdx === 0
                    ? "h-[80%] w-auto object-contain drop-shadow-2xl"
                    : "object-cover"
                }
              />

              <span className="absolute left-5 top-5 rounded-full bg-[#0E0E10] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                {product.badge}
              </span>
            </div>

            {/* Gallery Thumbnails */}
            <div className="mt-5 flex flex-wrap gap-3">
              {gallery.map((item, idx) => {
                const active = idx === selectedImageIdx;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View ${item.label}`}
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-2xl border px-4 py-2 text-xs font-bold transition-all ${
                      active
                        ? "border-[#0E0E10] bg-[#0E0E10] text-white shadow-md"
                        : "border-black/10 bg-white/80 text-[#0E0E10] hover:bg-white"
                    }`}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-lg object-cover"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Variant Picker, Pricing, Add to Bag, Pincode Check & Declarations */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-[32px] border border-white/65 bg-white/65 p-6 shadow-xl backdrop-blur-2xl sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0E0E10]/60">
                {product.line} · SKU {meta?.sku}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                  isOut
                    ? "bg-red-100 text-red-700"
                    : isLowStock
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-100 text-emerald-800"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {isOut
                  ? "Out of stock"
                  : isLowStock
                    ? `Low stock (${product.stockCount} left)`
                    : "In stock · Ready to ship"}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0E0E10] sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base font-medium text-[#0E0E10]/75">
              {product.tagline} · {product.variantLabel}
            </p>

            {/* Price with MRP Strike-Through & Tax-Inclusive Note (FR-CA-03) */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-black/10 py-5">
              <span className="text-3xl font-black text-[#0E0E10] sm:text-4xl">
                {formatINR(product.pricePaise)}
              </span>
              {product.mrpPaise > product.pricePaise && (
                <span className="text-base text-[#0E0E10]/45 line-through">
                  MRP {formatINR(product.mrpPaise)}
                </span>
              )}
              {savingsPaise > 0 && (
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                  Save {formatINR(savingsPaise)}
                </span>
              )}
              <span className="w-full text-xs font-medium text-[#0E0E10]/65">
                Inclusive of all taxes (GST {((meta?.gstRateBps ?? 1800) / 100).toFixed(0)}% · HSN {meta?.hsnCode ?? "22021010"})
              </span>
            </div>

            {/* Variant / Pack Switcher (FR-CA-02) */}
            <div className="mt-6">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/65">
                Available Formats in {product.line}
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {siblingVariants.map((variant) => {
                  const selected = variant.id === product.id;
                  return (
                    <Link
                      key={variant.id}
                      href={`/products/${variant.slug}`}
                      className={`flex min-h-[56px] items-center justify-between rounded-2xl border px-4 py-3 transition-all ${
                        selected
                          ? "border-[#0E0E10] bg-[#0E0E10] text-white shadow-md"
                          : "border-black/10 bg-white/75 text-[#0E0E10] hover:bg-white"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold">{variant.variantLabel}</p>
                        <p
                          className={`text-xs ${
                            selected ? "text-zinc-300" : "text-[#0E0E10]/60"
                          }`}
                        >
                          {variant.packQty} {variant.packQty === 1 ? "unit" : "units"}
                        </p>
                      </div>
                      <span className="text-sm font-black">
                        {formatINR(variant.pricePaise)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Bag */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-full border border-black/15 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-l-full hover:bg-zinc-100"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(24, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-r-full hover:bg-zinc-100"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addMutation.mutate(qty)}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-8 py-3 text-base font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                disabled={isOut || !(resolvedProduct.sku || meta?.sku) || addMutation.isPending}
              >
                <Package className="h-4 w-4" />
                <span>
                  {isOut
                    ? "Currently Out of Stock"
                    : addMutation.isPending
                      ? "Adding..."
                      : `Add to Bag · ${formatINR(resolvedProduct.pricePaise * qty)}`}
                </span>
              </button>
            </div>

            {/* Pincode Serviceability Check (FR-CA-04) */}
            <div className="mt-7 rounded-2xl border border-black/10 bg-white/80 p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                <Truck className="h-4 w-4 text-[var(--brand-primary)]" />
                <span>Check Delivery Pincode</span>
              </div>

              <form onSubmit={handlePincodeSubmit} className="mt-3 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter 6-digit PIN (e.g. 400051)"
                  aria-label="6-digit Indian pincode"
                  className="h-11 flex-1 rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium text-[#0E0E10] placeholder:text-zinc-400 focus:border-[#0E0E10] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#0E0E10] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800"
                >
                  Check
                </button>
              </form>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#0E0E10]/65">
                <span>Try:</span>
                {[
                  { label: "Mumbai 400051", pin: "400051" },
                  { label: "Bengaluru 560001", pin: "560001" },
                  { label: "Delhi 110001", pin: "110001" },
                ].map((sample) => (
                  <button
                    key={sample.pin}
                    type="button"
                    onClick={() => handleQuickPin(sample.pin)}
                    className="rounded-full border border-black/10 bg-white px-2.5 py-1 font-semibold text-[#0E0E10] hover:bg-zinc-100"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              {pinResult && (
                <div
                  role="status"
                  className={`mt-3 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    pinResult.serviceable
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {pinResult.serviceable ? (
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{pinResult.message}</span>
                </div>
              )}
            </div>
          </div>

          {/* Ingredients, Nutrition & Legal Metrology (FR-CA-03, §10) */}
          <div className="rounded-[32px] border border-white/65 bg-white/65 p-6 shadow-xl backdrop-blur-2xl sm:p-8">
            <h2 className="text-lg font-bold text-[#0E0E10]">
              Ingredients, Nutrition &amp; Pack Declarations
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#0E0E10]/80">
              {product.description}
            </p>

            <div className="mt-5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/65">
                Ingredients
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#0E0E10]">
                {product.ingredients}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/65">
                Nutritional Information (Approximate Values per 100 ml)
              </h3>
              <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Energy", val: product.nutritionPer100ml.energy },
                  { label: "Carbohydrates", val: product.nutritionPer100ml.carbs },
                  { label: "Total Sugars", val: product.nutritionPer100ml.sugars },
                  { label: "Sodium", val: product.nutritionPer100ml.sodium },
                ].map((n) => (
                  <div
                    key={n.label}
                    className="rounded-2xl border border-black/5 bg-white/85 p-3.5 text-center"
                  >
                    <span className="block text-[11px] font-semibold text-[#0E0E10]/60">
                      {n.label}
                    </span>
                    <strong className="mt-1 block text-base font-black text-[#0E0E10]">
                      {n.val}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-black/10 pt-5 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-[#0E0E10]/55">Net Quantity</dt>
                <dd className="mt-0.5 font-bold text-[#0E0E10]">
                  {meta?.netQuantity ?? product.variantLabel}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0E0E10]/55">Gross Shipping Weight</dt>
                <dd className="mt-0.5 font-bold text-[#0E0E10]">
                  {meta ? `${meta.weightGrams} g` : "—"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0E0E10]/55">Shelf Life</dt>
                <dd className="mt-0.5 font-bold text-[#0E0E10]">
                  {meta?.shelfLife ?? "9 months from manufacture"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0E0E10]/55">FSSAI Licence</dt>
                <dd className="mt-0.5 font-bold text-[#0E0E10]">
                  {brand.legal.fssai}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-semibold text-[#0E0E10]/55">
                  Marketed By (Legal Metrology)
                </dt>
                <dd className="mt-0.5 font-bold text-[#0E0E10]">
                  {brand.legal.companyName} · {brand.legal.address}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

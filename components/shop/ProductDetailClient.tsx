"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Check,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { brand, productAsset } from "@/config/brand";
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
    staleTime: 120_000,
    retry: false,
  });

  const liveMedia = liveProductQuery.data?.media;
  const meta = productSkuMeta[product.id];
  const baseGallery = meta?.gallery ?? [
    { src: product.image, alt: product.name, label: "Primary" },
  ];
  const hasCustomUploadedMedia =
    Boolean(liveMedia?.length) &&
    liveMedia!.some((m) => m.url.startsWith("http"));
  const gallery = hasCustomUploadedMedia
    ? liveMedia!.map((m, idx) => ({
        src: m.url,
        alt: m.alt || product.name,
        label: idx === 0 ? "Primary" : `View ${idx + 1}`,
      }))
    : baseGallery;

  const resolvedProduct: ShowcaseProduct = liveProductQuery.data
    ? {
        ...apiProductToShowcaseFallback(liveProductQuery.data),
        image:
          (hasCustomUploadedMedia ? liveMedia?.[0]?.url : undefined) ||
          baseGallery[0]?.src ||
          product.image,
      }
    : product;

  const resolvedSku = resolvedProduct.sku ?? meta?.sku ?? "";

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [pinInput, setPinInput] = useState("");
  const [pinResult, setPinResult] = useState<PincodeResult | null>(null);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  const openCart = useDemoStore((s) => s.openCart);
  const queryClient = useQueryClient();
  const addMutation = useMutation({
    mutationFn: (quantity: number) =>
      cartApi.addItem({ sku: resolvedSku, qty: quantity }),
    onSuccess: (cart) => {
      setCartNotice(null);
      queryClient.setQueryData(queryKeys.cart, cart);
      openCart();
    },
    onError: () => {
      setCartNotice("Could not add to bag right now. Please try again shortly.");
    },
  });

  const siblingVariants = showcaseProducts.filter(
    (p) => p.line === resolvedProduct.line
  );

  const isLowStock =
    resolvedProduct.stockCount > 0 && resolvedProduct.stockCount <= 10;
  const isOut = !resolvedProduct.inStock || resolvedProduct.stockCount === 0;
  const savingsPaise = Math.max(
    0,
    resolvedProduct.mrpPaise - resolvedProduct.pricePaise
  );

  const activeImage = gallery[selectedImageIdx] ?? gallery[0];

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
            ? `Estimated delivery to ${info.city} (${clean}): ${days}.`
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

  const isCranberry = resolvedProduct.slug.includes("cranberry");
  const frameBg = isCranberry ? "#F6DDE5" : resolvedProduct.themeBg || "#F4CE45";
  const goodThings = isCranberry
    ? {
        image: productAsset("zuko-cranberry-2.png"),
        alt: "Fresh glossy red cranberries, berry clusters, and green leaves",
        headline: "CRISP CRANBERRY, VIBRANTLY BALANCED",
        desc: "Tart cranberry clusters and natural green leaf freshness blended with added dietary fiber for a bold, juicy, feel-good pour.",
        cardBg: "bg-[#F6DDE5]",
      }
    : {
        image: productAsset("zuko-lemon-ginger-2.png"),
        alt: "Fresh yellow lemons, lemon slices, ginger roots, and green leaves",
        headline: "ZESTY CITRUS MEETS WARMING GINGER",
        desc: "Bright lemon slices, earthy ginger root, and crisp green botanical notes paired with added dietary fiber for a lively, sun-drenched sip.",
        cardBg: "bg-[#F4CE45]",
      };

  return (
    <>
    <div className="bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 lg:px-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1 text-[#615E57]"
        >
          <Link
            href="/products"
            className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] transition-colors duration-150 hover:text-[#292723]"
          >
            Our Drinks
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
            {resolvedProduct.name}
          </span>
        </nav>

        {/* Two-Column Product Grid */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Product Gallery */}
          <section
            aria-label="Product Gallery"
            className="flex flex-col gap-4 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-6 lg:sticky lg:top-28 lg:col-span-6"
          >
            <div
              className="relative flex min-h-96 items-center justify-center overflow-hidden rounded-[32px] p-8"
              style={{ backgroundColor: frameBg }}
            >
              <span className="absolute left-4 top-4 z-10 rounded-full bg-[#292723] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-white">
                {resolvedProduct.badge}
              </span>
              <Image
                src={activeImage?.src ?? resolvedProduct.image}
                alt={activeImage?.alt ?? resolvedProduct.name}
                width={576}
                height={576}
                priority
                className="h-96 w-full max-w-md rounded-[24px] object-cover"
              />
            </div>

            {/* Thumbnail Switcher */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Product image views"
            >
              {gallery.map((item, idx) => {
                const active = idx === selectedImageIdx;
                return (
                  <button
                    key={`${item.label}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View ${item.label}`}
                    className={`inline-flex items-center gap-2 rounded-[16px] border px-4 py-1.5 transition-colors duration-150 ${
                      active
                        ? "border-[#292723] bg-[#292723] text-white"
                        : "border-[#CBC6BD] bg-[#FFF9EF] text-[#292723] hover:border-[#292723]"
                    }`}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-[8px] object-cover"
                    />
                    <span className="font-zuko-display text-[12px] font-bold leading-[14px]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Column: Purchase Card + Ingredients & Declarations Card */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            {/* Card 1: Purchase & Delivery Pincode */}
            <section
              aria-label="Product Purchase Options"
              className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-[#615E57]">
                  {resolvedProduct.line} · SKU {resolvedSku}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-4 py-1 font-zuko-display text-[12px] font-bold leading-[14px] ${
                    isOut
                      ? "bg-[#BA1A1A] text-white"
                      : isLowStock
                        ? "bg-[#FFF0C8] text-[#292723]"
                        : "bg-[#F4CE45] text-[#292723]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isOut
                      ? "Out of stock"
                      : isLowStock
                        ? `Low stock (${resolvedProduct.stockCount} left)`
                        : "In stock · Ready to ship"}
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="font-zuko-display text-[28px] font-extrabold leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
                  {resolvedProduct.name}
                </h1>
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  {resolvedProduct.tagline} · {resolvedProduct.variantLabel}
                </p>
              </div>

              <div className="flex flex-col gap-1 border-t border-[#CBC6BD]/40 pt-4">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-zuko-display text-[32px] font-bold leading-[38px] tracking-[-0.4px] text-[#292723] tabular-nums">
                    {formatINR(resolvedProduct.pricePaise)}
                  </span>
                  {resolvedProduct.mrpPaise > resolvedProduct.pricePaise && (
                    <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57] line-through tabular-nums">
                      MRP {formatINR(resolvedProduct.mrpPaise)}
                    </span>
                  )}
                  {savingsPaise > 0 && (
                    <span className="rounded-full bg-[#B93457] px-4 py-1 font-zuko-display text-[12px] font-bold leading-[14px] text-white tabular-nums">
                      Save {formatINR(savingsPaise)}
                    </span>
                  )}
                </div>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57] tabular-nums">
                  Inclusive of all taxes (GST{" "}
                  {((meta?.gstRateBps ?? 1800) / 100).toFixed(0)}% · HSN{" "}
                  {meta?.hsnCode ?? "22021010"})
                </p>
              </div>

              {/* Available Formats */}
              <div className="flex flex-col gap-2 border-t border-[#CBC6BD]/40 pt-4">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-[#615E57]">
                  AVAILABLE FORMATS IN {resolvedProduct.line.toUpperCase()}
                </span>
                <div className="flex flex-wrap gap-3">
                  {siblingVariants.map((variant) => {
                    const selected = variant.slug === resolvedProduct.slug;
                    return (
                      <Link
                        key={variant.id}
                        href={`/products/${variant.slug}`}
                        className={`flex w-full max-w-sm items-center justify-between gap-4 rounded-[24px] p-4 transition-colors duration-150 ${
                          selected
                            ? "bg-[#292723] text-white"
                            : "border border-[#CBC6BD] bg-[#FFF9EF] text-[#292723] hover:border-[#292723]"
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-zuko-display text-[16px] font-bold leading-[22px]">
                            {variant.variantLabel}
                          </span>
                          <span
                            className={`font-zuko-body text-[14px] leading-[20px] ${
                              selected ? "text-white/70" : "text-[#615E57]"
                            }`}
                          >
                            {variant.packQty}{" "}
                            {variant.packQty === 1 ? "unit" : "units"}
                          </span>
                        </div>
                        <span className="font-zuko-display text-[16px] font-bold leading-[22px] tabular-nums">
                          {formatINR(
                            selected
                              ? resolvedProduct.pricePaise
                              : variant.pricePaise
                          )}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Add to Bag */}
              <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
                <div className="inline-flex items-center justify-between gap-6 rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(12, q + 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOut || !resolvedSku || addMutation.isPending}
                  onClick={() => addMutation.mutate(qty)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {isOut
                      ? "Currently Out of Stock"
                      : addMutation.isPending
                        ? "Adding..."
                        : `Add to Bag · ${formatINR(resolvedProduct.pricePaise * qty)}`}
                  </span>
                </button>
              </div>

              {cartNotice && (
                <p
                  role="status"
                  className="rounded-[16px] bg-[#EDE5D8] px-4 py-2 text-sm font-medium text-[#292723]"
                >
                  {cartNotice}
                </p>
              )}

              {/* Check Delivery Pincode */}
              <div className="flex flex-col gap-2 rounded-[24px] border border-[#CBC6BD]/40 bg-[#FFF9EF] p-4">
                <div className="flex items-center gap-1.5 text-[#292723]">
                  <Truck
                    className="h-4 w-4 text-[#B93457]"
                    aria-hidden="true"
                  />
                  <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider">
                    CHECK DELIVERY PINCODE
                  </span>
                </div>

                <form
                  onSubmit={handlePincodeSubmit}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter 6-digit PIN (e.g. 400051)"
                    aria-label="6-digit Indian pincode"
                    className="flex-1 rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#7A776F] focus:border-[#292723] focus:outline-none tabular-nums"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-[#292723] px-8 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-transform duration-150 hover:scale-105"
                  >
                    CHECK
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    Try:
                  </span>
                  {[
                    { label: "Mumbai 400051", pin: "400051" },
                    { label: "Bengaluru 560001", pin: "560001" },
                    { label: "Delhi 110001", pin: "110001" },
                  ].map((sample) => (
                    <button
                      key={sample.pin}
                      type="button"
                      onClick={() => handleQuickPin(sample.pin)}
                      className="rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1 font-zuko-display text-[12px] font-bold leading-[14px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                {pinResult && (
                  <div
                    role="status"
                    className={`flex items-start gap-2 pt-1 font-zuko-body text-[14px] leading-[20px] ${
                      pinResult.serviceable
                        ? "text-[#292723]"
                        : "text-[#BA1A1A]"
                    }`}
                  >
                    {pinResult.serviceable ? (
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#B93457]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#BA1A1A]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{pinResult.message}</span>
                  </div>
                )}
              </div>
            </section>

            {/* Card 2: Ingredients, Nutrition & Pack Declarations */}
            <section
              aria-label="Ingredients, Nutrition and Pack Declarations"
              className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
            >
              <div className="flex flex-col gap-1">
                <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                  Ingredients, Nutrition &amp; Pack Declarations
                </h2>
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57] text-pretty">
                  {resolvedProduct.description}
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-[#615E57]">
                  INGREDIENTS
                </span>
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#292723] text-pretty">
                  {resolvedProduct.ingredients}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-[#615E57]">
                  NUTRITIONAL INFORMATION (APPROXIMATE VALUES PER 100 ML)
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    {
                      label: "Energy",
                      val: resolvedProduct.nutritionPer100ml.energy,
                    },
                    {
                      label: "Carbohydrates",
                      val: resolvedProduct.nutritionPer100ml.carbs,
                    },
                    {
                      label: "Total Sugars",
                      val: resolvedProduct.nutritionPer100ml.sugars,
                    },
                    {
                      label: "Sodium",
                      val: resolvedProduct.nutritionPer100ml.sodium,
                    },
                  ].map((n) => (
                    <div
                      key={n.label}
                      className="flex flex-col gap-1 rounded-[16px] border border-[#CBC6BD]/40 bg-[#FFF9EF] p-4 text-center"
                    >
                      <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                        {n.label}
                      </span>
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                        {n.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pack Declarations */}
              <dl className="grid grid-cols-1 gap-4 border-t border-[#CBC6BD]/40 pt-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <dt className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    Net Quantity
                  </dt>
                  <dd className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                    {meta?.netQuantity ?? resolvedProduct.variantLabel}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    Gross Shipping Weight
                  </dt>
                  <dd className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                    {meta ? `${meta.weightGrams} g` : "—"}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    Shelf Life
                  </dt>
                  <dd className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                    {meta?.shelfLife ?? "9 months from manufacture"}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    FSSAI Licence
                  </dt>
                  <dd className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                    {brand.legal.fssai}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <dt className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    Marketed By (Legal Metrology)
                  </dt>
                  <dd className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] text-pretty">
                    {brand.legal.companyName} · {brand.legal.address}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </div>
    </div>

    {/* GOOD THINGS INSIDE SECTION */}
    <section
      id="ingredients"
      aria-label="Good Things Inside"
      className="bg-[#EDE5D8] py-[72px] font-zuko-body text-[#292723] lg:py-24"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        <div className="flex flex-col gap-2">
          <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
            GOOD THINGS INSIDE.
          </h2>
          <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57]">
            What goes into every bottle of {resolvedProduct.name}.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 items-center gap-8 rounded-[32px] ${goodThings.cardBg} p-8 text-[#292723] lg:grid-cols-12 lg:p-12`}
        >
          <div className="lg:col-span-5">
            <Image
              src={goodThings.image}
              alt={goodThings.alt}
              width={640}
              height={640}
              className="aspect-square w-full rounded-[32px] object-cover"
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-7">
            <h3 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
              {goodThings.headline}
            </h3>
            <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#292723]">
              {goodThings.desc}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Ingredients List
                </span>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#292723] text-balance">
                  {resolvedProduct.ingredients}
                </p>
              </div>
              <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Nutritional Information
                </span>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#292723] text-balance">
                  Per 100 ml: Energy {resolvedProduct.nutritionPer100ml.energy}, Carbs{" "}
                  {resolvedProduct.nutritionPer100ml.carbs} (Sugars{" "}
                  {resolvedProduct.nutritionPer100ml.sugars}), Sodium{" "}
                  {resolvedProduct.nutritionPer100ml.sodium}. Bottled in{" "}
                  {resolvedProduct.variantLabel} with added soluble dietary fiber.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}

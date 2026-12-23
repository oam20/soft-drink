"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CupSoda,
  ShoppingBag,
  Sprout,
  Star,
  Sun,
  Wine,
} from "lucide-react";
import { brandAsset, productAsset } from "@/config/brand";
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
import {
  ZukoFaqAccordion,
  type ZukoFaqEntry,
} from "./ZukoFaqAccordion";
import {
  ZukoIngredientsExplorer,
  type ZukoIngredientFlavour,
  type ZukoIngredientsConfig,
} from "./ZukoIngredientsExplorer";
import {
  ZukoLifestyleGallery,
  type ZukoLifestyleItem,
} from "./ZukoLifestyleGallery";

type FlavourKey = "lemon" | "cranberry";

const HOME_INGREDIENTS: ZukoIngredientsConfig = {
  lemonImage: productAsset("zuko-lemon-ginger-2.png"),
  lemonDesc:
    "Bright lemon slices, earthy ginger root, and crisp green botanical notes paired with added dietary fiber for a lively, sun-drenched sip.",
  lemonIngredientsText:
    "[Placeholder: Full verified ingredient list & botanical percentages to be inserted here]",
  lemonNutritionText:
    "[Placeholder: Official nutritional panel & fiber per serving to be inserted here]",
  cranberryImage: productAsset("zuko-cranberry-2.png"),
  cranberryDesc:
    "Tart cranberry clusters and natural green leaf freshness blended with added dietary fiber for a bold, juicy, feel-good pour.",
  cranberryIngredientsText:
    "[Placeholder: Full verified ingredient list & cranberry juice content to be inserted here]",
  cranberryNutritionText:
    "[Placeholder: Official nutritional panel & fiber per serving to be inserted here]",
};

const FAQ_ITEMS: readonly ZukoFaqEntry[] = [
  {
    q: "What is ZUKO?",
    a: "ZUKO is a functional fiber beverage brand offering two refreshing flavours—Lemon & Ginger and Cranberry—crafted in premium glass bottles.",
  },
  {
    q: "What makes ZUKO a fiber drink?",
    a: "Each ZUKO bottle combines vibrant fruit flavours with added dietary fiber, designed to make everyday refreshment a little more interesting.",
  },
  {
    q: "How much fiber does each drink contain?",
    a: "[Placeholder: Exact dietary fiber content per bottle from the final nutritional panel will be listed here.]",
  },
  {
    q: "What ingredients are used?",
    a: "[Placeholder: Complete verified ingredient list for Lemon & Ginger and Cranberry will be displayed here.]",
  },
  {
    q: "How should I enjoy ZUKO?",
    a: "Serve chilled straight from the glass bottle or pour over ice as part of your morning, afternoon, or mealtime routine.",
  },
  {
    q: "How should I store the drinks?",
    a: "[Placeholder: Official storage & refrigeration guidance will be listed here.]",
  },
  {
    q: "Where can I purchase ZUKO?",
    a: "You can order ZUKO directly on our website—choose single flavours or The ZUKO Duo Pack.",
  },
  {
    q: "What are the delivery and return policies?",
    a: "[Placeholder: Shipping timeframes, delivery fees, and return policy details will be published here.]",
  },
];

const LIFESTYLE_ITEMS: readonly ZukoLifestyleItem[] = [
  {
    src: brandAsset("homepage/lifestyle-1.png"),
    alt: "Morning refreshment with ZUKO Lemon and Ginger",
    caption: "Morning refreshment",
    wide: false,
  },
  {
    src: brandAsset("homepage/lifestyle-2.png"),
    alt: "Afternoon studio break with ZUKO Cranberry",
    caption: "Afternoon break",
    wide: false,
  },
  {
    src: brandAsset("homepage/lifestyle-3.png"),
    alt: "Friends enjoying chilled ZUKO drinks outdoors",
    caption: "Weekend lifestyle",
    wide: true,
  },
  {
    src: brandAsset("homepage/lifestyle-4.png"),
    alt: "Everyday meals paired with ZUKO bottles",
    caption: "Everyday meals",
    wide: false,
  },
];

export function ZukoHomePage() {
  const [activeFlavour, setActiveFlavour] = useState<ZukoIngredientFlavour>("lemon");
  const [quizStep, setQuizStep] = useState<1 | 2 | "result">(1);
  const [quizResult, setQuizResult] = useState<FlavourKey>("lemon");
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  const { openCart } = useDemoStore();
  const liveProducts = useLiveCatalogProducts();
  const lemonProd = findZukoCatalogProduct(liveProducts, "lemon");
  const cranberryProd = findZukoCatalogProduct(liveProducts, "cranberry");
  const lemonSlug = lemonProd?.slug ?? "zuko-lemon-ginger";
  const cranberrySlug = cranberryProd?.slug ?? "zuko-cranberry";
  const lemonImageUrl = lemonProd?.image || productAsset("zuko-lemon-ginger.png");
  const cranberryImageUrl = cranberryProd?.image || productAsset("zuko-cranberry.png");
  const duoSummary = getZukoDuoSummary(liveProducts);

  const addMutation = useAddToBagMutation({
    catalog: liveProducts,
    onOpenCart: openCart,
    onSuccess: () => setCartNotice(null),
    onError: (msg) => setCartNotice(msg),
  });

  return (
    <div className="bg-[#FFF9EF] font-zuko-body text-[#292723]">
      {/* SECTION 03 — HERO SECTION */}
      <section className="relative overflow-hidden bg-[#FFF9EF] pb-[72px] pt-12 lg:pb-24 lg:pt-[72px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#F4CE45]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 bottom-12 h-80 w-80 rounded-full bg-[#F6DDE5]/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFF0C8]/50"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 lg:grid-cols-12 lg:px-16">
          <div className="z-10 flex flex-col items-start gap-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EDE5D8] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
              FEEL GOOD. SIP HAPPY.
            </span>

            <h1 className="font-zuko-display text-[32px] font-extrabold uppercase leading-[36px] tracking-[-0.6px] text-[#292723] text-balance lg:text-[72px] lg:leading-[76px] lg:tracking-[-1.8px]">
              A LITTLE MORE ZING. A LOT MORE GOODNESS.
            </h1>

            <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#615E57] text-pretty">
              Meet ZUKO — refreshing fiber drinks that bring a delicious twist to your everyday
              routine. Two vibrant flavours. One feel-good experience.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#292723]"
              >
                EXPLORE OUR DRINKS
              </Link>

              <a
                href="#why-fiber"
                className="inline-flex items-center justify-center rounded-full border-2 border-[#292723] bg-transparent px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:bg-[#292723] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#292723]"
              >
                DISCOVER ZUKO
              </a>
            </div>
          </div>

          <div className="relative flex items-center justify-center gap-4 py-6 lg:col-span-6 lg:gap-6">
            <div className="relative flex w-1/2 max-w-xs flex-col items-start gap-2">
              <div className="zuko-bottle-left w-full rounded-[32px] bg-[#F4CE45]/30 p-4">
                <Image
                  src={lemonImageUrl}
                  alt="ZUKO Lemon and Ginger tall glass bottle with gold cap, condensation, fresh lemon slices and ginger"
                  width={600}
                  height={800}
                  priority
                  className="aspect-[3/4] w-full rounded-[24px] object-cover"
                />
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#292723]">
                Lemon &amp; Ginger
              </span>
            </div>

            <div className="relative flex w-1/2 max-w-xs flex-col items-start gap-2">
              <div className="zuko-bottle-right w-full rounded-[32px] bg-[#F6DDE5]/80 p-4">
                <Image
                  src={cranberryImageUrl}
                  alt="ZUKO Cranberry tall glass bottle with gold cap, condensation, and fresh cranberries"
                  width={600}
                  height={800}
                  priority
                  className="aspect-[3/4] w-full rounded-[24px] object-cover"
                />
              </div>
              <span className="inline-flex items-center rounded-full bg-[#B93457] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-white">
                Cranberry
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04 — PRODUCT SHOWCASE */}
      <section id="our-drinks" className="bg-[#FFFDF8] py-[72px] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
          <div className="flex flex-col items-center gap-2 text-center">
            <h2 className="font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] text-balance lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
              MEET YOUR ZUKO DUO.
            </h2>
            <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57]">
              Two flavours. Double the goodness.
            </p>
            {cartNotice && (
              <p className="mt-2 rounded-full bg-[#EDE5D8] px-4 py-1.5 text-sm font-medium text-[#292723]" role="status">
                {cartNotice}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
            {/* LEFT CARD: LEMON & GINGER */}
            <article className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-[32px] bg-[#F4CE45] p-8 text-[#292723] transition-transform duration-300 hover:-translate-y-1">
              <div className="flex flex-col gap-2">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#292723]">
                  01 — ZESTY &amp; BRIGHT
                </span>
                <h3 className="font-zuko-display text-[32px] font-bold uppercase leading-[38px] tracking-[-0.4px] text-[#292723]">
                  ZUKO LEMON &amp; GINGER
                </h3>
                <p className="max-w-prose font-zuko-body text-[16px] leading-[24px] text-[#292723]">
                  A refreshing blend of lemon and ginger with a bright, zesty personality.
                </p>
              </div>

              <div className="flex justify-center py-4">
                <Image
                  src={lemonImageUrl}
                  alt="ZUKO Lemon and Ginger bottle"
                  width={512}
                  height={683}
                  className="aspect-[3/4] w-64 rounded-[24px] object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={`/products/${lemonSlug}`}
                  className="inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 after:absolute after:inset-0 after:z-0 after:rounded-[32px]"
                >
                  EXPLORE LEMON &amp; GINGER
                </Link>
                <button
                  type="button"
                  disabled={addMutation.isPending}
                  onClick={() => addMutation.mutate(resolveZukoSku(liveProducts, "lemon"))}
                  className="relative z-10 inline-flex items-center justify-center rounded-full border-2 border-[#292723] bg-transparent px-6 py-4 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#292723] hover:text-white disabled:opacity-60"
                >
                  + Quick Add
                </button>
              </footer>
            </article>

            {/* RIGHT CARD: CRANBERRY */}
            <article className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-[32px] bg-[#F6DDE5] p-8 text-[#292723] transition-transform duration-300 hover:-translate-y-1">
              <div className="flex flex-col gap-2">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#292723]">
                  02 — BOLD &amp; FRUITY
                </span>
                <h3 className="font-zuko-display text-[32px] font-bold uppercase leading-[38px] tracking-[-0.4px] text-[#292723]">
                  ZUKO CRANBERRY
                </h3>
                <p className="max-w-prose font-zuko-body text-[16px] leading-[24px] text-[#292723]">
                  A vibrant cranberry flavour for a deliciously fruity everyday refreshment.
                </p>
              </div>

              <div className="flex justify-center py-4">
                <Image
                  src={cranberryImageUrl}
                  alt="ZUKO Cranberry bottle"
                  width={512}
                  height={683}
                  className="aspect-[3/4] w-64 rounded-[24px] object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={`/products/${cranberrySlug}`}
                  className="inline-flex items-center justify-center rounded-full bg-[#B93457] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 after:absolute after:inset-0 after:z-0 after:rounded-[32px]"
                >
                  EXPLORE CRANBERRY
                </Link>
                <button
                  type="button"
                  disabled={addMutation.isPending}
                  onClick={() => addMutation.mutate(resolveZukoSku(liveProducts, "cranberry"))}
                  className="relative z-10 inline-flex items-center justify-center rounded-full border-2 border-[#292723] bg-transparent px-6 py-4 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:border-[#B93457] hover:bg-[#B93457] hover:text-white disabled:opacity-60"
                >
                  + Quick Add
                </button>
              </footer>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 05 — BRAND DIFFERENTIATOR / FIBER STORY */}
      <section id="why-fiber" className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
          <div className="flex max-w-3xl flex-col gap-4">
            <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] text-balance lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
              GOODNESS GOES BEYOND THE SIP.
            </h2>
            <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57] text-pretty">
              Meet the refreshing side of fiber. ZUKO brings together delicious flavours and added
              dietary fiber to make everyday refreshment a little more interesting.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4CE45] text-[#292723]">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                ADDED FIBER
              </h3>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Crafted with added dietary fiber so your daily refreshment brings a thoughtful
                boost.
              </p>
            </article>

            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6DDE5] text-[#B93457]">
                <CupSoda className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                TWO DELICIOUS FLAVOURS
              </h3>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Bright Lemon &amp; Ginger or vibrant Cranberry—two distinct personalities in every
                pack.
              </p>
            </article>

            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4CE45] text-[#292723]">
                <Sun className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                EVERYDAY REFRESHMENT
              </h3>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Made for morning routines, afternoon breaks, meals, and weekend catch-ups.
              </p>
            </article>

            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#292723] text-white">
                <Wine className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                PREMIUM GLASS BOTTLES
              </h3>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Packaged in tall transparent glass bottles with gold caps for a crisp, chilled pour.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 06 — INGREDIENT STORY */}
      <ZukoIngredientsExplorer
        activeFlavour={activeFlavour}
        onChangeFlavour={setActiveFlavour}
        config={HOME_INGREDIENTS}
      />

      {/* SECTION 07 — INTERACTIVE FLAVOUR FINDER */}
      <section id="flavour-finder" className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto max-w-4xl px-5 lg:px-16">
          <div className="flex flex-col gap-8 rounded-[32px] bg-[#EDE5D8] p-8 text-center lg:p-12">
            <div className="flex flex-col gap-2">
              <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
                WHAT&apos;S YOUR ZUKO MOOD?
              </h2>
              <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57]">
                Find the flavour that matches your mood.
              </p>
            </div>

            {quizStep === 1 && (
              <div className="flex flex-col gap-6">
                <p className="font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723]">
                  1. What flavour are you craving?
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setQuizStep(2)}
                    className="rounded-[24px] bg-[#FFF9EF] p-6 font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
                  >
                    Fresh and zesty.
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizStep(2)}
                    className="rounded-[24px] bg-[#FFF9EF] p-6 font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] transition-colors duration-150 hover:bg-[#F6DDE5]"
                  >
                    Fruity and bold.
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizStep(2)}
                    className="rounded-[24px] bg-[#FFF9EF] p-6 font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] transition-colors duration-150 hover:bg-[#E7E2D8]"
                  >
                    Surprise me.
                  </button>
                </div>
              </div>
            )}

            {quizStep === 2 && (
              <div className="flex flex-col gap-6">
                <p className="font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723]">
                  2. Which taste sounds better?
                </p>
                <div className="mx-auto grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuizResult("lemon");
                      setQuizStep("result");
                    }}
                    className="rounded-[24px] bg-[#FFF9EF] p-6 font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
                  >
                    Citrus and ginger.
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizResult("cranberry");
                      setQuizStep("result");
                    }}
                    className="rounded-[24px] bg-[#FFF9EF] p-6 font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] transition-colors duration-150 hover:bg-[#F6DDE5]"
                  >
                    Bold cranberry.
                  </button>
                </div>
              </div>
            )}

            {quizStep === "result" && (
              <div className="grid grid-cols-1 items-center gap-6 rounded-[32px] bg-[#FFF9EF] p-8 text-left md:grid-cols-12">
                <div className="flex justify-center md:col-span-5">
                  <Image
                    src={
                      quizResult === "lemon"
                        ? lemonImageUrl
                        : cranberryImageUrl
                    }
                    alt={
                      quizResult === "lemon"
                        ? "Recommended ZUKO Lemon & Ginger bottle"
                        : "Recommended ZUKO Cranberry bottle"
                    }
                    width={384}
                    height={512}
                    className="aspect-[3/4] w-48 rounded-[24px] object-cover"
                  />
                </div>
                <div className="flex flex-col items-start gap-4 md:col-span-7">
                  <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                    Your ZUKO Match
                  </span>
                  <h3 className="font-zuko-display text-[32px] font-bold uppercase leading-[38px] text-[#292723]">
                    {quizResult === "lemon" ? "ZUKO LEMON & GINGER" : "ZUKO CRANBERRY"}
                  </h3>
                  <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                    {quizResult === "lemon"
                      ? "A refreshing blend of lemon and ginger with a bright, zesty personality."
                      : "A vibrant cranberry flavour for a deliciously fruity everyday refreshment."}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Link
                      href={`/products/${quizResult === "lemon" ? lemonSlug : cranberrySlug}`}
                      className="inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
                    >
                      Explore Product
                    </Link>
                    <button
                      type="button"
                      onClick={() => setQuizStep(1)}
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57] underline hover:text-[#292723]"
                    >
                      Retake Quiz
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 08 — LIFESTYLE SECTION */}
      <ZukoLifestyleGallery items={LIFESTYLE_ITEMS} />

      {/* SECTION 09 — BUNDLE / SHOPPING SECTION */}
      <section id="duo-pack" className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-16">
          <div className="grid grid-cols-1 items-center gap-8 rounded-[32px] bg-[#EDE5D8] p-8 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-6">
              <Image
                src={productAsset("zuko-duo.png")}
                alt="The ZUKO Duo Pack featuring Lemon and Ginger and Cranberry glass bottles"
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-[32px] object-cover"
              />
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-6">
              <span className="rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
                THE ZUKO DUO PACK
              </span>
              <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
                THE PERFECT PAIR.
              </h2>
              <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57]">
                Why choose one when you can enjoy both?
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
                    <span className="font-zuko-display text-[24px] font-bold leading-[30px] text-[#292723] tabular-nums">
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

              <div className="flex w-full flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={addMutation.isPending}
                  onClick={() =>
                    addMutation.mutate(
                      resolveZukoDuoSkus(liveProducts).map((sku) => ({ sku, qty: 1 }))
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
                >
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  <span>SHOP THE DUO</span>
                </button>

                <a
                  href="#our-drinks"
                  className="inline-flex items-center justify-center rounded-full border-2 border-[#292723] bg-transparent px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:bg-[#292723] hover:text-white"
                >
                  Shop Single Flavours
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — CUSTOMER REVIEWS */}
      <section className="bg-[#FFFDF8] py-[72px] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
          <div className="flex flex-col items-center gap-2 text-center">
            <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
              THE ZUKO LOVE.
            </h2>
            <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
              [Placeholder section for verified customer reviews and community photos]
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {[
              {
                initial: "A",
                badgeBg: "bg-[#F4CE45]",
                starTone: "text-[#292723]",
                quote:
                  "“[Customer review placeholder: Verified Lemon & Ginger customer quote will appear here.]”",
              },
              {
                initial: "B",
                badgeBg: "bg-[#F6DDE5]",
                starTone: "text-[#B93457]",
                quote:
                  "“[Customer review placeholder: Verified Cranberry customer quote will appear here.]”",
              },
              {
                initial: "C",
                badgeBg: "bg-[#EDE5D8]",
                starTone: "text-[#292723]",
                quote:
                  "“[Customer review placeholder: Verified ZUKO Duo Pack customer quote will appear here.]”",
              },
            ].map((review) => (
              <article
                key={review.initial}
                className="flex h-full flex-col justify-between gap-6 rounded-[32px] bg-[#FFF9EF] p-8"
              >
                <div className="flex flex-col gap-4">
                  <div
                    className={`flex items-center gap-1 ${review.starTone}`}
                    aria-label="5 out of 5 stars placeholder"
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-5 w-5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="font-zuko-body text-[16px] leading-[24px] text-[#292723]">
                    {review.quote}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full font-zuko-display text-[12px] font-bold text-[#292723] ${review.badgeBg}`}
                  >
                    {review.initial}
                  </div>
                  <div>
                    <p className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                      [Customer Name]
                    </p>
                    <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                      [Verified Buyer]
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11 — FAQ */}
      <ZukoFaqAccordion items={FAQ_ITEMS} />

      {/* SECTION 12 — FINAL CTA */}
      <section className="relative overflow-hidden bg-[#F4CE45] py-[72px] lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#F6DDE5]/70"
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 lg:grid-cols-12 lg:px-16">
          <div className="flex flex-col items-start gap-6 lg:col-span-6">
            <h2 className="font-zuko-display text-[32px] font-extrabold uppercase leading-[36px] tracking-[-0.6px] text-[#292723] text-balance lg:text-[72px] lg:leading-[76px] lg:tracking-[-1.8px]">
              READY TO SIP HAPPY?
            </h2>
            <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#292723]">
              Discover your favourite ZUKO flavour and make everyday refreshment a little more
              exciting.
            </p>
            <a
              href="#duo-pack"
              className="inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              SHOP ZUKO NOW
            </a>
          </div>
          <div className="lg:col-span-6">
            <Image
              src={brandAsset("homepage/ready-to-sip.png")}
              alt="ZUKO Lemon and Ginger and Cranberry glass bottles"
              width={800}
              height={600}
              className="aspect-[4/3] w-full rounded-[32px] object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

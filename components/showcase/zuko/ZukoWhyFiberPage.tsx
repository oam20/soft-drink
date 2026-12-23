"use client";

import { useState } from "react";
import { CupSoda, Sprout, Sun, Wine } from "lucide-react";
import { brandAsset } from "@/config/brand";
import {
  ZukoFaqAccordion,
  type ZukoFaqEntry,
} from "./ZukoFaqAccordion";
import {
  ZukoIngredientsExplorer,
  type ZukoIngredientFlavour,
  type ZukoIngredientsConfig,
} from "./ZukoIngredientsExplorer";

const WHY_FIBER_INGREDIENTS: ZukoIngredientsConfig = {
  lemonImage: brandAsset("why-fiber/image_1.png"),
  lemonDesc:
    "Bright lemon slices, earthy ginger root, and crisp green botanical notes paired with added dietary fiber.",
  lemonIngredientsText: "[Placeholder: Full verified ingredient list to be inserted here]",
  lemonNutritionText: "[Placeholder: Official nutritional panel & fiber per serving]",
  cranberryImage: brandAsset("why-fiber/image_2.png"),
  cranberryDesc:
    "Tart cranberry clusters and natural green leaf freshness blended with added dietary fiber.",
  cranberryIngredientsText: "[Placeholder: Full verified ingredient list to be inserted here]",
  cranberryNutritionText: "[Placeholder: Official nutritional panel & fiber per serving]",
};

const WHY_FIBER_FAQ: readonly ZukoFaqEntry[] = [
  {
    q: "What is ZUKO?",
    a: "ZUKO is a functional fiber beverage brand offering Lemon & Ginger and Cranberry in premium glass bottles.",
  },
  {
    q: "How much fiber does each drink contain?",
    a: "[Placeholder: Exact dietary fiber content per bottle from the final nutritional panel will be listed here.]",
  },
  {
    q: "How should I enjoy ZUKO?",
    a: "Serve chilled straight from the glass bottle or pour over ice.",
  },
];

export function ZukoWhyFiberPage() {
  const [activeFlavour, setActiveFlavour] = useState<ZukoIngredientFlavour>("lemon");

  return (
    <div className="bg-[#FFF9EF] font-zuko-body text-[#292723]">
      {/* Fiber Story Hero */}
      <section className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
          <div className="flex max-w-3xl flex-col gap-4">
            <span className="self-start rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
              WHY FIBER
            </span>
            <h1 className="font-zuko-display text-[32px] font-extrabold uppercase leading-[36px] tracking-[-0.6px] text-[#292723] text-balance lg:text-[72px] lg:leading-[76px] lg:tracking-[-1.8px]">
              GOODNESS GOES BEYOND THE SIP.
            </h1>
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
              <h2 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                ADDED FIBER
              </h2>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Crafted with added dietary fiber so your daily refreshment brings a thoughtful
                boost.
              </p>
            </article>

            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6DDE5] text-[#292723]">
                <CupSoda className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                TWO DELICIOUS FLAVOURS
              </h2>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Bright Lemon &amp; Ginger or vibrant Cranberry—two distinct personalities in every
                pack.
              </p>
            </article>

            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4CE45] text-[#292723]">
                <Sun className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                EVERYDAY REFRESHMENT
              </h2>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Made for morning routines, afternoon breaks, meals, and weekend catch-ups.
              </p>
            </article>

            <article className="flex h-full flex-col gap-4 rounded-[32px] bg-[#EDE5D8] p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#292723] text-white">
                <Wine className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                PREMIUM GLASS BOTTLES
              </h2>
              <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                Packaged in tall transparent glass bottles with gold caps for a crisp, chilled pour.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Ingredient Explorer */}
      <ZukoIngredientsExplorer
        activeFlavour={activeFlavour}
        onChangeFlavour={setActiveFlavour}
        config={WHY_FIBER_INGREDIENTS}
      />

      {/* FAQ */}
      <ZukoFaqAccordion items={WHY_FIBER_FAQ} />
    </div>
  );
}

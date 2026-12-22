"use client";

import { KeyboardEvent, useRef } from "react";
import Image from "next/image";

export type ZukoIngredientFlavour = "lemon" | "cranberry";

export interface ZukoIngredientsConfig {
  lemonImage: string;
  lemonDesc: string;
  lemonIngredientsText: string;
  lemonNutritionText: string;
  cranberryImage: string;
  cranberryDesc: string;
  cranberryIngredientsText: string;
  cranberryNutritionText: string;
}

export function ZukoIngredientsExplorer({
  activeFlavour,
  onChangeFlavour,
  config,
}: {
  activeFlavour: ZukoIngredientFlavour;
  onChangeFlavour: (flavour: ZukoIngredientFlavour) => void;
  config: ZukoIngredientsConfig;
}) {
  const lemonTabRef = useRef<HTMLButtonElement | null>(null);
  const cranberryTabRef = useRef<HTMLButtonElement | null>(null);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (
      e.key === "ArrowRight" ||
      e.key === "ArrowLeft" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      e.preventDefault();
      const next: ZukoIngredientFlavour =
        e.key === "Home"
          ? "lemon"
          : e.key === "End"
            ? "cranberry"
            : activeFlavour === "lemon"
              ? "cranberry"
              : "lemon";
      onChangeFlavour(next);
      if (next === "lemon") lemonTabRef.current?.focus();
      else cranberryTabRef.current?.focus();
    }
  };

  return (
    <section id="ingredients" className="bg-[#EDE5D8] py-[72px] lg:py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex flex-col gap-2">
            <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
              GOOD THINGS INSIDE.
            </h2>
            <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57]">
              Switch flavours to explore what goes into every glass bottle.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Flavour ingredients"
            className="inline-flex items-center gap-2 rounded-full bg-[#FFF9EF] p-1"
          >
            <button
              ref={lemonTabRef}
              role="tab"
              type="button"
              id="tab-lemon"
              aria-selected={activeFlavour === "lemon"}
              tabIndex={activeFlavour === "lemon" ? 0 : -1}
              onClick={() => onChangeFlavour("lemon")}
              onKeyDown={handleTabKeyDown}
              className={
                activeFlavour === "lemon"
                  ? "relative rounded-full bg-[#292723] px-8 py-2 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-colors duration-150 after:absolute after:bottom-1 after:left-6 after:right-6 after:border-b-2 after:border-[#F4CE45]"
                  : "rounded-full bg-transparent px-8 py-2 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:bg-[#EDE5D8]"
              }
            >
              Lemon &amp; Ginger
            </button>

            <button
              ref={cranberryTabRef}
              role="tab"
              type="button"
              id="tab-cranberry"
              aria-selected={activeFlavour === "cranberry"}
              tabIndex={activeFlavour === "cranberry" ? 0 : -1}
              onClick={() => onChangeFlavour("cranberry")}
              onKeyDown={handleTabKeyDown}
              className={
                activeFlavour === "cranberry"
                  ? "relative rounded-full bg-[#B93457] px-8 py-2 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-colors duration-150 after:absolute after:bottom-1 after:left-6 after:right-6 after:border-b-2 after:border-white"
                  : "rounded-full bg-transparent px-8 py-2 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:bg-[#EDE5D8]"
              }
            >
              Cranberry
            </button>
          </div>
        </div>

        {/* Lemon & Ginger Panel */}
        <div
          role="tabpanel"
          id="panel-lemon"
          aria-labelledby="tab-lemon"
          tabIndex={activeFlavour === "lemon" ? 0 : undefined}
          hidden={activeFlavour !== "lemon"}
          className="grid grid-cols-1 items-center gap-8 rounded-[32px] bg-[#F4CE45] p-8 text-[#292723] lg:grid-cols-12 lg:p-12"
        >
          <div className="lg:col-span-5">
            <Image
              src={config.lemonImage}
              alt="Fresh yellow lemons, lemon slices, ginger roots, and green leaves"
              width={640}
              height={640}
              className="aspect-square w-full rounded-[32px] object-cover"
            />
          </div>
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h3 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
              ZESTY CITRUS MEETS WARMING GINGER
            </h3>
            <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#292723]">
              {config.lemonDesc}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Ingredients List
                </span>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#292723] text-balance">
                  {config.lemonIngredientsText}
                </p>
              </div>
              <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Nutritional Information
                </span>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#292723] text-balance">
                  {config.lemonNutritionText}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cranberry Panel */}
        <div
          role="tabpanel"
          id="panel-cranberry"
          aria-labelledby="tab-cranberry"
          tabIndex={activeFlavour === "cranberry" ? 0 : undefined}
          hidden={activeFlavour !== "cranberry"}
          className="grid grid-cols-1 items-center gap-8 rounded-[32px] bg-[#F6DDE5] p-8 text-[#292723] lg:grid-cols-12 lg:p-12"
        >
          <div className="lg:col-span-5">
            <Image
              src={config.cranberryImage}
              alt="Fresh glossy red cranberries, berry clusters, and green leaves"
              width={640}
              height={640}
              className="aspect-square w-full rounded-[32px] object-cover"
            />
          </div>
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h3 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
              CRISP CRANBERRY, VIBRANTLY BALANCED
            </h3>
            <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#292723]">
              {config.cranberryDesc}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Ingredients List
                </span>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#292723] text-balance">
                  {config.cranberryIngredientsText}
                </p>
              </div>
              <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Nutritional Information
                </span>
                <p className="font-zuko-body text-[14px] leading-[20px] text-[#292723] text-balance">
                  {config.cranberryNutritionText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

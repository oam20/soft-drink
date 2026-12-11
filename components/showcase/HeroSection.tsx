"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { heroSlides } from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";
import { useMotionTier } from "@/lib/use-motion-tier";

import "swiper/css";

const fizzBubbles = [
  { left: "10%", size: 8, delay: "0s", duration: "6s" },
  { left: "24%", size: 12, delay: "1.3s", duration: "5.4s" },
  { left: "40%", size: 7, delay: "2.2s", duration: "6.6s" },
  { left: "62%", size: 10, delay: "0.8s", duration: "5.8s" },
  { left: "82%", size: 9, delay: "1.9s", duration: "6.2s" },
];

export function HeroSection() {
  const tier = useMotionTier();
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const setActiveHeroSlideIndex = useDemoStore((s) => s.setActiveHeroSlideIndex);

  const autoplayEnabled = tier !== "none" && !userInteracted;

  // AC-1: Stop autoplay permanently after first user interaction
  const stopAutoplayOnInteraction = () => {
    if (!userInteracted) {
      setUserInteracted(true);
    }
    swiperRef.current?.autoplay?.stop();
  };

  return (
    <section
      aria-label="Brand showcase hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-6 pt-20 sm:pb-8 sm:pt-24 lg:pb-12 lg:pt-28"
    >
      {/* Subtle rising fizz particles over the fixed gradient */}
      {tier !== "none" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {fizzBubbles.map((b, i) => (
            <span
              key={i}
              className="animate-bubble-rise absolute bottom-0 rounded-full bg-white/35 blur-[0.5px]"
              style={{
                left: b.left,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
                animationDuration: b.duration,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto grid w-full max-w-[1640px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left: Staggered Black Display Headline (visible on lg+ desktop; sr-only on mobile for heading outline) */}
        <div className="sr-only lg:not-sr-only lg:col-span-6 lg:flex lg:items-center">
          <motion.h1
            initial={tier === "none" ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full max-w-[760px] flex-col font-semibold leading-[1.06] tracking-[-0.03em] text-[#0E0E10] text-[clamp(2.85rem,5.8vw,5.5rem)]"
          >
            <span className="self-start">We Refresh</span>
            <span className="self-start pl-[28%]">the World</span>
            <span className="self-start pl-[12%]">and Spark a</span>
            <span className="self-start">Difference</span>
          </motion.h1>
        </div>

        {/* Right (Full-screen card on mobile/tablet, right column on lg+ desktop) */}
        <div
          className="lg:col-span-6"
          onMouseEnter={() => swiperRef.current?.autoplay?.pause()}
          onMouseLeave={() => {
            if (autoplayEnabled) swiperRef.current?.autoplay?.resume();
          }}
          onFocusCapture={() => swiperRef.current?.autoplay?.pause()}
        >
          <div className="relative overflow-hidden rounded-[24px] shadow-2xl">
            <Swiper
              modules={[Keyboard, A11y, Autoplay]}
              onSwiper={(instance) => {
                swiperRef.current = instance;
              }}
              onSlideChange={(instance) => {
                setActiveIndex(instance.realIndex);
                setActiveHeroSlideIndex(instance.realIndex);
              }}
              onTouchStart={stopAutoplayOnInteraction}
              onSliderFirstMove={stopAutoplayOnInteraction}
              slidesPerView={1}
              spaceBetween={0}
              speed={tier === "none" ? 0 : 520}
              keyboard={{ enabled: true }}
              a11y={{
                enabled: true,
                prevSlideMessage: "Previous campaign slide",
                nextSlideMessage: "Next campaign slide",
              }}
              autoplay={
                autoplayEnabled
                  ? {
                      delay: 4800,
                      disableOnInteraction: true,
                    }
                  : false
              }
              className="w-full"
            >
              {heroSlides.map((slide, idx) => (
                <SwiperSlide key={slide.id}>
                  <div
                    className="relative flex min-h-[calc(100svh-6.75rem)] flex-col justify-end overflow-hidden p-6 text-white sm:min-h-[600px] sm:p-10 lg:h-[calc(100svh-8.5rem)] lg:max-h-[700px] lg:min-h-[580px]"
                    style={{ backgroundColor: slide.heroBgHex }}
                  >
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 1024px) 100vw, 720px"
                      className="object-cover object-center"
                    />

                    {/* Subtle top scrim on mobile for circular switchers + bottom scrim for title */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(180deg, rgba(0,0,0,0.28) 0%, transparent 28%, ${slide.heroBgHex}99 68%, ${slide.heroBgHex}F2 100%)`,
                      }}
                    />

                    <div className="relative z-10 w-full lg:max-w-lg lg:pr-14">
                      <span className="inline-block rounded-full bg-[#0E0E10] px-4 py-1.5 text-xs font-semibold text-white sm:text-sm">
                        {slide.tag.split("·")[1]?.trim() ?? "Brands"}
                      </span>

                      <h2 className="mt-3.5 text-2xl font-bold leading-[1.14] tracking-tight text-white sm:text-3xl lg:text-[2.35rem]">
                        {slide.title}
                      </h2>

                      <div className="mt-5">
                        <Link
                          href={slide.ctaHref}
                          onClick={stopAutoplayOnInteraction}
                          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/85 px-8 py-2.5 text-base font-medium text-white transition-colors hover:bg-white hover:text-[#0E0E10] lg:w-auto"
                        >
                          Explore
                        </Link>
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Circular Slide Switchers: top centered row on mobile/tablet, vertical right stack on lg+ desktop */}
            <div className="absolute inset-x-0 top-5 z-20 flex justify-center gap-3 lg:inset-x-auto lg:bottom-7 lg:right-6 lg:top-auto lg:flex-col">
              {heroSlides.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      stopAutoplayOnInteraction();
                      swiperRef.current?.slideTo(idx);
                    }}
                    className={`relative h-11 w-11 overflow-hidden rounded-full border-2 transition-all duration-200 ${
                      isSelected
                        ? "scale-110 border-white shadow-lg ring-2 ring-white/60"
                        : "border-white/55 opacity-85 hover:scale-105 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={slide.image}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

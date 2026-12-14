"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, FreeMode, Keyboard, Navigation } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { brand } from "@/config/brand";
import { NewsItem, newsItems } from "@/config/showcase-data";
import { useMotionTier } from "@/lib/use-motion-tier";
import { Reveal } from "./Reveal";

import "swiper/css";
import "swiper/css/free-mode";

function DraggableNewsCard({
  item,
  isOpen,
  onToggle,
}: {
  item: NewsItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const tier = useMotionTier();
  const isPress = item.cardVariant === "press";

  return (
    <article data-news-card className="flex origin-center flex-col will-change-transform">
      {/* Visual Card */}
      <div
        className={`group relative overflow-hidden rounded-[26px] shadow-lg transition-shadow duration-300 hover:shadow-2xl ${
          isPress
            ? "flex h-[410px] items-center justify-center border border-black/5 bg-white p-8 sm:h-[450px]"
            : "h-[410px] bg-zinc-900 sm:h-[450px]"
        }`}
      >
        {isPress ? (
          <div className="flex flex-col items-center text-center">
            <Image
              src={brand.logo.dark}
              alt={brand.name}
              width={240}
              height={54}
              className="h-14 w-auto transition-transform duration-500 group-hover:scale-105"
            />
            <span className="mt-3 text-xs font-extrabold uppercase tracking-[0.28em] text-[#0E0E10]/75">
              OFFICIAL DISPATCH
            </span>
          </div>
        ) : (
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 85vw, 480px"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}

        {/* Top-left Black Pill Badge ("News" / "Press Release") */}
        <span className="absolute left-5 top-5 z-10 rounded-full bg-[#0E0E10] px-4 py-1.5 text-xs font-bold text-white shadow-sm">
          {item.category}
        </span>
      </div>

      {/* Bottom Source Pill + Title + Expandable Teaser (FR-SH-05) */}
      <div className="mt-4 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-white shadow-xs">
            <Image
              src={brand.logo.mark}
              alt=""
              width={20}
              height={20}
              className="h-4 w-4"
            />
          </span>
          <span className="rounded-full bg-white/80 px-3.5 py-1 text-xs font-bold text-[#0E0E10] shadow-xs backdrop-blur-xs">
            {item.sourceLabel}
          </span>
          <span className="text-xs font-medium text-[#0E0E10]/65">
            {item.date}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-[#0E0E10] sm:text-xl">
          {item.title}
        </h3>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={`news-teaser-${item.id}`}
              initial={tier === "none" ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={tier === "none" ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <p className="mt-2.5 rounded-2xl border border-white/60 bg-white/75 p-4 text-sm leading-relaxed text-[#0E0E10]/85 backdrop-blur-md">
                {item.expandedBody}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`news-teaser-${item.id}`}
            onClick={onToggle}
            className="inline-flex min-h-[44px] items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75 transition-colors hover:text-[#0E0E10]"
          >
            <span>{isOpen ? "Hide Teaser" : "Read Teaser"}</span>
            {isOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <Link
            href={`/news/${item.slug}`}
            className="inline-flex min-h-[44px] items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10] underline-offset-4 transition-colors hover:underline"
          >
            <span>Full Story</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function NewsSection() {
  const tier = useMotionTier();
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [isHoveredOnTrack, setIsHoveredOnTrack] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applySlideScale = (swiper: SwiperInstance) => {
    if (tier === "none") return;
    for (let i = 0; i < swiper.slides.length; i++) {
      const slideEl = swiper.slides[i] as HTMLElement & { progress?: number };
      const cardInner = slideEl.querySelector<HTMLElement>("[data-news-card]");
      if (!cardInner) continue;
      const progress = Math.abs(slideEl.progress ?? 0);
      const clamped = Math.min(1, progress);
      const scale = 1 - clamped * 0.14; // Active = 1.0, Neighbor = 0.86
      const opacity = 1 - clamped * 0.22; // Active = 1.0, Neighbor = 0.78
      cardInner.style.transform = `scale(${scale})`;
      cardInner.style.opacity = `${opacity}`;
    }
  };

  const applySlideTransition = (swiper: SwiperInstance, duration: number) => {
    if (tier === "none") return;
    for (let i = 0; i < swiper.slides.length; i++) {
      const slideEl = swiper.slides[i] as HTMLElement;
      const cardInner = slideEl.querySelector<HTMLElement>("[data-news-card]");
      if (!cardInner) continue;
      cardInner.style.transition = `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${duration}ms ease`;
    }
  };

  return (
    <section
      id="news"
      aria-labelledby="news-heading"
      className="overflow-hidden py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="mx-auto text-center">
            <h2
              id="news-heading"
              className="font-semibold leading-[1.12] tracking-[-0.03em] text-[#0E0E10] text-[clamp(1.85rem,6vw,4.1rem)] lg:leading-[1.08]"
            >
              Dive Into Latest News from {brand.name}
            </h2>
          </div>
        </Reveal>
      </div>

      {/* Horizontal Draggable Cards Track with Hover-Hide "< Drag >" Circle */}
      <div
        className="relative mt-8 cursor-grab active:cursor-grabbing sm:mt-10"
        onMouseEnter={() => setIsHoveredOnTrack(true)}
        onMouseLeave={() => setIsHoveredOnTrack(false)}
      >
        {/* Floating "< Drag >" Indicator — visible at rest on desktop, hides smoothly on hover */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[38%] z-30 hidden -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out lg:block ${
            isHoveredOnTrack
              ? "scale-90 opacity-0"
              : "scale-100 opacity-100"
          }`}
        >
          <div className="flex h-24 w-24 items-center justify-center gap-1.5 rounded-full bg-[#68686C]/85 text-sm font-bold text-white shadow-2xl backdrop-blur-md sm:h-28 sm:w-28 sm:text-base">
            <ChevronLeft className="h-4 w-4" />
            <span>Drag</span>
            <ChevronRight className="h-4 w-4" />
          </div>
        </div>

        <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-8">
          <Swiper
            modules={[FreeMode, Navigation, Keyboard, A11y]}
            onSwiper={(instance) => {
              swiperRef.current = instance;
              applySlideScale(instance);
            }}
            onProgress={(instance) => applySlideScale(instance)}
            onSetTransition={(instance, duration) =>
              applySlideTransition(instance, duration)
            }
            centeredSlides
            initialSlide={1}
            watchSlidesProgress
            slidesPerView="auto"
            spaceBetween={18}
            freeMode={{ enabled: true, sticky: true, momentumBounce: true }}
            slideToClickedSlide
            grabCursor
            keyboard={{ enabled: true }}
            speed={tier === "none" ? 0 : 480}
            a11y={{
              enabled: true,
              prevSlideMessage: "Previous news story",
              nextSlideMessage: "Next news story",
            }}
            className="!overflow-visible py-4"
          >
            {newsItems.map((item) => {
              const widthClass =
                item.cardVariant === "wide"
                  ? "!w-[78vw] sm:!w-[450px] lg:!w-[520px]"
                  : "!w-[76vw] sm:!w-[370px] lg:!w-[410px]";

              return (
                <SwiperSlide key={item.id} className={widthClass}>
                  <DraggableNewsCard
                    item={item}
                    isOpen={Boolean(expandedIds[item.id])}
                    onToggle={() => toggleExpand(item.id)}
                  />
                </SwiperSlide>
              );
            })}
          </Swiper>

          {/* Accessible Keyboard Prev/Next Controls — centered on mobile, right-aligned on desktop */}
          <div className="mt-5 flex items-center justify-center gap-3 lg:justify-end">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Scroll news left"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0E0E10]/20 bg-white/55 text-[#0E0E10] backdrop-blur-xs transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Scroll news right"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0E0E10]/20 bg-white/55 text-[#0E0E10] backdrop-blur-xs transition-colors hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

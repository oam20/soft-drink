"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, MotionValue, useScroll, useTransform } from "framer-motion";
import { brand } from "@/config/brand";
import { useMotionTier } from "@/lib/use-motion-tier";

function ScrollWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.28);
  const opacity = useTransform(progress, [start, end], [0.18, 1]);
  const y = useTransform(progress, [start, end], [10, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className="inline-block will-change-transform"
    >
      {word}
    </motion.span>
  );
}

export function IntroStorySection() {
  const tier = useMotionTier();
  const sectionRef = useRef<HTMLElement | null>(null);
  const words = brand.intro.statement.split(" ");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.88", "center 0.48"],
  });

  const buttonOpacity = useTransform(scrollYProgress, [0.55, 0.95], [0, 1]);
  const buttonY = useTransform(scrollYProgress, [0.55, 0.95], [18, 0]);

  return (
    <section
      ref={sectionRef}
      id="story"
      aria-labelledby="intro-statement-heading"
      className="py-20 sm:py-28 lg:py-40"
    >
      <div className="mx-auto max-w-[1640px] px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1140px] text-center">
          <h2
            id="intro-statement-heading"
            aria-label={brand.intro.statement}
            className="font-semibold leading-[1.15] tracking-[-0.03em] text-[#0E0E10] text-[clamp(1.85rem,6.4vw,4.5rem)] lg:leading-[1.12]"
          >
            {tier === "full" ? (
              <span className="inline-flex flex-wrap justify-center gap-x-[0.26em] gap-y-1">
                {words.map((word, idx) => (
                  <ScrollWord
                    key={`${word}-${idx}`}
                    word={word}
                    index={idx}
                    total={words.length}
                    progress={scrollYProgress}
                  />
                ))}
              </span>
            ) : tier === "lite" ? (
              <motion.span
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                {brand.intro.statement}
              </motion.span>
            ) : (
              brand.intro.statement
            )}
          </h2>

          <motion.div
            style={
              tier === "full"
                ? { opacity: buttonOpacity, y: buttonY }
                : undefined
            }
            initial={tier === "lite" ? { opacity: 0, y: 14 } : false}
            whileInView={tier === "lite" ? { opacity: 1, y: 0 } : undefined}
            viewport={tier === "lite" ? { once: true, amount: 0.4 } : undefined}
            transition={{ duration: 0.4 }}
            className="mt-10 flex justify-center"
          >
            <Link
              href={brand.intro.ctaHref}
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#0E0E10] px-9 py-3.5 text-base font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-zinc-800"
            >
              {brand.intro.ctaLabel}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { brandAsset } from "@/config/brand";
import { careerTiles } from "@/config/showcase-data";
import { useMotionTier } from "@/lib/use-motion-tier";
import { Reveal } from "./Reveal";

export function CareersSection() {
  const tier = useMotionTier();

  return (
    <section
      id="careers"
      aria-labelledby="careers-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-8">
        {/* Centered Oversized Section Heading above the card matching previous sections */}
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0E0E10]/65">
            CAREERS AT THE TABLE
          </p>
          <h2
            id="careers-heading"
            className="mt-3 font-semibold leading-[1.1] tracking-[-0.03em] text-[#0E0E10] text-[clamp(1.9rem,6vw,4.35rem)] lg:leading-[1.08]"
          >
            Build India&apos;s Next Iconic Beverage.
          </h2>
        </Reveal>

        <div className="mt-10 grid min-h-[540px] grid-cols-1 overflow-hidden rounded-[32px] border border-white/60 bg-white/45 text-[#0E0E10] shadow-[0_24px_64px_rgba(14,14,16,0.08)] backdrop-blur-2xl backdrop-saturate-150 sm:mt-12 lg:grid-cols-12">
          {/* Left: Studio Culture Photo */}
          <div className="relative min-h-[340px] overflow-hidden lg:col-span-5 lg:min-h-full">
            <Image
              src={brandAsset("careers-studio.jpg")}
              alt="Creative beverage studio team collaborating around chilled glass soda bottles and citrus"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>

          {/* Right: Milky Frosted Glass Department Tiles */}
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-12 lg:py-14">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {careerTiles.map((tile, idx) => (
                <Reveal key={tile.id} delay={idx * 0.06}>
                  <motion.div
                    whileHover={tier === "full" ? { y: -4 } : undefined}
                    className="h-full"
                  >
                    <Link
                      href={`/careers#${tile.id}`}
                      className="group flex h-full flex-col justify-between rounded-2xl border border-white/55 bg-white/25 p-5 shadow-xs backdrop-blur-xl backdrop-saturate-150 transition-all hover:border-white/80 hover:bg-white/45 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                            style={{
                              backgroundColor: tile.accentHex,
                              color:
                                tile.accentHex === "#C7F059" ? "#0E0E10" : "#FFFFFF",
                            }}
                          >
                            {tile.department}
                          </span>
                          <span className="text-xs font-bold text-[#0E0E10]/70">
                            {tile.openRoles} roles
                          </span>
                        </div>
                        <h3 className="mt-3.5 text-lg font-extrabold leading-snug text-[#0E0E10]">
                          {tile.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#0E0E10]/70">
                          {tile.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3 text-xs font-semibold text-[#0E0E10]/70">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{tile.location}</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#0E0E10] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </Link>
                  </motion.div>
                </Reveal>
              ))}
            </div>

          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/careers"
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#0E0E10] px-10 py-4 text-base font-bold text-white shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-zinc-800 sm:w-auto"
          >
            <span>Explore All Openings</span>
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

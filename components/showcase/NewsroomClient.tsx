"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import { brand, brandAsset } from "@/config/brand";
import { newsItems } from "@/config/showcase-data";
import { Reveal } from "./Reveal";

type NewsFilter = "All" | "News" | "Press Release";

export function NewsroomClient() {
  const [filter, setFilter] = useState<NewsFilter>("All");

  const filtered = useMemo(() => {
    if (filter === "All") return newsItems;
    return newsItems.filter((item) => item.sourceLabel === filter);
  }, [filter]);

  return (
    <div className="mx-auto max-w-[1640px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Reveal>
        <div className="rounded-[32px] border border-white/65 bg-white/60 p-6 backdrop-blur-2xl sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/75 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <Newspaper className="h-3.5 w-3.5" />
            {brand.name.toUpperCase()} NEWSROOM
          </span>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-[clamp(2.4rem,4.6vw,4.2rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0E0E10]">
                Stories, Launches &amp; Press Notes
              </h1>
              <p className="mt-3 max-w-2xl text-base text-[#0E0E10]/75 sm:text-lg">
                Official announcements, formulation dispatches, and retail milestones from{" "}
                {brand.fullName}.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter newsroom stories">
              {(["All", "News", "Press Release"] as NewsFilter[]).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab)}
                    className={`min-h-[44px] rounded-full px-5 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                      active
                        ? "bg-[#0E0E10] text-white"
                        : "border border-white/65 bg-white/70 text-[#0E0E10] hover:bg-white"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, idx) => (
          <Reveal key={item.id} delay={idx * 0.05}>
            <Link
              href={`/news/${item.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-white/65 bg-white/60 backdrop-blur-2xl transition-all hover:bg-white/80 hover:shadow-lg"
            >
              <div
                className="relative aspect-[16/10] w-full overflow-hidden"
                style={{ backgroundColor: item.accentHex }}
              >
                {item.cardVariant === "press" ? (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#0E0E10]">
                    <Image
                      src={brand.logo.mark}
                      alt={brand.name}
                      width={44}
                      height={44}
                      className="h-11 w-11"
                    />
                    <span className="mt-2.5 text-xl font-black tracking-[-0.04em]">
                      {brand.name}
                    </span>
                    <span className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.2em] opacity-60">
                      INDIA PRESS DISPATCH
                    </span>
                  </div>
                ) : (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/70 bg-white/85">
                      <Image src={brandAsset("brand-mark.svg")} alt="" width={16} height={16} />
                    </span>
                    <span className="rounded-full bg-[#0E0E10] px-3 py-1 text-[11px] font-bold text-white">
                      {item.sourceLabel}
                    </span>
                    <span className="font-semibold text-[#0E0E10]/65">
                      {item.date} · {item.readTime}
                    </span>
                  </div>

                  <h2 className="mt-3.5 text-xl font-bold leading-snug tracking-tight text-[#0E0E10]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#0E0E10]/75">
                    {item.summary}
                  </p>
                </div>

                <span className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                  <span>Read Full Story</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

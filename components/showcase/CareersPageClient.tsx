"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, ChevronDown, ChevronUp, MapPin, Sparkles } from "lucide-react";
import { brand, brandAsset } from "@/config/brand";
import { careerTiles } from "@/config/showcase-data";
import { jobOpenings } from "@/config/phase2-data";
import { Reveal } from "./Reveal";

export function CareersPageClient() {
  const [selectedDept, setSelectedDept] = useState<string>("ALL");
  const [expandedRoleId, setExpandedRoleId] = useState<string>(jobOpenings[0]?.id ?? "");

  const departments = useMemo(
    () => ["ALL", ...careerTiles.map((tile) => tile.department)],
    [],
  );

  const visibleJobs = useMemo(() => {
    if (selectedDept === "ALL") return jobOpenings;
    return jobOpenings.filter((job) => job.department === selectedDept);
  }, [selectedDept]);

  const totalOpenings = careerTiles.reduce((sum, tile) => sum + tile.openRoles, 0);

  return (
    <div className="mx-auto max-w-[1640px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      {/* Hero Banner */}
      <section
        aria-labelledby="careers-page-heading"
        className="grid gap-8 rounded-3xl border border-zinc-200 bg-[#F7F7F8] p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12"
      >
        <div className="lg:col-span-7">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
              <Sparkles className="h-3.5 w-3.5" />
              CAREERS AT {brand.name.toUpperCase()} · {totalOpenings} OPEN ROLES
            </span>
            <h1
              id="careers-page-heading"
              className="mt-5 text-[clamp(2.4rem,4.8vw,4.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0E0E10]"
            >
              Build India&apos;s Next Iconic Beverage.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#0E0E10]/80 sm:text-lg">
              From botanical formulation labs in Mumbai to cold-chain routes across Bengaluru,
              Delhi NCR, and Pune — join builders obsessed with craft, speed, and real flavor.
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={0.1}>
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-sm">
              <Image
                src={brandAsset("careers-team.jpg")}
                alt={`${brand.name} formulation and operations team`}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
                priority
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Department Tiles */}
      <section aria-labelledby="teams-heading" className="mt-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0E0E10]/70">
              FUNCTIONAL PODS
            </p>
            <h2
              id="teams-heading"
              className="mt-1.5 text-[clamp(1.8rem,3.4vw,2.9rem)] font-semibold tracking-[-0.03em] text-[#0E0E10]"
            >
              Teams Hiring Across India
            </h2>
          </div>
          <p className="text-sm font-medium text-[#0E0E10]/75">
            Click a department card to filter open roles below.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {careerTiles.map((tile) => {
            const active = selectedDept === tile.department;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() =>
                  setSelectedDept((prev) => (prev === tile.department ? "ALL" : tile.department))
                }
                aria-pressed={active}
                className={`flex min-h-[210px] flex-col justify-between rounded-3xl border p-6 text-left transition-all ${
                  active
                    ? "border-[#0E0E10] bg-white shadow-md"
                    : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm"
                }`}
              >
                <div>
                  <span
                    className="inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: tile.accentHex,
                      color: tile.accentHex === "#C7F059" ? "#0E0E10" : "#FFFFFF",
                    }}
                  >
                    {tile.department}
                  </span>
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-[#0E0E10]">
                    {tile.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#0E0E10]/75">
                    {tile.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#0E0E10]/10 pt-3 text-xs font-bold text-[#0E0E10]">
                  <span>{tile.location}</span>
                  <span className="rounded-full bg-[#0E0E10]/8 px-2.5 py-1">
                    {tile.openRoles} roles
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Pills + Job Accordion */}
      <section aria-labelledby="open-roles-heading" className="mt-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="open-roles-heading"
            className="text-2xl font-semibold tracking-[-0.02em] text-[#0E0E10] sm:text-3xl"
          >
            Open Positions ({visibleJobs.length})
          </h2>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter jobs by team">
            {departments.map((dept) => {
              const isSelected = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedDept(dept)}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                    isSelected
                      ? "bg-[#0E0E10] text-white"
                      : "border border-zinc-300 bg-white text-[#0E0E10] hover:bg-zinc-100"
                  }`}
                >
                  {dept === "ALL" ? `All Teams (${jobOpenings.length})` : dept}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {visibleJobs.map((job) => {
            const isOpen = expandedRoleId === job.id;
            return (
              <div
                key={job.id}
                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`job-panel-${job.id}`}
                  onClick={() => setExpandedRoleId(isOpen ? "" : job.id)}
                  className="flex min-h-[76px] w-full flex-wrap items-center justify-between gap-4 p-6 text-left hover:bg-[#FAFAFA]"
                >
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0E0E10]/65">
                      {job.department}
                    </span>
                    <h3 className="mt-1 text-xl font-bold tracking-tight text-[#0E0E10]">
                      {job.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#0E0E10]/75">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5" />
                        {job.employmentType} · {job.experience}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-[#F7F7F8] text-[#0E0E10]">
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`job-panel-${job.id}`}
                    className="border-t border-zinc-200 bg-[#FAFAFA] px-6 pb-6 pt-5"
                  >
                    <p className="text-sm leading-relaxed text-[#0E0E10]/85">{job.summary}</p>

                    <h4 className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                      What You&apos;ll Own
                    </h4>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#0E0E10]/80">
                      {job.responsibilities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/contact?topic=careers&role=${encodeURIComponent(job.title)}`}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-black"
                      >
                        <span>Apply via Contact</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

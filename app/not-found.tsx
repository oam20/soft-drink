import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { brand } from "@/config/brand";

export default function NotFound() {
  return (
    <ShowcaseShell>
      <div className="mx-auto flex min-h-[65vh] max-w-[920px] items-center justify-center px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="w-full rounded-[32px] border border-white/65 bg-white/65 p-8 text-center shadow-sm backdrop-blur-2xl sm:p-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <Compass className="h-3.5 w-3.5" />
            404 · PAGE NOT FOUND
          </span>

          <h1 className="mt-6 text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0E0E10]">
            This fizz has wandered off.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#0E0E10]/75 sm:text-lg">
            We couldn&apos;t find the page you requested on {brand.name}. Explore our craft sodas
            or return to the home showcase.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/products"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E0E10] px-7 py-3.5 text-sm font-bold text-white transition-all hover:scale-[1.02] hover:bg-black"
            >
              <span>Shop All Drinks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center rounded-full border border-[#0E0E10]/20 bg-white/80 px-7 py-3.5 text-sm font-bold text-[#0E0E10] transition-colors hover:bg-white"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}

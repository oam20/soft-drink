"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";

export default function GlobalSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <ShowcaseShell>
      <div className="mx-auto flex min-h-[65vh] max-w-4xl items-center justify-center px-5 py-16 lg:px-16">
        <div className="w-full rounded-[32px] border border-[#CBC6BD]/50 bg-[#FFFDF8] p-8 text-center sm:p-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F6DDE5] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#B93457]">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            500 · TEMPORARY HICCUP
          </span>

          <h1 className="mt-6 font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
            SOMETHING WENT FLAT ON OUR SIDE.
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-zuko-body text-base leading-relaxed text-[#615E57] sm:text-lg">
            We hit an unexpected issue while rendering this page. Try reloading this view or head
            back to our storefront.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase tracking-[0.6px] text-white transition-transform hover:scale-105"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Try Again</span>
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#292723] bg-transparent px-8 py-4 font-zuko-display text-[14px] font-bold uppercase tracking-[0.6px] text-[#292723] transition-colors hover:bg-[#292723] hover:text-white"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}

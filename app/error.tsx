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
      <div className="mx-auto flex min-h-[65vh] max-w-[920px] items-center justify-center px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="w-full rounded-[32px] border border-white/65 bg-white/65 p-8 text-center shadow-sm backdrop-blur-2xl sm:p-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <AlertTriangle className="h-3.5 w-3.5" />
            500 · TEMPORARY HICCUP
          </span>

          <h1 className="mt-6 text-[clamp(2.2rem,4.6vw,4rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E0E10]">
            Something went flat on our side.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#0E0E10]/75 sm:text-lg">
            We hit an unexpected issue while rendering this page. Try reloading this view or head
            back to our storefront.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E0E10] px-7 py-3.5 text-sm font-bold text-white transition-all hover:bg-black"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Try Again</span>
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center rounded-full border border-[#0E0E10]/20 bg-white/80 px-7 py-3.5 text-sm font-bold text-[#0E0E10] transition-colors hover:bg-white"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}

"use client";

import { useEffect, useState } from "react";

export type MotionTier = "full" | "lite" | "none";

/**
 * Adaptive motion capability hook (ADR-0012).
 * - "none": OS prefers-reduced-motion is enabled
 * - "lite": Touch / coarse pointer, narrow viewport, or Save-Data mode
 * - "full": Capable desktop browser without reduced motion
 */
export function useMotionTier(): MotionTier {
  const [tier, setTier] = useState<MotionTier>("lite");

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const computeTier = () => {
      if (reducedQuery.matches) {
        setTier("none");
        return;
      }

      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean };
        deviceMemory?: number;
      };
      const saveData = Boolean(nav.connection?.saveData);
      const lowMemory = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2;
      const isNarrow = window.innerWidth < 768;

      if (coarseQuery.matches || isNarrow || saveData || lowMemory) {
        setTier("lite");
        return;
      }
      setTier("full");
    };

    computeTier();
    reducedQuery.addEventListener("change", computeTier);
    coarseQuery.addEventListener("change", computeTier);
    window.addEventListener("resize", computeTier);

    return () => {
      reducedQuery.removeEventListener("change", computeTier);
      coarseQuery.removeEventListener("change", computeTier);
      window.removeEventListener("resize", computeTier);
    };
  }, []);

  return tier;
}

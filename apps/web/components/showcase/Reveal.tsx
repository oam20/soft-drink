"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useMotionTier } from "@/lib/use-motion-tier";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const tier = useMotionTier();

  if (tier === "none") {
    return <div className={className}>{children}</div>;
  }

  const yOffset = tier === "full" ? 24 : 10;

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: tier === "full" ? 0.55 : 0.3,
        delay: tier === "full" ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

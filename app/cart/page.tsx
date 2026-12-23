import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoCartClient } from "@/components/showcase/zuko/ZukoCartClient";

export const metadata: Metadata = {
  title: {
    absolute: "Shopping Bag — ZUKO",
  },
  description:
    "Review your ZUKO bottles and Duo Packs before heading to checkout.",
  openGraph: {
    title: "Shopping Bag — ZUKO",
    description: "Your ZUKO Shopping Bag.",
    type: "website",
  },
};

export default function CartPage() {
  return (
    <ShowcaseShell>
      <ZukoCartClient />
    </ShowcaseShell>
  );
}

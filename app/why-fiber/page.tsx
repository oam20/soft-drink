import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoWhyFiberPage } from "@/components/showcase/zuko/ZukoWhyFiberPage";

export const metadata: Metadata = {
  title: {
    absolute: "Why Fiber — ZUKO",
  },
  description:
    "Meet the refreshing side of fiber. Explore ZUKO ingredients, added dietary fiber benefits, and frequently asked questions.",
  openGraph: {
    title: "Why Fiber — ZUKO",
    description:
      "ZUKO brings together delicious flavours and added dietary fiber in tall transparent glass bottles.",
    type: "website",
  },
};

export default function WhyFiberPage() {
  return (
    <ShowcaseShell>
      <ZukoWhyFiberPage />
    </ShowcaseShell>
  );
}

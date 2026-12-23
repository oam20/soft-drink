import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoHomePage } from "@/components/showcase/zuko/ZukoHomePage";

export const metadata: Metadata = {
  title: {
    absolute: "ZUKO — Feel Good. Sip Happy.",
  },
  description:
    "Meet ZUKO — refreshing fiber drinks in Lemon & Ginger and Cranberry glass bottles.",
};

export default function HomePage() {
  return (
    <ShowcaseShell>
      <ZukoHomePage />
    </ShowcaseShell>
  );
}

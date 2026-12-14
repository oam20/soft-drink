import type { Metadata } from "next";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Scheduled Maintenance",
  description: `${brand.name} is performing brief scheduled maintenance to keep our cold-chain storefront running smoothly.`,
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <ShowcaseShell>
      <div className="mx-auto flex min-h-[65vh] max-w-[920px] items-center justify-center px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="w-full rounded-[32px] border border-white/65 bg-white/65 p-8 text-center shadow-sm backdrop-blur-2xl sm:p-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <Wrench className="h-3.5 w-3.5" />
            SCHEDULED MAINTENANCE
          </span>

          <h1 className="mt-6 text-[clamp(2.2rem,4.5vw,4rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E0E10]">
            Refreshing the taps. Back shortly.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#0E0E10]/75 sm:text-lg">
            {brand.fullName} is completing scheduled system upgrades. For urgent order queries, reach
            our support desk at{" "}
            <a href={`mailto:${brand.contact.email}`} className="font-bold underline">
              {brand.contact.email}
            </a>
            .
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              href="/contact"
              className="inline-flex min-h-[48px] items-center rounded-full bg-[#0E0E10] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-black"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}

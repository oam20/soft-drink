import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export function ZukoAuthHeader({
  badgeLabel = "Secure Sign In",
}: {
  badgeLabel?: string;
}) {
  return (
    <>
      <div className="bg-[#F4CE45] px-4 py-2 text-center text-[#292723]">
        <p className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.12em]">
          MEET YOUR NEW FAVOURITE FIBER DRINK.
        </p>
      </div>

      <header className="sticky top-0 z-40 border-b border-[#CBC6BD]/40 bg-[#FFF9EF]/90 backdrop-blur-md">
        <div className="mx-auto grid h-20 max-w-7xl grid-cols-3 items-center gap-4 px-5 lg:px-16">
          <Link
            href="/products"
            className="inline-flex items-center gap-1 justify-self-start font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:text-[#B93457]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>

          <Link href="/" className="justify-self-center" aria-label="ZUKO Home">
            <span className="select-none font-zuko-display text-[32px] font-bold leading-[38px] tracking-[-0.4px] text-[#292723]">
              ZUKO
            </span>
          </Link>

          <div className="inline-flex items-center gap-1 justify-self-end text-[#615E57]">
            <Lock className="h-4 w-4 text-[#292723]" aria-hidden="true" />
            <span className="hidden font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] sm:inline">
              {badgeLabel}
            </span>
          </div>
        </div>
      </header>
    </>
  );
}

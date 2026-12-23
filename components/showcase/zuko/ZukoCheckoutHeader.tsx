import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export function ZukoCheckoutHeader() {
  return (
    <>
      <div className="bg-[#F4CE45] px-4 py-2 text-center text-[#292723]">
        <p className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.12em]">
          MEET YOUR NEW FAVOURITE FIBER DRINK.
        </p>
      </div>

      <header className="border-b border-[#CBC6BD]/40 bg-[#FFF9EF]">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-16">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:text-[#B93457]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Bag</span>
          </Link>

          <Link href="/" aria-label="ZUKO Home">
            <span className="select-none font-zuko-display text-[32px] font-bold leading-[38px] tracking-[-0.4px] text-[#292723]">
              ZUKO
            </span>
          </Link>

          <div className="inline-flex items-center gap-1 text-[#615E57]">
            <Lock className="h-4 w-4 text-[#292723]" aria-hidden="true" />
            <span className="hidden font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] sm:inline">
              Secure Checkout
            </span>
          </div>
        </div>
      </header>
    </>
  );
}

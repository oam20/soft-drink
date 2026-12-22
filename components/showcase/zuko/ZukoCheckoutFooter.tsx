import Link from "next/link";

export function ZukoCheckoutFooter() {
  return (
    <footer className="bg-[#292723] py-8 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 sm:flex-row lg:px-16">
        <div className="flex items-center gap-4">
          <span className="font-zuko-display text-[24px] font-bold tracking-tighter text-white">
            ZUKO
          </span>
          <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#F4CE45]">
            FEEL GOOD. SIP HAPPY.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-6 font-zuko-body text-[14px] leading-[20px] text-white/75">
          <Link href="/contact" className="hover:text-[#F4CE45]">
            Shipping &amp; Returns
          </Link>
          <Link href="/legal/privacy" className="hover:text-[#F4CE45]">
            Privacy Policy
          </Link>
          <Link href="/legal/terms" className="hover:text-[#F4CE45]">
            Terms &amp; Conditions
          </Link>
          <span>© 2026 ZUKO</span>
        </div>
      </div>
    </footer>
  );
}

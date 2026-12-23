import { ChevronDown } from "lucide-react";

export interface ZukoFaqEntry {
  q: string;
  a: string;
}

export function ZukoFaqAccordion({ items }: { items: readonly ZukoFaqEntry[] }) {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="bg-[#FFF9EF] py-[72px] lg:py-24">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-5 lg:px-16">
        <h2
          id="faq-heading"
          className="text-center font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]"
        >
          CURIOUS ABOUT ZUKO?
        </h2>

        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <details
              key={item.q}
              className="zuko-faq-item group rounded-[24px] bg-[#FFFDF8] p-6 transition-colors duration-150 open:bg-[#EDE5D8]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <span className="font-zuko-display text-[20px] font-bold leading-[26px] tracking-[-0.1px] text-[#292723]">
                  {item.q}
                </span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-[#292723] transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="pt-4">
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  {item.a}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

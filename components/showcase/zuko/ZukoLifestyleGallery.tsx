import Image from "next/image";

export interface ZukoLifestyleItem {
  src: string;
  alt: string;
  caption: string;
  wide?: boolean;
}

export function ZukoLifestyleGallery({
  items,
}: {
  items: readonly ZukoLifestyleItem[];
}) {
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Everyday ZUKO moments"
      className="overflow-hidden bg-[#FFFDF8] py-[72px] lg:py-24"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
            MAKE ROOM FOR GOODNESS.
          </h2>
          <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57] text-balance">
            Scroll to explore ZUKO in everyday moments →
          </p>
        </div>

        <div
          tabIndex={0}
          aria-label="ZUKO lifestyle gallery"
          className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain pb-4"
        >
          {items.map((item) => (
            <figure
              key={item.caption}
              className={`flex shrink-0 snap-start flex-col gap-2 ${
                item.wide ? "w-80 lg:w-96" : "w-72 lg:w-80"
              }`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={item.wide ? 768 : 640}
                height={item.wide ? 576 : 853}
                className={`w-full rounded-[32px] object-cover ${
                  item.wide ? "aspect-[4/3]" : "aspect-[3/4]"
                }`}
              />
              <figcaption className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

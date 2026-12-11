"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { VideoCardItem, videoCards } from "@/config/showcase-data";
import { useMotionTier } from "@/lib/use-motion-tier";
import { Reveal } from "./Reveal";

function AmbientVideoCanvas({
  playing,
  type,
}: {
  playing: boolean;
  type: VideoCardItem["videoType"];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !playing) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const bubbles = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 2.5 + (i % 5) * 2.1,
      speed: 0.004 + (i % 4) * 0.002,
      drift: (i % 2 === 0 ? 1 : -1) * 0.0014,
    }));

    const palette =
      type === "citrus-pour"
        ? ["#FF7A2F", "#FFD166"]
        : type === "botanical-craft"
          ? ["#E61E2A", "#FB7185"]
          : ["#10B981", "#6EE7B7"];

    let t = 0;
    const render = () => {
      t += 0.035;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, `${palette[0]}66`);
      grad.addColorStop(1, `${palette[1]}33`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const b of bubbles) {
        b.y -= b.speed;
        b.x += Math.sin(t + b.y * 6) * b.drift;
        if (b.y < -0.05) b.y = 1.05;
        ctx.beginPath();
        ctx.arc(b.x * w, b.y * h, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      for (let x = 0; x <= w; x += 18) {
        const y = h * 0.62 + Math.sin(x * 0.022 + t * 2.6) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      ctx.fill();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [playing, type]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={500}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
        playing ? "opacity-95" : "opacity-0"
      }`}
    />
  );
}

function VideoCard({ card }: { card: VideoCardItem }) {
  const tier = useMotionTier();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inViewportRange, setInViewportRange] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setInViewportRange(true);
        } else {
          setIsPlaying(false);
        }
      },
      { rootMargin: "100% 0px 100% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canPlayDesktopHover = tier === "full";

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-pressed={isPlaying}
      aria-label={`${card.title} — ${canPlayDesktopHover ? "hover" : "tap"} to toggle motion preview`}
      onClick={() => {
        if (tier !== "none" && inViewportRange) setIsPlaying((p) => !p);
      }}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && tier !== "none" && inViewportRange) {
          e.preventDefault();
          setIsPlaying((p) => !p);
        }
      }}
      onMouseEnter={() => {
        if (canPlayDesktopHover && inViewportRange) setIsPlaying(true);
      }}
      onMouseLeave={() => {
        if (canPlayDesktopHover) setIsPlaying(false);
      }}
      className="group relative cursor-pointer overflow-hidden rounded-[28px] border border-white/40 bg-zinc-950 text-white shadow-xl"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        <Image
          src={card.posterImage}
          alt={card.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className={`object-cover transition-transform duration-700 ${
            isPlaying && tier !== "none" ? "scale-110" : "scale-100"
          }`}
        />

        {inViewportRange && tier !== "none" && (
          <AmbientVideoCanvas playing={isPlaying} type={card.videoType} />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15"
        />

        <div className="absolute inset-x-4 top-4 flex items-center justify-start">
          <span
            className="rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm"
            style={{ backgroundColor: card.accentHex }}
          >
            {card.pillar}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6">
          <h3 className="text-2xl font-black leading-tight text-white">
            {card.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-200">
            {card.caption}
          </p>
        </div>
      </div>
    </div>
  );
}

export function VideoCardsSection() {
  return (
    <section
      id="vision"
      aria-labelledby="vision-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0E0E10]/65">
            SENSORY MOTION
          </p>
          <h2
            id="vision-heading"
            className="mt-3 font-semibold leading-[1.1] tracking-[-0.03em] text-[#0E0E10] text-[clamp(1.9rem,6vw,4.35rem)] lg:leading-[1.08]"
          >
            Feel the effervescence in motion.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {videoCards.map((card, idx) => (
            <Reveal key={card.id} delay={idx * 0.08}>
              <VideoCard card={card} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { ShowcaseShell } from "./ShowcaseShell";

interface PhasePreviewPageProps {
  phaseLabel: string;
  title: string;
  description: string;
  plannedFeatures: string[];
}

export function PhasePreviewPage({
  phaseLabel,
  title,
  description,
  plannedFeatures,
}: PhasePreviewPageProps) {
  return (
    <ShowcaseShell>
      <section className="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-32 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--brand-border)] px-4 text-xs font-bold uppercase tracking-wider text-[var(--brand-ink)] hover:bg-[var(--brand-surface-alt)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Showcase</span>
        </Link>

        <div className="mt-8 rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface-alt)] p-8 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
            <Layers className="h-3.5 w-3.5" />
            <span>{phaseLabel}</span>
          </span>

          <h1 className="mt-5 text-3xl font-black tracking-tight text-[var(--brand-ink)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--brand-ink-muted)]">
            {description}
          </p>

          <div className="mt-8 rounded-2xl border border-[var(--brand-border)] bg-white p-6">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--brand-ink)]">
              Planned Scope in This Module
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--brand-ink-muted)]">
              {plannedFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--brand-primary)]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </ShowcaseShell>
  );
}

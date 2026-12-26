import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { typeset } from "@/lib/i18n/typeset";
import { container } from "./styles";

const TONES = {
  cream: "bg-cream",
  sand: "bg-sand",
  white: "bg-white",
  coral: "bg-coral-50",
  yellow: "bg-yellow",
  navy: "on-navy bg-navy text-white",
} as const;
export type Tone = keyof typeof TONES;

/** Section title with an optional emoji, a small coloured label above and a "see all" link. */
export function SectionHead({ id, emoji, eyebrow, title, lead, more, dark = false, level = 2 }: {
  id?: string;
  emoji?: string;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  more?: { href: string; label: string };
  dark?: boolean;
  level?: 1 | 2;
}) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="max-w-3xl">
        {eyebrow && <p className={`text-sm font-extrabold uppercase tracking-widest ${dark ? "text-coral" : "text-coral-700"}`}>{eyebrow}</p>}
        <H id={id ? `${id}-title` : undefined} className={`${eyebrow ? "mt-2" : ""} ${level === 1 ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl sm:text-4xl"}`}>
          {emoji && <span aria-hidden="true" className="mr-2 inline-block">{emoji}</span>}
          {typeset(title)}
        </H>
        {lead && <div className={`mt-3 text-lg ${dark ? "text-white/80" : "text-navy-300"}`}>{typeof lead === "string" ? typeset(lead) : lead}</div>}
      </div>
      {more && (
        <Link href={more.href} className="inline-flex shrink-0 items-center gap-1 font-bold underline underline-offset-4 hover:no-underline">
          {more.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/** A full-width page section with a consistent heading. */
export function Section({ id, tone = "cream", emoji, eyebrow, title, lead, more, children, className = "" }: {
  id?: string;
  tone?: Tone;
  emoji?: string;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  more?: { href: string; label: string };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={`${TONES[tone]} scroll-mt-20 py-14 sm:py-20 ${className}`}>
      <div className={container}>
        <SectionHead id={id} emoji={emoji} eyebrow={eyebrow} title={title} lead={lead} more={more} dark={tone === "navy"} />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

const BUBBLES = { yellow: "bg-yellow-100", coral: "bg-coral-100", navy: "bg-navy-50", white: "bg-white" } as const;

/** An emoji in a soft coloured circle: the site's icons. */
export function EmojiBubble({ emoji, tone = "yellow", size = "md" }: { emoji: string; tone?: keyof typeof BUBBLES; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-14 w-14 text-3xl" : size === "sm" ? "h-9 w-9 text-lg" : "h-11 w-11 text-2xl";
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${box} ${BUBBLES[tone]}`}>
      {emoji}
    </span>
  );
}

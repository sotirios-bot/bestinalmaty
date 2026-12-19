import type { CSSProperties } from "react";

/**
 * PLACEHOLDER Pin Bold mark (map pin + microphone). Swap the paths for the
 * supplied artwork; colours come from props so it works on every surface.
 */
export function BrandMark({
  className,
  style,
  pinFill = "var(--color-yellow)",
  ink = "var(--color-navy)",
}: {
  className?: string;
  style?: CSSProperties;
  pinFill?: string;
  ink?: string;
}) {
  return (
    <svg viewBox="0 0 64 80" className={className} style={style} aria-hidden="true" focusable="false">
      <path
        d="M32 2C16.5 2 4 14.5 4 30c0 20 28 48 28 48s28-28 28-48C60 14.5 47.5 2 32 2Z"
        fill={pinFill}
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <g fill={ink} stroke={ink}>
        <rect x="26" y="13" width="12" height="20" rx="6" />
        <path d="M20 27a12 12 0 0 0 24 0M32 39v6M26 45h12" fill="none" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

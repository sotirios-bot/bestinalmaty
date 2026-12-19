import { Fragment } from "react";

/** Renders **bold** markers as <strong>; everything else stays plain text. */
export function Emphasis({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-extrabold">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

/** Plain text for JSON-LD and meta tags. */
export const stripEmphasis = (text: string) => text.replace(/\*\*/g, "");

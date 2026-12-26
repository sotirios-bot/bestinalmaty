import Image from "next/image";
import type { Photo as PhotoData } from "@/content/types";

// The credit chip in the photo's corner.
// CC0 and public-domain photos need no credit, so they show none.
const NO_CREDIT = /^(CC0|Public domain)/i;
const chip = "absolute bottom-1.5 right-1.5 max-w-[85%] truncate rounded-full bg-navy/60 px-2 py-0.5 text-[10px] font-medium leading-tight text-white/90";

/**
 * A photo with its credit (Wikimedia Commons licences ask for one). Without a
 * photo yet, a warm gradient with the emoji stands in. Inside a link, pass
 * credit="text": the credit shows as plain text (a link can't hold a link).
 */
export function Photo({ photo, alt, emoji, sizes, priority = false, className = "", credit = true }: {
  photo?: PhotoData;
  alt: string;
  emoji?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  credit?: boolean | "text";
}) {
  const shown = photo && !NO_CREDIT.test(photo.license) ? credit : false;
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-yellow-100 via-coral-100 to-coral ${className}`}>
      {photo ? (
        <>
          <Image src={photo.src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
          {shown === "text" ? (
            <span className={chip}>
              📷 {photo.credit}, {photo.license}
            </span>
          ) : (
            shown && (
              <a href={photo.source} target="_blank" rel="noopener" className={`${chip} hover:bg-navy/80`}>
                📷 {photo.credit}, {photo.license}
              </a>
            )
          )}
        </>
      ) : (
        emoji && (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-6xl opacity-80">
            {emoji}
          </span>
        )
      )}
    </div>
  );
}

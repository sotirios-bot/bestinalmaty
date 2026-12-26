import Image from "next/image";
import type { Photo as PhotoData } from "@/content/types";

/**
 * A photo with its credit (Wikimedia Commons licences ask for one). Without a
 * photo yet, a warm gradient with the emoji stands in.
 */
export function Photo({ photo, alt, emoji, sizes, priority = false, className = "", credit = true }: {
  photo?: PhotoData;
  alt: string;
  emoji?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  credit?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-yellow-100 via-coral-100 to-coral ${className}`}>
      {photo ? (
        <>
          <Image src={photo.src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
          {credit && (
            <a
              href={photo.source}
              target="_blank"
              rel="noopener"
              className="absolute bottom-1.5 right-1.5 max-w-[85%] truncate rounded-full bg-navy/60 px-2 py-0.5 text-[10px] font-medium leading-tight text-white/90 hover:bg-navy/80"
            >
              📷 {photo.credit}, {photo.license}
            </a>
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

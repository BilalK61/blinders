import Image from "next/image";
import { company } from "@/lib/site";

/**
 * Blinders wordmark with "Schoonmaakdiensten B.V." set as real text underneath
 * (in the image it is too small to read at header size), between two gold rules.
 * The subtitle always spans the width of the wordmark.
 */
export function Logo({
  variant = "dark",
  className = "h-10",
  textClassName = "text-[9px]",
  preload = false,
}: {
  /** dark: navy, for light backgrounds. light: white, for navy backgrounds. */
  variant?: "dark" | "light";
  /** Height of the wordmark, e.g. "h-10 sm:h-12". */
  className?: string;
  /** Size of the subtitle text. */
  textClassName?: string;
  preload?: boolean;
}) {
  return (
    <span className="inline-flex flex-col">
      <Image
        src={variant === "dark" ? "/brand/wordmark.png" : "/brand/wordmark-light.png"}
        alt={company.name}
        width={1400}
        height={343}
        preload={preload}
        className={`w-auto max-w-none shrink-0 self-start ${className}`}
      />
      <span
        aria-hidden="true"
        className={`mt-1 flex w-0 min-w-full items-center gap-1 whitespace-nowrap font-medium uppercase leading-none tracking-[0.05em] ${textClassName} ${
          variant === "dark" ? "text-navy" : "text-white"
        }`}
      >
        <span className="h-0.5 min-w-2 flex-1 rounded-full bg-gold-light" />
        Schoonmaakdiensten B.V.
        <span className="h-0.5 min-w-2 flex-1 rounded-full bg-gold-light" />
      </span>
    </span>
  );
}

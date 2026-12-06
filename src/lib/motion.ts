import type { CSSProperties } from "react";

/** Position in a staggered animation: sets --i, read by .enter and [data-reveal]. */
export const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

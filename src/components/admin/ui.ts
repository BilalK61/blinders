/**
 * Shared class names for the admin panel, after lms-design-system/DESIGN.md.
 * Colours are the `a-*` tokens from src/app/admin-tokens.css.
 */

const base =
  "inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,border-color,color,translate,box-shadow,scale] duration-150 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50";

/** Primary: accent background. */
export const button = `${base} min-h-11 rounded-a bg-a-accent px-5 text-[15px] text-a-on-accent hover:-translate-y-px hover:bg-a-accent-hover hover:shadow-a-sm disabled:cursor-wait`;
/** Secondary: card background, strong border; accent border on hover. */
export const buttonQuiet = `${base} min-h-11 rounded-a border border-a-border-strong bg-a-card px-4 text-sm text-a-ink hover:border-a-accent`;
/** Destructive. */
export const buttonDanger = `${base} min-h-11 rounded-a border border-a-border-strong bg-a-card px-4 text-sm text-a-danger hover:border-a-danger hover:bg-a-danger-soft`;
/** Small round buttons in table rows. */
export const buttonSmall = `${base} min-h-10 rounded-full border border-a-border-strong bg-a-card px-3.5 text-sm text-a-ink hover:border-a-accent`;
export const iconButton = `${base} size-10 rounded-full border border-a-border-strong bg-a-card text-a-ink hover:border-a-accent`;
export const iconButtonDanger = `${base} size-10 rounded-full border border-a-border-strong bg-a-card text-a-danger hover:border-a-danger hover:bg-a-danger-soft`;

export const input =
  "mt-1.5 block min-h-11 w-full rounded-a border border-a-border-strong bg-a-card px-3.5 text-base text-a-ink placeholder:text-a-muted/70 transition-colors hover:border-a-accent focus:border-a-accent";
export const label = "text-sm font-semibold text-a-ink";
export const hint = "mt-1.5 text-sm text-a-muted";

export const card = "rounded-a-card border border-a-border bg-a-card shadow-a-sm";
export const cardPad = "p-4 sm:p-5";
export const cardTitle = "flex items-center gap-2 text-base font-bold text-a-ink";

export const link = "font-semibold text-a-accent transition-colors hover:text-a-accent-hover";

/** Badge: 14px corners, not a pill. */
export const badge = "inline-flex items-center gap-1.5 rounded-a px-2 py-0.5 text-xs font-semibold";
export const badgeAccent = `${badge} bg-a-accent-soft text-a-accent`;
export const badgeMuted = `${badge} bg-a-bg text-a-muted`;

export const alertSuccess = "rounded-a bg-a-success-soft px-4 py-3 text-sm font-semibold text-a-success";
export const alertError = "rounded-a bg-a-danger-soft px-4 py-3 text-sm font-semibold text-a-danger";

/** Table pieces. */
export const th = "whitespace-nowrap bg-a-bg px-4 py-3 text-left text-xs font-semibold text-a-muted";
export const td = "px-4 py-3.5 align-top text-sm";
export const tr = "border-t border-a-border transition-colors hover:bg-a-bg";

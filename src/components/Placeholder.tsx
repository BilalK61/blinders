type Props = { children: React.ReactNode; onDark?: boolean };

/** Visible marker for facts we don't have yet. Remove once filled in. */
export function Placeholder({ children, onDark = false }: Props) {
  return (
    <span
      className={`rounded-sm border border-dashed px-1.5 py-0.5 font-mono text-[0.85em] ${
        onDark ? "border-amber-300/70 text-amber-200" : "border-amber-600 bg-amber-50 text-amber-900"
      }`}
    >
      [{children}]
    </span>
  );
}

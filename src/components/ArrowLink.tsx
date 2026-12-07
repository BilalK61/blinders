import Link from "next/link";
import { Icon } from "@/components/Icon";

type Props = {
  href: string;
  children: React.ReactNode;
  /** "light" for light backgrounds, "dark" for navy bands and photos, "gold" for the gold panel. */
  tone?: "light" | "dark" | "gold";
  className?: string;
};

const tones = {
  light: { text: "text-navy", circle: "bg-navy text-gold-light group-hover:bg-primary-hover" },
  dark: { text: "text-white", circle: "bg-gold text-navy-deep group-hover:bg-gold-light" },
  gold: { text: "text-navy-deep", circle: "bg-navy-deep text-gold-light group-hover:bg-primary-hover" },
};

/** Text link with a round arrow button after it. See DESIGN.md, Components. */
export function ArrowLink({ href, children, tone = "light", className = "" }: Props) {
  const t = tones[tone];
  return (
    <Link href={href} className={`group inline-flex items-center gap-3 font-semibold ${t.text} ${className}`}>
      <span className="underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors duration-300 group-hover:decoration-current">
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,translate] duration-300 ease-out group-hover:translate-x-1 ${t.circle}`}
      >
        <Icon name="arrow" className="size-5" />
      </span>
    </Link>
  );
}

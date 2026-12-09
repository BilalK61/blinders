"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { homePath, switchLanguagePath, type Locale } from "@/lib/i18n";

type Props = {
  lang: Locale;
  /** Service slugs per language, to link to the same service page. */
  slugs: Record<Locale, string>[];
  label: string;
  /** Accessible name, e.g. "View this page in Dutch". */
  title: string;
  className?: string;
  onClick?: () => void;
};

/** Link to the current page in the other language. */
export function LanguageSwitch(props: Props) {
  const other: Locale = props.lang === "nl" ? "en" : "nl";
  return (
    // usePathname needs a Suspense boundary; until then it links to the other homepage.
    <Suspense fallback={<SwitchLink {...props} href={homePath(other)} other={other} />}>
      <CurrentPageSwitch {...props} other={other} />
    </Suspense>
  );
}

function CurrentPageSwitch(props: Props & { other: Locale }) {
  const pathname = usePathname();
  return <SwitchLink {...props} href={switchLanguagePath(pathname, props.slugs)} />;
}

function SwitchLink({ href, other, label, title, className, onClick }: Props & { href: string; other: Locale }) {
  return (
    <Link href={href} hrefLang={other} lang={other} title={title} onClick={onClick} className={className}>
      {label}
    </Link>
  );
}

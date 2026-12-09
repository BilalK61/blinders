import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { ServiceOption } from "@/components/FormParts";
import { Icon } from "@/components/Icon";
import { QuoteForm } from "@/components/QuoteForm";
import { defaultDienstRows, getSiteContent, toService } from "@/lib/content";
import { fill, getDictionary } from "@/lib/dictionaries";
import { alternates, homePath, isLocale, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { stagger } from "@/lib/motion";
import { sectionHref } from "@/lib/nav";
import { company, legacyServiceSlugs, servicePath, telHref } from "@/lib/site";

/**
 * The whole page depends on the slug, so there is no shared shell to prefetch
 * across service links; each page is prerendered on its own instead.
 */
export const instant = false;

const container = "mx-auto max-w-7xl px-5 sm:px-8";
const h2 = "font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl";

/** Prerender a page per visible service; services added later render on first visit. */
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const lang: Locale = isLocale(params.lang) ? params.lang : "nl";
  const { services } = await getSiteContent(lang);
  const list = services.length ? services : defaultDienstRows.map((r) => toService(r, lang));
  return list.map((s) => ({ slug: s.slugs[lang] }));
}

async function findService(lang: Locale, slug: string) {
  const content = await getSiteContent(lang);
  return { ...content, service: content.services.find((s) => s.slugs[lang] === slug) };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/diensten/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  const { contact, service } = await findService(lang, slug);
  if (!service) return {};
  const where = contact.region ? ` in ${contact.region}` : "";
  const title = service.seoTitle ?? `${service.title}${where} — ${company.name}`;
  const description =
    service.seoDescription ?? `${service.text} ${fill(t.service.metaSuffix, { company: company.shortName })}`;
  return {
    title,
    description,
    alternates: alternates(lang, { nl: `/diensten/${service.slugs.nl}`, en: `/diensten/${service.slugs.en}` }),
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      siteName: company.name,
      title: `${service.title} — ${company.name}`,
      description: service.text,
      url: servicePath(lang, service),
      images: [{ url: service.photo.src, alt: service.photo.alt }],
    },
  };
}

export default async function ServicePage({ params }: PageProps<"/[lang]/diensten/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const { contact, services, service } = await findService(lang, slug);
  if (!service) {
    // An old service URL: go to the category it belongs to now.
    const target = services.find((s) => s.id === legacyServiceSlugs[slug]);
    if (target) permanentRedirect(servicePath(lang, target));
    notFound();
  }

  const others = services.filter((s) => s.id !== service.id);
  const paragraphs = service.description?.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) ?? [];
  const serviceOptions: ServiceOption[] = services.map((s) => ({ value: s.formValue, label: s.title }));

  return (
    <>
      {/* --------------------------------------------------------- intro */}
      <section className="bg-navy-deep" aria-labelledby="dienst-title">
        <div className={`${container} grid items-center gap-10 py-12 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-16`}>
          <div>
            <nav aria-label={t.common.breadcrumb} className="enter text-sm text-on-dark-muted">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href={homePath(lang)} className="hover:text-white">
                    {t.common.home}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={sectionHref(lang, "diensten")} className="hover:text-white">
                    {t.nav.services}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">
                  {service.title}
                </li>
              </ol>
            </nav>
            <h1
              id="dienst-title"
              style={stagger(1)}
              className="enter mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl"
            >
              {service.title}
            </h1>
            <p style={stagger(2)} className="enter mt-6 max-w-xl text-lg leading-8 text-on-dark-muted">
              {service.text}
            </p>
            <div style={stagger(3)} className="enter mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#offerte"
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-gold px-6 py-3.5 font-semibold text-navy-deep transition-colors hover:bg-gold-light"
              >
                {t.common.requestQuote}
                <Icon name="arrow" className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              {contact.phone && (
                <a
                  href={telHref(contact.phone)}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-white/30 px-6 py-3.5 font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
                >
                  <Icon name="phone" className="size-5" />
                  {contact.phone}
                </a>
              )}
            </div>
          </div>
          <div className="enter-side relative aspect-[3/2] overflow-hidden rounded-leaf bg-navy">
            <Image
              src={service.photo.src}
              alt={service.photo.alt}
              fill
              preload
              sizes="(min-width: 1024px) 560px, 100vw"
              className="hero-photo object-cover"
            />
          </div>
        </div>
      </section>

      {/* ----------------------------------------------- tasks and text */}
      {(service.points.length > 0 || paragraphs.length > 0) && (
        <section className="py-16 md:py-20" aria-labelledby="wat-title">
          <div className={`${container} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
            <h2 id="wat-title" data-reveal className={h2}>
              {t.service.tasks}
            </h2>
            <div>
              {service.points.length > 0 && (
                <ul className="divide-y divide-line border-y border-line">
                  {service.points.map((point, i) => (
                    <li key={point} data-reveal style={stagger(i + 1)} className="flex items-center gap-4 py-4 text-lg">
                      <Icon name="check" className="size-5 shrink-0 text-gold-text" />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              {paragraphs.map((p, i) => (
                <p key={i} data-reveal className="mt-6 max-w-2xl leading-7 text-ink">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------ benefits */}
      {service.benefits.length > 0 && (
        <section className="bg-navy-deep py-16 md:py-20" aria-labelledby="voordelen-title">
          <div className={container}>
            <h2 id="voordelen-title" data-reveal className={`${h2} text-white`}>
              {t.service.benefits}
            </h2>
            <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {service.benefits.map((benefit, i) => (
                <li key={benefit} className="relative pt-5">
                  <span
                    aria-hidden="true"
                    data-reveal="draw"
                    style={stagger(i * 3)}
                    className="absolute inset-x-0 top-0 h-0.5 bg-gold"
                  />
                  <p data-reveal style={stagger(i * 3 + 2)} className="text-lg font-semibold leading-7 text-white">
                    {benefit}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* --------------------------------------------------------- quote */}
      <section id="offerte" className="scroll-mt-24 bg-mist py-16 md:py-20" aria-labelledby="offerte-title">
        <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr]`}>
          <div>
            <h2 id="offerte-title" data-reveal className={h2}>
              {t.contact.title}
            </h2>
            <p data-reveal style={stagger(1)} className="mt-4 max-w-md leading-7 text-muted">
              {t.contact.text}
            </p>
          </div>
          <div data-reveal style={stagger(1)} className="rounded-leaf border border-line bg-paper p-6 sm:p-8">
            <QuoteForm
              lang={lang}
              contact={contact}
              serviceOptions={serviceOptions}
              defaultService={service.formValue}
              privacyHref={localePath(lang, "/privacy")}
              t={t.form}
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- other services */}
      {others.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="andere-title">
          <div className={container}>
            <h2 id="andere-title" data-reveal className={h2}>
              {t.service.others}
            </h2>
            <ul className="mt-8 border-t border-line">
              {others.map((s, i) => (
                <li key={s.id} data-reveal style={stagger(i)} className="border-b border-line">
                  <Link
                    href={servicePath(lang, s)}
                    className="group flex items-center justify-between gap-6 py-5 font-display text-xl font-bold tracking-tight text-muted transition-colors hover:text-ink"
                  >
                    <span className="transition-transform duration-300 group-hover:translate-x-1">{s.title}</span>
                    <Icon
                      name="arrow"
                      className="size-5 shrink-0 opacity-40 transition duration-300 group-hover:translate-x-1 group-hover:text-gold-text group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { QuoteForm } from "@/components/QuoteForm";
import { getSiteContent } from "@/lib/content";
import { stagger } from "@/lib/motion";
import { company, defaultServices, servicePath, telHref } from "@/lib/site";

const container = "mx-auto max-w-7xl px-5 sm:px-8";
const h2 = "font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl";

/** Prerender a page per visible service; services added later render on first visit. */
export async function generateStaticParams() {
  const { services } = await getSiteContent();
  const list = services.length ? services : defaultServices;
  return list.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/diensten/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { contact, services } = await getSiteContent();
  const service = services.find((s) => s.id === slug);
  if (!service) return {};
  const where = contact.region ? ` in ${contact.region}` : "";
  return {
    title: `${service.title}${where} — ${company.name}`,
    description: `${service.text} Vraag vrijblijvend een offerte aan bij ${company.shortName}.`,
    alternates: { canonical: servicePath(service.id) },
    openGraph: {
      type: "website",
      locale: "nl_NL",
      siteName: company.name,
      title: `${service.title} — ${company.name}`,
      description: service.text,
      url: servicePath(service.id),
      images: [{ url: service.photo.src, alt: service.photo.alt }],
    },
  };
}

export default async function ServicePage({ params }: PageProps<"/diensten/[slug]">) {
  const { slug } = await params;
  const { contact, services } = await getSiteContent();
  const service = services.find((s) => s.id === slug);
  if (!service) notFound();

  const others = services.filter((s) => s.id !== service.id);
  const paragraphs = service.description?.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) ?? [];

  return (
    <>
      {/* --------------------------------------------------------- intro */}
      <section className="bg-navy-deep" aria-labelledby="dienst-title">
        <div className={`${container} grid items-center gap-10 py-12 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-16`}>
          <div>
            <nav aria-label="Kruimelpad" className="enter text-sm text-on-dark-muted">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-white">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/#diensten" className="hover:text-white">
                    Diensten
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
                Offerte aanvragen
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
          <div className="enter-side relative aspect-[3/2] overflow-hidden rounded-lg bg-navy">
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

      {/* ------------------------------------------------------- details */}
      {(service.points.length > 0 || paragraphs.length > 0) && (
        <section className="py-16 md:py-20" aria-labelledby="wat-title">
          <div className={`${container} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
            <h2 id="wat-title" data-reveal className={h2}>
              Wat we doen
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

      {/* --------------------------------------------------------- quote */}
      <section id="offerte" className="scroll-mt-24 bg-mist py-16 md:py-20" aria-labelledby="offerte-title">
        <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr]`}>
          <div>
            <h2 id="offerte-title" data-reveal className={h2}>
              Offerte aanvragen
            </h2>
            <p data-reveal style={stagger(1)} className="mt-4 max-w-md leading-7 text-muted">
              Vertel ons wat er schoongemaakt moet worden. We nemen contact met u op en sturen een vrijblijvende
              offerte. Blinders werkt alleen zakelijk, niet voor particulieren.
            </p>
          </div>
          <div data-reveal style={stagger(1)} className="rounded-lg border border-line bg-paper p-6 sm:p-8">
            <QuoteForm
              contact={contact}
              serviceOptions={services.map((s) => s.title)}
              defaultService={service.title}
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- other services */}
      {others.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="andere-title">
          <div className={container}>
            <h2 id="andere-title" data-reveal className={h2}>
              Andere diensten
            </h2>
            <ul className="mt-8 border-t border-line">
              {others.map((s, i) => (
                <li key={s.id} data-reveal style={stagger(i)} className="border-b border-line">
                  <Link
                    href={servicePath(s.id)}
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

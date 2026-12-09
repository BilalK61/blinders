import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/ArrowLink";
import { CallbackForm } from "@/components/CallbackForm";
import type { ServiceOption } from "@/components/FormParts";
import { Icon } from "@/components/Icon";
import { Placeholder } from "@/components/Placeholder";
import { QuoteForm } from "@/components/QuoteForm";
import { SectorSlider } from "@/components/SectorSlider";
import { ServiceList } from "@/components/ServiceList";
import { getSiteContent } from "@/lib/content";
import { fill, getDictionary, type Dictionary } from "@/lib/dictionaries";
import { alternates, homePath, isLocale, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { stagger } from "@/lib/motion";
import { company, heroPhoto, sectorPhotos, servicePath, telHref, type Contact, type Service } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    alternates: alternates(lang, "/"),
    openGraph: { type: "website", locale: ogLocale[lang], siteName: company.name, url: homePath(lang) },
  };
}

const container = "mx-auto max-w-7xl px-5 sm:px-8";
const h2 = "font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl";

/** What every section gets: language, texts and contact details. */
type Ctx = { lang: Locale; t: Dictionary; contact: Contact };

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const { contact, services } = await getSiteContent(lang);
  const ctx: Ctx = { lang, t, contact };
  const serviceOptions: ServiceOption[] = services.map((s) => ({ value: s.formValue, label: s.title }));
  return (
    <>
      <Hero {...ctx} serviceOptions={serviceOptions} />
      <About {...ctx} />
      <Sectors {...ctx} />
      <Services {...ctx} services={services} />
      <Banner {...ctx} />
      <Process {...ctx} />
      <ContactSection {...ctx} serviceOptions={serviceOptions} />
    </>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({ lang, t, contact, serviceOptions }: Ctx & { serviceOptions: ServiceOption[] }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep" aria-labelledby="hero-title">
      <Image
        src={heroPhoto.src}
        alt=""
        fill
        preload
        sizes="100vw"
        className="hero-photo -z-10 object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-navy-deep/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy-deep lg:via-navy-deep/75 lg:to-navy-deep/25"
      />
      <div
        className={`${container} grid items-center gap-10 pt-14 pb-24 sm:pt-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:pt-20 lg:pb-32`}
      >
        <div>
          <h1 id="hero-title" className="font-display font-bold tracking-tight text-white">
            <span
              style={stagger(0)}
              className="enter block text-sm font-semibold uppercase tracking-[0.14em] text-gold-light sm:text-base"
            >
              {t.hero.eyebrow}
            </span>
            {t.hero.words.map((word, i) => (
              <span
                key={word}
                style={stagger(i + 1)}
                className={`enter block text-6xl leading-[0.95] sm:text-7xl lg:text-8xl ${i === 0 ? "mt-5" : "mt-1"}`}
              >
                {word}
              </span>
            ))}
          </h1>
          <div style={stagger(4)} className="enter mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#contact"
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

        <div className="enter-side rounded-leaf bg-paper p-6 shadow-card sm:p-7">
          <h2 className="font-display text-xl font-bold text-ink">{t.hero.callbackTitle}</h2>
          <p className="mt-1 text-[15px] text-muted">{t.hero.callbackText}</p>
          <div className="mt-5">
            <CallbackForm
              contact={contact}
              serviceOptions={serviceOptions}
              privacyHref={localePath(lang, "/privacy")}
              t={t.form}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------- gold panel overlapping the hero */

function IntroPanel({ t }: { t: Dictionary }) {
  return (
    <div className={`${container} relative z-10 -mt-14 sm:-mt-16`}>
      <div
        style={stagger(5)}
        className="enter rounded-leaf bg-gold p-6 text-navy-deep shadow-card sm:p-8 lg:w-[62%] lg:p-10"
      >
        <p className="text-lg leading-8">{t.intro.text}</p>
        <ArrowLink href="#diensten" tone="gold" className="mt-6">
          {t.intro.cta}
        </ArrowLink>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- about */

function About({ t, contact }: Ctx) {
  const facts = [
    { label: t.about.forWhom, value: t.about.forWhomValue },
    { label: t.about.region, value: contact.region },
  ].filter((f) => f.value);

  return (
    <section id="over-ons" className="flow-root scroll-mt-24 bg-mist pb-16 md:pb-20" aria-labelledby="over-ons-title">
      {/* flow-root keeps the panel's negative margin from pulling the section up */}
      <IntroPanel t={t} />
      <div className={`${container} mt-14 grid gap-10 md:mt-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16`}>
        <div>
          <h2 id="over-ons-title" data-reveal className={h2}>
            {t.about.title}
          </h2>
          <p data-reveal style={stagger(1)} className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            {fill(t.about.lead, {
              fromRegion: contact.region ? fill(t.about.fromRegion, { region: contact.region }) : "",
            })}
          </p>
          <p data-reveal style={stagger(2)} className="mt-4 max-w-2xl leading-7 text-muted">
            {t.about.text}
          </p>
          <p data-reveal style={stagger(3)} className="mt-6 max-w-2xl rounded-md border-2 border-dashed border-amber-600 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
            {t.about.placeholder}
          </p>
        </div>
        <dl className="self-start divide-y divide-line border-y border-line">
          {facts.map((f, i) => (
            <div key={f.label} data-reveal style={stagger(i + 1)} className="flex justify-between gap-6 py-4">
              <dt className="text-muted">{f.label}</dt>
              <dd className="text-right font-semibold text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- sectors */

function Sectors({ t }: Ctx) {
  const sectors = t.sectors.list.map((s, i) => ({ title: s.title, photo: { src: sectorPhotos[i], alt: s.alt } }));
  return (
    <section className="overflow-hidden bg-navy-deep py-16 md:py-20" aria-labelledby="sectoren-title">
      <div className={container}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 id="sectoren-title" data-reveal className={`${h2} text-white`}>
              {t.sectors.title}
            </h2>
            <p data-reveal style={stagger(1)} className="mt-4 leading-7 text-on-dark-muted">
              {t.sectors.text}
            </p>
          </div>
          <div data-reveal style={stagger(2)}>
            <ArrowLink href="#contact" tone="dark">
              {t.common.askForQuote}
            </ArrowLink>
          </div>
        </div>
        <div className="mt-10">
          <SectorSlider
            sectors={sectors}
            texts={{ label: t.sectors.label, previous: t.sectors.previous, next: t.sectors.next }}
          />
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- banner */

function Banner({ t }: Ctx) {
  return (
    <section className="pb-16 md:pb-20" aria-labelledby="banner-title">
      <div className={container}>
        <div data-reveal className="relative isolate overflow-hidden rounded-leaf bg-navy-deep">
          <Image src="/photos/glas.jpg" alt="" fill sizes="(min-width: 1280px) 1216px, 100vw" className="-z-10 object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-navy-deep/80 md:bg-transparent md:bg-gradient-to-r md:from-navy-deep md:via-navy-deep/80 md:to-navy-deep/10"
          />
          <div className="max-w-xl px-6 py-14 sm:px-10 md:py-20 lg:px-14 lg:py-24">
            <h2 id="banner-title" className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {t.banner.title}
            </h2>
            <p className="mt-5 text-lg leading-8 text-on-dark-muted">{t.banner.text}</p>
            <ArrowLink href="#contact" tone="dark" className="mt-8">
              {t.common.askForQuote}
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- services */

function Services({ lang, t, services }: Ctx & { services: Service[] }) {
  return (
    <section id="diensten" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="diensten-title">
      <div className={container}>
        <h2 id="diensten-title" data-reveal className={h2}>
          {t.services.title}
        </h2>

        <ServiceList
          services={services.map((s) => ({
            id: s.id,
            href: servicePath(lang, s),
            title: s.title,
            text: s.text,
            photo: s.photo,
          }))}
          texts={{ moreAbout: t.common.moreAbout, askForQuote: t.common.askForQuote }}
        />

        <p data-reveal className="mt-10 max-w-2xl leading-7 text-muted">
          {t.services.notListed}{" "}
          <a href="#contact" className="font-semibold text-navy underline underline-offset-4 hover:text-gold-text">
            {t.services.askUs}
          </a>
          .
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- process */

function Process({ t }: Ctx) {
  return (
    <section id="werkwijze" className="scroll-mt-24 bg-mist py-16 md:py-20" aria-labelledby="werkwijze-title">
      <div className={container}>
        <h2 id="werkwijze-title" data-reveal className={h2}>
          {t.process.title}
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {t.process.steps.map((step, i) => (
            <li key={step.title} className="relative pt-5">
              {/* The top line draws from left to right, one step after the other. */}
              <span
                aria-hidden="true"
                data-reveal="draw"
                style={stagger(i * 3)}
                className="absolute inset-x-0 top-0 h-0.5 bg-navy"
              />
              <div data-reveal style={stagger(i * 3 + 2)}>
                <h3 className="font-display text-lg font-bold text-ink">
                  <span className="text-gold-text">{i + 1}.</span> {step.title}
                </h3>
                <p className="mt-2 leading-7 text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- contact */

function ContactSection({ lang, t, contact, serviceOptions }: Ctx & { serviceOptions: ServiceOption[] }) {
  const rows: { label: string; value: React.ReactNode }[] = [
    {
      label: t.contact.phone,
      value: contact.phone ? (
        <a href={telHref(contact.phone)} className="text-primary hover:underline">
          {contact.phone}
        </a>
      ) : (
        <Placeholder>{t.placeholder.phone}</Placeholder>
      ),
    },
    {
      label: t.contact.email,
      value: contact.email ? (
        <a href={`mailto:${contact.email}`} className="text-primary hover:underline">
          {contact.email}
        </a>
      ) : (
        <Placeholder>{t.placeholder.email}</Placeholder>
      ),
    },
    { label: t.contact.region, value: contact.region ?? <Placeholder>{t.placeholder.region}</Placeholder> },
  ];

  return (
    <section id="contact" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="contact-title">
      <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr]`}>
        <div>
          <h2 id="contact-title" data-reveal className={h2}>
            {t.contact.title}
          </h2>
          <p data-reveal style={stagger(1)} className="mt-4 leading-7 text-muted">
            {t.contact.text}
          </p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {rows.map((r, i) => (
              <div key={r.label} data-reveal style={stagger(i + 2)} className="flex justify-between gap-6 py-3.5">
                <dt className="text-muted">{r.label}</dt>
                <dd className="text-right font-semibold text-ink">{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal style={stagger(1)} className="rounded-leaf border border-line bg-paper p-6 sm:p-8">
          <QuoteForm
            lang={lang}
            contact={contact}
            serviceOptions={serviceOptions}
            privacyHref={localePath(lang, "/privacy")}
            t={t.form}
          />
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import { CallbackForm } from "@/components/CallbackForm";
import { Icon } from "@/components/Icon";
import { Placeholder } from "@/components/Placeholder";
import { QuoteForm } from "@/components/QuoteForm";
import { ServiceList } from "@/components/ServiceList";
import { getSiteContent } from "@/lib/content";
import { stagger } from "@/lib/motion";
import Link from "next/link";
import { company, heroPhoto, servicePath, steps, telHref, type Contact, type Service } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "nl_NL", siteName: company.name, url: "/" },
};

const container = "mx-auto max-w-7xl px-5 sm:px-8";
const h2 = "font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl";

export default async function HomePage() {
  const { contact, services } = await getSiteContent();
  const serviceOptions = services.map((s) => s.title);
  return (
    <>
      <Hero contact={contact} serviceOptions={serviceOptions} />
      <ServiceStrip services={services} />
      <About contact={contact} />
      <Services services={services} />
      <Process />
      <ContactSection contact={contact} serviceOptions={serviceOptions} />
    </>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({ contact, serviceOptions }: { contact: Contact; serviceOptions: string[] }) {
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
      <div className={`${container} grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:py-20`}>
        <div>
          <h1
            id="hero-title"
            style={stagger(0)}
            className="enter font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl"
          >
            Schoonmaakbedrijf voor kantoren, bouw en gevels
          </h1>
          <p style={stagger(1)} className="enter mt-6 max-w-xl text-lg leading-8 text-on-dark-muted">
            Blinders Schoonmaakdiensten B.V. verzorgt de schoonmaak van kantoren en bedrijfspanden,
            glasbewassing met osmosesysteem, opleveringen na bouw en renovatie, en gevel- en
            hogedrukreiniging. We werken uitsluitend voor bedrijven en organisaties.
          </p>
          <div style={stagger(2)} className="enter mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#contact"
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

        <div className="enter-side rounded-lg bg-paper p-6 shadow-card sm:p-7">
          <h2 className="font-display text-xl font-bold text-ink">Liever teruggebeld?</h2>
          <p className="mt-1 text-[15px] text-muted">Laat uw nummer achter, dan bellen we u.</p>
          <div className="mt-5">
            <CallbackForm contact={contact} serviceOptions={serviceOptions} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------- strip of services, no icons */

function ServiceStrip({ services }: { services: Service[] }) {
  return (
    <nav aria-label="Diensten" className="border-b border-line bg-paper">
      <ul className={`${container} flex flex-wrap gap-x-8 gap-y-2 py-5 text-[15px] font-semibold text-navy`}>
        {services.map((s, i) => (
          <li key={s.id} data-reveal style={stagger(i)}>
            <Link
              href={servicePath(s.id)}
              className="underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors duration-300 hover:text-gold-text hover:decoration-gold"
            >
              {s.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---------------------------------------------------------------- about */

function About({ contact }: { contact: Contact }) {
  const facts = [
    { label: "Voor wie", value: "Bedrijven en organisaties" },
    { label: "Werkgebied", value: contact.region },
    { label: "Bereikbaar", value: contact.hours },
  ].filter((f) => f.value);

  return (
    <section id="over-ons" className="scroll-mt-24 bg-mist py-16 md:py-20" aria-labelledby="over-ons-title">
      <div className={`${container} grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16`}>
        <div>
          <h2 id="over-ons-title" data-reveal className={h2}>
            Over Blinders
          </h2>
          <p data-reveal style={stagger(1)} className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            Blinders Schoonmaakdiensten B.V. is een schoonmaakbedrijf
            {contact.region ? ` uit ${contact.region}` : ""}. We werken alleen voor bedrijven en organisaties:
            kantoren, bedrijfspanden, bouwprojecten en gevels.
          </p>
          <p data-reveal style={stagger(2)} className="mt-4 max-w-2xl leading-7 text-muted">
            U heeft één aanspreekpunt voor de dagelijkse schoonmaak, glasbewassing, opleveringen en
            gevelreiniging. Ook voor meer gedetailleerd en specialistisch werk kunt u bij ons terecht.
          </p>
          <p data-reveal style={stagger(3)} className="mt-6 max-w-2xl rounded-md border-2 border-dashed border-amber-600 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
            [PLACEHOLDER: wie zit er achter Blinders, sinds wanneer bestaat het bedrijf, en wat doen jullie
            anders dan andere schoonmaakbedrijven]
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

/* --------------------------------------------------------------- services */

function Services({ services }: { services: Service[] }) {
  return (
    <section id="diensten" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="diensten-title">
      <div className={container}>
        <h2 id="diensten-title" data-reveal className={h2}>
          Onze diensten
        </h2>

        <ServiceList services={services} />

        <p data-reveal className="mt-10 max-w-2xl leading-7 text-muted">
          Daarnaast doen we ook meer gedetailleerd en specialistisch werk. Staat uw klus er niet tussen?{" "}
          <a href="#contact" className="font-semibold text-navy underline underline-offset-4 hover:text-gold-text">
            Vraag het ons
          </a>
          .
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- process */

function Process() {
  return (
    <section id="werkwijze" className="scroll-mt-24 bg-mist py-16 md:py-20" aria-labelledby="werkwijze-title">
      <div className={container}>
        <h2 id="werkwijze-title" data-reveal className={h2}>
          Hoe het werkt
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map((step, i) => (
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

function ContactSection({ contact, serviceOptions }: { contact: Contact; serviceOptions: string[] }) {
  const rows: { label: string; value: React.ReactNode }[] = [
    {
      label: "Telefoon",
      value: contact.phone ? (
        <a href={telHref(contact.phone)} className="text-primary hover:underline">
          {contact.phone}
        </a>
      ) : (
        <Placeholder>telefoon</Placeholder>
      ),
    },
    {
      label: "E-mail",
      value: contact.email ? (
        <a href={`mailto:${contact.email}`} className="text-primary hover:underline">
          {contact.email}
        </a>
      ) : (
        <Placeholder>e-mail</Placeholder>
      ),
    },
    { label: "Bereikbaar", value: contact.hours ?? <Placeholder>openingstijden</Placeholder> },
    { label: "Werkgebied", value: contact.region ?? <Placeholder>werkgebied</Placeholder> },
  ];

  return (
    <section id="contact" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="contact-title">
      <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr]`}>
        <div>
          <h2 id="contact-title" data-reveal className={h2}>
            Offerte aanvragen
          </h2>
          <p data-reveal style={stagger(1)} className="mt-4 leading-7 text-muted">
            Vertel ons wat er schoongemaakt moet worden. We nemen contact met u op en sturen een
            vrijblijvende offerte. Blinders werkt alleen zakelijk, niet voor particulieren.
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

        <div data-reveal style={stagger(1)} className="rounded-lg border border-line bg-paper p-6 sm:p-8">
          <QuoteForm contact={contact} serviceOptions={serviceOptions} />
        </div>
      </div>
    </section>
  );
}

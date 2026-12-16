import Image from "next/image";
import { ArrowRight, Check, ClipboardList, MessageCircle, Minus, Phone, X } from "lucide-react";
import { BookingWizard, type WizardService } from "@/components/booking/booking-wizard";
import { StickyContactBar } from "@/components/site/sticky-contact-bar";
import { Eyebrow, Sparkle } from "@/components/site/ornaments";
import { Stars } from "@/components/site/stars";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { loadSettings } from "@/lib/settings";
import { getSession } from "@/lib/auth";
import { getServiceReviews } from "@/lib/review-data";
import { highlightParts, type LandingPage } from "@/lib/landing-pages";
import { cn, formatMoney, formatUkNumber, telLink, whatsappLink } from "@/lib/utils";

/**
 * One ad landing page (see src/lib/landing-pages.ts for why these exist and
 * where the copy comes from). Everything that can change — price, scope,
 * phone, WhatsApp, reviews — is read live; the copy is the client's.
 *
 * Every database read is caught: an ad click must land on a working page
 * even with Postgres down, so the page falls back to WhatsApp and phone.
 */

const delay = (i: number, step = 110) => ({ "--reveal-delay": `${i * step}ms` }) as React.CSSProperties;
const line = (i: number) => ({ "--i": i }) as React.CSSProperties;

async function getActiveServices() {
  return prisma.service
    .findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true, slug: true, name: true, summary: true, price: true, priceMode: true, negotiable: true,
        requiresSurvey: true, extras: true, whatsappPrompt: true, includes: true, excludes: true,
      },
    })
    .catch(() => []);
}

type ServiceRow = Awaited<ReturnType<typeof getActiveServices>>[number];

/** The gold medallion. A figure appears only when the Service row carries one (CLAUDE.md rule 6). */
function medallion(service: ServiceRow | null, priceNote?: string) {
  if (service?.price && service.priceMode !== "QUOTE_ONLY") {
    const figure = formatMoney(service.price.toString()) ?? "";
    if (service.priceMode === "PER_HOUR") return { kicker: "Only", figure, note: "per hour", priced: true };
    if (service.priceMode === "FROM") return { kicker: "From", figure: `${figure}+`, note: priceNote, priced: true };
    return { kicker: "Fixed", figure, note: priceNote, priced: true };
  }
  return {
    kicker: "Free",
    figure: "Quote",
    note: service?.requiresSurvey ? "Fixed price after a free assessment" : "Fixed price from your photos",
    priced: false,
  };
}

export async function AdLanding({ page }: { page: LandingPage }) {
  const [settings, session, services, reviews] = await Promise.all([
    loadSettings(),
    getSession(),
    getActiveServices(),
    getServiceReviews(page.serviceSlug, 2),
  ]);

  const service = services.find((s) => s.slug === page.serviceSlug) ?? null;
  const user = session ? await prisma.user.findUnique({ where: { id: session.id } }).catch(() => null) : null;

  const waMessage = service?.whatsappPrompt ?? page.fallbackWhatsappPrompt;
  const wa = whatsappLink(settings.whatsapp, waMessage);
  const phone = formatUkNumber(settings.phone);
  const price = medallion(service, page.hero.priceNote);

  const toWizard = (s: ServiceRow): WizardService => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    summary: s.summary,
    price: s.price ? s.price.toString() : null,
    priceMode: s.priceMode,
    negotiable: s.negotiable,
    requiresSurvey: s.requiresSurvey,
    extras: Array.isArray(s.extras) ? (s.extras as { name: string }[]) : [],
  });
  // This page's service first, the rest after — the same order /services/[slug] uses.
  const wizardServices = service
    ? [toWizard(service), ...services.filter((s) => s.id !== service.id).map(toWizard)]
    : [];

  const { hero } = page;
  const titleSize =
    hero.title.length > 1
      ? "text-[2.5rem] leading-[1.02] sm:whitespace-nowrap sm:text-[3.25rem] lg:text-[3.6rem] xl:text-[4rem]"
      : "text-[3.5rem] leading-[0.95] sm:text-[4.5rem] md:text-[5.5rem]";

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section
        aria-labelledby="landing-title"
        className="surface-emerald relative isolate flex flex-col overflow-hidden text-white lg:block"
      >
        <div aria-hidden className="grain-light absolute inset-0 -z-10 opacity-70" />

        <div className="shell relative z-10 pb-12 pt-10 md:pt-14 lg:py-24 xl:py-28">
          <div className="max-w-[35rem]">
            <h1 id="landing-title" className="font-display">
              <span className="hero-fade inline-block" style={line(0)}>
                <span className="bg-gold inline-block -skew-x-6 rounded-sm px-4 py-1 shadow-[var(--shadow-gold)]">
                  <span className="inline-block skew-x-6 text-[1.25rem] font-semibold uppercase italic tracking-[0.04em] text-forest-deep md:text-[1.6rem]">
                    {hero.ribbon}
                  </span>
                </span>
              </span>
              {hero.title.map((text, i) => (
                <span key={text} className="block overflow-hidden pt-1">
                  <span className={cn("hero-line font-semibold", titleSize)} style={line(i + 1)}>
                    {text}
                  </span>
                </span>
              ))}
              <span className="block overflow-hidden pb-2 pt-2">
                <em className="hero-line text-gold text-[1.9rem] leading-tight sm:text-[2.25rem] md:text-[2.75rem]" style={line(hero.title.length + 1)}>
                  {hero.tagline}
                </em>
              </span>
            </h1>
            <div aria-hidden className="hero-fade bg-gold mt-1 h-px w-40" style={line(hero.title.length + 2)} />

            <p className="hero-fade mt-6 text-[1.0625rem] leading-relaxed text-white/85 md:text-lg" style={line(hero.title.length + 2)}>
              {hero.intro}
            </p>

            <ul className="hero-fade mt-6 space-y-2.5" style={line(hero.title.length + 3)}>
              {hero.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-[0.9875rem] text-white/90">
                  <GoldCheck className="mt-0.5" />
                  {b}
                </li>
              ))}
            </ul>

            <div className="hero-fade mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap xl:w-max xl:flex-nowrap" style={line(hero.title.length + 4)}>
              <Button asChild size="lg" variant="accent" className="group">
                <a href="#quote">
                  <ClipboardList />
                  Get my quote now
                  <ArrowRight className="transition-transform duration-500 group-hover:translate-x-1" />
                </a>
              </Button>
              <Button asChild size="lg" variant="whatsapp">
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <MessageCircle />
                  Chat on WhatsApp
                </a>
              </Button>
              <a
                href={telLink(settings.phone)}
                className="group inline-flex h-13 items-center gap-3 rounded-full bg-white px-6 text-forest-deep shadow-[0_10px_24px_-12px_rgb(0_0_0/0.5)] transition-colors duration-300 hover:bg-ivory"
              >
                <Phone className="size-5 text-emerald" />
                <span className="text-left leading-tight">
                  <span className="block text-sm font-semibold">Call us now</span>
                  <span className="block text-[0.8125rem] text-sage">{phone}</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Photograph: below the copy on small screens, the right-hand half from lg. */}
        <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[52%]">
          {/* The photo fades into the green rather than meeting it at a hard edge:
              upwards on small screens, leftwards from lg. */}
          <div className="absolute inset-0 [mask-image:linear-gradient(180deg,transparent_0%,#000_28%)] lg:[mask-image:linear-gradient(90deg,transparent_0%,rgb(0_0_0/0.55)_14%,#000_40%)]">
            <HeroPhoto image={hero.image} />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-onyx/50 to-transparent" />
          </div>

          {hero.banner && (
            <p className="hero-fade surface-emerald absolute bottom-[12%] left-[6%] hidden max-w-[17rem] -rotate-[5deg] rounded-sm px-6 py-3 text-center font-display text-[1.35rem] font-semibold italic leading-snug shadow-[var(--shadow-panel)] ring-1 ring-champagne/30 sm:block xl:left-[14%]" style={line(6)}>
              <span className="text-gold">{hero.banner}</span>
            </p>
          )}

          <div className="hero-fade absolute bottom-12 right-4 sm:bottom-14 sm:right-6 lg:bottom-auto lg:right-[7%] lg:top-[14%]" style={line(5)}>
            <Medallion {...price} />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- Callout */}
      <section aria-labelledby="landing-callout" className="relative z-10 -mt-6 lg:-mt-12">
        <div className="shell">
          <div className="flex flex-col gap-5 rounded-2xl border border-champagne/35 bg-white p-6 shadow-[var(--shadow-float)] sm:flex-row sm:items-center sm:gap-8 md:p-9">
            <span className="relative grid size-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ivory to-champagne-soft text-gold-deep ring-1 ring-champagne/50 md:size-20">
              <page.callout.icon className="size-8 md:size-10" strokeWidth={1.4} />
              <Sparkle className="absolute -right-1 -top-1 size-4 animate-twinkle text-champagne" />
            </span>
            <div>
              <h2 id="landing-callout" className="font-display text-[1.75rem] font-semibold italic leading-tight text-forest md:text-[2.5rem]">
                {page.callout.title}
              </h2>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-sage md:text-lg">
                <Highlighted text={page.callout.body} />
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- Details + for you */}
      <section aria-labelledby="landing-details" className="py-16 md:py-24">
        <div className="shell grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <h2 id="landing-details" className="relative inline-block">
              <span aria-hidden className="surface-emerald absolute inset-y-0 -left-5 right-[-2.5rem] -skew-x-12 rounded-r-full md:-left-8" />
              <span className="relative block px-1 py-2 font-display text-[1.9rem] font-semibold italic text-white md:text-[2.4rem]">
                {page.details.heading}
              </span>
            </h2>

            <ul
              className={cn(
                "mt-8 grid grid-cols-2 gap-3 sm:gap-4",
                page.details.tiles.length > 6 ? "sm:grid-cols-4" : "sm:grid-cols-3",
              )}
              data-reveal
            >
              {page.details.tiles.map((tile) => (
                <li
                  key={tile.label}
                  className="group overflow-hidden rounded-xl border border-border bg-white shadow-[0_1px_2px_rgb(6_42_29/0.05)] transition-[transform,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-champagne/60 hover:shadow-[var(--shadow-lift)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                    <Image
                      src={tile.image}
                      alt={tile.alt}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 220px"
                      className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                    />
                    {tile.addOn && (
                      <span className="absolute left-2 top-2 rounded-full bg-forest-deep/85 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm">
                        Add-on
                      </span>
                    )}
                  </div>
                  <div className="flex items-start gap-2 p-3">
                    <GoldCheck className="mt-px size-4" />
                    <p className="text-[0.8125rem] font-semibold leading-tight text-ink">
                      {tile.label}
                      {tile.sub && <span className="block font-normal text-sage">{tile.sub}</span>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {page.details.tiles.some((t) => t.addOn) && (
              <p className="mt-4 text-sm text-sage">Add-ons are priced into your quote if you&rsquo;d like them included.</p>
            )}
          </div>

          <div className="lg:border-l lg:border-champagne/40 lg:pl-14">
            <h2 className="font-display text-[2rem] font-semibold italic leading-tight text-forest md:text-[2.6rem]" data-reveal>
              This service is for you if&hellip;
            </h2>
            <ul className="mt-7 space-y-4">
              {page.forYou.map((item, i) => (
                <li key={item} className="flex items-start gap-4" data-reveal style={delay(i, 70)}>
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-b from-verdant to-emerald text-white shadow-[0_6px_14px_-8px_rgb(15_90_61/0.9)]">
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  <p className="text-[1.0125rem] leading-relaxed text-ink/85">
                    <Highlighted text={item} />
                  </p>
                </li>
              ))}
            </ul>

            {page.notForYouPlacement === "aside" && (
              <div className="mt-10" data-reveal>
                <NotForYou text={page.notForYou} />
              </div>
            )}
          </div>
        </div>

        {page.notForYouPlacement === "band" && (
          <div className="shell mt-14" data-reveal>
            <NotForYou text={page.notForYou} wide />
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------- Band */}
      <section
        aria-label={page.band.title ? page.band.title.replace(/:$/, "") : "Why choose us"}
        className="surface-emerald relative overflow-hidden text-white"
      >
        <div aria-hidden className="grain-light absolute inset-0 opacity-70" />
        <div aria-hidden className="hairline-gold absolute inset-x-0 top-0" />
        <div aria-hidden className="hairline-gold absolute inset-x-0 bottom-0" />
        <div className="shell relative flex flex-col gap-8 py-12 md:py-14 lg:flex-row lg:items-center lg:gap-4">
          {page.band.title && (
            <h2 className="shrink-0 font-display text-[2.5rem] font-semibold italic leading-none md:text-[3.25rem] lg:pr-8">
              {page.band.title}
            </h2>
          )}
          <ul
            className={cn(
              "grid flex-1 grid-cols-2 gap-y-9",
              page.band.items.length === 5 ? "md:grid-cols-5" : "md:grid-cols-4",
            )}
          >
            {page.band.items.map((item, i) => (
              <li
                key={item.label + item.sub}
                className={cn(
                  "flex flex-col items-center px-3 text-center md:border-l md:border-champagne/35",
                  !page.band.title && "md:first:border-l-0",
                )}
                data-reveal
                style={delay(i)}
              >
                <item.icon className="size-10 text-champagne" strokeWidth={1.3} />
                <p className="mt-3 text-[0.9875rem] font-semibold leading-snug">
                  {item.label}
                  {item.sub && <span className="block">{item.sub}</span>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------- Reviews + CTA */}
      <section aria-label="What customers say" className="surface-ivory py-14 md:py-16">
        <div className="shell grid items-center gap-10 lg:grid-cols-[1fr_1fr_auto] lg:gap-12">
          {reviews.length > 0 ? (
            reviews.map((review, i) => (
              <figure
                key={review.id}
                className={cn(i > 0 && "lg:border-l lg:border-champagne/40 lg:pl-12")}
                data-reveal
                style={delay(i)}
              >
                <Stars rating={review.rating} className="[&_svg]:size-5" />
                <blockquote className="mt-3 line-clamp-5 font-display text-[1.25rem] font-medium italic leading-snug text-ink">
                  &ldquo;{review.body}&rdquo;
                </blockquote>
                <figcaption className="mt-3 text-sm text-sage">
                  <span className="font-medium text-ink">{review.authorName}</span>
                  {review.area ? `, ${review.area}` : ""}
                  <span className="text-sage/70"> · {review.source === "GOOGLE" ? "on Google" : "on our website"}</span>
                </figcaption>
              </figure>
            ))
          ) : (
            <div className="lg:col-span-2" data-reveal>
              <h2 className="font-display text-[1.9rem] font-semibold leading-tight text-ink md:text-[2.4rem]">
                Send a few photos, <em className="text-gold">get a fixed price</em>
              </h2>
              <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed text-sage">{settings.quoteWindow}</p>
            </div>
          )}
          <div className="relative justify-self-start lg:justify-self-end" data-reveal="scale">
            <Sparkle className="absolute -right-2 -top-4 size-5 animate-twinkle text-champagne" />
            <Button asChild size="lg" variant="accent" className="group h-15 px-9 text-lg">
              <a href="#quote">
                <ClipboardList className="!size-5" />
                Get my quote now
                <ArrowRight className="transition-transform duration-500 group-hover:translate-x-1" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Scope */}
      {service && (service.includes.length > 0 || service.excludes.length > 0) && (
        <section aria-labelledby="landing-scope" className="py-20 md:py-28">
          <div className="shell">
            <div className="max-w-2xl" data-reveal>
              <Eyebrow>No surprises</Eyebrow>
              <h2 id="landing-scope" className="mt-5 font-display text-[2.25rem] leading-[1.05] md:text-[3.25rem]">
                Exactly what&rsquo;s <em className="text-gold">included</em>
              </h2>
            </div>
            <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
              {service.includes.length > 0 && (
                <div data-reveal>
                  <h3 className="font-display text-2xl text-ink">Included as standard</h3>
                  <ul className="mt-5 space-y-3">
                    {service.includes.map((item) => (
                      <li key={item} className="flex gap-3 text-[0.9875rem] leading-relaxed text-sage">
                        <Check className="mt-1 size-4 shrink-0 text-verdant" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {service.excludes.length > 0 && (
                <div data-reveal style={delay(1)}>
                  <h3 className="font-display text-2xl text-ink">Not included unless quoted</h3>
                  <ul className="mt-5 space-y-3">
                    {service.excludes.map((item) => (
                      <li key={item} className="flex gap-3 text-[0.9875rem] leading-relaxed text-sage">
                        <Minus className="mt-1 size-4 shrink-0 text-champagne" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm leading-relaxed text-sage">
                    Any of these can be added — just ask and we&rsquo;ll price them into the job.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- Quote */}
      <section
        id="quote"
        aria-labelledby="quote-heading"
        className="surface-ivory scroll-mt-24 border-t border-champagne/30 py-16 md:py-24"
      >
        <div className="shell max-w-3xl">
          <div data-reveal>
            <Eyebrow>Your fixed quote</Eyebrow>
            <h2 id="quote-heading" className="mt-5 font-display text-[2.25rem] leading-[1.05] md:text-[3.25rem]">
              Tell us about the job, <em className="text-gold">we&rsquo;ll send a price</em>
            </h2>
            <p className="mt-5 max-w-[58ch] text-[1.0625rem] leading-relaxed text-sage">
              Six short steps. Nothing is charged and no date is held until we&rsquo;ve sent you a price and you&rsquo;ve accepted
              it. {settings.quoteWindow}
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-border bg-white p-6 shadow-[var(--shadow-lift)] md:p-9">
            {wizardServices.length > 0 ? (
              <BookingWizard
                services={wizardServices}
                preselectedSlug={page.serviceSlug}
                prefill={
                  user
                    ? {
                        name: user.name,
                        email: user.email,
                        phone: user.phone ?? undefined,
                        postcode: user.postcode ?? undefined,
                        addressLine1: user.addressLine1 ?? undefined,
                        city: user.city ?? undefined,
                      }
                    : undefined
                }
                cancellationHours={settings.cancellationHours}
                bookingFeeNote={settings.bookingFeeNote}
              />
            ) : (
              <div className="text-center">
                <p className="text-[1.0625rem] leading-relaxed text-sage">
                  The online form is unavailable for a moment. Send us a message or give us a call and we&rsquo;ll quote you
                  directly.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button asChild size="lg" variant="whatsapp">
                    <a href={wa} target="_blank" rel="noopener noreferrer">
                      <MessageCircle />
                      Chat on WhatsApp
                    </a>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href={telLink(settings.phone)}>
                      <Phone />
                      Call {phone}
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-8 text-[0.9375rem] leading-relaxed text-sage">
            <strong className="font-semibold text-ink">No payment is taken through this website.</strong> Once you&rsquo;ve
            accepted a price, payment is arranged directly with us by bank transfer or a secure payment link. Prefer to talk?{" "}
            <a href={wa} target="_blank" rel="noopener noreferrer" className="font-medium text-verdant underline underline-offset-4">
              WhatsApp us
            </a>{" "}
            or call{" "}
            <a href={telLink(settings.phone)} className="font-medium text-verdant underline underline-offset-4">
              {phone}
            </a>
            .
          </p>
        </div>
      </section>

      <StickyContactBar whatsapp={settings.whatsapp} message={waMessage} bookHref="#quote" bookLabel="Get my quote" />
    </>
  );
}

/* -------------------------------------------------------------- pieces */

function GoldCheck({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("bg-gold grid size-5 shrink-0 place-items-center rounded-full shadow-[0_4px_10px_-4px_rgb(154_123_60/0.8)]", className)}>
      <Check className="size-3 text-forest-deep" strokeWidth={3.5} />
    </span>
  );
}

function Highlighted({ text }: { text: string }) {
  return (
    <>
      {highlightParts(text).map((part, i) =>
        part.mark ? (
          <mark
            key={i}
            className="rounded-md bg-gold-light/80 px-1.5 py-0.5 font-semibold text-ink [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
          >
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

function NotForYou({ text, wide = false }: { text: string; wide?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#efc6c1] bg-[#fdf1ef] p-6 md:p-7",
        wide && "md:grid md:grid-cols-[auto_1fr] md:items-center md:gap-10",
      )}
    >
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-destructive text-white shadow-[0_6px_14px_-6px_rgb(179_38_30/0.8)]">
          <X className="size-5" strokeWidth={3} />
        </span>
        <h2 className="font-display text-[1.75rem] font-semibold italic leading-tight text-destructive md:text-[2.1rem]">
          Probably not for you if&hellip;
        </h2>
      </div>
      <p className={cn("mt-3 text-[1rem] leading-relaxed text-ink/80", wide && "md:mt-0 md:border-l md:border-[#efc6c1] md:pl-10")}>
        <Highlighted text={text} />
      </p>
    </div>
  );
}

function Medallion({ kicker, figure, note, priced }: { kicker: string; figure: string; note?: string; priced: boolean }) {
  return (
    <div className="bg-gold relative grid size-36 place-items-center rounded-full text-center text-forest-deep shadow-[var(--shadow-gold),0_30px_60px_-30px_rgb(0_0_0/0.7)] ring-4 ring-white/20 md:size-48">
      <div aria-hidden className="absolute inset-2 rounded-full border border-forest-deep/25" />
      <div className="relative px-4">
        <p className="font-display text-xl font-semibold italic leading-none md:text-[1.75rem]">{kicker}</p>
        <p
          className={cn(
            "font-display font-bold leading-none tracking-tight",
            priced ? "text-[2.6rem] md:text-[3.6rem]" : "text-[2.25rem] md:text-[3rem]",
          )}
        >
          {figure}
        </p>
        <svg aria-hidden viewBox="0 0 100 12" className="mx-auto mt-0.5 h-2.5 w-20 md:w-24">
          <path d="M4 9 C 30 2, 70 2, 96 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        {note && <p className="mx-auto mt-1 max-w-[7.5rem] text-[0.6875rem] font-medium leading-tight md:max-w-[8.5rem] md:text-xs">{note}</p>}
      </div>
    </div>
  );
}

function HeroPhoto({ image }: { image: LandingPage["hero"]["image"] }) {
  const sizes = "(max-width: 1024px) 100vw, 52vw";
  if (image.kind === "single") {
    return <Image src={image.src} alt={image.alt} fill priority sizes={sizes} className="object-cover" />;
  }

  // Before on the left, after on the right, divided by a gold diagonal seam —
  // the same "seam" idea as the rest of the site, drawn at an angle.
  const clip = "polygon(60% 0, 100% 0, 100% 100%, 44% 100%)";
  return (
    <>
      <Image src={image.before} alt={image.beforeAlt} fill priority sizes={sizes} className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: clip }}>
        <Image src={image.after} alt={image.afterAlt} fill priority sizes={sizes} className="object-cover" />
      </div>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="landing-seam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e3b3" />
            <stop offset="0.5" stopColor="#c6a86b" />
            <stop offset="1" stopColor="#e6d09a" />
          </linearGradient>
        </defs>
        <line x1="60" y1="0" x2="44" y2="100" stroke="white" strokeOpacity="0.35" strokeWidth="9" vectorEffect="non-scaling-stroke" />
        <line x1="60" y1="0" x2="44" y2="100" stroke="url(#landing-seam)" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 120 70"
        className="absolute left-[30%] top-[58%] hidden w-28 drop-shadow-[0_6px_10px_rgb(0_0_0/0.45)] sm:block md:w-36"
      >
        <path d="M6 58 C 34 62, 70 52, 100 24" fill="none" stroke="#e6d09a" strokeWidth="7" strokeLinecap="round" />
        <path d="M82 20 L 106 16 L 102 40" fill="none" stroke="#e6d09a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
}

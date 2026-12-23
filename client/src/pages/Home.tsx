import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Marquee, Parallax, TiltCard } from '../components/common/Motion';
import { Reveal, SplitHeading, Stagger, StaggerItem } from '../components/common/Reveal';
import { Section, SectionHeading } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { SmartImage } from '../components/common/SmartImage';
import { LogoMark } from '../components/brand/Logo';
import { CtaBand } from '../components/layout/CtaBand';
import { ArrowLink, LinkButton } from '../components/ui/Button';
import { ProductCardSkeleton } from '../components/ui/Feedback';
import { ProductCard } from '../components/catalogue/ProductCard';
import { LicenseAuthorityMarquee } from '../components/common/LicenseAuthorityMarquee';
import { PROCESS_STEPS, SERVICES, PILLARS, HOME_MARQUEE } from '../lib/content';
import { HERO_VIDEO_SRC, PHOTO } from '../lib/media';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';
import type { Product } from '../lib/types';
import { useSettings } from '../context/SettingsContext';

/* The 3D showcase pulls in three.js, so it is split into its own chunk. */
const ExportShowcase = lazy(() =>
  import('../components/exports/ExportShowcase').then((module) => ({ default: module.ExportShowcase })),
);

/* ------------------------------------------------------------------ Hero */

function Hero() {
  const { settings } = useSettings();

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-navy-950 text-white">
      <div aria-hidden className="absolute inset-0">
        {HERO_VIDEO_SRC ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={PHOTO.heroShip}
            className="h-full w-full object-cover"
          >
            <source src={HERO_VIDEO_SRC} type="video/mp4" />
          </video>
        ) : (
          <SmartImage
            src={PHOTO.heroShip}
            alt="Container vessel crossing the ocean at golden hour"
            ratio="aspect-auto"
            wrapperClassName="h-full w-full"
            className="animate-ken-burns"
            priority
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(102deg,rgba(8,16,29,0.95)_0%,rgba(8,16,29,0.86)_38%,rgba(8,16,29,0.62)_72%,rgba(10,19,34,0.44)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(115%_85%_at_14%_52%,rgba(8,16,29,0.7)_0%,transparent_64%)]" />
        <div className="absolute inset-x-0 top-0 h-44 bg-[linear-gradient(180deg,rgba(10,19,34,0.8)_0%,transparent_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-[linear-gradient(180deg,transparent_0%,rgba(10,19,34,0.72)_58%,#0A1322_100%)]" />
      </div>

      <div className="shell relative w-full pb-20 pt-[calc(var(--header-height)+24px)] sm:pb-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <LogoMark className="h-14 w-[76px] sm:h-16 sm:w-[88px]" tone="light" animate ariaLabel="VAYORA GLOBAL" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-6 flex items-center gap-3"
          >
            <span className="block h-px w-10 bg-gold-400/80" />
            <span className="kicker text-gold-300">International Import &amp; Export</span>
          </motion.div>

          <h1 className="mt-5 font-serif text-display-lg leading-[1.02] text-ivory-100 [text-shadow:0_2px_36px_rgba(6,12,22,0.55)]">
            <SplitHeading text="Beyond Borders." delay={0.6} />
            <span className="mt-1 block text-gold-200 sm:mt-2">
              <SplitHeading text="Beyond Business." delay={0.95} />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-[15px] leading-[1.75] text-white/80"
          >
            {settings.intro ||
              'An international trading house connecting producers, manufacturers and buyers across continents through disciplined sourcing, transparent documentation and dependable logistics.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <LinkButton to="/contact" variant="gold" size="lg">
              Request a quote
            </LinkButton>
            <LinkButton to="/services" variant="light" size="lg">
              Explore our services
            </LinkButton>
          </motion.div>
        </div>
      </div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.9, duration: 0.8 }}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/55 sm:flex"
      >
        <span className="font-sans text-[9.5px] uppercase tracking-[0.32em]">Scroll</span>
        <span className="h-7 w-px bg-gradient-to-b from-white/50 to-transparent" />
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------- Services */

function ServicesGrid() {
  return (
    <Section tone="ivory" size="lg">
      <div className="shell">
        <SectionHeading
          kicker="What we do"
          title="Four disciplines, one accountable desk."
          subtitle="Sourcing, documentation and movement handled as a single, coherent service — so you are never coordinating between disconnected intermediaries."
          align="between"
        >
          <div className="hidden lg:block">
            <ArrowLink to="/services">All services</ArrowLink>
          </div>
        </SectionHeading>

        <Stagger className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.1}>
          {SERVICES.map((service, index) => (
            <StaggerItem key={service.slug}>
              <TiltCard intensity={5} className="h-full">
                <Link
                  to={`/services/${service.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden border border-navy-900/10 bg-white transition-all duration-500 ease-luxe hover:border-gold-500/45 hover:shadow-lift"
                >
                  <div className="relative overflow-hidden">
                    <SmartImage
                      src={service.image}
                      alt={service.title}
                      ratio="aspect-[4/3]"
                      className="transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.07]"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,19,34,0.05)_0%,rgba(10,19,34,0.72)_100%)]" />
                    <span className="absolute left-5 top-5 flex h-11 w-11 items-center justify-center border border-white/25 bg-white/10 text-white backdrop-blur transition-colors duration-500 group-hover:border-gold-400/60 group-hover:text-gold-200">
                      <Icon name={service.icon} className="h-5 w-5" />
                    </span>
                    <span className="absolute bottom-4 left-5 font-sans text-[10px] uppercase tracking-[0.24em] text-white/60">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-[22px] leading-snug text-navy-900 transition-colors duration-400 group-hover:text-gold-700">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-[13px] leading-relaxed text-navy-900/60">
                      {service.summary}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/50 transition-colors duration-400 group-hover:text-gold-600">
                      Discover
                      <span aria-hidden className="transition-transform duration-500 ease-luxe group-hover:translate-x-1.5">
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-10 lg:hidden">
          <ArrowLink to="/services">All services</ArrowLink>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------- Positioning band */

function PositioningBand() {
  const { settings } = useSettings();

  return (
    <Section tone="navy" size="lg" className="grain-overlay overflow-hidden">
      <div className="shell grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
        <Reveal direction="right">
          <div className="flex items-center gap-3">
            <span className="block h-px w-8 bg-gold-400/70" />
            <span className="kicker text-gold-300">Why Vayora Global</span>
          </div>
          <h2 className="mt-5 font-serif text-display-sm text-white sm:text-display-md">
            Trade without turbulence.
          </h2>
          <p className="mt-6 text-[15px] leading-[1.85] text-white/65">
            International trade fails on the details — an unclear specification, a document that
            arrives late, a container that misses its window. We build each mandate so those details
            are decided before the cargo moves, not discovered at the port.
          </p>

          <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {PILLARS.map((pillar) => (
              <div key={pillar.title}>
                <span className="flex h-9 w-9 items-center justify-center border border-gold-400/40 text-gold-300">
                  <Icon name={pillar.icon} className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-serif text-[19px] text-white">{pillar.title}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal direction="left" delay={0.1}>
          <div className="relative">
            <Parallax distance={40} className="overflow-hidden">
              <SmartImage
                src={PHOTO.spices}
                alt="A selection of whole and ground spices"
                ratio="aspect-[4/3]"
              />
            </Parallax>
            <div className="pointer-events-none absolute -bottom-5 -left-5 hidden border border-gold-500/40 bg-navy-950/90 px-6 py-5 backdrop-blur sm:block">
              <p className="font-serif text-[30px] leading-none text-gold-200">Sea · Air</p>
              <p className="mt-2 font-sans text-[10px] uppercase tracking-[0.24em] text-white/50">
                Road &amp; Rail
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      {settings.capabilities.length ? (
        <div className="shell mt-16 sm:mt-20">
          <Reveal>
            <div className="grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-3">
              {settings.capabilities.map((capability) => (
                <div key={capability.label} className="bg-navy-950/60 px-6 py-7 backdrop-blur">
                  <p className="font-sans text-[9.5px] uppercase tracking-[0.22em] text-gold-300/80">
                    {capability.label}
                  </p>
                  <p className="mt-3 font-serif text-[19px] leading-snug text-white">
                    {capability.value}
                  </p>
                  {capability.note ? (
                    <p className="mt-1.5 text-[11.5px] leading-snug text-white/40">{capability.note}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      ) : null}
    </Section>
  );
}

/* ----------------------------------------------------------- Process strip */

function ProcessStrip() {
  return (
    <Section tone="white" size="lg">
      <div className="shell">
        <SectionHeading
          kicker="How we work"
          title="Five steps from enquiry to delivery."
          subtitle="A defined route that keeps specification, pricing, quality and movement aligned at every stage."
          align="center"
        />

        <div className="mt-16 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((step, index) => (
            <Reveal key={step.step} delay={index * 0.08}>
              <div className="group relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-navy-900/12 bg-ivory-200 font-serif text-[20px] text-navy-900 transition-colors duration-500 group-hover:border-gold-500/50 group-hover:text-gold-700">
                    {step.step}
                  </span>
                  {index < PROCESS_STEPS.length - 1 ? (
                    <span aria-hidden className="hidden h-px flex-1 bg-navy-900/12 lg:block" />
                  ) : null}
                </div>
                <h3 className="mt-6 font-serif text-[20px] leading-snug text-navy-900">{step.title}</h3>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-navy-900/55">{step.summary}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-14 flex justify-center">
            <LinkButton to="/how-we-work" variant="outline" size="lg">
              See the full process
            </LinkButton>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------- Featured products */

function FeaturedProducts() {
  const { data, loading, error } = useAsync(
    (signal) => api.get<{ products: Product[] }>('/products?featured=true&limit=6&sort=featured', false, signal),
    [],
  );

  const products = data?.products ?? [];
  if (!loading && error) {
    return (
      <div className="border-y border-navy-900/10 bg-ivory-200 py-4">
        <p className="shell text-[12px] text-navy-900/55" role="status">
          Featured products are temporarily unavailable.
        </p>
      </div>
    );
  }
  if (!loading && products.length === 0) return null;

  return (
    <Section tone="ivory" size="lg">
      <div className="shell">
        <SectionHeading
          kicker="Selected catalogue"
          title="Goods we move, and how they move."
          subtitle="A representative sample of the commodity and industrial lines we trade. Every item is quoted against your specification, volume and destination."
          align="between"
        >
          <div className="hidden lg:block">
            <ArrowLink to="/products">Browse full catalogue</ArrowLink>
          </div>
        </SectionHeading>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, index) => <ProductCardSkeleton key={index} />)
            : products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>

        <div className="mt-10 lg:hidden">
          <ArrowLink to="/products">Browse full catalogue</ArrowLink>
        </div>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- Page */

export default function Home() {
  const { settings } = useSettings();

  return (
    <>
      <Seo
        title={`${settings.companyName} — ${settings.tagline}`}
        description={
          settings.intro ||
          'VAYORA GLOBAL is an international import and export house delivering global exports, global imports, product sourcing and trade logistics.'
        }
      />

      <Hero />

      <div className="border-y border-navy-900/10 bg-white py-6">
        <Marquee items={HOME_MARQUEE} />
      </div>
      <LicenseAuthorityMarquee />

      <ServicesGrid />
      <PositioningBand />
      <ProcessStrip />
      <FeaturedProducts />

      <Suspense
        fallback={
          <div
            className="bg-navy-950 px-5 py-8 sm:px-8 sm:py-12"
            role="status"
            aria-label="Preparing the 3D export stage"
          >
            <div className="mx-auto grid aspect-[4/3] min-h-[220px] w-full max-w-[760px] place-items-center border border-white/10 bg-[#0A1322] sm:max-h-[420px]">
              <p className="font-serif text-[clamp(1.25rem,3vw,1.8rem)] text-ivory-100">
                Preparing the 3D export stage
              </p>
            </div>
          </div>
        }
      >
        <ExportShowcase />
      </Suspense>

      <CtaBand />
    </>
  );
}

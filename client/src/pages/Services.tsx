import { Link } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Parallax } from '../components/common/Motion';
import { Reveal } from '../components/common/Reveal';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { SmartImage } from '../components/common/SmartImage';
import { CtaBand } from '../components/layout/CtaBand';
import { SERVICES } from '../lib/content';
import { PHOTO } from '../lib/media';
import { cn } from '../lib/utils';

export default function Services() {
  return (
    <>
      <Seo
        title="Services"
        description="Global exports, global imports, product sourcing and trade logistics — delivered with precision, transparency and dependable documentation."
        image={PHOTO.cargoShipDeck}
      />

      <PageHero
        kicker="Services"
        title="Four disciplines, one accountable desk."
        subtitle="From origin sourcing and verification through to documentation, freight and delivery — we run the entire trade lane rather than a fragment of it."
        image={PHOTO.portAtNight}
      />

      {/* Index ------------------------------------------------------- */}
      <Section tone="ivory" size="md">
        <div className="shell">
          <Reveal>
            <div className="grid grid-cols-1 gap-px overflow-hidden border border-navy-900/10 bg-navy-900/10 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICES.map((service, index) => (
                <a
                  key={service.slug}
                  href={`#${service.slug}`}
                  className="group flex flex-col gap-4 bg-white px-7 py-8 transition-colors duration-500 hover:bg-ivory-100"
                >
                  <span className="flex items-center justify-between">
                    <Icon name={service.icon} className="h-5 w-5 text-gold-600" />
                    <span className="font-sans text-[10px] tracking-[0.24em] text-navy-900/30">
                      0{index + 1}
                    </span>
                  </span>
                  <span className="font-serif text-[20px] leading-snug text-navy-900 transition-colors duration-400 group-hover:text-gold-700">
                    {service.title}
                  </span>
                  <span className="font-sans text-[10.5px] uppercase tracking-[0.16em] text-navy-900/40">
                    {service.kicker}
                  </span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Detailed rows ---------------------------------------------- */}
      {SERVICES.map((service, index) => {
        const reversed = index % 2 === 1;
        return (
          <Section
            key={service.slug}
            id={service.slug}
            tone={index % 2 === 1 ? 'white' : 'ivory'}
            size="lg"
            className="scroll-mt-[calc(var(--header-height)+24px)]"
          >
            <div className="shell grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
              <Reveal direction={reversed ? 'left' : 'right'} className={cn(reversed && 'lg:order-2')}>
                <div className="flex items-center gap-3">
                  <span className="block h-px w-8 bg-gold-500" />
                  <span className="kicker text-gold-600">
                    Service 0{index + 1} · {service.kicker}
                  </span>
                </div>
                <h2 className="mt-5 font-serif text-display-sm text-navy-900">{service.title}</h2>
                <p className="mt-6 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65">
                  {service.description[0]}
                </p>
                {service.description[1] ? (
                  <p className="mt-4 max-w-prose2 text-[14.5px] leading-[1.85] text-navy-900/55">
                    {service.description[1]}
                  </p>
                ) : null}

                <ul className="mt-8 grid gap-3">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Icon name="Check" className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      <span className="text-[13.5px] leading-relaxed text-navy-900/70">{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/services/${service.slug}`}
                  className="group mt-9 inline-flex items-center gap-2.5 border-b border-navy-900/25 pb-1 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-navy-900 transition-colors duration-400 hover:border-gold-500 hover:text-gold-700"
                >
                  Explore {service.title}
                  <span aria-hidden className="transition-transform duration-500 ease-luxe group-hover:translate-x-1.5">
                    →
                  </span>
                </Link>
              </Reveal>

              <Reveal direction={reversed ? 'right' : 'left'} delay={0.08} className={cn(reversed && 'lg:order-1')}>
                <div className="relative">
                  <Parallax distance={34} className="overflow-hidden">
                    <SmartImage src={service.image} alt={service.title} ratio="aspect-[4/3]" />
                  </Parallax>
                  <span className="pointer-events-none absolute -right-3 -top-3 hidden h-20 w-20 border-r border-t border-gold-500/50 sm:block" />
                </div>
              </Reveal>
            </div>
          </Section>
        );
      })}

      <CtaBand
        kicker="Next step"
        title="Which service do you need?"
        text="Tell us the product, the volume and the destination. We will recommend the right structure and price it clearly."
        image={PHOTO.cargoPlaneLoading}
      />
    </>
  );
}

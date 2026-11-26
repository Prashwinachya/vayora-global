import { Link, Navigate, useParams } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Reveal } from '../components/common/Reveal';
import { PageHero } from '../components/common/PageHero';
import { Section, SectionHeading } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { SmartImage } from '../components/common/SmartImage';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { SERVICES } from '../lib/content';
import { cn } from '../lib/utils';

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const service = SERVICES.find((item) => item.slug === slug);

  if (!service) return <Navigate to="/services" replace />;

  const others = SERVICES.filter((item) => item.slug !== service.slug);

  return (
    <>
      <Seo
        title={service.title}
        description={service.summary}
        image={service.image}
      />

      <PageHero
        kicker={`Service · ${service.kicker}`}
        title={service.title}
        subtitle={service.summary}
        image={service.image}
      >
        <div className="flex flex-wrap gap-4">
          <a
            href="#enquire"
            className="group relative inline-flex h-[54px] items-center justify-center gap-2.5 overflow-hidden rounded-[2px] border border-gold-600 bg-[linear-gradient(115deg,#8E6C33_0%,#B18A48_48%,#DCC28F_100%)] px-8 font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-navy-950 transition-all duration-500 hover:shadow-gold"
          >
            Request a quote
          </a>
          <Link
            to="/services"
            className="group inline-flex h-[54px] items-center justify-center gap-2.5 rounded-[2px] border border-white/30 bg-white/[0.06] px-8 font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur transition-all duration-500 hover:border-white/60 hover:bg-white/[0.14]"
          >
            All services
          </Link>
        </div>
      </PageHero>

      <Section tone="ivory" size="lg">
        <div className="shell grid gap-14 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Overview</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">How this works in practice.</h2>
            <div className="mt-7 max-w-prose2">
              {service.description.map((paragraph, index) => (
                <p key={index} className="mb-5 text-[15px] leading-[1.9] text-navy-900/70 last:mb-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.1}>
            <div className="border border-navy-900/10 bg-white p-8">
              <h3 className="font-serif text-[24px] leading-snug text-navy-900">What you receive</h3>
              <span aria-hidden className="mt-4 block h-px w-14 bg-gold-500" />
              <ul className="mt-6 space-y-4">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center border border-gold-500/40 bg-gold-500/10 text-gold-700">
                      <Icon name="Check" className="h-3 w-3" />
                    </span>
                    <span className="text-[13.5px] leading-relaxed text-navy-900/75">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="white" size="md">
        <div className="shell">
          <SectionHeading kicker="Continue exploring" title="Other services" align="between" />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {others.map((item) => (
              <Link
                key={item.slug}
                to={`/services/${item.slug}`}
                className="group flex flex-col overflow-hidden border border-navy-900/10 bg-white transition-all duration-500 ease-luxe hover:border-gold-500/45 hover:shadow-soft"
              >
                <SmartImage
                  src={item.image}
                  alt={item.title}
                  ratio="aspect-[16/10]"
                  className="transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.06]"
                />
                <div className="flex flex-1 flex-col p-6">
                  <span className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-gold-600">
                    <Icon name={item.icon} className="h-4 w-4" />
                  </span>
                  <h3 className="mt-5 font-serif text-[20px] leading-snug text-navy-900 transition-colors duration-400 group-hover:text-gold-700">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[12.5px] leading-relaxed text-navy-900/55">
                    {item.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ivory" size="lg" id="enquire" className="scroll-mt-[calc(var(--header-height)+24px)]">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-16">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Enquire</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">
              Start a {service.title.toLowerCase()} enquiry.
            </h2>
            <p className="mt-6 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65">
              Share your specification, volume, destination and timeline. We will respond with a
              clear, priced route to delivery.
            </p>
            <ul className="mt-8 space-y-4">
              {['One accountable point of contact', 'Written offers with clear Incoterms', 'Documentation prepared before departure'].map(
                (item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Icon name="Check" className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    <span className="text-[13.5px] leading-relaxed text-navy-900/70">{item}</span>
                  </li>
                ),
              )}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <EnquiryForm defaultType="BUYER" source={`service:${service.slug}`} className={cn('shadow-soft')} />
          </Reveal>
        </div>
      </Section>
    </>
  );
}

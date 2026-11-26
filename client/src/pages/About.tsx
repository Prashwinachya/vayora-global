import { Icon } from '../components/common/Icon';
import { Parallax } from '../components/common/Motion';
import { Reveal, Stagger, StaggerItem } from '../components/common/Reveal';
import { PageHero } from '../components/common/PageHero';
import { Section, SectionHeading } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { SmartImage } from '../components/common/SmartImage';
import { CtaBand } from '../components/layout/CtaBand';
import { PHOTO } from '../lib/media';
import { useSettings } from '../context/SettingsContext';

export default function About() {
  const { settings } = useSettings();

  const paragraphs = (settings.aboutText || '')
    .split('\n\n')
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const intro =
    paragraphs.length > 0
      ? paragraphs
      : [
          'VAYORA GLOBAL is an international import and export business built around a simple conviction: cross-border trade should feel as predictable as a domestic order.',
          'We work at the intersection of sourcing, compliance and logistics — identifying capable producers, verifying what is being bought, and moving goods across oceans and borders with the paperwork each consignment demands.',
        ];

  return (
    <>
      <Seo
        title="About Us"
        description={`${settings.companyName} — an international trading house connecting producers, manufacturers and buyers across continents.`}
        image={PHOTO.heroPort}
      />

      <PageHero
        kicker="About Vayora Global"
        title="An international trading house built around detail."
        subtitle={settings.intro ?? undefined}
        image={PHOTO.heroPort}
      />

      {/* Introduction ------------------------------------------------- */}
      <Section tone="ivory" size="lg">
        <div className="shell grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-20">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Who we are</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">
              Trade should be predictable, not a leap of faith.
            </h2>
            <div className="mt-7 max-w-prose2">
              {intro.map((paragraph, index) => (
                <p
                  key={index}
                  className="mb-5 text-[15px] leading-[1.9] text-navy-900/70 last:mb-0"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.1}>
            <Parallax distance={36} className="overflow-hidden">
              <SmartImage
                src={PHOTO.warehouseTeam}
                alt="Warehouse team inspecting palletised export goods"
                ratio="aspect-[4/5]"
              />
            </Parallax>
          </Reveal>
        </div>
      </Section>

      {/* Mission & Vision -------------------------------------------- */}
      <Section tone="navy" size="lg" className="grain-overlay overflow-hidden">
        <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-16">
          {[
            { label: 'Our mission', icon: 'Target', text: settings.mission },
            { label: 'Our vision', icon: 'Sparkles', text: settings.vision },
          ].map((block, index) => (
            <Reveal key={block.label} delay={index * 0.12}>
              <div className="flex h-full flex-col border border-white/12 bg-white/[0.03] p-8 backdrop-blur sm:p-10">
                <span className="flex h-12 w-12 items-center justify-center border border-gold-400/40 text-gold-300">
                  <Icon name={block.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-7 font-serif text-[28px] leading-tight text-white sm:text-[32px]">
                  {block.label}
                </h3>
                <span aria-hidden className="mt-5 block h-px w-14 bg-gold-400/60" />
                <p className="mt-5 text-[14.5px] leading-[1.9] text-white/65">
                  {block.text ||
                    'This statement can be written and updated by the team from the admin dashboard.'}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Values ------------------------------------------------------ */}
      {settings.values.length ? (
        <Section tone="white" size="lg">
          <div className="shell">
            <SectionHeading
              kicker="What we stand for"
              title="The principles behind every mandate."
              subtitle="These are the standards we hold ourselves to on every order — stated plainly, and applied consistently."
              align="center"
            />

            <Stagger className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.1}>
              {settings.values.map((value, index) => (
                <StaggerItem key={value.title}>
                  <div className="group flex h-full flex-col border border-navy-900/10 bg-ivory-100 p-7 transition-all duration-500 ease-luxe hover:border-gold-500/45 hover:bg-white hover:shadow-soft">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center border border-navy-900/12 text-gold-600 transition-colors duration-500 group-hover:border-gold-500/50">
                        <Icon name={value.icon || 'Check'} className="h-5 w-5" />
                      </span>
                      <span className="font-serif text-[22px] text-navy-900/20">0{index + 1}</span>
                    </div>
                    <h3 className="mt-6 font-serif text-[21px] leading-snug text-navy-900">
                      {value.title}
                    </h3>
                    <p className="mt-3 text-[13px] leading-relaxed text-navy-900/60">
                      {value.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Section>
      ) : null}

      {/* Capabilities ------------------------------------------------ */}
      {settings.capabilities.length ? (
        <Section tone="ivory" size="md">
          <div className="shell">
            <SectionHeading
              kicker="How we operate"
              title="Structure that supports each consignment."
              align="between"
            />
            <Reveal delay={0.1}>
              <dl className="mt-12 grid grid-cols-1 gap-px overflow-hidden border border-navy-900/10 bg-navy-900/10 sm:grid-cols-2 lg:grid-cols-3">
                {settings.capabilities.map((capability) => (
                  <div key={capability.label} className="bg-white px-7 py-8">
                    <dt className="font-sans text-[10px] uppercase tracking-[0.22em] text-gold-600">
                      {capability.label}
                    </dt>
                    <dd className="mt-3 font-serif text-[21px] leading-snug text-navy-900">
                      {capability.value}
                    </dd>
                    {capability.note ? (
                      <dd className="mt-2 text-[12.5px] leading-snug text-navy-900/50">
                        {capability.note}
                      </dd>
                    ) : null}
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </Section>
      ) : null}

      <CtaBand
        kicker="Work with us"
        title="Let us handle the next consignment."
        text="Whether you are buying, selling or sourcing, one conversation is enough to see how we work."
        image={PHOTO.tradeMeeting}
      />
    </>
  );
}

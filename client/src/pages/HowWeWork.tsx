import { Icon } from '../components/common/Icon';
import { Accordion } from '../components/common/Motion';
import { Reveal } from '../components/common/Reveal';
import { PageHero } from '../components/common/PageHero';
import { Section, SectionHeading } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { CtaBand } from '../components/layout/CtaBand';
import { PROCESS_STEPS } from '../lib/content';
import { PHOTO } from '../lib/media';

const FAQS = [
  {
    id: 'moq',
    title: 'Is there a minimum order quantity?',
    content:
      'Minimum order quantities depend on the product, its packaging and the shipping mode. Each catalogue item lists an indicative minimum; for anything else we will tell you the practical minimum for your destination once we understand the requirement.',
  },
  {
    id: 'samples',
    title: 'Can I see samples before I commit?',
    content:
      'Where the product allows, yes. We arrange samples and pre-shipment inspections so the decision can be made on evidence rather than a photograph. Sample costs and freight are agreed up front.',
  },
  {
    id: 'incoterms',
    title: 'Which Incoterms do you work on?',
    content:
      'We quote on FOB, CFR, CIF, DAP and EXW as standard, and can accommodate others where the structure of the shipment requires it. The chosen Incoterm is stated on every offer, along with the port pair and what it includes.',
  },
  {
    id: 'payment',
    title: 'What payment terms are available?',
    content:
      'Payment structure is agreed per mandate and stated on the offer. Terms typically involve a deposit against documentation and balance against shipping documents, with instruments such as letters of credit available on request.',
  },
  {
    id: 'documents',
    title: 'Who prepares the export documentation?',
    content:
      'We do. Commercial invoice, packing list, certificate of origin, bill of lading and any product-specific certificates are prepared and cross-checked against the order before departure, so clearance is not delayed by paperwork.',
  },
  {
    id: 'tracking',
    title: 'How will I know where my shipment is?',
    content:
      'You have a single point of contact and receive updates at each milestone — booking confirmed, loaded, departed, in transit and arrived. Where carriers provide tracking, it is shared with you directly.',
  },
];

export default function HowWeWork() {
  return (
    <>
      <Seo
        title="How We Work"
        description="The five-step VAYORA GLOBAL process: enquiry and requirements, sourcing and supplier verification, quotation and commercial terms, quality control and documentation, shipment tracking and delivery."
        image={PHOTO.portCranesDetail}
      />

      <PageHero
        kicker="How we work"
        title="Five steps from enquiry to delivery."
        subtitle="A defined route that keeps specification, pricing, quality and movement aligned — so nothing important is left to chance."
        image={PHOTO.portCranesDetail}
      />

      {/* Timeline ---------------------------------------------------- */}
      <Section tone="ivory" size="lg">
        <div className="shell">
          <div className="relative">
            <span
              aria-hidden
              className="absolute left-[23px] top-2 hidden h-[calc(100%-2rem)] w-px bg-gradient-to-b from-gold-500/60 via-navy-900/15 to-transparent lg:left-1/2 lg:block"
            />

            <div className="space-y-14 lg:space-y-24">
              {PROCESS_STEPS.map((step, index) => {
                const reversed = index % 2 === 1;
                return (
                  <Reveal key={step.step} delay={0.05}>
                    <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-20">
                      <div className={reversed ? 'lg:order-2 lg:pl-16' : 'lg:pr-16 lg:text-right'}>
                        <div
                          className={`flex items-center gap-4 ${reversed ? '' : 'lg:flex-row-reverse'}`}
                        >
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-gold-500/45 bg-white font-serif text-[20px] text-gold-700">
                            {step.step}
                          </span>
                          <span className="kicker text-gold-600">Step {step.step}</span>
                        </div>
                        <h2 className="mt-6 font-serif text-[32px] leading-tight text-navy-900 sm:text-[38px]">
                          {step.title}
                        </h2>
                        <p className="mt-5 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65 lg:max-w-none">
                          {step.detail}
                        </p>
                        <p className="mt-4 text-[13px] leading-relaxed text-navy-900/45">
                          {step.summary}
                        </p>
                      </div>

                      <div className={reversed ? 'lg:order-1' : ''}>
                        <div className="flex items-center gap-5 border border-navy-900/10 bg-white p-8 transition-all duration-500 ease-luxe hover:border-gold-500/40 hover:shadow-soft">
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center border border-navy-900/12 bg-ivory-200 text-navy-900">
                            <Icon name={step.icon} className="h-7 w-7" />
                          </span>
                          <div>
                            <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-navy-900/40">
                              Stage {step.step} of 0{PROCESS_STEPS.length}
                            </p>
                            <p className="mt-2 font-serif text-[20px] leading-snug text-navy-900">
                              {step.title}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </Section>

      {/* Commitments ------------------------------------------------- */}
      <Section tone="navy" size="lg" className="grain-overlay overflow-hidden">
        <div className="shell">
          <SectionHeading
            kicker="What holds it together"
            title="Standards applied at every step."
            tone="light"
            align="center"
          />
          <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: 'FileCheck2', title: 'Written first', text: 'Specifications, tolerances and terms are agreed in writing before any goods move.' },
              { icon: 'ShieldCheck', title: 'Verified supply', text: 'Producers are checked on the ground before an offer is put to you.' },
              { icon: 'ClipboardList', title: 'Inspected at load', text: 'Quantity, specification, packing and labelling verified before departure.' },
              { icon: 'Route', title: 'Planned routes', text: 'Freight planned around the cargo — including reefer and project cargo.' },
              { icon: 'UserCheck', title: 'One contact', text: 'A single accountable desk, from first enquiry to landed delivery.' },
              { icon: 'Clock', title: 'Proactive updates', text: 'Milestone updates through the shipment; you never have to chase.' },
            ].map((item) => (
              <div key={item.title} className="bg-navy-950/60 px-7 py-9 backdrop-blur">
                <span className="flex h-11 w-11 items-center justify-center border border-gold-400/40 text-gold-300">
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-6 font-serif text-[21px] leading-snug text-white">{item.title}</h3>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/50">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* FAQ --------------------------------------------------------- */}
      <Section tone="white" size="lg">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Questions</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">
              Practical answers before you enquire.
            </h2>
            <p className="mt-6 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65">
              If your question is not covered here, the trade desk will answer it directly — usually
              within one business day.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <Accordion items={FAQS} defaultOpen={0} />
          </Reveal>
        </div>
      </Section>

      {/* Enquiry ----------------------------------------------------- */}
      <Section tone="ivory" size="lg">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-16">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Start step one</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">
              It begins with a short brief.
            </h2>
            <p className="mt-6 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65">
              Share the product, specification, volume, destination and timeline. If some details are
              still open, we help define them — that is part of the work.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <EnquiryForm defaultType="SOURCING" source="how-we-work" className="shadow-soft" />
          </Reveal>
        </div>
      </Section>

      <CtaBand image={PHOTO.cargoAircraftNight} />
    </>
  );
}

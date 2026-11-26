import { useState } from 'react';
import { Icon } from '../components/common/Icon';
import { Reveal } from '../components/common/Reveal';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { CtaBand } from '../components/layout/CtaBand';
import { useContactDetails, useSettings } from '../context/SettingsContext';
import { PHOTO } from '../lib/media';
import type { EnquiryType } from '../lib/types';
import { cn, mailtoHref, telHref, whatsappHref } from '../lib/utils';

const TABS: Array<{ value: EnquiryType; label: string; description: string; icon: string }> = [
  { value: 'BUYER', label: 'Buyer enquiry', description: 'Import goods into your market', icon: 'ShoppingCart' },
  { value: 'SUPPLIER', label: 'Supplier partnership', description: 'Offer products or capacity', icon: 'Factory' },
  { value: 'SOURCING', label: 'Sourcing request', description: 'Find and price a product', icon: 'Search' },
  { value: 'GENERAL', label: 'General enquiry', description: 'Anything else', icon: 'Mail' },
];

export default function Contact() {
  const { settings } = useSettings();
  const { email, phone, whatsapp, address, hasAddress } = useContactDetails();
  const [tab, setTab] = useState<EnquiryType>('BUYER');

  const channels = [
    email
      ? {
          icon: 'Mail',
          label: 'E-mail',
          value: email,
          href: mailtoHref(email, `Trade enquiry — ${settings.companyName}`),
          external: false,
        }
      : null,
    phone
      ? { icon: 'Phone', label: 'Telephone', value: phone, href: telHref(phone), external: false }
      : null,
    whatsapp
      ? {
          icon: 'MessageCircle',
          label: 'WhatsApp',
          value: whatsapp,
          href: whatsappHref(whatsapp, `Hello ${settings.companyName}, I would like to discuss an enquiry.`),
          external: true,
        }
      : null,
    hasAddress
      ? { icon: 'MapPin', label: 'Trade desk', value: address, href: null, external: false }
      : null,
  ].filter(Boolean) as Array<{
    icon: string;
    label: string;
    value: string;
    href: string | null;
    external: boolean;
  }>;

  return (
    <>
      <Seo
        title="Contact"
        description={`Contact the ${settings.companyName} trade desk for buyer enquiries, supplier partnerships and sourcing requests.`}
        image={PHOTO.tradeMeeting}
      />

      <PageHero
        kicker="Contact"
        title="Let's talk trade."
        subtitle="One short brief is all it takes to start. Choose the enquiry type that fits and tell us what you need to move."
        image={PHOTO.tradeDocuments}
      />

      {/* Channels ---------------------------------------------------- */}
      {channels.length ? (
        <Section tone="ivory" size="md">
          <div className="shell">
            <div className="grid grid-cols-1 gap-px overflow-hidden border border-navy-900/10 bg-navy-900/10 sm:grid-cols-2 lg:grid-cols-4">
              {channels.map((channel) => {
                const content = (
                  <>
                    <span className="flex h-11 w-11 items-center justify-center border border-gold-500/40 text-gold-600">
                      <Icon name={channel.icon} className="h-5 w-5" />
                    </span>
                    <span className="mt-5 block font-sans text-[10px] uppercase tracking-[0.22em] text-navy-900/45">
                      {channel.label}
                    </span>
                    <span className="mt-2 block break-words font-serif text-[19px] leading-snug text-navy-900">
                      {channel.value}
                    </span>
                  </>
                );

                return channel.href ? (
                  <a
                    key={channel.label}
                    href={channel.href}
                    {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group bg-white px-7 py-8 transition-colors duration-500 hover:bg-ivory-100"
                  >
                    {content}
                    <span className="mt-4 inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/45 transition-colors duration-400 group-hover:text-gold-600">
                      Open
                      <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                    </span>
                  </a>
                ) : (
                  <div key={channel.label} className="bg-white px-7 py-8">
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </Section>
      ) : null}

      {/* Form -------------------------------------------------------- */}
      <Section tone="white" size="lg">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">How can we help?</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">
              Choose your enquiry type.
            </h2>
            <p className="mt-6 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65">
              Buyers, suppliers and sourcing requests are routed to the right desk the moment they
              arrive. The more detail you provide, the faster we can respond with something useful.
            </p>

            <div className="mt-9 grid gap-3">
              {TABS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTab(item.value)}
                  aria-pressed={tab === item.value}
                  className={cn(
                    'flex items-center gap-4 border px-5 py-4 text-left transition-all duration-400',
                    tab === item.value
                      ? 'border-gold-500 bg-gold-500/[0.06]'
                      : 'border-navy-900/12 hover:border-navy-900/30',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center border transition-colors duration-400',
                      tab === item.value
                        ? 'border-gold-500/50 bg-white text-gold-600'
                        : 'border-navy-900/12 text-navy-900/50',
                    )}
                  >
                    <Icon name={item.icon} className="h-4.5 w-4.5" />
                  </span>
                  <span>
                    <span
                      className={cn(
                        'block font-serif text-[19px] leading-snug transition-colors duration-400',
                        tab === item.value ? 'text-gold-700' : 'text-navy-900',
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-navy-900/50">{item.description}</span>
                  </span>
                </button>
              ))}
            </div>

            {whatsapp ? (
              <a
                href={whatsappHref(whatsapp, `Hello ${settings.companyName}, I would like to discuss an enquiry.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-between gap-4 border border-[#25D366]/40 bg-[#25D366]/[0.06] px-5 py-4 transition-colors duration-400 hover:border-[#25D366]/70"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]">
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-white" aria-hidden>
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Z" />
                    </svg>
                  </span>
                  <span>
                    <span className="block font-serif text-[18px] leading-snug text-navy-900">
                      Prefer WhatsApp?
                    </span>
                    <span className="text-[12px] text-navy-900/50">Message the trade desk directly</span>
                  </span>
                </span>
                <Icon name="ArrowUpRight" className="h-4 w-4 text-navy-900/40" />
              </a>
            ) : null}
          </Reveal>

          <Reveal delay={0.1}>
            <EnquiryForm key={tab} defaultType={tab} lockType source={`contact:${tab.toLowerCase()}`} className="shadow-soft" />
          </Reveal>
        </div>
      </Section>

      <CtaBand
        kicker="Prefer to browse first?"
        title="See what we trade."
        text="Explore the catalogue, or read how a mandate moves from enquiry to delivery."
        image={PHOTO.portAtNight}
      />
    </>
  );
}

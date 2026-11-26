import { LinkButton } from '../ui/Button';
import { Reveal } from '../common/Reveal';
import { SmartImage } from '../common/SmartImage';
import { PHOTO } from '../../lib/media';
import { useContactDetails, useSettings } from '../../context/SettingsContext';
import { Icon } from '../common/Icon';
import { mailtoHref, whatsappHref } from '../../lib/utils';

/**
 * Closing call-to-action band used at the foot of the marketing pages.
 * Contact actions only appear when real details have been configured.
 */
export function CtaBand({
  kicker = 'Start a conversation',
  title = 'Tell us what you need to move.',
  text = 'Share the product, specification, volume and destination. We will come back with a clear, priced and documented route to delivery.',
  image = PHOTO.handshakeTrade,
}: {
  kicker?: string;
  title?: string;
  text?: string;
  image?: string;
}) {
  const { settings } = useSettings();
  const { email, whatsapp } = useContactDetails();

  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div aria-hidden className="absolute inset-0">
        <SmartImage src={image} alt="" ratio="aspect-auto" wrapperClassName="h-full w-full" className="opacity-20" />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,#0A1322_0%,rgba(10,19,34,0.86)_55%,rgba(16,29,50,0.78)_100%)]" />
      </div>

      <div className="shell relative grid gap-10 py-20 sm:py-28 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="block h-px w-8 bg-gold-400/70" />
            <span className="kicker text-gold-300">{kicker}</span>
          </div>
          <h2 className="mt-5 max-w-2xl font-serif text-display-sm text-white sm:text-display-md">{title}</h2>
          <p className="mt-6 max-w-xl text-[15px] leading-[1.85] text-white/60">{text}</p>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="flex flex-col gap-4 border border-white/12 bg-white/[0.04] p-7 backdrop-blur">
            <LinkButton to="/contact" variant="gold" size="lg" className="w-full">
              Request a quote
            </LinkButton>
            {email ? (
              <a
                href={mailtoHref(email, `Trade enquiry — ${settings.companyName}`)}
                className="flex w-full items-center justify-center gap-2.5 border border-white/20 px-6 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-white/85 transition-colors duration-400 hover:border-white/50 hover:bg-white/[0.06]"
              >
                <Icon name="Mail" className="h-3.5 w-3.5" />
                E-mail the trade desk
              </a>
            ) : null}
            {whatsapp ? (
              <a
                href={whatsappHref(whatsapp, `Hello ${settings.companyName}, I would like to discuss an enquiry.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 border border-white/20 px-6 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-white/85 transition-colors duration-400 hover:border-white/50 hover:bg-white/[0.06]"
              >
                <Icon name="MessageCircle" className="h-3.5 w-3.5" />
                Message on WhatsApp
              </a>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default CtaBand;

import { Link } from 'react-router-dom';
import { Logo } from '../brand/Logo';
import { Icon } from '../common/Icon';
import { GoldRule } from '../common/Section';
import { NAV_ITEMS, SERVICES } from '../../lib/content';
import { useContactDetails, useSettings } from '../../context/SettingsContext';
import { mailtoHref, telHref, whatsappHref } from '../../lib/utils';

export function Footer() {
  const { settings, error } = useSettings();
  const { email, phone, whatsapp, address, hasAddress } = useContactDetails();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#B18A48,transparent)] opacity-60"
      />

      <div className="shell grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-10">
        <div>
          <Logo size="md" tone="light" />
          <p className="mt-6 max-w-xs font-serif text-[19px] leading-snug text-white/70">
            {settings.tagline}
          </p>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/45">
            International import &amp; export house — sourcing, documentation and logistics across
            continents.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h3 className="kicker text-gold-300">Navigate</h3>
          <ul className="mt-5 space-y-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="link-underline text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Services">
          <h3 className="kicker text-gold-300">Services</h3>
          <ul className="mt-5 space-y-3">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <Link
                  to={`/services/${service.slug}`}
                  className="link-underline text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="kicker text-gold-300">Trade desk</h3>
          <ul className="mt-5 space-y-4 text-[13.5px]">
            {email ? (
              <li>
                <a href={mailtoHref(email)} className="group flex items-start gap-3 text-white/60 transition-colors hover:text-white">
                  <Icon name="Mail" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span className="link-underline break-all">{email}</span>
                </a>
              </li>
            ) : null}
            {phone ? (
              <li>
                <a href={telHref(phone)} className="group flex items-start gap-3 text-white/60 transition-colors hover:text-white">
                  <Icon name="Phone" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span className="link-underline">{phone}</span>
                </a>
              </li>
            ) : null}
            {whatsapp ? (
              <li>
                <a
                  href={whatsappHref(whatsapp, `Hello ${settings.companyName}, I would like to discuss a trade enquiry.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 text-white/60 transition-colors hover:text-white"
                >
                  <Icon name="MessageCircle" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span className="link-underline">WhatsApp</span>
                </a>
              </li>
            ) : null}
            {hasAddress ? (
              <li className="flex items-start gap-3 text-white/60">
                <Icon name="MapPin" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{address}</span>
              </li>
            ) : null}
          </ul>
          {error ? <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-white/40" role="status">{error}</p> : null}

          {settings.socials.length ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {settings.socials.map((social) => (
                <a
                  key={`${social.label}-${social.url}`}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center border border-white/15 text-white/60 transition-colors hover:border-gold-400/60 hover:text-gold-300"
                  aria-label={social.label}
                >
                  <Icon name={social.icon || 'Globe2'} className="h-4 w-4" />
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="shell">
        <GoldRule tone="light" />
        <div className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-[11.5px] tracking-wide text-white/40">
            © {year} {settings.legalName || settings.companyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/contact" className="text-[11.5px] text-white/40 transition-colors hover:text-white/80">
              Buyer enquiries
            </Link>
            <Link to="/contact" className="text-[11.5px] text-white/40 transition-colors hover:text-white/80">
              Supplier partnerships
            </Link>
            <Link to="/admin/login" className="text-[11.5px] text-white/30 transition-colors hover:text-white/70">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

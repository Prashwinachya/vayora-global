import { useState } from 'react';
import { Icon } from './Icon';

type LicenseItem =
  | { kind: 'logo'; code: string; label: string; src: string; enabled: boolean }
  | { kind: 'badge'; code: string; label: string; icon: string; enabled: boolean };

// Set enabled to false for any logo or authority that is still pending.
const LICENSE_ITEMS: LicenseItem[] = [
  { kind: 'logo', code: 'DGFT', label: 'Directorate General of Foreign Trade', src: '/licenses/dgft.png', enabled: true },
  { kind: 'logo', code: 'IEC', label: 'Import Export Code', src: '/licenses/iec.png', enabled: true },
  {
    kind: 'logo',
    code: 'FSSAI',
    label: 'Food Safety and Standards Authority of India',
    src: '/licenses/fssai.png',
    enabled: true,
  },
  { kind: 'logo', code: 'NMPA', label: 'New Mangalore Port Authority', src: '/licenses/nmpa.png', enabled: true },
  { kind: 'badge', code: 'ICEGATE', label: 'Indian Customs / ICEGATE', icon: 'Ship', enabled: true },
  { kind: 'badge', code: 'APEDA', label: 'APEDA', icon: 'Leaf', enabled: true },
  { kind: 'badge', code: 'FIEO', label: 'FIEO', icon: 'Globe2', enabled: true },
  { kind: 'badge', code: 'SPICES', label: 'Spices Board India', icon: 'Sparkles', enabled: true },
  { kind: 'badge', code: 'MSME', label: 'MSME (Udyam)', icon: 'Building2', enabled: true },
];

function LicenseLogo({ item }: { item: Extract<LicenseItem, { kind: 'logo' }> }) {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <div
      className="flex h-12 w-[92px] shrink-0 items-center justify-center border border-navy-900/10 bg-white px-2.5 sm:h-14 sm:w-[112px]"
      aria-label={`${item.code} — ${item.label}`}
      title={`${item.code} — ${item.label}`}
    >
      {unavailable ? (
        <span className="text-center font-sans text-[9px] font-semibold uppercase tracking-[0.12em] text-navy-900/65">
          {item.code}
        </span>
      ) : (
        <img
          src={item.src}
          alt=""
          className="max-h-8 max-w-full object-contain sm:max-h-9"
          loading="lazy"
          onError={() => setUnavailable(true)}
        />
      )}
    </div>
  );
}

function LicenseRow() {
  return (
    <div className="flex w-max min-w-[100vw] shrink-0 items-center justify-between gap-3 px-1 sm:gap-4">
      {LICENSE_ITEMS.filter((item) => item.enabled).map((item) => (
        <div key={item.code} className="flex shrink-0 items-center gap-2.5">
          {item.kind === 'logo' ? (
            <LicenseLogo item={item} />
          ) : (
            <div
              className="flex h-12 shrink-0 items-center gap-2.5 border border-navy-900/10 bg-white px-3 sm:h-14 sm:px-4"
              aria-label={item.label}
              title={item.label}
            >
              <span className="flex h-7 w-7 items-center justify-center border border-gold-500/35 text-gold-700">
                <Icon name={item.icon} className="h-4 w-4" />
              </span>
              <span className="whitespace-nowrap font-sans text-[9px] font-medium uppercase tracking-[0.1em] text-navy-900/70 sm:text-[10px]">
                {item.code}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function LicenseAuthorityMarquee() {
  return (
    <section
      className="group relative overflow-hidden border-b border-navy-900/10 bg-ivory-200 py-3"
      aria-label="Trade licences and authorities"
    >
      <div className="sr-only">
        Trade licences and authorities: {LICENSE_ITEMS.filter((item) => item.enabled).map((item) => item.label).join(', ')}.
      </div>
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        <LicenseRow />
        <LicenseRow />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-ivory-200 to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-ivory-200 to-transparent sm:w-16" />
    </section>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { SiteSettings } from '../lib/types';

/**
 * Default company profile used before the API responds (and as a resilient
 * fallback if the API is unreachable). Administrators can edit every field
 * from Admin → Settings.
 */
export const FALLBACK_SETTINGS: SiteSettings = {
  companyName: 'VAYORA GLOBAL',
  legalName: null,
  tagline: 'Beyond Borders. Beyond Business.',
  intro: null,
  aboutText: null,
  mission: null,
  vision: null,
  values: [],
  email: null,
  phone: null,
  whatsapp: null,
  addressLine: null,
  city: null,
  country: null,
  postalCode: null,
  socials: [],
  capabilities: [],
};

interface SettingsContextValue {
  settings: SiteSettings;
  loading: boolean;
  reload: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get<{ settings: SiteSettings }>('/settings')
      .then((response) => {
        if (active) setSettings({ ...FALLBACK_SETTINGS, ...response.settings });
      })
      .catch(() => {
        if (active) setSettings(FALLBACK_SETTINGS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [nonce]);

  const reload = useCallback(() => setNonce((value) => value + 1), []);
  const value = useMemo(() => ({ settings, loading, reload }), [settings, loading, reload]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside <SettingsProvider>');
  return context;
}

/** Contact details that are actually configured — empty fields are omitted. */
export function useContactDetails() {
  const { settings } = useSettings();
  return useMemo(() => {
    const has = (value: string | null | undefined) => Boolean(value && value.trim().length > 0);
    return {
      email: has(settings.email) ? (settings.email as string) : null,
      phone: has(settings.phone) ? (settings.phone as string) : null,
      whatsapp: has(settings.whatsapp) ? (settings.whatsapp as string) : null,
      address: [settings.addressLine, settings.city, settings.postalCode, settings.country]
        .filter((part) => part && part.trim().length > 0)
        .join(', '),
      hasAddress: has(settings.addressLine) || has(settings.city) || has(settings.country),
    };
  }, [settings]);
}

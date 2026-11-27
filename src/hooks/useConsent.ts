import { useCallback, useEffect, useState } from 'react';

export interface ConsentPreferences {
  decided: boolean;
  allowAds: boolean;
  personalizedAds: boolean;
  updatedAt: string | null;
}

const CONSENT_STORAGE_KEY = 'toolcabin-consent-v1';

const DEFAULT_CONSENT: ConsentPreferences = {
  decided: false,
  allowAds: false,
  personalizedAds: false,
  updatedAt: null,
};

type ConsentListener = (prefs: ConsentPreferences) => void;
const listeners = new Set<ConsentListener>();

function readStoredConsent(): ConsentPreferences {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    return {
      decided: Boolean(parsed.decided),
      allowAds: Boolean(parsed.allowAds),
      personalizedAds: Boolean(parsed.personalizedAds),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

export function saveConsentPreferences(next: Omit<ConsentPreferences, 'updatedAt'>): ConsentPreferences {
  const record: ConsentPreferences = {
    ...next,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((fn) => fn(record));
  return record;
}

export function useConsent() {
  const [consent, setConsent] = useState<ConsentPreferences>(() => readStoredConsent());

  useEffect(() => {
    const handler: ConsentListener = (next) => setConsent(next);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const acceptNonPersonalized = useCallback(() => {
    saveConsentPreferences({ decided: true, allowAds: true, personalizedAds: false });
  }, []);

  const acceptPersonalized = useCallback(() => {
    saveConsentPreferences({ decided: true, allowAds: true, personalizedAds: true });
  }, []);

  const declineAds = useCallback(() => {
    saveConsentPreferences({ decided: true, allowAds: false, personalizedAds: false });
  }, []);

  const resetConsent = useCallback(() => {
    try {
      localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    listeners.forEach((fn) => fn(DEFAULT_CONSENT));
  }, []);

  return {
    consent,
    acceptNonPersonalized,
    acceptPersonalized,
    declineAds,
    resetConsent,
  };
}

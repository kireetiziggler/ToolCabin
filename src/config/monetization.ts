import { isAndroidNative } from '../platform/nativeBridge';

export type AdPlacement =
  | 'header-banner'
  | 'homepage-mid'
  | 'category-top'
  | 'tool-footer'
  | 'directory-inline';

export interface AdSlotConfig {
  id: string;
  placement: AdPlacement;
  format: 'auto' | 'horizontal' | 'rectangle';
  label: string;
}

export interface AffiliateItem {
  id: string;
  category: string;
  title: string;
  description: string;
  url: string;
  active: boolean;
}

/**
 * Global master kill-switch: strictly FALSE by default across both Website (AdSense)
 * and Android App (AdMob) until publisher approval and live consent are enabled.
 */
export const ADS_ENABLED = import.meta.env.VITE_ADS_ENABLED === 'true';

/**
 * ============================================================================
 * 1. WEBSITE MONETIZATION — Google AdSense (kept completely separate from AdMob)
 * ============================================================================
 */
export const WEB_ADSENSE_CONFIG = {
  enabled:
    ADS_ENABLED &&
    !isAndroidNative() &&
    Boolean(import.meta.env.VITE_ADSENSE_PUBLISHER_ID),
  publisherId: (import.meta.env.VITE_ADSENSE_PUBLISHER_ID || '').trim(),
  slots: {
    'header-banner': (import.meta.env.VITE_AD_SLOT_HEADER || '').trim(),
    'homepage-mid': (import.meta.env.VITE_AD_SLOT_HOMEPAGE || '').trim(),
    'category-top': (import.meta.env.VITE_AD_SLOT_CATEGORY || '').trim(),
    'tool-footer': (import.meta.env.VITE_AD_SLOT_TOOL_FOOTER || '').trim(),
    'directory-inline': (import.meta.env.VITE_AD_SLOT_DIRECTORY || '').trim(),
  } as Record<AdPlacement, string>,
};

export const ADSENSE_PUBLISHER_ID = WEB_ADSENSE_CONFIG.publisherId;

export const AD_SLOTS: Record<AdPlacement, AdSlotConfig> = {
  'header-banner': {
    id: WEB_ADSENSE_CONFIG.slots['header-banner'],
    placement: 'header-banner',
    format: 'horizontal',
    label: 'Advertisement',
  },
  'homepage-mid': {
    id: WEB_ADSENSE_CONFIG.slots['homepage-mid'],
    placement: 'homepage-mid',
    format: 'auto',
    label: 'Advertisement',
  },
  'category-top': {
    id: WEB_ADSENSE_CONFIG.slots['category-top'],
    placement: 'category-top',
    format: 'horizontal',
    label: 'Advertisement',
  },
  'tool-footer': {
    id: WEB_ADSENSE_CONFIG.slots['tool-footer'],
    placement: 'tool-footer',
    format: 'auto',
    label: 'Advertisement',
  },
  'directory-inline': {
    id: WEB_ADSENSE_CONFIG.slots['directory-inline'],
    placement: 'directory-inline',
    format: 'rectangle',
    label: 'Sponsored',
  },
};

/**
 * ============================================================================
 * 2. ANDROID MONETIZATION — Google AdMob (kept completely separate from AdSense)
 * Official Google AdMob test unit IDs are used ONLY in development builds.
 * Production IDs must be supplied via build-time environment variables and
 * android/keystore/local properties—never hardcoded in source control.
 * ============================================================================
 */
export const GOOGLE_TEST_ADMOB_IDS = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  native: 'ca-app-pub-3940256099942544/2247696110',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
} as const;

const IS_DEV_MODE = Boolean(import.meta.env.DEV);

export const ANDROID_ADMOB_CONFIG = {
  enabled: ADS_ENABLED && isAndroidNative(),
  isTesting: IS_DEV_MODE,
  appId: IS_DEV_MODE
    ? GOOGLE_TEST_ADMOB_IDS.appId
    : (import.meta.env.VITE_ADMOB_APP_ID || '').trim(),
  adUnits: {
    banner: IS_DEV_MODE
      ? GOOGLE_TEST_ADMOB_IDS.banner
      : (import.meta.env.VITE_ADMOB_BANNER_ID || '').trim(),
    native: IS_DEV_MODE
      ? GOOGLE_TEST_ADMOB_IDS.native
      : (import.meta.env.VITE_ADMOB_NATIVE_ID || '').trim(),
    rewarded: IS_DEV_MODE
      ? GOOGLE_TEST_ADMOB_IDS.rewarded
      : (import.meta.env.VITE_ADMOB_REWARDED_ID || '').trim(),
  },
};

export const AFFILIATE_ENABLED = false;
export const AFFILIATE_LINKS: AffiliateItem[] = [];

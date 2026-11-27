import React, { useEffect } from 'react';
import {
  ADS_ENABLED,
  AD_SLOTS,
  ANDROID_ADMOB_CONFIG,
  WEB_ADSENSE_CONFIG,
  type AdPlacement,
} from '../../config/monetization';
import { useConsent } from '../../hooks/useConsent';
import { hideAndroidBannerAd, showAndroidBannerAd } from '../../platform/admobService';
import { isAndroidNative } from '../../platform/nativeBridge';

export interface BannerAdProps {
  placement: AdPlacement;
  className?: string;
}

/**
 * Reusable BannerAd component.
 * - Strictly disabled when ADS_ENABLED === false (default).
 * - Separates Android AdMob native banner from Website AdSense.
 * - Never overlays upload controls, conversion buttons, progress bars, or download buttons.
 */
export const BannerAd: React.FC<BannerAdProps> = ({ placement, className = '' }) => {
  const { consent } = useConsent();
  const isAndroid = isAndroidNative();

  const shouldRenderAndroidBanner =
    ADS_ENABLED &&
    isAndroid &&
    ANDROID_ADMOB_CONFIG.enabled &&
    Boolean(ANDROID_ADMOB_CONFIG.adUnits.banner) &&
    consent.allowAds;

  useEffect(() => {
    if (!shouldRenderAndroidBanner) {
      return;
    }
    let mounted = true;
    void showAndroidBannerAd(consent.personalizedAds).then(() => {
      if (!mounted) {
        void hideAndroidBannerAd();
      }
    });
    return () => {
      mounted = false;
      void hideAndroidBannerAd();
    };
  }, [shouldRenderAndroidBanner, consent.personalizedAds]);

  if (!ADS_ENABLED || !consent.allowAds) {
    return null;
  }

  if (isAndroid) {
    if (!shouldRenderAndroidBanner) return null;
    // Reserve dedicated non-overlapping safe space below page content for the native bottom banner
    return (
      <div
        aria-label="Advertisement spacer"
        data-ad-platform="admob"
        data-ad-placement={placement}
        className={`no-print h-[68px] w-full ${className}`}
      />
    );
  }

  if (!WEB_ADSENSE_CONFIG.enabled) {
    return null;
  }

  const slot = AD_SLOTS[placement];
  if (!slot?.id) {
    return null;
  }

  return (
    <aside
      aria-label={slot.label}
      data-ad-platform="adsense"
      data-ad-placement={placement}
      className={`no-print my-6 flex min-h-[90px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40 ${className}`}
    >
      <span className="mb-1.5 text-[11px] font-medium tracking-wide text-slate-400">
        {slot.label}
      </span>
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={WEB_ADSENSE_CONFIG.publisherId}
        data-ad-slot={slot.id}
        data-ad-format={slot.format}
        data-full-width-responsive="true"
      />
    </aside>
  );
};

import React from 'react';
import {
  ADS_ENABLED,
  AD_SLOTS,
  ANDROID_ADMOB_CONFIG,
  WEB_ADSENSE_CONFIG,
} from '../../config/monetization';
import { useConsent } from '../../hooks/useConsent';
import { isAndroidNative } from '../../platform/nativeBridge';

export interface NativeAdProps {
  placementLabel?: string;
  className?: string;
}

/**
 * Reusable NativeAd card container for directory or category listing feeds.
 * - Disabled when ADS_ENABLED === false (default) or without user ad consent.
 * - Clearly labeled as "Sponsored" and never placed near file upload or download buttons.
 */
export const NativeAd: React.FC<NativeAdProps> = ({
  placementLabel = 'Sponsored',
  className = '',
}) => {
  const { consent } = useConsent();

  if (!ADS_ENABLED || !consent.allowAds) {
    return null;
  }

  const isAndroid = isAndroidNative();
  const unitId = isAndroid
    ? ANDROID_ADMOB_CONFIG.adUnits.native
    : AD_SLOTS['directory-inline'].id;

  if (!unitId) return null;
  if (!isAndroid && !WEB_ADSENSE_CONFIG.enabled) return null;

  return (
    <aside
      aria-label={placementLabel}
      data-ad-platform={isAndroid ? 'admob-native' : 'adsense-native'}
      data-ad-unit={unitId}
      className={`no-print rounded-xl border border-slate-200/90 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#0f1624] ${className}`}
    >
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium">{placementLabel}</span>
        {isAndroid && ANDROID_ADMOB_CONFIG.isTesting && (
          <span className="font-mono text-[11px]">AdMob Test Mode</span>
        )}
      </div>
      {!isAndroid ? (
        <ins
          className="adsbygoogle mt-2 block w-full"
          data-ad-client={WEB_ADSENSE_CONFIG.publisherId}
          data-ad-slot={unitId}
          data-ad-format="fluid"
        />
      ) : (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          Native Android AdMob container bound to configured native unit ID.
        </p>
      )}
    </aside>
  );
};

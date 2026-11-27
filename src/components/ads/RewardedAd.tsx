import React, { useState } from 'react';
import { Gift, Loader2 } from 'lucide-react';
import { ADS_ENABLED, ANDROID_ADMOB_CONFIG } from '../../config/monetization';
import { useConsent } from '../../hooks/useConsent';
import { showAndroidRewardedAd } from '../../platform/admobService';
import { isAndroidNative } from '../../platform/nativeBridge';

export interface RewardedAdProps {
  label?: string;
  onRewardEarned?: () => void;
  className?: string;
}

/**
 * Optional, strictly user-initiated RewardedAd button for Android AdMob.
 * - Never gates core tools behind mandatory ads.
 * - Disabled when ADS_ENABLED === false (default), on Web, or without ad consent.
 */
export const RewardedAd: React.FC<RewardedAdProps> = ({
  label = 'Support ToolCabin (Optional Ad)',
  onRewardEarned,
  className = '',
}) => {
  const { consent } = useConsent();
  const [loading, setLoading] = useState(false);

  if (
    !ADS_ENABLED ||
    !isAndroidNative() ||
    !ANDROID_ADMOB_CONFIG.enabled ||
    !ANDROID_ADMOB_CONFIG.adUnits.rewarded ||
    !consent.allowAds
  ) {
    return null;
  }

  const handleClick = async () => {
    setLoading(true);
    try {
      const completed = await showAndroidRewardedAd(consent.personalizedAds);
      if (completed && onRewardEarned) {
        onRewardEarned();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-200 dark:hover:bg-slate-800 ${className}`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Gift className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
      )}
      <span>{loading ? 'Loading ad...' : label}</span>
    </button>
  );
};

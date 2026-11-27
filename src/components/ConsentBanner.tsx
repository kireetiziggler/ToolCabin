import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { ADS_ENABLED } from '../config/monetization';
import { useConsent } from '../hooks/useConsent';

/**
 * Non-intrusive consent banner that appears ONLY when ADS_ENABLED is true
 * and the user has not yet recorded a consent preference.
 */
export const ConsentBanner: React.FC = () => {
  const { consent, acceptNonPersonalized, acceptPersonalized, declineAds } = useConsent();

  if (!ADS_ENABLED || consent.decided) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Privacy and advertising consent"
      className="no-print fixed inset-x-4 bottom-20 z-50 mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl md:bottom-5 dark:border-slate-700 dark:bg-[#0f1624]"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        <div className="flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <p className="font-display text-sm font-semibold text-slate-950 dark:text-white">
            Your privacy &amp; advertising choices
          </p>
          <p className="mt-1">
            Your files and documents stay locally on your device. To keep utilities free, we display non-intrusive ads only with your consent. Read our{' '}
            <Link to="/privacy" className="font-semibold text-blue-600 underline dark:text-blue-400">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={acceptNonPersonalized}
              className="min-h-[40px] rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Allow Non-Personalized Ads
            </button>
            <button
              type="button"
              onClick={acceptPersonalized}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Allow Personalized Ads
            </button>
            <button
              type="button"
              onClick={declineAds}
              className="min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Decline Ads
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive preference control card embedded inside Privacy & Cookie Policy pages.
 */
export const ConsentPreferencesCard: React.FC = () => {
  const { consent, acceptNonPersonalized, acceptPersonalized, declineAds } = useConsent();

  const statusLabel = !ADS_ENABLED
    ? 'Advertising is currently disabled globally (ADS_ENABLED = false).'
    : !consent.decided
    ? 'No preference saved yet (ads paused until you choose).'
    : !consent.allowAds
    ? 'Advertising declined.'
    : consent.personalizedAds
    ? 'Personalized advertising enabled.'
    : 'Non-personalized advertising enabled.';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0f1624]">
      <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
        Manage Privacy &amp; Ad Consent Preferences
      </h3>
      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
        Current status: <span className="font-medium text-slate-900 dark:text-slate-100">{statusLabel}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={declineAds}
          className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          Decline Ads
        </button>
        <button
          type="button"
          onClick={acceptNonPersonalized}
          className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          Non-Personalized Only
        </button>
        <button
          type="button"
          onClick={acceptPersonalized}
          className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          Allow Personalized
        </button>
      </div>
    </div>
  );
};

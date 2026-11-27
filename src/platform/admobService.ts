import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  type BannerAdOptions,
  type RewardAdOptions,
} from '@capacitor-community/admob';
import { ANDROID_ADMOB_CONFIG } from '../config/monetization';
import { isAndroidNative } from './nativeBridge';

let initialized = false;

export async function initializeAdMobIfEligible(
  personalizedAdsAllowed: boolean
): Promise<boolean> {
  if (!ANDROID_ADMOB_CONFIG.enabled || !isAndroidNative()) {
    return false;
  }
  if (initialized) return true;

  try {
    await AdMob.initialize({
      initializeForTesting: ANDROID_ADMOB_CONFIG.isTesting,
    });
    if (!personalizedAdsAllowed) {
      await AdMob.setApplicationMuted({ muted: false }).catch(() => {});
    }
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

export async function showAndroidBannerAd(
  personalizedAdsAllowed: boolean
): Promise<boolean> {
  if (!ANDROID_ADMOB_CONFIG.enabled || !isAndroidNative()) return false;
  const adId = ANDROID_ADMOB_CONFIG.adUnits.banner;
  if (!adId) return false;

  const ready = await initializeAdMobIfEligible(personalizedAdsAllowed);
  if (!ready) return false;

  const options: BannerAdOptions = {
    adId,
    adSize: BannerAdSize.ADAPTIVE_BANNER,
    position: BannerAdPosition.BOTTOM_CENTER,
    margin: 60, // Clears the mobile bottom navigation bar and never overlays controls
    isTesting: ANDROID_ADMOB_CONFIG.isTesting,
    npa: !personalizedAdsAllowed,
  };

  try {
    await AdMob.showBanner(options);
    return true;
  } catch {
    return false;
  }
}

export async function hideAndroidBannerAd(): Promise<void> {
  if (!isAndroidNative() || !initialized) return;
  try {
    await AdMob.removeBanner();
  } catch {
    // Ignore if no banner is currently active
  }
}

export async function showAndroidRewardedAd(
  personalizedAdsAllowed: boolean
): Promise<boolean> {
  if (!ANDROID_ADMOB_CONFIG.enabled || !isAndroidNative()) return false;
  const adId = ANDROID_ADMOB_CONFIG.adUnits.rewarded;
  if (!adId) return false;

  const ready = await initializeAdMobIfEligible(personalizedAdsAllowed);
  if (!ready) return false;

  const options: RewardAdOptions = {
    adId,
    isTesting: ANDROID_ADMOB_CONFIG.isTesting,
    npa: !personalizedAdsAllowed,
  };

  try {
    await AdMob.prepareRewardVideoAd(options);
    await AdMob.showRewardVideoAd();
    return true;
  } catch {
    return false;
  }
}

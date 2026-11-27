import React from 'react';
import type { AdPlacement } from '../config/monetization';
import { BannerAd } from './ads/BannerAd';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

/**
 * Delegates cleanly to BannerAd, which stays disabled while ADS_ENABLED = false
 * and separates Website AdSense from Android AdMob.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '' }) => {
  return <BannerAd placement={placement} className={className} />;
};

import { isNativePlatform } from './nativeBridge';

const CONFIGURED_API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!isNativePlatform()) {
    return normalizedPath;
  }
  if (CONFIGURED_API_BASE && /^https:\/\//i.test(CONFIGURED_API_BASE)) {
    return `${CONFIGURED_API_BASE}${normalizedPath}`;
  }
  return normalizedPath;
}

export interface CurrencyRatesResult {
  base: string;
  rates: Record<string, number>;
  provider: string;
  providerUrl: string;
  lastUpdatedUtc: string;
  cachedAtUtc: string;
  disclaimer: string;
}

/**
 * Fetches live exchange rates through the Express proxy on Web (or configured HTTPS backend on Android),
 * with a clean direct keyless HTTPS fallback when running packaged inside Capacitor Android without a custom backend URL.
 */
export async function fetchLiveCurrencyRates(base: string): Promise<CurrencyRatesResult> {
  const code = base.trim().toUpperCase();
  const shouldUseDirectNativeFallback = isNativePlatform() && !CONFIGURED_API_BASE;

  if (!shouldUseDirectNativeFallback) {
    const res = await fetch(resolveApiUrl(`/api/currency/rates?base=${encodeURIComponent(code)}`));
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Exchange rate service returned an error.');
    }
    return json as CurrencyRatesResult;
  }

  // Direct keyless HTTPS fetch for standalone Capacitor Android builds without a configured custom backend
  try {
    const primaryRes = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(code)}`);
    if (!primaryRes.ok) throw new Error('Primary rate provider unavailable');
    const data = (await primaryRes.json()) as {
      result?: string;
      base_code?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    if (data.result !== 'success' || !data.rates) {
      throw new Error('Unexpected primary provider response');
    }
    return {
      base: data.base_code || code,
      rates: { [code]: 1, ...data.rates },
      provider: 'ExchangeRate-API (Open Access)',
      providerUrl: 'https://www.exchangerate-api.com',
      lastUpdatedUtc: data.time_last_update_utc
        ? new Date(data.time_last_update_utc).toISOString()
        : new Date().toISOString(),
      cachedAtUtc: new Date().toISOString(),
      disclaimer:
        'Indicative mid-market reference rates for informational use only. Actual bank, forex, and card rates will differ.',
    };
  } catch {
    const fallbackRes = await fetch(
      `https://api.frankfurter.app/latest?from=${encodeURIComponent(code)}`
    );
    if (!fallbackRes.ok) {
      throw new Error('Exchange rate providers are temporarily unreachable.');
    }
    const data = (await fallbackRes.json()) as {
      base?: string;
      date?: string;
      rates?: Record<string, number>;
    };
    if (!data.rates) {
      throw new Error('Unexpected fallback provider response');
    }
    return {
      base: data.base || code,
      rates: { [code]: 1, ...data.rates },
      provider: 'Frankfurter (ECB Reference Rates)',
      providerUrl: 'https://www.frankfurter.app',
      lastUpdatedUtc: data.date
        ? new Date(`${data.date}T16:00:00Z`).toISOString()
        : new Date().toISOString(),
      cachedAtUtc: new Date().toISOString(),
      disclaimer:
        'Indicative ECB reference rates for informational use only. Actual bank, forex, and card rates will differ.',
    };
  }
}

export interface YouTubeOembedResult {
  videoId: string;
  title: string;
  authorName: string;
  authorUrl: string;
  thumbnailUrl: string;
  providerName: string;
}

export async function fetchYouTubePublicMetadata(videoId: string): Promise<YouTubeOembedResult> {
  const shouldUseDirectNativeFallback = isNativePlatform() && !CONFIGURED_API_BASE;
  if (!shouldUseDirectNativeFallback) {
    const res = await fetch(resolveApiUrl(`/api/youtube/oembed?id=${encodeURIComponent(videoId)}`));
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Could not load public metadata.');
    }
    return json as YouTubeOembedResult;
  }

  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    `https://www.youtube.com/watch?v=${videoId}`
  )}&format=json`;
  const res = await fetch(oembedUrl);
  if (!res.ok) {
    throw new Error('Public metadata is unavailable for this video.');
  }
  const data = (await res.json()) as {
    title?: string;
    author_name?: string;
    author_url?: string;
    thumbnail_url?: string;
    provider_name?: string;
  };
  return {
    videoId,
    title: data.title || '',
    authorName: data.author_name || '',
    authorUrl: data.author_url || '',
    thumbnailUrl: data.thumbnail_url || '',
    providerName: data.provider_name || 'YouTube',
  };
}

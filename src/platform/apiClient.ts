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

async function fetchJsonSafe<T>(url: string, timeoutMs = 7000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`);
    }
    if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
      throw new Error('Unexpected non-JSON response');
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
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

const CURRENCY_CACHE_PREFIX = 'toolcabin-fx-v1:';
const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000;

function readSessionRates(base: string): CurrencyRatesResult | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(`${CURRENCY_CACHE_PREFIX}${base}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { expiresAt: number; payload: CurrencyRatesResult };
    if (parsed.expiresAt > Date.now() && parsed.payload?.rates) {
      return parsed.payload;
    }
  } catch {
    // ignore storage restrictions
  }
  return null;
}

function writeSessionRates(base: string, payload: CurrencyRatesResult): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(
      `${CURRENCY_CACHE_PREFIX}${base}`,
      JSON.stringify({ expiresAt: Date.now() + CLIENT_CACHE_TTL_MS, payload })
    );
  } catch {
    // ignore quota errors
  }
}

async function fetchDirectCurrencyFallback(code: string): Promise<CurrencyRatesResult> {
  // Provider 1: ExchangeRate-API Open Access (CORS enabled)
  try {
    const data = await fetchJsonSafe<{
      result?: string;
      base_code?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    }>(`https://open.er-api.com/v6/latest/${encodeURIComponent(code)}`);
    if (data.result === 'success' && data.rates) {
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
    }
  } catch {
    // Cascade to Frankfurter ECB
  }

  // Provider 2: Frankfurter ECB Reference Rates (CORS enabled)
  try {
    const data = await fetchJsonSafe<{
      base?: string;
      date?: string;
      rates?: Record<string, number>;
    }>(`https://api.frankfurter.app/latest?from=${encodeURIComponent(code)}`);
    if (data.rates) {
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
  } catch {
    // Cascade to jsDelivr Currency CDN
  }

  // Provider 3: fawazahmed0 Currency API via jsDelivr CDN (CORS enabled, 150+ currencies)
  const lower = code.toLowerCase();
  const cdn = await fetchJsonSafe<Record<string, unknown>>(
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(
      lower
    )}.json`
  );
  const rawRates = cdn[lower];
  if (!rawRates || typeof rawRates !== 'object') {
    throw new Error('Live exchange rate providers are temporarily unreachable.');
  }
  const normalizedRates: Record<string, number> = { [code]: 1 };
  for (const [k, v] of Object.entries(rawRates as Record<string, unknown>)) {
    const upper = k.toUpperCase();
    if (/^[A-Z]{3}$/.test(upper) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      normalizedRates[upper] = v;
    }
  }
  const dateStr = typeof cdn.date === 'string' ? cdn.date : '';
  return {
    base: code,
    rates: normalizedRates,
    provider: 'Public Exchange Rate Feed (jsDelivr CDN)',
    providerUrl: 'https://github.com/fawazahmed0/exchange-api',
    lastUpdatedUtc: dateStr ? new Date(`${dateStr}T16:00:00Z`).toISOString() : new Date().toISOString(),
    cachedAtUtc: new Date().toISOString(),
    disclaimer:
      'Indicative public reference rates for informational use only. Actual bank, forex, and card rates will differ.',
  };
}

/**
 * Fetches live exchange rates via the Express proxy first on Web (or configured HTTPS backend on Android),
 * and seamlessly cascades to direct CORS-enabled keyless HTTPS public providers if the proxy is unavailable
 * (e.g., static hosting, preview CDN, or standalone Capacitor Android builds).
 */
export async function fetchLiveCurrencyRates(
  base: string,
  options?: { forceRefresh?: boolean }
): Promise<CurrencyRatesResult> {
  const code = base.trim().toUpperCase();
  if (!options?.forceRefresh) {
    const cached = readSessionRates(code);
    if (cached) return cached;
  }

  const skipLocalProxy = isNativePlatform() && !CONFIGURED_API_BASE;

  if (!skipLocalProxy) {
    try {
      const json = await fetchJsonSafe<CurrencyRatesResult>(
        resolveApiUrl(`/api/currency/rates?base=${encodeURIComponent(code)}`)
      );
      if (json && json.rates && typeof json.rates === 'object') {
        writeSessionRates(code, json);
        return json;
      }
    } catch {
      // Automatically fall back to direct CORS-enabled public feeds
    }
  }

  const fallback = await fetchDirectCurrencyFallback(code);
  writeSessionRates(code, fallback);
  return fallback;
}

export interface YouTubeOembedResult {
  videoId: string;
  title: string;
  authorName: string;
  authorUrl: string;
  thumbnailUrl: string;
  providerName: string;
}

/**
 * Fetches public YouTube oEmbed metadata via the Express proxy first,
 * and seamlessly falls back to CORS-enabled noembed.com on static builds or Capacitor Android.
 */
export async function fetchYouTubePublicMetadata(videoId: string): Promise<YouTubeOembedResult> {
  const skipLocalProxy = isNativePlatform() && !CONFIGURED_API_BASE;

  if (!skipLocalProxy) {
    try {
      const json = await fetchJsonSafe<YouTubeOembedResult>(
        resolveApiUrl(`/api/youtube/oembed?id=${encodeURIComponent(videoId)}`)
      );
      if (json && json.videoId) {
        return json;
      }
    } catch {
      // Automatically fall back to CORS-enabled noembed.com
    }
  }

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const data = await fetchJsonSafe<{
    title?: string;
    author_name?: string;
    author_url?: string;
    thumbnail_url?: string;
    provider_name?: string;
    error?: string;
  }>(`https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`);

  if (data.error) {
    throw new Error('Public metadata is unavailable for this video.');
  }

  return {
    videoId,
    title: data.title || '',
    authorName: data.author_name || '',
    authorUrl: data.author_url || '',
    thumbnailUrl: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    providerName: data.provider_name || 'YouTube',
  };
}

export type YouTubeThumbnailQuality = 'maxresdefault' | 'sddefault' | 'hqdefault' | 'mqdefault';

/**
 * Downloads a public YouTube video thumbnail as a Blob via the server proxy (with direct ytimg fallback).
 */
export async function fetchYouTubeThumbnailBlob(
  videoId: string,
  quality: YouTubeThumbnailQuality
): Promise<Blob> {
  const skipLocalProxy = isNativePlatform() && !CONFIGURED_API_BASE;
  if (!skipLocalProxy) {
    try {
      const res = await fetch(
        resolveApiUrl(
          `/api/youtube/thumbnail?id=${encodeURIComponent(videoId)}&quality=${encodeURIComponent(
            quality
          )}`
        )
      );
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && ct.startsWith('image/')) {
        return await res.blob();
      }
    } catch {
      // Fall back to direct ytimg fetch
    }
  }

  const directRes = await fetch(`https://i.ytimg.com/vi/${videoId}/${quality}.jpg`);
  if (!directRes.ok) {
    throw new Error('Selected thumbnail resolution is not available for this video.');
  }
  return await directRes.blob();
}

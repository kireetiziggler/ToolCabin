export interface ExchangeRatesPayload {
  base: string;
  rates: Record<string, number>;
  provider: string;
  providerUrl: string;
  lastUpdatedUtc: string;
  cachedAtUtc: string;
  disclaimer: string;
}

interface CacheRecord {
  data: ExchangeRatesPayload;
  expiresAt: number;
}

const DEFAULT_PRIMARY_API_URL = 'https://open.er-api.com/v6/latest';
const DEFAULT_FALLBACK_API_URL = 'https://api.frankfurter.app/latest';
const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const ALLOWED_PROVIDER_HOSTS = new Set([
  'open.er-api.com',
  'v6.exchangerate-api.com',
  'api.exchangerate-api.com',
  'api.frankfurter.app',
  'api.frankfurter.dev',
  'api.currencyapi.com',
  'openexchangerates.org',
]);

const cache = new Map<string, CacheRecord>();
const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/;

export function isValidCurrencyCode(code: string): boolean {
  return CURRENCY_CODE_REGEX.test(code);
}

export function isAllowedCurrencyProviderUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_PROVIDER_HOSTS.has(host);
  } catch {
    return false;
  }
}

function getCacheTtlMs(): number {
  const parsed = Number(process.env.CURRENCY_CACHE_TTL_MS);
  if (Number.isFinite(parsed) && parsed >= 60_000 && parsed <= 86_400_000) {
    return parsed;
  }
  return DEFAULT_CACHE_TTL_MS;
}

function resolveValidatedBaseUrl(envValue: string | undefined, fallback: string): string {
  const trimmed = (envValue || '').trim().replace(/\/+$/, '');
  if (trimmed && isAllowedCurrencyProviderUrl(trimmed)) {
    return trimmed;
  }
  return fallback;
}

async function fetchWithTimeout(
  url: string,
  extraHeaders: Record<string, string> = {},
  timeoutMs = 7000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ToolCabin-CurrencyProxy/1.0',
        ...extraHeaders,
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFromPrimaryProvider(base: string): Promise<ExchangeRatesPayload> {
  const baseUrl = resolveValidatedBaseUrl(process.env.CURRENCY_API_URL, DEFAULT_PRIMARY_API_URL);
  const apiKey = (process.env.CURRENCY_API_KEY || '').trim();
  const parsed = new URL(baseUrl);

  let targetUrl = `${baseUrl}/${encodeURIComponent(base)}`;
  const headers: Record<string, string> = {};

  if (parsed.hostname === 'api.frankfurter.app' || parsed.hostname === 'api.frankfurter.dev') {
    targetUrl = `${baseUrl}?from=${encodeURIComponent(base)}`;
  } else if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
    headers.apikey = apiKey;
  }

  const res = await fetchWithTimeout(targetUrl, headers);
  if (!res.ok) {
    throw new Error(`Primary currency provider returned status ${res.status}`);
  }
  const json = (await res.json()) as {
    result?: string;
    base?: string;
    base_code?: string;
    date?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
    conversion_rates?: Record<string, number>;
  };

  const rates = json.rates || json.conversion_rates;
  if (!rates || typeof rates !== 'object') {
    throw new Error('Unexpected response payload from primary currency provider');
  }

  return {
    base: json.base_code || json.base || base,
    rates: { [base]: 1, ...rates },
    provider:
      parsed.hostname === 'open.er-api.com'
        ? 'ExchangeRate-API (Open Access)'
        : parsed.hostname,
    providerUrl: `${parsed.protocol}//${parsed.hostname}`,
    lastUpdatedUtc: json.time_last_update_utc
      ? new Date(json.time_last_update_utc).toISOString()
      : json.date
      ? new Date(`${json.date}T16:00:00Z`).toISOString()
      : new Date().toISOString(),
    cachedAtUtc: new Date().toISOString(),
    disclaimer:
      'Indicative mid-market reference rates for informational use only. Banks, card issuers, and remittance providers apply their own spreads and fees.',
  };
}

async function fetchFromFallbackProvider(base: string): Promise<ExchangeRatesPayload> {
  const baseUrl = resolveValidatedBaseUrl(
    process.env.CURRENCY_FALLBACK_API_URL,
    DEFAULT_FALLBACK_API_URL
  );
  const url = `${baseUrl}?from=${encodeURIComponent(base)}`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`Fallback currency provider returned status ${res.status}`);
  }
  const json = (await res.json()) as {
    base?: string;
    date?: string;
    rates?: Record<string, number>;
  };
  if (!json.rates || typeof json.rates !== 'object') {
    throw new Error('Unexpected response payload from fallback currency provider');
  }
  return {
    base: json.base || base,
    rates: { [base]: 1, ...json.rates },
    provider: 'Frankfurter (European Central Bank Reference Rates)',
    providerUrl: 'https://www.frankfurter.app',
    lastUpdatedUtc: json.date
      ? new Date(`${json.date}T16:00:00Z`).toISOString()
      : new Date().toISOString(),
    cachedAtUtc: new Date().toISOString(),
    disclaimer:
      'Indicative ECB reference rates for informational use only. Actual bank, forex, and card transaction rates will differ.',
  };
}

async function fetchFromCdnFallbackProvider(base: string): Promise<ExchangeRatesPayload> {
  const lower = base.toLowerCase();
  const url = `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(
    lower
  )}.json`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`CDN currency provider returned status ${res.status}`);
  }
  const json = (await res.json()) as Record<string, unknown>;
  const rawRates = json[lower];
  if (!rawRates || typeof rawRates !== 'object') {
    throw new Error('Unexpected response payload from CDN currency provider');
  }
  const normalizedRates: Record<string, number> = { [base]: 1 };
  for (const [k, v] of Object.entries(rawRates as Record<string, unknown>)) {
    const code = k.toUpperCase();
    if (/^[A-Z]{3}$/.test(code) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      normalizedRates[code] = v;
    }
  }
  const dateStr = typeof json.date === 'string' ? json.date : '';
  return {
    base,
    rates: normalizedRates,
    provider: 'Currency API (jsDelivr Public Reference Feed)',
    providerUrl: 'https://github.com/fawazahmed0/exchange-api',
    lastUpdatedUtc: dateStr ? new Date(`${dateStr}T16:00:00Z`).toISOString() : new Date().toISOString(),
    cachedAtUtc: new Date().toISOString(),
    disclaimer:
      'Indicative public reference rates for informational use only. Actual bank, forex, and card transaction rates will differ.',
  };
}

export async function getExchangeRates(rawBase: string): Promise<ExchangeRatesPayload> {
  const base = rawBase.trim().toUpperCase();
  if (!isValidCurrencyCode(base)) {
    throw new Error('Invalid 3-letter ISO currency code');
  }

  const now = Date.now();
  const cached = cache.get(base);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  let payload: ExchangeRatesPayload;
  try {
    payload = await fetchFromPrimaryProvider(base);
  } catch {
    try {
      payload = await fetchFromFallbackProvider(base);
    } catch {
      payload = await fetchFromCdnFallbackProvider(base);
    }
  }

  cache.set(base, { data: payload, expiresAt: now + getCacheTtlMs() });
  return payload;
}

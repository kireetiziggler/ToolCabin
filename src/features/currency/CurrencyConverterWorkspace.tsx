import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRightLeft, RefreshCw, Search } from 'lucide-react';
import { fetchLiveCurrencyRates } from '../../platform/apiClient';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface CurrencyRatesResponse {
  base: string;
  rates: Record<string, number>;
  provider: string;
  providerUrl: string;
  lastUpdatedUtc: string;
  cachedAtUtc: string;
  disclaimer: string;
}

interface CurrencyMeta {
  code: string;
  name: string;
  flag: string;
}

const FEATURED_CURRENCIES: CurrencyMeta[] = [
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
  { code: 'THB', name: 'Thai Baht', flag: '🇹🇭' },
  { code: 'KRW', name: 'South Korean Won', flag: '🇰🇷' },
];

const POPULAR_PAIRS: Array<[string, string]> = [
  ['USD', 'INR'],
  ['EUR', 'INR'],
  ['GBP', 'INR'],
  ['AED', 'INR'],
  ['SGD', 'INR'],
  ['AUD', 'INR'],
  ['INR', 'USD'],
];

interface HistoryItem {
  amount: number;
  from: string;
  to: string;
  result: number;
  rate: number;
  at: string;
}

export const CurrencyConverterWorkspace: React.FC = () => {
  const [amount, setAmount] = useState('100');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('INR');
  const [filterText, setFilterText] = useState('');
  const [ratesData, setRatesData] = useState<CurrencyRatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useGlobalProgressSync(loading, null, 'Fetching live exchange rates');

  const fetchRates = useCallback(async (base: string, forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const json = await fetchLiveCurrencyRates(base, { forceRefresh });
      setRatesData(json);
    } catch (err) {
      setRatesData(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch live exchange rates. Please check your connection and retry.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates(fromCurrency, false);
  }, [fromCurrency, fetchRates]);

  const currencyNames = useMemo(() => {
    const map = new Map<string, CurrencyMeta>();
    FEATURED_CURRENCIES.forEach((c) => map.set(c.code, c));
    let displayNames: Intl.DisplayNames | null = null;
    try {
      displayNames = new Intl.DisplayNames(['en'], { type: 'currency' });
    } catch {
      displayNames = null;
    }

    const allCodes = ratesData ? Object.keys(ratesData.rates) : FEATURED_CURRENCIES.map((c) => c.code);
    const list: CurrencyMeta[] = allCodes.map((code) => {
      const known = map.get(code);
      if (known) return known;
      return {
        code,
        name: displayNames?.of(code) || code,
        flag: '🌐',
      };
    });

    // Keep featured currencies at top, rest alphabetical
    const featuredCodes = new Set(FEATURED_CURRENCIES.map((c) => c.code));
    const top = list.filter((c) => featuredCodes.has(c.code));
    const rest = list
      .filter((c) => !featuredCodes.has(c.code))
      .sort((a, b) => a.code.localeCompare(b.code));
    return [...top, ...rest];
  }, [ratesData]);

  const filteredCurrencies = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return currencyNames;
    return currencyNames.filter(
      (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
  }, [currencyNames, filterText]);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const unitRate = ratesData?.rates?.[toCurrency];
  const convertedAmount = typeof unitRate === 'number' ? numericAmount * unitRate : null;

  const saveToHistory = () => {
    if (convertedAmount === null || typeof unitRate !== 'number') return;
    setHistory((prev) =>
      [
        {
          amount: numericAmount,
          from: fromCurrency,
          to: toCurrency,
          result: convertedAmount,
          rate: unitRate,
          at: new Date().toLocaleTimeString(),
        },
        ...prev,
      ].slice(0, 6)
    );
  };

  return (
    <div className="space-y-6">
      {/* Popular Pair Shortcuts */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Popular pairs:</span>
        {POPULAR_PAIRS.map(([from, to]) => (
          <button
            key={`${from}-${to}`}
            type="button"
            onClick={() => {
              setFromCurrency(from);
              setToCurrency(to);
            }}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
              fromCurrency === from && toCurrency === to
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {from} → {to}
          </button>
        ))}
      </div>

      {/* Filter currencies */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Filter currencies (e.g. INR, Dirham, Yen)..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      {/* Converter Inputs */}
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto_1fr]">
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Amount
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          From Currency
          <select
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {filteredCurrencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code} — {c.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            setFromCurrency(toCurrency);
            setToCurrency(fromCurrency);
          }}
          aria-label="Swap currencies"
          className="inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowRightLeft className="h-4 w-4" />
        </button>

        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          To Currency
          <select
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {filteredCurrencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code} — {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Live Result Panel */}
      {loading ? (
        <div className="animate-pulse rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-8 w-64 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : error ? (
        <div role="alert" className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchRates(fromCurrency, true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry Live Rates</span>
          </button>
        </div>
      ) : ratesData && convertedAmount !== null && typeof unitRate === 'number' ? (
        <div className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
                {numericAmount.toLocaleString()} {fromCurrency} =
              </p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-blue-800 dark:text-blue-200">
                {convertedAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 4,
                })}{' '}
                {toCurrency}
              </p>
              <p className="mt-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                1 {fromCurrency} = {unitRate.toFixed(6)} {toCurrency} · 1 {toCurrency} ={' '}
                {(1 / unitRate).toFixed(6)} {fromCurrency}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={saveToHistory}
                className="rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs font-medium text-blue-800 hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-200"
              >
                Pin to History
              </button>
              <button
                type="button"
                onClick={() => fetchRates(fromCurrency, true)}
                aria-label="Refresh rates"
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="border-t border-blue-200/70 pt-3 text-xs text-slate-600 dark:border-blue-900/50 dark:text-slate-400">
            <p>
              Source: <strong>{ratesData.provider}</strong> · Last updated:{' '}
              <span className="font-mono">{new Date(ratesData.lastUpdatedUtc).toLocaleString()}</span> ·{' '}
              {Object.keys(ratesData.rates).length} currencies available
            </p>
            <p className="mt-1">{ratesData.disclaimer}</p>
          </div>
        </div>
      ) : ratesData ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          Rate for <strong>{toCurrency}</strong> is unavailable in the active reference feed. Choose another target currency or refresh live rates.
        </div>
      ) : null}

      {/* Recent Pinned History */}
      {history.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Recent Conversion History (Session)
          </h3>
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {history.map((h, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 font-mono tabular-nums">
                <span>
                  {h.amount.toLocaleString()} {h.from} → <strong>{h.result.toFixed(2)} {h.to}</strong>
                </span>
                <span className="text-slate-500">Rate {h.rate.toFixed(4)} · {h.at}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

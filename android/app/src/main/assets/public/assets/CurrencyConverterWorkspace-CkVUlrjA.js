import { A as ArrowRightLeft, M as require_react, R as __toESM, b as RefreshCw, r as useGlobalProgressSync, u as require_jsx_runtime, y as Search } from "./index-m1wy6nG2.js";
import { t as CircleAlert } from "./circle-alert-zvq-YSvt.js";
import { t as fetchLiveCurrencyRates } from "./apiClient-DSM4mjDY.js";
// src/features/currency/CurrencyConverterWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var FEATURED_CURRENCIES = [
	{
		code: "INR",
		name: "Indian Rupee",
		flag: "🇮🇳"
	},
	{
		code: "USD",
		name: "US Dollar",
		flag: "🇺🇸"
	},
	{
		code: "EUR",
		name: "Euro",
		flag: "🇪🇺"
	},
	{
		code: "GBP",
		name: "British Pound",
		flag: "🇬🇧"
	},
	{
		code: "AED",
		name: "UAE Dirham",
		flag: "🇦🇪"
	},
	{
		code: "SAR",
		name: "Saudi Riyal",
		flag: "🇸🇦"
	},
	{
		code: "SGD",
		name: "Singapore Dollar",
		flag: "🇸🇬"
	},
	{
		code: "AUD",
		name: "Australian Dollar",
		flag: "🇦🇺"
	},
	{
		code: "CAD",
		name: "Canadian Dollar",
		flag: "🇨🇦"
	},
	{
		code: "JPY",
		name: "Japanese Yen",
		flag: "🇯🇵"
	},
	{
		code: "CHF",
		name: "Swiss Franc",
		flag: "🇨🇭"
	},
	{
		code: "CNY",
		name: "Chinese Yuan",
		flag: "🇨🇳"
	},
	{
		code: "NZD",
		name: "New Zealand Dollar",
		flag: "🇳🇿"
	},
	{
		code: "MYR",
		name: "Malaysian Ringgit",
		flag: "🇲🇾"
	},
	{
		code: "THB",
		name: "Thai Baht",
		flag: "🇹🇭"
	},
	{
		code: "KRW",
		name: "South Korean Won",
		flag: "🇰🇷"
	}
];
var POPULAR_PAIRS = [
	["USD", "INR"],
	["EUR", "INR"],
	["GBP", "INR"],
	["AED", "INR"],
	["SGD", "INR"],
	["AUD", "INR"],
	["INR", "USD"]
];
var CurrencyConverterWorkspace = () => {
	const [amount, setAmount] = (0, import_react.useState)("100");
	const [fromCurrency, setFromCurrency] = (0, import_react.useState)("USD");
	const [toCurrency, setToCurrency] = (0, import_react.useState)("INR");
	const [filterText, setFilterText] = (0, import_react.useState)("");
	const [ratesData, setRatesData] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [history, setHistory] = (0, import_react.useState)([]);
	useGlobalProgressSync(loading, null, "Fetching live exchange rates");
	const fetchRates = (0, import_react.useCallback)(async (base, forceRefresh = false) => {
		setLoading(true);
		setError(null);
		try {
			const json = await fetchLiveCurrencyRates(base, { forceRefresh });
			setRatesData(json);
		} catch (err) {
			setRatesData(null);
			setError(err instanceof Error ? err.message : "Unable to fetch live exchange rates. Please check your connection and retry.");
		} finally {
			setLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		fetchRates(fromCurrency, false);
	}, [fromCurrency, fetchRates]);
	const currencyNames = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		FEATURED_CURRENCIES.forEach((c) => map.set(c.code, c));
		let displayNames = null;
		try {
			displayNames = new Intl.DisplayNames(["en"], { type: "currency" });
		} catch {
			displayNames = null;
		}
		const list = (ratesData ? Object.keys(ratesData.rates) : FEATURED_CURRENCIES.map((c) => c.code)).map((code) => {
			const known = map.get(code);
			if (known) return known;
			return {
				code,
				name: displayNames?.of(code) || code,
				flag: "🌐"
			};
		});
		const featuredCodes = new Set(FEATURED_CURRENCIES.map((c) => c.code));
		const top = list.filter((c) => featuredCodes.has(c.code));
		const rest = list.filter((c) => !featuredCodes.has(c.code)).sort((a, b) => a.code.localeCompare(b.code));
		return [...top, ...rest];
	}, [ratesData]);
	const filteredCurrencies = (0, import_react.useMemo)(() => {
		const q = filterText.trim().toLowerCase();
		if (!q) return currencyNames;
		return currencyNames.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
	}, [currencyNames, filterText]);
	const numericAmount = Math.max(0, Number(amount) || 0);
	const unitRate = ratesData?.rates?.[toCurrency];
	const convertedAmount = typeof unitRate === "number" ? numericAmount * unitRate : null;
	const saveToHistory = () => {
		if (convertedAmount === null || typeof unitRate !== "number") return;
		setHistory((prev) => [{
			amount: numericAmount,
			from: fromCurrency,
			to: toCurrency,
			result: convertedAmount,
			rate: unitRate,
			at: (/* @__PURE__ */ new Date()).toLocaleTimeString()
		}, ...prev].slice(0, 6));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-medium text-slate-500 dark:text-slate-400",
					children: "Popular pairs:"
				}), POPULAR_PAIRS.map(([from, to]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setFromCurrency(from);
						setToCurrency(to);
					},
					className: `rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${fromCurrency === from && toCurrency === to ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"}`,
					children: [
						from,
						" → ",
						to
					]
				}, `${from}-${to}`))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative max-w-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "search",
					value: filterText,
					onChange: (e) => setFilterText(e.target.value),
					placeholder: "Filter currencies (e.g. INR, Dirham, Yen)...",
					className: "w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto_1fr]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Amount", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 0,
							value: amount,
							onChange: (e) => setAmount(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["From Currency", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: fromCurrency,
							onChange: (e) => setFromCurrency(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: filteredCurrencies.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c.code,
								children: [
									c.flag,
									" ",
									c.code,
									" — ",
									c.name
								]
							}, c.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setFromCurrency(toCurrency);
							setToCurrency(fromCurrency);
						},
						"aria-label": "Swap currencies",
						className: "inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRightLeft, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["To Currency", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: toCurrency,
							onChange: (e) => setToCurrency(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: filteredCurrencies.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c.code,
								children: [
									c.flag,
									" ",
									c.code,
									" — ",
									c.name
								]
							}, c.code))
						})]
					})
				]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "animate-pulse rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 h-8 w-64 rounded bg-slate-200 dark:bg-slate-800" })]
			}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "space-y-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => fetchRates(fromCurrency, true),
					className: "inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry Live Rates" })]
				})]
			}) : ratesData && convertedAmount !== null && typeof unitRate === "number" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900/60 dark:bg-blue-950/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-mono text-xs text-slate-600 dark:text-slate-400",
							children: [
								numericAmount.toLocaleString(),
								" ",
								fromCurrency,
								" ="
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 font-mono text-3xl font-bold tabular-nums text-blue-800 dark:text-blue-200",
							children: [
								convertedAmount.toLocaleString(void 0, {
									minimumFractionDigits: 2,
									maximumFractionDigits: 4
								}),
								" ",
								toCurrency
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 font-mono text-xs text-slate-700 dark:text-slate-300",
							children: [
								"1 ",
								fromCurrency,
								" = ",
								unitRate.toFixed(6),
								" ",
								toCurrency,
								" · 1 ",
								toCurrency,
								" =",
								" ",
								(1 / unitRate).toFixed(6),
								" ",
								fromCurrency
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: saveToHistory,
							className: "rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs font-medium text-blue-800 hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-200",
							children: "Pin to History"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => fetchRates(fromCurrency, true),
							"aria-label": "Refresh rates",
							className: "rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-blue-200/70 pt-3 text-xs text-slate-600 dark:border-blue-900/50 dark:text-slate-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Source: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ratesData.provider }),
						" · Last updated:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono",
							children: new Date(ratesData.lastUpdatedUtc).toLocaleString()
						}),
						" ·",
						" ",
						Object.keys(ratesData.rates).length,
						" currencies available"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1",
						children: ratesData.disclaimer
					})]
				})]
			}) : ratesData ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200",
				children: [
					"Rate for ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: toCurrency }),
					" is unavailable in the active reference feed. Choose another target currency or refresh live rates."
				]
			}) : null,
			history.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300",
				children: "Recent Conversion History (Session)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900",
				children: history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 font-mono tabular-nums",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						h.amount.toLocaleString(),
						" ",
						h.from,
						" → ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							h.result.toFixed(2),
							" ",
							h.to
						] })
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-slate-500",
						children: [
							"Rate ",
							h.rate.toFixed(4),
							" · ",
							h.at
						]
					})]
				}, i))
			})] })
		]
	});
};
export { CurrencyConverterWorkspace };

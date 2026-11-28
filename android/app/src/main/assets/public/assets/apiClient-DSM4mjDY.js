import { d as isNativePlatform } from "./index-m1wy6nG2.js";
// src/platform/apiClient.ts
var CONFIGURED_API_BASE = "".trim().replace(/\/+$/, "");
function resolveApiUrl(path) {
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	if (!isNativePlatform()) return normalizedPath;
	if (CONFIGURED_API_BASE && /^https:\/\//i.test(CONFIGURED_API_BASE)) return `${CONFIGURED_API_BASE}${normalizedPath}`;
	return normalizedPath;
}
async function fetchJsonSafe(url, timeoutMs = 7e3) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const res = await fetch(url, {
			signal: controller.signal,
			headers: { Accept: "application/json" }
		});
		const contentType = (res.headers.get("content-type") || "").toLowerCase();
		if (!res.ok) throw new Error(`Request failed (${res.status})`);
		if (!contentType.includes("application/json") && !contentType.includes("text/plain")) throw new Error("Unexpected non-JSON response");
		return await res.json();
	} finally {
		clearTimeout(timer);
	}
}
var CURRENCY_CACHE_PREFIX = "toolcabin-fx-v1:";
var CLIENT_CACHE_TTL_MS = 6e5;
function readSessionRates(base) {
	try {
		if (typeof sessionStorage === "undefined") return null;
		const raw = sessionStorage.getItem(`${CURRENCY_CACHE_PREFIX}${base}`);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed.expiresAt > Date.now() && parsed.payload?.rates) return parsed.payload;
	} catch {}
	return null;
}
function writeSessionRates(base, payload) {
	try {
		if (typeof sessionStorage === "undefined") return;
		sessionStorage.setItem(`${CURRENCY_CACHE_PREFIX}${base}`, JSON.stringify({
			expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
			payload
		}));
	} catch {}
}
async function fetchDirectCurrencyFallback(code) {
	try {
		const data = await fetchJsonSafe(`https://open.er-api.com/v6/latest/${encodeURIComponent(code)}`);
		if (data.result === "success" && data.rates) return {
			base: data.base_code || code,
			rates: {
				[code]: 1,
				...data.rates
			},
			provider: "ExchangeRate-API (Open Access)",
			providerUrl: "https://www.exchangerate-api.com",
			lastUpdatedUtc: data.time_last_update_utc ? new Date(data.time_last_update_utc).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
			cachedAtUtc: (/* @__PURE__ */ new Date()).toISOString(),
			disclaimer: "Indicative mid-market reference rates for informational use only. Actual bank, forex, and card rates will differ."
		};
	} catch {}
	try {
		const data = await fetchJsonSafe(`https://api.frankfurter.app/latest?from=${encodeURIComponent(code)}`);
		if (data.rates) return {
			base: data.base || code,
			rates: {
				[code]: 1,
				...data.rates
			},
			provider: "Frankfurter (ECB Reference Rates)",
			providerUrl: "https://www.frankfurter.app",
			lastUpdatedUtc: data.date ? (/* @__PURE__ */ new Date(`${data.date}T16:00:00Z`)).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
			cachedAtUtc: (/* @__PURE__ */ new Date()).toISOString(),
			disclaimer: "Indicative ECB reference rates for informational use only. Actual bank, forex, and card rates will differ."
		};
	} catch {}
	const lower = code.toLowerCase();
	const cdn = await fetchJsonSafe(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(lower)}.json`);
	const rawRates = cdn[lower];
	if (!rawRates || typeof rawRates !== "object") throw new Error("Live exchange rate providers are temporarily unreachable.");
	const normalizedRates = { [code]: 1 };
	for (const [k, v] of Object.entries(rawRates)) {
		const upper = k.toUpperCase();
		if (/^[A-Z]{3}$/.test(upper) && typeof v === "number" && Number.isFinite(v) && v > 0) normalizedRates[upper] = v;
	}
	const dateStr = typeof cdn.date === "string" ? cdn.date : "";
	return {
		base: code,
		rates: normalizedRates,
		provider: "Public Exchange Rate Feed (jsDelivr CDN)",
		providerUrl: "https://github.com/fawazahmed0/exchange-api",
		lastUpdatedUtc: dateStr ? (/* @__PURE__ */ new Date(`${dateStr}T16:00:00Z`)).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
		cachedAtUtc: (/* @__PURE__ */ new Date()).toISOString(),
		disclaimer: "Indicative public reference rates for informational use only. Actual bank, forex, and card rates will differ."
	};
}
/**
* Fetches live exchange rates via the Express proxy first on Web (or configured HTTPS backend on Android),
* and seamlessly cascades to direct CORS-enabled keyless HTTPS public providers if the proxy is unavailable
* (e.g., static hosting, preview CDN, or standalone Capacitor Android builds).
*/
async function fetchLiveCurrencyRates(base, options) {
	const code = base.trim().toUpperCase();
	if (!options?.forceRefresh) {
		const cached = readSessionRates(code);
		if (cached) return cached;
	}
	if (!(isNativePlatform() && !CONFIGURED_API_BASE)) try {
		const json = await fetchJsonSafe(resolveApiUrl(`/api/currency/rates?base=${encodeURIComponent(code)}`));
		if (json && json.rates && typeof json.rates === "object") {
			writeSessionRates(code, json);
			return json;
		}
	} catch {}
	const fallback = await fetchDirectCurrencyFallback(code);
	writeSessionRates(code, fallback);
	return fallback;
}
/**
* Fetches public YouTube oEmbed metadata via the Express proxy first,
* and seamlessly falls back to CORS-enabled noembed.com on static builds or Capacitor Android.
*/
async function fetchYouTubePublicMetadata(videoId) {
	if (!(isNativePlatform() && !CONFIGURED_API_BASE)) try {
		const json = await fetchJsonSafe(resolveApiUrl(`/api/youtube/oembed?id=${encodeURIComponent(videoId)}`));
		if (json && json.videoId) return json;
	} catch {}
	const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
	const data = await fetchJsonSafe(`https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`);
	if (data.error) throw new Error("Public metadata is unavailable for this video.");
	return {
		videoId,
		title: data.title || "",
		authorName: data.author_name || "",
		authorUrl: data.author_url || "",
		thumbnailUrl: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
		providerName: data.provider_name || "YouTube"
	};
}
/**
* Downloads a public YouTube video thumbnail as a Blob via the server proxy (with direct ytimg fallback).
*/
async function fetchYouTubeThumbnailBlob(videoId, quality) {
	if (!(isNativePlatform() && !CONFIGURED_API_BASE)) try {
		const res = await fetch(resolveApiUrl(`/api/youtube/thumbnail?id=${encodeURIComponent(videoId)}&quality=${encodeURIComponent(quality)}`));
		const ct = (res.headers.get("content-type") || "").toLowerCase();
		if (res.ok && ct.startsWith("image/")) return await res.blob();
	} catch {}
	const directRes = await fetch(`https://i.ytimg.com/vi/${videoId}/${quality}.jpg`);
	if (!directRes.ok) throw new Error("Selected thumbnail resolution is not available for this video.");
	return await directRes.blob();
}
export { fetchYouTubePublicMetadata as n, fetchYouTubeThumbnailBlob as r, fetchLiveCurrencyRates as t };

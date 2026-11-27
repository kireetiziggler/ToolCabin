import { F as __toESM, O as createLucideIcon, S as Info, h as Youtube, k as require_react, l as require_jsx_runtime, n as useGlobalProgressSync, x as LoaderCircle } from "./index-IL67OyNZ.js";
import { t as CircleAlert } from "./circle-alert-Dq_mZs9p.js";
import { t as Check } from "./check-CBnv4a1n.js";
import { t as Copy } from "./copy-6uzZJOI0.js";
import { n as fetchYouTubePublicMetadata } from "./apiClient-CDLCzyUe.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
// src/features/youtube/YouTubeAssistantWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function extractYouTubeVideoId(rawUrl) {
	const input = rawUrl.trim();
	if (!input) return null;
	if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
	try {
		const parsed = new URL(input.startsWith("http") ? input : `https://${input}`);
		const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
		if (host === "youtu.be") {
			const id = parsed.pathname.slice(1).split("/")[0];
			return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
		}
		if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
			const vParam = parsed.searchParams.get("v");
			if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
			const parts = parsed.pathname.split("/").filter(Boolean);
			if ([
				"embed",
				"shorts",
				"live",
				"v"
			].includes(parts[0]) && parts[1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) return parts[1];
		}
	} catch {
		return null;
	}
	return null;
}
var YouTubeAssistantWorkspace = () => {
	const [urlInput, setUrlInput] = (0, import_react.useState)("");
	const [videoId, setVideoId] = (0, import_react.useState)(null);
	const [metadata, setMetadata] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [copiedKey, setCopiedKey] = (0, import_react.useState)(null);
	const [privacyEnhanced, setPrivacyEnhanced] = (0, import_react.useState)(true);
	useGlobalProgressSync(loading, null, "Fetching public YouTube metadata");
	const handleAnalyze = async (e) => {
		e.preventDefault();
		setError(null);
		setMetadata(null);
		const id = extractYouTubeVideoId(urlInput);
		if (!id) {
			setVideoId(null);
			setError("Enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=... or https://youtu.be/...).");
			return;
		}
		setVideoId(id);
		setLoading(true);
		try {
			const data = await fetchYouTubePublicMetadata(id);
			setMetadata(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to reach the public YouTube oEmbed endpoint right now.");
		} finally {
			setLoading(false);
		}
	};
	const cleanWatchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : "";
	const embedHost = privacyEnhanced ? "https://www.youtube-nocookie.com" : "https://www.youtube.com";
	const embedCode = videoId ? `<iframe width="560" height="315" src="${embedHost}/embed/${videoId}" title="${(metadata?.title || "YouTube video player").replace(/"/g, "&quot;")}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` : "";
	const copyValue = async (key, value) => {
		await navigator.clipboard.writeText(value);
		setCopiedKey(key);
		setTimeout(() => setCopiedKey(null), 1800);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAnalyze,
				className: "flex flex-col gap-3 sm:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					value: urlInput,
					onChange: (e) => setUrlInput(e.target.value),
					placeholder: "Paste a YouTube link (youtube.com/watch?v=..., youtu.be/..., or Shorts URL)",
					className: "flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					disabled: loading,
					className: "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50",
					children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Youtube, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inspect Link" })]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			videoId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-slate-800",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							src: `${embedHost}/embed/${videoId}`,
							title: metadata?.title || "Official YouTube video player",
							className: "h-full w-full",
							allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
							referrerPolicy: "strict-origin-when-cross-origin",
							allowFullScreen: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Extracted Video ID"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-base font-semibold text-slate-900 dark:text-slate-100",
									children: videoId
								}),
								metadata?.title && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "pt-2 text-xs text-slate-500 dark:text-slate-400",
									children: "Public Title"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
									children: metadata.title
								})] }),
								metadata?.authorName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-600 dark:text-slate-400",
									children: ["Channel: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-slate-900 dark:text-slate-200",
										children: metadata.authorName
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start gap-2 sm:justify-end",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => copyValue("link", cleanWatchUrl),
								className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: [copiedKey === "link" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedKey === "link" ? "Copied Link" : "Copy Clean URL" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: cleanWatchUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open on YouTube" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-xl border border-slate-200 p-5 dark:border-slate-800",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
									children: "Official Embed HTML"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: privacyEnhanced,
										onChange: (e) => setPrivacyEnhanced(e.target.checked),
										className: "accent-blue-600"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Use privacy-enhanced mode (youtube-nocookie.com)" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200",
								children: embedCode
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => copyValue("embed", embedCode),
								className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700",
								children: [copiedKey === "embed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedKey === "embed" ? "Embed Code Copied" : "Copy Embed Code" })]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-slate-900 dark:text-slate-100",
								children: "Are you a creator looking to download your own uploaded YouTube videos?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "ToolCabin respects YouTube Terms of Service and does not extract or download third-party streams. To legitimately download your own original uploads:" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "list-disc space-y-1 pl-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Open",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "https://studio.youtube.com",
										target: "_blank",
										rel: "noopener noreferrer",
										className: "font-medium text-blue-600 underline dark:text-blue-400",
										children: "YouTube Studio"
									}),
									" ",
									"→ Content → hover over your video → Options (⋮) → Download."
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"For bulk archival copies of your own channel uploads, use",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "https://takeout.google.com",
										target: "_blank",
										rel: "noopener noreferrer",
										className: "font-medium text-blue-600 underline dark:text-blue-400",
										children: "Google Takeout"
									}),
									" ",
									"and select YouTube and YouTube Music."
								] })]
							})
						]
					})]
				})
			})
		]
	});
};
export { YouTubeAssistantWorkspace };

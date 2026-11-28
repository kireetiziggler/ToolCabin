import { M as require_react, O as CircleCheck, R as __toESM, b as RefreshCw, t as copyTextToClipboard, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as CircleAlert } from "./circle-alert-zvq-YSvt.js";
import { t as Check } from "./check-CN9oxNba.js";
import { t as Copy } from "./copy-CywqFenW.js";
import { t as RotateCcw } from "./rotate-ccw-CwBO38SU.js";
// src/features/developer-tools/DeveloperToolWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function encodeBase64Utf8(str) {
	const bytes = new TextEncoder().encode(str);
	let binary = "";
	bytes.forEach((b) => binary += String.fromCharCode(b));
	return btoa(binary);
}
function decodeBase64Utf8(b64) {
	const binary = atob(b64.trim());
	const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
	return new TextDecoder().decode(bytes);
}
function escapeHtmlEntities(str) {
	return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function unescapeHtmlEntities(str) {
	return str.replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
function hexToRgb(hex) {
	const clean = hex.replace(/^#/, "").trim();
	const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
	if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
	return {
		r: parseInt(full.slice(0, 2), 16),
		g: parseInt(full.slice(2, 4), 16),
		b: parseInt(full.slice(4, 6), 16)
	};
}
function rgbToHsl(r, g, b) {
	const rn = r / 255;
	const gn = g / 255;
	const bn = b / 255;
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	let h = 0;
	let s = 0;
	const l = (max + min) / 2;
	if (max !== min) {
		const d = max - min;
		s = l > .5 ? d / (2 - max - min) : d / (max + min);
		switch (max) {
			case rn:
				h = (gn - bn) / d + (gn < bn ? 6 : 0);
				break;
			case gn:
				h = (bn - rn) / d + 2;
				break;
			case bn: h = (rn - gn) / d + 4;
		}
		h /= 6;
	}
	return {
		h: Math.round(h * 360),
		s: Math.round(s * 100),
		l: Math.round(l * 100)
	};
}
function relativeLuminance(r, g, b) {
	const toLin = (c) => {
		const v = c / 255;
		return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
	};
	return .2126 * toLin(r) + .7152 * toLin(g) + .0722 * toLin(b);
}
function contrastRatio(rgb1, rgb2) {
	const l1 = relativeLuminance(rgb1.r, rgb1.g, rgb1.b);
	const l2 = relativeLuminance(rgb2.r, rgb2.g, rgb2.b);
	const lighter = Math.max(l1, l2);
	const darker = Math.min(l1, l2);
	return Number(((lighter + .05) / (darker + .05)).toFixed(2));
}
function generateCryptoPassword(opts) {
	let pool = "";
	if (opts.upper) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
	if (opts.lower) pool += "abcdefghijklmnopqrstuvwxyz";
	if (opts.numbers) pool += "0123456789";
	if (opts.symbols) pool += "!@#$%^&*()-_=+[]{}|;:,.<>?";
	if (!pool) pool = "abcdefghijklmnopqrstuvwxyz0123456789";
	const arr = new Uint32Array(opts.length);
	crypto.getRandomValues(arr);
	let out = "";
	for (let i = 0; i < opts.length; i++) out += pool[arr[i] % pool.length];
	return out;
}
var DeveloperToolWorkspace = ({ mode }) => {
	const [input, setInput] = (0, import_react.useState)(mode.startsWith("json") ? "{\"product\":\"ToolCabin\",\"privacy\":\"local-first\",\"tools\":116,\"free\":true}" : "");
	const [indent, setIndent] = (0, import_react.useState)(2);
	const [htmlAction, setHtmlAction] = (0, import_react.useState)("encode");
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [uuidCount, setUuidCount] = (0, import_react.useState)(5);
	const [uuids, setUuids] = (0, import_react.useState)(() => Array.from({ length: 5 }, () => crypto.randomUUID()));
	const [pwLength, setPwLength] = (0, import_react.useState)(16);
	const [pwUpper, setPwUpper] = (0, import_react.useState)(true);
	const [pwLower, setPwLower] = (0, import_react.useState)(true);
	const [pwNums, setPwNums] = (0, import_react.useState)(true);
	const [pwSyms, setPwSyms] = (0, import_react.useState)(true);
	const [password, setPassword] = (0, import_react.useState)(() => generateCryptoPassword({
		length: 16,
		upper: true,
		lower: true,
		numbers: true,
		symbols: true
	}));
	const [hexColor, setHexColor] = (0, import_react.useState)("#2563eb");
	const [epochInput, setEpochInput] = (0, import_react.useState)(() => String(Math.floor(Date.now() / 1e3)));
	const [isoInput, setIsoInput] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 19));
	const [regexPattern, setRegexPattern] = (0, import_react.useState)("\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b");
	const [regexFlags, setRegexFlags] = (0, import_react.useState)("g");
	const [regexSample, setRegexSample] = (0, import_react.useState)("Reach us at support@example.com or billing@toolnest.dev for inquiries.");
	const copyOut = async (text) => {
		if (await copyTextToClipboard(text)) {
			setCopied(true);
			setTimeout(() => setCopied(false), 1600);
		}
	};
	const transformResult = (0, import_react.useMemo)(() => {
		try {
			if (mode === "json-format" || mode === "json-validate" || mode === "json-minify") {
				if (!input.trim()) return {
					output: "",
					error: null
				};
				const parsed = JSON.parse(input);
				if (mode === "json-minify") {
					const min = JSON.stringify(parsed);
					return {
						output: min,
						error: null,
						meta: `Valid JSON · ${input.length} → ${min.length} chars`
					};
				}
				return {
					output: JSON.stringify(parsed, null, indent),
					error: null,
					meta: `Valid JSON (${Array.isArray(parsed) ? `Array[${parsed.length}]` : typeof parsed})`
				};
			}
			if (mode === "base64-encode") return {
				output: input ? encodeBase64Utf8(input) : "",
				error: null
			};
			if (mode === "base64-decode") return {
				output: input ? decodeBase64Utf8(input) : "",
				error: null
			};
			if (mode === "url-encode") return {
				output: input ? encodeURIComponent(input) : "",
				error: null
			};
			if (mode === "url-decode") return {
				output: input ? decodeURIComponent(input) : "",
				error: null
			};
			if (mode === "html-entities") return {
				output: htmlAction === "encode" ? escapeHtmlEntities(input) : unescapeHtmlEntities(input),
				error: null
			};
			return {
				output: "",
				error: null
			};
		} catch (err) {
			return {
				output: "",
				error: err instanceof Error ? err.message : "Invalid input syntax."
			};
		}
	}, [
		mode,
		input,
		indent,
		htmlAction
	]);
	if (mode === "uuid") {
		const refresh = (count = uuidCount) => setUuids(Array.from({ length: Math.min(100, Math.max(1, count)) }, () => crypto.randomUUID()));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Count (1–100)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							max: 100,
							value: uuidCount,
							onChange: (e) => {
								const v = Math.min(100, Math.max(1, Number(e.target.value) || 1));
								setUuidCount(v);
								refresh(v);
							},
							className: "mt-1.5 w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => refresh(),
						className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Generate New UUID v4" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => copyOut(uuids.join("\n")),
						className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
						children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied All" : "Copy All" })]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				readOnly: true,
				rows: Math.min(14, uuids.length + 1),
				value: uuids.join("\n"),
				className: "w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
			})]
		});
	}
	if (mode === "password") {
		const regen = (overrides) => {
			const cfg = {
				length: overrides?.length ?? pwLength,
				upper: overrides?.upper ?? pwUpper,
				lower: overrides?.lower ?? pwLower,
				numbers: overrides?.numbers ?? pwNums,
				symbols: overrides?.symbols ?? pwSyms
			};
			setPassword(generateCryptoPassword(cfg));
		};
		const entropyBits = Math.round(pwLength * Math.log2(Math.max(2, (pwUpper ? 26 : 0) + (pwLower ? 26 : 0) + (pwNums ? 10 : 0) + (pwSyms ? 28 : 0))));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
					className: "break-all font-mono text-lg font-semibold text-slate-950 dark:text-white",
					children: password
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => copyOut(password),
						className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700",
						children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied" : "Copy" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => regen(),
						className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Regenerate" })]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
					children: [
						"Length: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono font-semibold",
							children: [pwLength, " characters"]
						}),
						" · Entropy: ~",
						entropyBits,
						" bits",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 8,
							max: 64,
							value: pwLength,
							onChange: (e) => {
								const v = Number(e.target.value);
								setPwLength(v);
								regen({ length: v });
							},
							className: "mt-2 w-full accent-blue-600"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: pwUpper,
								onChange: (e) => {
									setPwUpper(e.target.checked);
									regen({ upper: e.target.checked });
								},
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "A–Z" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: pwLower,
								onChange: (e) => {
									setPwLower(e.target.checked);
									regen({ lower: e.target.checked });
								},
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "a–z" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: pwNums,
								onChange: (e) => {
									setPwNums(e.target.checked);
									regen({ numbers: e.target.checked });
								},
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "0–9" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: pwSyms,
								onChange: (e) => {
									setPwSyms(e.target.checked);
									regen({ symbols: e.target.checked });
								},
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Symbols" })]
						})
					]
				})]
			})]
		});
	}
	if (mode === "colour-picker") {
		const rgb = hexToRgb(hexColor) || {
			r: 37,
			g: 99,
			b: 235
		};
		const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
		const onWhite = contrastRatio(rgb, {
			r: 255,
			g: 255,
			b: 255
		});
		const onBlack = contrastRatio(rgb, {
			r: 15,
			g: 23,
			b: 42
		});
		const hexNorm = `#${[
			rgb.r,
			rgb.g,
			rgb.b
		].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
		const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
		const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 sm:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-36 w-full rounded-xl border border-slate-200 dark:border-slate-800",
					style: { backgroundColor: hexNorm }
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "color",
						value: hexNorm,
						onChange: (e) => setHexColor(e.target.value),
						className: "h-10 w-16 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: hexColor,
						onChange: (e) => setHexColor(e.target.value),
						placeholder: "#2563eb",
						className: "flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [[
					{
						label: "HEX",
						val: hexNorm.toUpperCase()
					},
					{
						label: "RGB",
						val: rgbStr
					},
					{
						label: "HSL",
						val: hslStr
					}
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500",
						children: row.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-sm font-semibold",
						children: row.val
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => copyOut(row.val),
						className: "rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900",
						children: "Copy"
					})]
				}, row.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-slate-200 p-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400",
					children: [
						"WCAG Contrast vs White: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "font-mono",
							children: [onWhite, ":1"]
						}),
						" (",
						onWhite >= 4.5 ? "AA Pass" : "Low",
						") · vs Dark Slate:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "font-mono",
							children: [onBlack, ":1"]
						}),
						" (",
						onBlack >= 4.5 ? "AA Pass" : "Low",
						")"
					]
				})]
			})]
		});
	}
	if (mode === "timestamp") {
		const rawNum = Number(epochInput.trim());
		const ms = Number.isFinite(rawNum) ? Math.abs(rawNum) < 1e12 ? rawNum * 1e3 : rawNum : NaN;
		const dateObj = Number.isFinite(ms) ? new Date(ms) : null;
		const parsedFromIso = new Date(isoInput);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 sm:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-semibold",
							children: "Unix Timestamp → Human Date"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setEpochInput(String(Math.floor(Date.now() / 1e3))),
							className: "text-xs font-medium text-blue-600 hover:underline dark:text-blue-400",
							children: "Use Now"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: epochInput,
						onChange: (e) => setEpochInput(e.target.value),
						placeholder: "Unix seconds or milliseconds",
						className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
					}),
					dateObj && !Number.isNaN(dateObj.getTime()) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 font-mono text-xs text-slate-700 dark:text-slate-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["UTC ISO: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: dateObj.toISOString() })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Local: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: dateObj.toLocaleString() })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["India (IST): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: dateObj.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) })] })
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-red-600",
						children: "Enter a valid numeric Unix timestamp."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-semibold",
						children: "Date / Time → Unix Timestamp"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "datetime-local",
						value: isoInput,
						onChange: (e) => setIsoInput(e.target.value),
						className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
					}),
					!Number.isNaN(parsedFromIso.getTime()) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 font-mono text-xs text-slate-700 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Seconds: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: Math.floor(parsedFromIso.getTime() / 1e3) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Milliseconds: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: parsedFromIso.getTime() })] })]
					})
				]
			})]
		});
	}
	if (mode === "regex") {
		let matches = [];
		let regexErr = null;
		try {
			const safeFlags = regexFlags.replace(/[^gimsuy]/g, "");
			const rx = new RegExp(regexPattern, safeFlags.includes("g") ? safeFlags : `${safeFlags}g`);
			let m;
			let guard = 0;
			while ((m = rx.exec(regexSample)) !== null && guard < 200) {
				matches.push({
					text: m[0],
					index: m.index,
					groups: m.slice(1)
				});
				if (m[0].length === 0) rx.lastIndex += 1;
				guard += 1;
			}
		} catch (err) {
			regexErr = err instanceof Error ? err.message : "Invalid regular expression";
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-[1fr_120px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Pattern", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: regexPattern,
							onChange: (e) => setRegexPattern(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Flags", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: regexFlags,
							onChange: (e) => setRegexFlags(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
					children: ["Test String", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 5,
						value: regexSample,
						onChange: (e) => setRegexSample(e.target.value),
						className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
					})]
				}),
				regexErr ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: regexErr })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
						children: [
							matches.length,
							" ",
							matches.length === 1 ? "Match" : "Matches",
							" Found"
						]
					}), matches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1.5 font-mono text-xs",
						children: matches.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-400",
									children: [
										"#",
										i + 1,
										" (index ",
										m.index,
										"):"
									]
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-blue-700 dark:text-blue-400",
									children: m.text
								}),
								m.groups.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-2 text-slate-500",
									children: [
										"groups: [",
										m.groups.join(", "),
										"]"
									]
								})
							]
						}, i))
					})]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [mode === "json-format" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: indent,
						onChange: (e) => setIndent(Number(e.target.value)),
						"aria-label": "Indentation",
						className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: 2,
							children: "2 spaces"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: 4,
							children: "4 spaces"
						})]
					}), mode === "html-entities" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800",
						children: ["encode", "decode"].map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setHtmlAction(a),
							className: `rounded-md px-3 py-1 text-xs font-medium ${htmlAction === a ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: a === "encode" ? "Encode HTML" : "Decode HTML"
						}, a))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [transformResult.output && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => copyOut(transformResult.output),
						className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700",
						children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied" : "Copy Output" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setInput(""),
						className: "inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
					children: ["Input", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 12,
						value: input,
						onChange: (e) => setInput(e.target.value),
						placeholder: "Paste or type content here...",
						className: "mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
					children: ["Output", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						readOnly: true,
						rows: 12,
						value: transformResult.output,
						placeholder: "Transformed output appears here instantaneously...",
						className: "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100"
					})]
				})]
			}),
			transformResult.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: transformResult.error })]
			}) : transformResult.meta ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: transformResult.meta })]
			}) : null
		]
	});
};
export { DeveloperToolWorkspace };

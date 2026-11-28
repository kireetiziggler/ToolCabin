import { A as ArrowRightLeft, M as require_react, R as __toESM, j as createLucideIcon, t as copyTextToClipboard, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as TriangleAlert } from "./triangle-alert-B_E58IGh.js";
import { t as Check } from "./check-CN9oxNba.js";
import { t as Copy } from "./copy-CywqFenW.js";
import { a as formatUnitNumber, c as getLandUnits, n as convertLandArea, o as LAND_LEGAL_DISCLAIMER, r as convertLandAreaToAll, s as LAND_REGION_PRESETS } from "./unitEngine-Bn7Ons5v.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var MapPin = createLucideIcon("map-pin", [["path", {
	d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
	key: "1r0f0z"
}], ["circle", {
	cx: "12",
	cy: "10",
	r: "3",
	key: "ilqhr7"
}]]);
// src/features/land-converter/LandConverterWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var LandConverterWorkspace = () => {
	const [regionId, setRegionId] = (0, import_react.useState)("tirupati-rayalaseema");
	const [ankanamOption, setAnkanamOption] = (0, import_react.useState)(36);
	const [customAnkanamSqFt, setCustomAnkanamSqFt] = (0, import_react.useState)(36);
	const [customBighaSqFt, setCustomBighaSqFt] = (0, import_react.useState)(27225);
	const [inputValue, setInputValue] = (0, import_react.useState)("10");
	const [fromUnit, setFromUnit] = (0, import_react.useState)("ankanam");
	const [toUnit, setToUnit] = (0, import_react.useState)("sq_ft");
	const [copiedId, setCopiedId] = (0, import_react.useState)(null);
	const activeAnkanamSqFt = ankanamOption === "custom" ? Math.max(1, customAnkanamSqFt || 36) : ankanamOption;
	const regionPreset = LAND_REGION_PRESETS[regionId];
	const allUnits = (0, import_react.useMemo)(() => getLandUnits(activeAnkanamSqFt, customBighaSqFt), [activeAnkanamSqFt, customBighaSqFt]);
	const numericValue = Number(inputValue);
	const safeVal = Number.isFinite(numericValue) ? numericValue : 0;
	const directResult = (0, import_react.useMemo)(() => convertLandArea(safeVal, fromUnit, toUnit, activeAnkanamSqFt, customBighaSqFt), [
		safeVal,
		fromUnit,
		toUnit,
		activeAnkanamSqFt,
		customBighaSqFt
	]);
	const allConversions = (0, import_react.useMemo)(() => convertLandAreaToAll(safeVal, fromUnit, activeAnkanamSqFt, customBighaSqFt), [
		safeVal,
		fromUnit,
		activeAnkanamSqFt,
		customBighaSqFt
	]);
	const handleSelectRegion = (nextRegion) => {
		setRegionId(nextRegion);
		const preset = LAND_REGION_PRESETS[nextRegion];
		if (nextRegion === "custom") setAnkanamOption("custom");
		else if (preset.defaultAnkanamSqFt === 36 || preset.defaultAnkanamSqFt === 72) {
			setAnkanamOption(preset.defaultAnkanamSqFt);
			setCustomAnkanamSqFt(preset.defaultAnkanamSqFt);
		}
		if (nextRegion === "telangana") {
			setFromUnit("sq_yd");
			setToUnit("sq_ft");
		} else if (nextRegion === "tirupati-rayalaseema") {
			setFromUnit("ankanam");
			setToUnit("sq_ft");
		} else if (nextRegion === "other-andhra-pradesh") {
			setFromUnit("cent");
			setToUnit("sq_ft");
		}
	};
	const copyResult = async (id, text) => {
		if (await copyTextToClipboard(text)) {
			setCopiedId(id);
			setTimeout(() => setCopiedId(null), 1600);
		}
	};
	const fromUnitObj = allUnits.find((u) => u.id === fromUnit);
	const toUnitObj = allUnits.find((u) => u.id === toUnit);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-blue-600 dark:text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Select Regional Land Measurement Preset" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5",
						children: Object.keys(LAND_REGION_PRESETS).map((id) => {
							const preset = LAND_REGION_PRESETS[id];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleSelectRegion(id),
								className: `rounded-xl border p-3 text-left transition-colors ${regionId === id ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40" : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: preset.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400",
									children: preset.subtitle
								})]
							}, id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs leading-relaxed text-slate-600 dark:text-slate-400",
						children: regionPreset.regionalNote
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
						children: "Ankanam Local Convention (Explicitly Required)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-xs text-slate-600 dark:text-slate-400",
						children: [
							"Active factor used in calculations:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "font-mono text-blue-700 dark:text-blue-400",
								children: [
									"1 Ankanam = ",
									activeAnkanamSqFt,
									" sq ft"
								]
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							36,
							72,
							"custom"
						].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setAnkanamOption(opt),
							className: `rounded-lg border px-3 py-1.5 text-xs font-medium ${ankanamOption === opt ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
							children: opt === "custom" ? "Custom sq ft" : `${opt} sq ft`
						}, String(opt)))
					})]
				}), (ankanamOption === "custom" || regionId === "custom") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2 dark:border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Custom 1 Ankanam (in sq ft)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							step: .5,
							value: customAnkanamSqFt,
							onChange: (e) => setCustomAnkanamSqFt(Math.max(1, Number(e.target.value) || 36)),
							className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Custom 1 Bigha (in sq ft)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							step: 100,
							value: customBighaSqFt,
							onChange: (e) => setCustomBighaSqFt(Math.max(1, Number(e.target.value) || 27225)),
							className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto_1fr]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Area Value", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							value: inputValue,
							onChange: (e) => setInputValue(e.target.value),
							placeholder: "Enter area",
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["From Unit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: fromUnit,
							onChange: (e) => setFromUnit(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: allUnits.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: u.id,
								children: u.label
							}, u.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setFromUnit(toUnit);
							setToUnit(fromUnit);
						},
						"aria-label": "Swap units",
						className: "inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRightLeft, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["To Unit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: toUnit,
							onChange: (e) => setToUnit(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: allUnits.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: u.id,
								children: u.label
							}, u.id))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 sm:flex-row sm:items-center dark:border-blue-900/60 dark:bg-blue-950/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: [
							formatUnitNumber(safeVal),
							" ",
							fromUnitObj?.label,
							" equals"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 font-mono text-2xl font-bold tabular-nums text-blue-800 sm:text-3xl dark:text-blue-200",
						children: [
							formatUnitNumber(directResult),
							" ",
							toUnitObj?.symbol
						]
					}),
					(fromUnit === "ankanam" || toUnit === "ankanam") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1.5 text-xs font-medium text-blue-700 dark:text-blue-300",
						children: [
							"Calculated using 1 Ankanam = ",
							activeAnkanamSqFt,
							" sq ft (",
							regionPreset.name,
							")"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => copyResult("primary", `${formatUnitNumber(directResult)} ${toUnitObj?.symbol || ""}`),
					className: "inline-flex items-center gap-1.5 self-start rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:self-center",
					children: [copiedId === "primary" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedId === "primary" ? "Copied" : "Copy Result" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100",
				children: "All Equivalent Land Measurements"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: allConversions.map(({ unit, formatted }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-xs text-slate-500 dark:text-slate-400",
							children: unit.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100",
							children: [
								formatted,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-normal text-slate-500",
									children: unit.symbol
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => copyResult(unit.id, `${formatted} ${unit.symbol}`),
						"aria-label": `Copy ${unit.label}`,
						className: "rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200",
						children: copiedId === unit.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
					})]
				}, unit.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: LAND_LEGAL_DISCLAIMER })]
			})
		]
	});
};
export { LandConverterWorkspace };

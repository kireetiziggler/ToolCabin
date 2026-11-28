import { A as ArrowRightLeft, M as require_react, R as __toESM, t as copyTextToClipboard, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as Check } from "./check-CN9oxNba.js";
import { t as Copy } from "./copy-CywqFenW.js";
import { a as formatUnitNumber, i as convertStandardUnit, t as STANDARD_UNIT_CATEGORIES } from "./unitEngine-Bn7Ons5v.js";
// src/features/land-converter/UnitConverterWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var UnitConverterWorkspace = ({ category }) => {
	const spec = STANDARD_UNIT_CATEGORIES[category] || STANDARD_UNIT_CATEGORIES.length;
	const [inputVal, setInputVal] = (0, import_react.useState)("1");
	const [fromUnit, setFromUnit] = (0, import_react.useState)(spec.units[0].id);
	const [toUnit, setToUnit] = (0, import_react.useState)(spec.units[1]?.id || spec.units[0].id);
	const [copiedId, setCopiedId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const nextSpec = STANDARD_UNIT_CATEGORIES[category] || STANDARD_UNIT_CATEGORIES.length;
		setFromUnit(nextSpec.units[0].id);
		setToUnit(nextSpec.units[1]?.id || nextSpec.units[0].id);
		setInputVal("1");
	}, [category]);
	const numericVal = Number(inputVal);
	const safeVal = Number.isFinite(numericVal) ? numericVal : 0;
	const converted = (0, import_react.useMemo)(() => convertStandardUnit(spec.id, safeVal, fromUnit, toUnit), [
		spec.id,
		safeVal,
		fromUnit,
		toUnit
	]);
	const allRows = (0, import_react.useMemo)(() => spec.units.map((u) => ({
		unit: u,
		formatted: formatUnitNumber(convertStandardUnit(spec.id, safeVal, fromUnit, u.id))
	})), [
		spec,
		safeVal,
		fromUnit
	]);
	const copyText = async (id, text) => {
		if (await copyTextToClipboard(text)) {
			setCopiedId(id);
			setTimeout(() => setCopiedId(null), 1500);
		}
	};
	const toObj = spec.units.find((u) => u.id === toUnit);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto_1fr]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Value", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							value: inputVal,
							onChange: (e) => setInputVal(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["From", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: fromUnit,
							onChange: (e) => setFromUnit(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: spec.units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: u.id,
								children: [
									u.label,
									" (",
									u.symbol,
									")"
								]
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
						className: "inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRightLeft, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["To", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: toUnit,
							onChange: (e) => setToUnit(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: spec.units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: u.id,
								children: [
									u.label,
									" (",
									u.symbol,
									")"
								]
							}, u.id))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-400",
					children: "Converted Result"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 font-mono text-2xl font-bold tabular-nums text-blue-800 sm:text-3xl dark:text-blue-200",
					children: [
						formatUnitNumber(converted),
						" ",
						toObj?.symbol
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => copyText("main", `${formatUnitNumber(converted)} ${toObj?.symbol || ""}`),
					className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700",
					children: [copiedId === "main" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedId === "main" ? "Copied" : "Copy" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: allRows.map(({ unit, formatted }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						onClick: () => copyText(unit.id, `${formatted} ${unit.symbol}`),
						"aria-label": `Copy ${unit.label}`,
						className: "rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800",
						children: copiedId === unit.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
					})]
				}, unit.id))
			})
		]
	});
};
export { UnitConverterWorkspace };

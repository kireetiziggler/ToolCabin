import { F as __toESM, O as createLucideIcon, c as validateFile, g as X, i as formatBytes, k as require_react, l as require_jsx_runtime } from "./index-IL67OyNZ.js";
import { t as CircleAlert } from "./circle-alert-Dq_mZs9p.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var File = createLucideIcon("file", [["path", {
	d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
	key: "1rqfz7"
}], ["path", {
	d: "M14 2v4a2 2 0 0 0 2 2h4",
	key: "tnqrlb"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Upload = createLucideIcon("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]);
// src/components/FileDropzone.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var FileDropzone = ({ accept, multiple = false, validation, files, onFilesChange, label = "Drop files here or browse your device", hint, disabled = false }) => {
	const inputId = (0, import_react.useId)();
	const inputRef = (0, import_react.useRef)(null);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const handleIncoming = (incomingList) => {
		setError(null);
		const list = Array.from(incomingList);
		if (list.length === 0) return;
		const accepted = [];
		const errors = [];
		for (const file of list) {
			const check = validateFile(file, validation);
			if (check.valid) accepted.push(file);
			else if (check.error) errors.push(check.error);
		}
		if (errors.length > 0) setError(errors[0]);
		if (accepted.length > 0) {
			if (multiple) onFilesChange([...files, ...accepted]);
			else onFilesChange([accepted[0]]);
		}
	};
	const removeFile = (index) => {
		onFilesChange(files.filter((_, i) => i !== index));
		setError(null);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "button",
				tabIndex: disabled ? -1 : 0,
				"aria-disabled": disabled,
				onKeyDown: (e) => {
					if (!disabled && (e.key === "Enter" || e.key === " ")) {
						e.preventDefault();
						inputRef.current?.click();
					}
				},
				onDragOver: (e) => {
					e.preventDefault();
					if (!disabled) setIsDragging(true);
				},
				onDragLeave: () => setIsDragging(false),
				onDrop: (e) => {
					e.preventDefault();
					setIsDragging(false);
					if (!disabled && e.dataTransfer.files) handleIncoming(e.dataTransfer.files);
				},
				onClick: () => !disabled && inputRef.current?.click(),
				className: `flex min-h-[148px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${disabled ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-900/50" : isDragging ? "border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30" : "border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-slate-100/70 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-blue-400 dark:hover:bg-slate-900"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: inputId,
						ref: inputRef,
						type: "file",
						accept,
						multiple,
						disabled,
						className: "sr-only",
						onChange: (e) => {
							if (e.target.files) handleIncoming(e.target.files);
							e.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
						className: "mb-3 h-7 w-7 text-blue-600 dark:text-blue-400",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
						children: label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-slate-500 dark:text-slate-400",
						children: hint || `Max ${formatBytes(validation.maxSizeBytes)} per file · Processed locally on your device`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
						children: "Browse files"
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
					className: "mt-0.5 h-4 w-4 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900",
				children: files.map((file, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-3 px-4 py-2.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 items-center gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(File, {
								className: "h-4 w-4 shrink-0 text-slate-400",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate font-medium text-slate-900 dark:text-slate-100",
								children: file.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400",
								children: formatBytes(file.size)
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => removeFile(idx),
						"aria-label": `Remove ${file.name}`,
						className: "rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
					})]
				}, `${file.name}-${file.size}-${idx}`))
			})
		]
	});
};
export { FileDropzone as t };

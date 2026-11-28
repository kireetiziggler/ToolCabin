const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jszip.min-1yP2dQNZ.js","assets/index-m1wy6nG2.js","assets/index-Blu_3g3l.css"])))=>i.map(i=>d[i]);
import { E as Download, M as require_react, O as CircleCheck, R as __toESM, S as LoaderCircle, a as formatBytes, c as triggerBlobDownload, i as computeCompressionSavings, p as __vitePreload, r as useGlobalProgressSync, s as stripExtension, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as CircleAlert } from "./circle-alert-zvq-YSvt.js";
import { t as RotateCcw } from "./rotate-ccw-CwBO38SU.js";
import { t as FileDropzone } from "./FileDropzone-C8tzMByu.js";
// src/features/image/ImageToolWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function detectWebpEncodingSupport() {
	try {
		const canvas = document.createElement("canvas");
		canvas.width = 2;
		canvas.height = 2;
		return canvas.toDataURL("image/webp").startsWith("data:image/webp");
	} catch {
		return false;
	}
}
function gcd(a, b) {
	let x = Math.abs(a);
	let y = Math.abs(b);
	while (y) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x || 1;
}
async function readBasicMetadata(file) {
	const buf = await file.slice(0, 65536).arrayBuffer();
	const bytes = new Uint8Array(buf);
	let hasExif = false;
	let signature = "Unknown";
	if (bytes[0] === 255 && bytes[1] === 216) {
		signature = "JPEG (FF D8)";
		for (let i = 2; i < bytes.length - 6; i++) if (bytes[i] === 255 && bytes[i + 1] === 225) {
			if (String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]) === "Exif") {
				hasExif = true;
				break;
			}
		}
	} else if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71) signature = "PNG (89 50 4E 47)";
	else if (bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69) signature = "WebP (RIFF/WEBP)";
	else if (bytes[0] === 71 && bytes[1] === 73 && bytes[2] === 70) signature = "GIF (47 49 46)";
	return {
		signature,
		hasExif,
		lastModified: new Date(file.lastModified).toLocaleString(),
		mime: file.type || "Detected from header"
	};
}
var ImageToolWorkspace = ({ mode, toolName }) => {
	const webpSupported = (0, import_react.useMemo)(() => detectWebpEncodingSupport(), []);
	const defaultFormat = (0, import_react.useMemo)(() => {
		if (mode === "jpg-to-png" || mode === "webp-to-png") return "image/png";
		if (mode === "png-to-jpg" || mode === "webp-to-jpg") return "image/jpeg";
		if ((mode === "jpg-to-webp" || mode === "png-to-webp") && webpSupported) return "image/webp";
		return "image/jpeg";
	}, [mode, webpSupported]);
	const [files, setFiles] = (0, import_react.useState)([]);
	const [outputFormat, setOutputFormat] = (0, import_react.useState)(defaultFormat);
	const [quality, setQuality] = (0, import_react.useState)(.8);
	const [targetWidth, setTargetWidth] = (0, import_react.useState)(1280);
	const [targetHeight, setTargetHeight] = (0, import_react.useState)(720);
	const [maintainAspect, setMaintainAspect] = (0, import_react.useState)(true);
	const [naturalDims, setNaturalDims] = (0, import_react.useState)(null);
	const [metaInfo, setMetaInfo] = (0, import_react.useState)(null);
	const [cropPreset, setCropPreset] = (0, import_react.useState)("1:1");
	const [cropPercent, setCropPercent] = (0, import_react.useState)(85);
	const [rotationDeg, setRotationDeg] = (0, import_react.useState)(90);
	const [flipH, setFlipH] = (0, import_react.useState)(true);
	const [flipV, setFlipV] = (0, import_react.useState)(false);
	const [watermarkText, setWatermarkText] = (0, import_react.useState)("ToolCabin");
	const [watermarkOpacity, setWatermarkOpacity] = (0, import_react.useState)(.5);
	const [bgColor, setBgColor] = (0, import_react.useState)("#ffffff");
	const [replaceLightBg, setReplaceLightBg] = (0, import_react.useState)(false);
	const [colorTolerance, setColorTolerance] = (0, import_react.useState)(32);
	const [processing, setProcessing] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [results, setResults] = (0, import_react.useState)([]);
	useGlobalProgressSync(processing, null, `Processing ${toolName}`);
	(0, import_react.useEffect)(() => {
		setOutputFormat(defaultFormat);
		setFiles([]);
		setResults([]);
		setError(null);
		setNaturalDims(null);
		setMetaInfo(null);
	}, [mode, defaultFormat]);
	(0, import_react.useEffect)(() => {
		return () => {
			results.forEach((r) => {
				URL.revokeObjectURL(r.originalUrl);
				URL.revokeObjectURL(r.outputUrl);
			});
		};
	}, [results]);
	(0, import_react.useEffect)(() => {
		if (files.length === 0) {
			setNaturalDims(null);
			setMetaInfo(null);
			return;
		}
		const url = URL.createObjectURL(files[0]);
		const img = new Image();
		img.onload = () => {
			setNaturalDims({
				w: img.naturalWidth,
				h: img.naturalHeight
			});
			setTargetWidth(img.naturalWidth);
			setTargetHeight(img.naturalHeight);
			URL.revokeObjectURL(url);
		};
		img.onerror = () => URL.revokeObjectURL(url);
		img.src = url;
		readBasicMetadata(files[0]).then(setMetaInfo).catch(() => setMetaInfo(null));
	}, [files]);
	const handleWidthChange = (w) => {
		setTargetWidth(w);
		if (maintainAspect && naturalDims && naturalDims.w > 0) setTargetHeight(Math.max(1, Math.round(w / naturalDims.w * naturalDims.h)));
	};
	const handleHeightChange = (h) => {
		setTargetHeight(h);
		if (maintainAspect && naturalDims && naturalDims.h > 0) setTargetWidth(Math.max(1, Math.round(h / naturalDims.h * naturalDims.w)));
	};
	const handleProcess = async () => {
		if (files.length === 0) return;
		setProcessing(true);
		setError(null);
		results.forEach((r) => {
			URL.revokeObjectURL(r.originalUrl);
			URL.revokeObjectURL(r.outputUrl);
		});
		setResults([]);
		try {
			const processed = [];
			const ext = outputFormat === "image/png" ? "png" : outputFormat === "image/webp" ? "webp" : "jpg";
			for (const file of files) {
				const origUrl = URL.createObjectURL(file);
				const img = await new Promise((resolve, reject) => {
					const el = new Image();
					el.onload = () => resolve(el);
					el.onerror = () => reject(/* @__PURE__ */ new Error(`Could not decode "${file.name}".`));
					el.src = origUrl;
				});
				let outW = img.naturalWidth;
				let outH = img.naturalHeight;
				let sx = 0;
				let sy = 0;
				let sw = img.naturalWidth;
				let sh = img.naturalHeight;
				if (mode === "resize") {
					outW = Math.max(1, Math.min(8e3, targetWidth || img.naturalWidth));
					outH = Math.max(1, Math.min(8e3, targetHeight || img.naturalHeight));
				} else if (mode === "crop") {
					const scale = Math.max(.2, Math.min(1, cropPercent / 100));
					let ratio = img.naturalWidth / img.naturalHeight;
					if (cropPreset === "1:1") ratio = 1;
					else if (cropPreset === "16:9") ratio = 16 / 9;
					else if (cropPreset === "4:3") ratio = 4 / 3;
					else if (cropPreset === "3:4") ratio = .75;
					if (img.naturalWidth / img.naturalHeight > ratio) {
						sh = Math.round(img.naturalHeight * scale);
						sw = Math.round(sh * ratio);
					} else {
						sw = Math.round(img.naturalWidth * scale);
						sh = Math.round(sw / ratio);
					}
					sx = Math.round((img.naturalWidth - sw) / 2);
					sy = Math.round((img.naturalHeight - sh) / 2);
					outW = sw;
					outH = sh;
				}
				const rad = mode === "rotate" ? rotationDeg * Math.PI / 180 : 0;
				const canvas = document.createElement("canvas");
				if (mode === "rotate") {
					const cos = Math.abs(Math.cos(rad));
					const sin = Math.abs(Math.sin(rad));
					canvas.width = Math.max(1, Math.round(outW * cos + outH * sin));
					canvas.height = Math.max(1, Math.round(outW * sin + outH * cos));
				} else {
					canvas.width = outW;
					canvas.height = outH;
				}
				const ctx = canvas.getContext("2d");
				if (!ctx) throw new Error("Canvas 2D context is unavailable in this browser.");
				if (outputFormat === "image/jpeg" || mode === "background") {
					ctx.fillStyle = bgColor;
					ctx.fillRect(0, 0, canvas.width, canvas.height);
				}
				ctx.save();
				if (mode === "rotate") {
					ctx.translate(canvas.width / 2, canvas.height / 2);
					ctx.rotate(rad);
					ctx.drawImage(img, -outW / 2, -outH / 2, outW, outH);
				} else if (mode === "flip") {
					ctx.translate(flipH ? canvas.width : 0, flipV ? canvas.height : 0);
					ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
					ctx.drawImage(img, 0, 0, outW, outH);
				} else ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
				ctx.restore();
				if (mode === "background" && replaceLightBg) {
					const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
					const data = imgData.data;
					const refR = data[0];
					const refG = data[1];
					const refB = data[2];
					const fillR = parseInt(bgColor.slice(1, 3), 16) || 255;
					const fillG = parseInt(bgColor.slice(3, 5), 16) || 255;
					const fillB = parseInt(bgColor.slice(5, 7), 16) || 255;
					for (let i = 0; i < data.length; i += 4) if (Math.hypot(data[i] - refR, data[i + 1] - refG, data[i + 2] - refB) <= colorTolerance) {
						data[i] = fillR;
						data[i + 1] = fillG;
						data[i + 2] = fillB;
						data[i + 3] = 255;
					}
					ctx.putImageData(imgData, 0, 0);
				}
				if (mode === "watermark" && watermarkText.trim()) {
					const fontSize = Math.max(16, Math.round(canvas.width * .05));
					ctx.save();
					ctx.globalAlpha = watermarkOpacity;
					ctx.font = `600 ${fontSize}px sans-serif`;
					ctx.fillStyle = "#ffffff";
					ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
					ctx.lineWidth = Math.max(2, fontSize * .08);
					ctx.textAlign = "right";
					ctx.textBaseline = "bottom";
					ctx.strokeText(watermarkText, canvas.width - 24, canvas.height - 20);
					ctx.fillText(watermarkText, canvas.width - 24, canvas.height - 20);
					ctx.restore();
				}
				const effectiveMime = mode === "metadata" ? file.type === "image/png" ? "image/png" : "image/jpeg" : outputFormat;
				const blob = await new Promise((resolve, reject) => {
					canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("Browser failed to encode the output image.")), effectiveMime, effectiveMime === "image/png" ? void 0 : quality);
				});
				const outExt = effectiveMime === "image/png" ? "png" : effectiveMime === "image/webp" ? "webp" : ext;
				processed.push({
					originalName: file.name,
					originalSize: file.size,
					originalUrl: origUrl,
					originalWidth: img.naturalWidth,
					originalHeight: img.naturalHeight,
					outputName: `${stripExtension(file.name)}-${mode === "metadata" ? "clean" : mode}.${outExt}`,
					outputBlob: blob,
					outputUrl: URL.createObjectURL(blob),
					outputWidth: canvas.width,
					outputHeight: canvas.height,
					outputMime: effectiveMime
				});
			}
			setResults(processed);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Image processing failed.");
		} finally {
			setProcessing(false);
		}
	};
	const handleBulkZip = async () => {
		if (results.length < 2) return;
		const zip = new (await (__vitePreload(async () => {
			const { default: __vite_default__ } = await import("./jszip.min-1yP2dQNZ.js").then((n) => /* @__PURE__ */ __toESM(n.t(), 1));
			return { default: __vite_default__ };
		}, __vite__mapDeps([0,1,2])))).default();
		results.forEach((item) => zip.file(item.outputName, item.outputBlob));
		const zipBlob = await zip.generateAsync({ type: "blob" });
		triggerBlobDownload(zipBlob, `toolcabin-images-${mode}.zip`);
	};
	const ratioStr = (0, import_react.useMemo)(() => {
		if (!naturalDims) return "";
		const d = gcd(naturalDims.w, naturalDims.h);
		return `${naturalDims.w / d}:${naturalDims.h / d}`;
	}, [naturalDims]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDropzone, {
				accept: "image/*",
				multiple: mode !== "crop" && mode !== "dimensions" && mode !== "metadata",
				validation: {
					maxSizeBytes: 26214400,
					allowedExtensions: [
						"jpg",
						"jpeg",
						"png",
						"webp",
						"gif",
						"bmp"
					]
				},
				files,
				onFilesChange: setFiles,
				label: `Drop image files here for ${toolName}`
			}),
			files.length > 0 && naturalDims && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Dimensions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100",
						children: [
							naturalDims.w,
							" × ",
							naturalDims.h,
							" px"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Aspect Ratio & MP"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100",
						children: [
							ratioStr,
							" · ",
							(naturalDims.w * naturalDims.h / 1e6).toFixed(2),
							" MP"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Detected Format"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100",
						children: metaInfo?.signature || files[0].type || "Image"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "EXIF / File Size"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100",
						children: [
							metaInfo?.hasExif ? "EXIF Present" : "No EXIF Marker",
							" · ",
							formatBytes(files[0].size)
						]
					})] })
				]
			}),
			files.length > 0 && mode !== "dimensions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/50",
				children: [
					mode !== "metadata" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Output Format",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: outputFormat,
									onChange: (e) => setOutputFormat(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "image/jpeg",
											children: "JPEG (.jpg)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "image/png",
											children: "PNG (.png — lossless)"
										}),
										webpSupported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "image/webp",
											children: "WebP (.webp — verified supported)"
										})
									]
								}),
								!webpSupported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-[11px] text-amber-700 dark:text-amber-300",
									children: "WebP canvas encoding is not supported by this browser version."
								})
							]
						}), outputFormat !== "image/png" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Compression Quality: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [Math.round(quality * 100), "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: .15,
									max: .98,
									step: .03,
									value: quality,
									onChange: (e) => setQuality(Number(e.target.value)),
									className: "mt-3 w-full accent-blue-600"
								})
							]
						})]
					}),
					mode === "resize" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Width (px)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 1,
									max: 8e3,
									value: targetWidth,
									onChange: (e) => handleWidthChange(Number(e.target.value)),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Height (px)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 1,
									max: 8e3,
									value: targetHeight,
									onChange: (e) => handleHeightChange(Number(e.target.value)),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: maintainAspect,
									onChange: (e) => setMaintainAspect(e.target.checked),
									className: "rounded accent-blue-600"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Maintain aspect ratio" })]
							})
						]
					}),
					mode === "crop" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300",
							children: "Aspect Preset"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								"1:1",
								"16:9",
								"4:3",
								"3:4",
								"free"
							].map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCropPreset(preset),
								className: `rounded-lg border px-3 py-1.5 text-xs font-medium ${cropPreset === preset ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
								children: preset === "free" ? "Original Ratio" : preset
							}, preset))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Center Crop Area: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [cropPercent, "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 25,
									max: 100,
									step: 5,
									value: cropPercent,
									onChange: (e) => setCropPercent(Number(e.target.value)),
									className: "mt-3 w-full accent-blue-600"
								})
							]
						})]
					}),
					mode === "rotate" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							90,
							180,
							270,
							45
						].map((deg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setRotationDeg(deg),
							className: `rounded-lg border px-3.5 py-2 text-xs font-medium ${rotationDeg === deg ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
							children: [deg, "°"]
						}, deg))
					}),
					mode === "flip" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: flipH,
								onChange: (e) => setFlipH(e.target.checked),
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flip Horizontally (Mirror)" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: flipV,
								onChange: (e) => setFlipV(e.target.checked),
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flip Vertically" })]
						})]
					}),
					mode === "watermark" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: ["Watermark Text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: watermarkText,
								onChange: (e) => setWatermarkText(e.target.value),
								className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Opacity: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [Math.round(watermarkOpacity * 100), "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: .15,
									max: 1,
									step: .05,
									value: watermarkOpacity,
									onChange: (e) => setWatermarkOpacity(Number(e.target.value)),
									className: "mt-3 w-full accent-blue-600"
								})
							]
						})]
					}),
					(mode === "background" || outputFormat === "image/jpeg") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Background Fill Colour:" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "color",
									value: bgColor,
									onChange: (e) => setBgColor(e.target.value),
									className: "h-8 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono",
									children: bgColor
								})
							]
						}), mode === "background" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: replaceLightBg,
								onChange: (e) => setReplaceLightBg(e.target.checked),
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Also replace solid outer backdrop colour" })]
						}), replaceLightBg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Tolerance: ", colorTolerance] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 10,
								max: 85,
								value: colorTolerance,
								onChange: (e) => setColorTolerance(Number(e.target.value)),
								className: "accent-blue-600"
							})]
						})] })]
					}),
					mode === "metadata" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
						children: "Re-encoding the image through HTML5 Canvas strips embedded EXIF GPS location, camera model, and software tags locally without uploading your photo."
					})
				]
			}),
			mode !== "dimensions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleProcess,
					disabled: files.length === 0 || processing,
					className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50",
					children: [processing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: mode === "metadata" ? "Strip Metadata & Export Clean Copy" : `Process ${files.length > 1 ? `${files.length} Images` : "Image"}` })]
				}), (files.length > 0 || results.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setFiles([]);
						setResults([]);
						setError(null);
					},
					className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset" })]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Processed ",
							results.length,
							" ",
							results.length === 1 ? "image" : "images"
						] })]
					}), results.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleBulkZip,
						className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download All (.zip)" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4",
					children: results.map((item, idx) => {
						const savings = computeCompressionSavings(item.originalSize, item.outputBlob.size);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mb-1.5 text-xs text-slate-500 dark:text-slate-400",
									children: [
										"Original · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono",
											children: formatBytes(item.originalSize)
										}),
										" ·",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono",
											children: [
												item.originalWidth,
												"×",
												item.originalHeight
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.originalUrl,
									alt: `Original ${item.originalName}`,
									className: "h-44 w-full rounded-lg border border-slate-100 bg-slate-50 object-contain dark:border-slate-800 dark:bg-slate-950"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mb-1.5 text-xs text-slate-500 dark:text-slate-400",
									children: [
										"Processed · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono font-semibold text-slate-900 dark:text-slate-100",
											children: formatBytes(item.outputBlob.size)
										}),
										" ·",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono",
											children: [
												item.outputWidth,
												"×",
												item.outputHeight
											]
										}),
										" ",
										"(",
										savings.reduced ? `-${savings.percentChange}%` : `+${Math.abs(savings.percentChange)}%`,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.outputUrl,
									alt: `Processed ${item.outputName}`,
									className: "h-44 w-full rounded-lg border border-slate-100 bg-slate-50 object-contain dark:border-slate-800 dark:bg-slate-950"
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate font-mono text-xs text-slate-600 dark:text-slate-400",
									children: item.outputName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => triggerBlobDownload(item.outputBlob, item.outputName),
									className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })]
								})]
							})]
						}, `${item.outputName}-${idx}`);
					})
				})]
			})
		]
	});
};
export { ImageToolWorkspace };

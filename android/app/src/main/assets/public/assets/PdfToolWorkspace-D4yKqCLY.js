const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/es-CFEgeNP_.js","assets/index-m1wy6nG2.js","assets/index-Blu_3g3l.css","assets/jszip.min-1yP2dQNZ.js","assets/lib-C4yoyqDT.js"])))=>i.map(i=>d[i]);
import { E as Download, M as require_react, O as CircleCheck, R as __toESM, S as LoaderCircle, a as formatBytes, c as triggerBlobDownload, i as computeCompressionSavings, j as createLucideIcon, o as parsePageRange, p as __vitePreload, r as useGlobalProgressSync, s as stripExtension, t as copyTextToClipboard, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as CircleAlert } from "./circle-alert-zvq-YSvt.js";
import { n as ArrowDown, t as ArrowUp } from "./arrow-up-Cm9dUxHR.js";
import { t as Copy } from "./copy-CywqFenW.js";
import { t as RotateCcw } from "./rotate-ccw-CwBO38SU.js";
import { t as CircleX } from "./circle-x-CInFjZZy.js";
import { t as FileDropzone } from "./FileDropzone-C8tzMByu.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ShieldAlert = createLucideIcon("shield-alert", [
	["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}],
	["path", {
		d: "M12 8v4",
		key: "1got3b"
	}],
	["path", {
		d: "M12 16h.01",
		key: "1drbdi"
	}]
]);
// src/features/pdf/PdfToolWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
async function loadPdfJs() {
	const [pdfjsLib, workerUrlMod] = await Promise.all([__vitePreload(() => import("./pdf-Da2hRdzu.js"), []), __vitePreload(() => import("./pdf.worker.min-Bkh8PfwT.js"), [])]);
	pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
	return pdfjsLib;
}
async function loadPdfLib() {
	return __vitePreload(() => import("./es-CFEgeNP_.js"), __vite__mapDeps([0,1,2]));
}
var PdfToolWorkspace = ({ mode, toolName }) => {
	const [files, setFiles] = (0, import_react.useState)([]);
	const [thumbnails, setThumbnails] = (0, import_react.useState)([]);
	const [pageOrder, setPageOrder] = (0, import_react.useState)([]);
	const [selectedPages, setSelectedPages] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [pageCount, setPageCount] = (0, import_react.useState)(0);
	const [pageRangeInput, setPageRangeInput] = (0, import_react.useState)("1");
	const [compressMode, setCompressMode] = (0, import_react.useState)("structure");
	const [jpegQuality, setJpegQuality] = (0, import_react.useState)(.75);
	const [renderScale, setRenderScale] = (0, import_react.useState)(1.5);
	const [rotationAngle, setRotationAngle] = (0, import_react.useState)(90);
	const [rotateAll, setRotateAll] = (0, import_react.useState)(true);
	const [watermarkText, setWatermarkText] = (0, import_react.useState)("CONFIDENTIAL");
	const [watermarkOpacity, setWatermarkOpacity] = (0, import_react.useState)(.25);
	const [watermarkSize, setWatermarkSize] = (0, import_react.useState)(44);
	const [pageNumPosition, setPageNumPosition] = (0, import_react.useState)("bottom-center");
	const [pageNumFormat, setPageNumFormat] = (0, import_react.useState)("page-of");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [authorizedConfirm, setAuthorizedConfirm] = (0, import_react.useState)(false);
	const [editableFormat, setEditableFormat] = (0, import_react.useState)("docx");
	const [metadata, setMetadata] = (0, import_react.useState)(null);
	const [editTitle, setEditTitle] = (0, import_react.useState)("");
	const [editAuthor, setEditAuthor] = (0, import_react.useState)("");
	const [editSubject, setEditSubject] = (0, import_react.useState)("");
	const [loadingPreview, setLoadingPreview] = (0, import_react.useState)(false);
	const [processing, setProcessing] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(0);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [extractedText, setExtractedText] = (0, import_react.useState)("");
	const [outputs, setOutputs] = (0, import_react.useState)([]);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const cancelRef = (0, import_react.useRef)(false);
	useGlobalProgressSync(processing || loadingPreview, processing ? progress : null, statusMessage || (loadingPreview ? "Rendering PDF preview" : toolName));
	const isMultiFile = mode === "merge" || mode === "images-to-pdf";
	const isImageInput = mode === "images-to-pdf";
	const isDocxInput = mode === "docx-to-pdf";
	const accept = isImageInput ? "image/jpeg,image/png,image/webp" : isDocxInput ? ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" : ".pdf,application/pdf";
	const allowedExtensions = isImageInput ? [
		"jpg",
		"jpeg",
		"png",
		"webp"
	] : isDocxInput ? ["docx"] : ["pdf"];
	const resetAll = () => {
		cancelRef.current = true;
		outputs.forEach((o) => {
			if (o.previewUrl) URL.revokeObjectURL(o.previewUrl);
		});
		setFiles([]);
		setThumbnails([]);
		setPageOrder([]);
		setSelectedPages(/* @__PURE__ */ new Set());
		setPageCount(0);
		setMetadata(null);
		setExtractedText("");
		setOutputs([]);
		setError(null);
		setProgress(0);
		setStatusMessage("");
		setProcessing(false);
		setPassword("");
		setConfirmPassword("");
	};
	(0, import_react.useEffect)(() => {
		return () => {
			outputs.forEach((o) => {
				if (o.previewUrl) URL.revokeObjectURL(o.previewUrl);
			});
		};
	}, [outputs]);
	(0, import_react.useEffect)(() => {
		resetAll();
	}, [mode]);
	(0, import_react.useEffect)(() => {
		if (isImageInput || isDocxInput || mode === "merge" || mode === "unlock" || files.length === 0) return;
		let cancelled = false;
		const inspectPdf = async () => {
			setLoadingPreview(true);
			setError(null);
			setThumbnails([]);
			setOutputs([]);
			setExtractedText("");
			try {
				const buffer = await files[0].arrayBuffer();
				const doc = await (await loadPdfLib()).PDFDocument.load(buffer, { ignoreEncryption: true });
				const count = doc.getPageCount();
				if (cancelled) return;
				setPageCount(count);
				setPageOrder(Array.from({ length: count }, (_, i) => i));
				setSelectedPages(/* @__PURE__ */ new Set([0]));
				setPageRangeInput(count > 1 ? `1-${Math.min(count, 3)}` : "1");
				const firstPage = doc.getPages()[0];
				const { width, height } = firstPage ? firstPage.getSize() : {
					width: 0,
					height: 0
				};
				const info = {
					title: doc.getTitle() || "",
					author: doc.getAuthor() || "",
					subject: doc.getSubject() || "",
					keywords: doc.getKeywords() || "",
					creator: doc.getCreator() || "",
					producer: doc.getProducer() || "",
					pageCount: count,
					firstPageSize: `${Math.round(width)} × ${Math.round(height)} pt`
				};
				setMetadata(info);
				setEditTitle(info.title);
				setEditAuthor(info.author);
				setEditSubject(info.subject);
				if ([
					"split",
					"extract",
					"delete",
					"reorder",
					"rotate",
					"pdf-to-jpg",
					"pdf-to-png"
				].includes(mode)) {
					const pdf = await (await loadPdfJs()).getDocument({ data: buffer.slice(0) }).promise;
					const previewLimit = Math.min(pdf.numPages, 16);
					const thumbs = [];
					for (let i = 1; i <= previewLimit; i++) {
						if (cancelled) break;
						const page = await pdf.getPage(i);
						const viewport = page.getViewport({ scale: .35 });
						const canvas = document.createElement("canvas");
						canvas.width = Math.max(1, Math.floor(viewport.width));
						canvas.height = Math.max(1, Math.floor(viewport.height));
						const ctx = canvas.getContext("2d");
						if (ctx) {
							await page.render({
								canvasContext: ctx,
								viewport,
								canvas
							}).promise;
							thumbs.push({
								pageIndex: i - 1,
								pageNumber: i,
								dataUrl: canvas.toDataURL("image/jpeg", .72),
								width: Math.round(viewport.width),
								height: Math.round(viewport.height)
							});
						}
					}
					if (!cancelled) setThumbnails(thumbs);
				}
			} catch (err) {
				if (!cancelled) {
					const msg = err instanceof Error ? err.message : "Unable to inspect PDF file.";
					setError(msg.toLowerCase().includes("encrypt") ? "This PDF appears to be password-protected. Use the PDF Unlocking tool if you know the password." : `Could not read this PDF (${msg}). It may be corrupted or unsupported.`);
				}
			} finally {
				if (!cancelled) setLoadingPreview(false);
			}
		};
		inspectPdf();
		return () => {
			cancelled = true;
		};
	}, [
		files,
		isDocxInput,
		isImageInput,
		mode
	]);
	const togglePageSelection = (pageIdx) => {
		setSelectedPages((prev) => {
			const next = new Set(prev);
			if (next.has(pageIdx)) next.delete(pageIdx);
			else next.add(pageIdx);
			const sorted = Array.from(next).sort((a, b) => a - b);
			if (sorted.length > 0) setPageRangeInput(sorted.map((p) => p + 1).join(", "));
			return next;
		});
	};
	const moveFile = (idx, dir) => {
		const target = idx + dir;
		if (target < 0 || target >= files.length) return;
		const next = [...files];
		[next[idx], next[target]] = [next[target], next[idx]];
		setFiles(next);
	};
	const movePageOrder = (pos, dir) => {
		const target = pos + dir;
		if (target < 0 || target >= pageOrder.length) return;
		const next = [...pageOrder];
		[next[pos], next[target]] = [next[target], next[pos]];
		setPageOrder(next);
	};
	const handleDownloadAllZip = async () => {
		if (outputs.length === 0) return;
		const zip = new (await (__vitePreload(async () => {
			const { default: __vite_default__ } = await import("./jszip.min-1yP2dQNZ.js").then((n) => /* @__PURE__ */ __toESM(n.t(), 1));
			return { default: __vite_default__ };
		}, __vite__mapDeps([3,1,2])))).default();
		for (const item of outputs) zip.file(item.name, item.blob);
		const zipBlob = await zip.generateAsync({ type: "blob" });
		triggerBlobDownload(zipBlob, `${stripExtension(files[0]?.name || "toolnest")}-files.zip`);
	};
	const handleProcess = async () => {
		if (files.length === 0) {
			setError("Please select at least one file first.");
			return;
		}
		cancelRef.current = false;
		setProcessing(true);
		setError(null);
		setProgress(5);
		setStatusMessage("Initializing local processor...");
		outputs.forEach((o) => o.previewUrl && URL.revokeObjectURL(o.previewUrl));
		setOutputs([]);
		setExtractedText("");
		try {
			const baseName = stripExtension(files[0].name);
			if (mode === "merge") {
				if (files.length < 2) throw new Error("Select at least 2 PDF files to merge.");
				const { PDFDocument } = await loadPdfLib();
				const merged = await PDFDocument.create();
				for (let i = 0; i < files.length; i++) {
					if (cancelRef.current) throw new Error("Operation cancelled by user.");
					setStatusMessage(`Merging file ${i + 1} of ${files.length}...`);
					const bytes = await files[i].arrayBuffer();
					const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
					(await merged.copyPages(src, src.getPageIndices())).forEach((p) => merged.addPage(p));
					setProgress(Math.round((i + 1) / files.length * 90));
				}
				const saved = await merged.save();
				const blob = new Blob([new Uint8Array(saved)], { type: "application/pdf" });
				setOutputs([{
					name: `${baseName}-merged.pdf`,
					blob
				}]);
			} else if (mode === "images-to-pdf") {
				const { PDFDocument } = await loadPdfLib();
				const pdfDoc = await PDFDocument.create();
				for (let i = 0; i < files.length; i++) {
					if (cancelRef.current) throw new Error("Operation cancelled by user.");
					setStatusMessage(`Embedding image ${i + 1} of ${files.length}...`);
					const file = files[i];
					const url = URL.createObjectURL(file);
					try {
						const img = await new Promise((resolve, reject) => {
							const el = new Image();
							el.onload = () => resolve(el);
							el.onerror = () => reject(/* @__PURE__ */ new Error(`Failed to decode image "${file.name}".`));
							el.src = url;
						});
						const canvas = document.createElement("canvas");
						canvas.width = img.naturalWidth;
						canvas.height = img.naturalHeight;
						const ctx = canvas.getContext("2d");
						if (!ctx) throw new Error("Canvas 2D context unavailable.");
						ctx.fillStyle = "#ffffff";
						ctx.fillRect(0, 0, canvas.width, canvas.height);
						ctx.drawImage(img, 0, 0);
						const jpgDataUrl = canvas.toDataURL("image/jpeg", .9);
						const jpgBytes = await fetch(jpgDataUrl).then((r) => r.arrayBuffer());
						const embedded = await pdfDoc.embedJpg(jpgBytes);
						const margin = 24;
						pdfDoc.addPage([embedded.width + 48, embedded.height + 48]).drawImage(embedded, {
							x: margin,
							y: margin,
							width: embedded.width,
							height: embedded.height
						});
					} finally {
						URL.revokeObjectURL(url);
					}
					setProgress(Math.round((i + 1) / files.length * 90));
				}
				const saved = await pdfDoc.save();
				setOutputs([{
					name: `${baseName}-images.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "compress") {
				const bytes = await files[0].arrayBuffer();
				if (compressMode === "structure") {
					setStatusMessage("Optimizing PDF object streams locally...");
					const { PDFDocument } = await loadPdfLib();
					const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
					doc.setTitle(doc.getTitle() || "");
					setProgress(65);
					const saved = await doc.save({
						useObjectStreams: true,
						addDefaultPage: false
					});
					setOutputs([{
						name: `${baseName}-optimized.pdf`,
						blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
					}]);
				} else {
					const [pdfjs, { PDFDocument }] = await Promise.all([loadPdfJs(), loadPdfLib()]);
					const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
					const outDoc = await PDFDocument.create();
					for (let i = 1; i <= pdf.numPages; i++) {
						if (cancelRef.current) throw new Error("Operation cancelled by user.");
						setStatusMessage(`Re-encoding page ${i} of ${pdf.numPages}...`);
						const page = await pdf.getPage(i);
						const viewport = page.getViewport({ scale: renderScale });
						const canvas = document.createElement("canvas");
						canvas.width = Math.max(1, Math.floor(viewport.width));
						canvas.height = Math.max(1, Math.floor(viewport.height));
						const ctx = canvas.getContext("2d");
						if (!ctx) throw new Error("Canvas context unavailable.");
						ctx.fillStyle = "#ffffff";
						ctx.fillRect(0, 0, canvas.width, canvas.height);
						await page.render({
							canvasContext: ctx,
							viewport,
							canvas
						}).promise;
						const jpgUrl = canvas.toDataURL("image/jpeg", jpegQuality);
						const jpgBuf = await fetch(jpgUrl).then((r) => r.arrayBuffer());
						const embedded = await outDoc.embedJpg(jpgBuf);
						const origVp = page.getViewport({ scale: 1 });
						outDoc.addPage([origVp.width, origVp.height]).drawImage(embedded, {
							x: 0,
							y: 0,
							width: origVp.width,
							height: origVp.height
						});
						setProgress(Math.round(i / pdf.numPages * 90));
					}
					const saved = await outDoc.save({ useObjectStreams: true });
					setOutputs([{
						name: `${baseName}-compressed.pdf`,
						blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
					}]);
				}
			} else if (mode === "pdf-to-jpg" || mode === "pdf-to-png") {
				const isPng = mode === "pdf-to-png";
				const mime = isPng ? "image/png" : "image/jpeg";
				const ext = isPng ? "png" : "jpg";
				const pdfjs = await loadPdfJs();
				const bytes = await files[0].arrayBuffer();
				const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
				const results = [];
				for (let i = 1; i <= pdf.numPages; i++) {
					if (cancelRef.current) throw new Error("Operation cancelled by user.");
					setStatusMessage(`Rendering page ${i} of ${pdf.numPages}...`);
					const page = await pdf.getPage(i);
					const viewport = page.getViewport({ scale: renderScale });
					const canvas = document.createElement("canvas");
					canvas.width = Math.max(1, Math.floor(viewport.width));
					canvas.height = Math.max(1, Math.floor(viewport.height));
					const ctx = canvas.getContext("2d");
					if (!ctx) throw new Error("Canvas context unavailable.");
					if (!isPng) {
						ctx.fillStyle = "#ffffff";
						ctx.fillRect(0, 0, canvas.width, canvas.height);
					}
					await page.render({
						canvasContext: ctx,
						viewport,
						canvas
					}).promise;
					const blob = await new Promise((resolve, reject) => {
						canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("Failed to export image blob.")), mime, isPng ? void 0 : jpegQuality);
					});
					results.push({
						name: `${baseName}-page-${i}.${ext}`,
						blob,
						previewUrl: URL.createObjectURL(blob)
					});
					setProgress(Math.round(i / pdf.numPages * 95));
				}
				setOutputs(results);
			} else if (mode === "split" || mode === "extract" || mode === "delete" || mode === "reorder") {
				const { PDFDocument } = await loadPdfLib();
				const bytes = await files[0].arrayBuffer();
				const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
				const total = srcDoc.getPageCount();
				if (mode === "split") {
					const results = [];
					for (let i = 0; i < total; i++) {
						if (cancelRef.current) throw new Error("Operation cancelled by user.");
						setStatusMessage(`Splitting page ${i + 1} of ${total}...`);
						const single = await PDFDocument.create();
						const [copied] = await single.copyPages(srcDoc, [i]);
						single.addPage(copied);
						const saved = await single.save();
						results.push({
							name: `${baseName}-page-${i + 1}.pdf`,
							blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
						});
						setProgress(Math.round((i + 1) / total * 95));
					}
					setOutputs(results);
				} else if (mode === "extract") {
					const parsed = parsePageRange(pageRangeInput, total);
					if (parsed.error) throw new Error(parsed.error);
					const outDoc = await PDFDocument.create();
					(await outDoc.copyPages(srcDoc, parsed.pages)).forEach((p) => outDoc.addPage(p));
					const saved = await outDoc.save();
					setOutputs([{
						name: `${baseName}-extracted.pdf`,
						blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
					}]);
				} else if (mode === "delete") {
					const parsed = parsePageRange(pageRangeInput, total);
					if (parsed.error) throw new Error(parsed.error);
					const deleteSet = new Set(parsed.pages);
					const keepIndices = Array.from({ length: total }, (_, i) => i).filter((i) => !deleteSet.has(i));
					if (keepIndices.length === 0) throw new Error("Cannot delete every page of the PDF. Leave at least one page.");
					const outDoc = await PDFDocument.create();
					(await outDoc.copyPages(srcDoc, keepIndices)).forEach((p) => outDoc.addPage(p));
					const saved = await outDoc.save();
					setOutputs([{
						name: `${baseName}-trimmed.pdf`,
						blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
					}]);
				} else if (mode === "reorder") {
					const outDoc = await PDFDocument.create();
					(await outDoc.copyPages(srcDoc, pageOrder)).forEach((p) => outDoc.addPage(p));
					const saved = await outDoc.save();
					setOutputs([{
						name: `${baseName}-reordered.pdf`,
						blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
					}]);
				}
			} else if (mode === "rotate") {
				const { PDFDocument, degrees } = await loadPdfLib();
				const bytes = await files[0].arrayBuffer();
				const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
				const total = doc.getPageCount();
				let targetIndices = Array.from({ length: total }, (_, i) => i);
				if (!rotateAll) {
					const parsed = parsePageRange(pageRangeInput, total);
					if (parsed.error) throw new Error(parsed.error);
					targetIndices = parsed.pages;
				}
				for (const idx of targetIndices) {
					const page = doc.getPage(idx);
					const current = page.getRotation().angle;
					page.setRotation(degrees((current + rotationAngle) % 360));
				}
				const saved = await doc.save();
				setOutputs([{
					name: `${baseName}-rotated.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "extract-text" || mode === "pdf-to-docx") {
				const pdfjs = await loadPdfJs();
				const bytes = await files[0].arrayBuffer();
				const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
				const pageTexts = [];
				for (let i = 1; i <= pdf.numPages; i++) {
					if (cancelRef.current) throw new Error("Operation cancelled by user.");
					setStatusMessage(`Extracting text from page ${i} of ${pdf.numPages}...`);
					const line = (await (await pdf.getPage(i)).getTextContent()).items.map((item) => "str" in item ? item.str : "").join(" ").replace(/\s+/g, " ").trim();
					pageTexts.push(line);
					setProgress(Math.round(i / pdf.numPages * 85));
				}
				const fullText = pageTexts.map((t, idx) => `--- Page ${idx + 1} ---\n${t || "(No selectable text found on this page)"}`).join("\n\n");
				setExtractedText(fullText);
				if (mode === "pdf-to-docx" && editableFormat === "docx") {
					const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await __vitePreload(async () => {
						const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import("./dist-BEA_4D4F.js");
						return {
							Document,
							Packer,
							Paragraph,
							TextRun,
							HeadingLevel
						};
					}, []);
					const wordDoc = new Document({ sections: [{ children: pageTexts.flatMap((text, idx) => [new Paragraph({
						text: `Page ${idx + 1}`,
						heading: HeadingLevel.HEADING_3,
						spacing: {
							before: 240,
							after: 120
						}
					}), new Paragraph({
						children: [new TextRun(text || "[No selectable text detected on this page]")],
						spacing: { after: 200 }
					})]) }] });
					const docxBlob = await Packer.toBlob(wordDoc);
					setOutputs([{
						name: `${baseName}.docx`,
						blob: docxBlob
					}]);
				} else setOutputs([{
					name: `${baseName}-text.txt`,
					blob: new Blob([fullText], { type: "text/plain;charset=utf-8" })
				}]);
			} else if (mode === "metadata") {
				const { PDFDocument } = await loadPdfLib();
				const bytes = await files[0].arrayBuffer();
				const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
				doc.setTitle(editTitle);
				doc.setAuthor(editAuthor);
				doc.setSubject(editSubject);
				const saved = await doc.save();
				setOutputs([{
					name: `${baseName}-metadata.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "protect") {
				if (!authorizedConfirm) throw new Error("Please confirm you are authorized to modify and encrypt this document.");
				if (password.length < 4) throw new Error("Enter a password of at least 4 characters.");
				if (password !== confirmPassword) throw new Error("Passwords do not match.");
				const { PDFDocument } = await loadPdfLib();
				const bytes = await files[0].arrayBuffer();
				const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
				setStatusMessage("Encrypting PDF locally...");
				doc.encrypt({
					userPassword: password,
					ownerPassword: password,
					permissions: {
						printing: "highResolution",
						modifying: false,
						copying: false,
						annotating: false
					}
				});
				const saved = await doc.save();
				setOutputs([{
					name: `${baseName}-protected.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "unlock") {
				if (!authorizedConfirm) throw new Error("Please confirm you have authorization to unlock this PDF.");
				if (!password) throw new Error("Enter the current password for this PDF.");
				setStatusMessage("Verifying password and rebuilding unlocked pages locally...");
				const [pdfjs, { PDFDocument }] = await Promise.all([loadPdfJs(), loadPdfLib()]);
				const bytes = await files[0].arrayBuffer();
				const pdf = await pdfjs.getDocument({
					data: new Uint8Array(bytes.slice(0)),
					password
				}).promise;
				const unlockedDoc = await PDFDocument.create();
				for (let i = 1; i <= pdf.numPages; i++) {
					if (cancelRef.current) throw new Error("Operation cancelled by user.");
					setStatusMessage(`Unlocking page ${i} of ${pdf.numPages}...`);
					const page = await pdf.getPage(i);
					const viewport = page.getViewport({ scale: 1.75 });
					const canvas = document.createElement("canvas");
					canvas.width = Math.max(1, Math.floor(viewport.width));
					canvas.height = Math.max(1, Math.floor(viewport.height));
					const ctx = canvas.getContext("2d");
					if (!ctx) throw new Error("Canvas context unavailable.");
					ctx.fillStyle = "#ffffff";
					ctx.fillRect(0, 0, canvas.width, canvas.height);
					await page.render({
						canvasContext: ctx,
						viewport,
						canvas
					}).promise;
					const pngUrl = canvas.toDataURL("image/png");
					const pngBuf = await fetch(pngUrl).then((r) => r.arrayBuffer());
					const embedded = await unlockedDoc.embedPng(pngBuf);
					const origVp = page.getViewport({ scale: 1 });
					unlockedDoc.addPage([origVp.width, origVp.height]).drawImage(embedded, {
						x: 0,
						y: 0,
						width: origVp.width,
						height: origVp.height
					});
					setProgress(Math.round(i / pdf.numPages * 95));
				}
				const saved = await unlockedDoc.save();
				setOutputs([{
					name: `${baseName}-unlocked.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "page-numbers") {
				const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
				const bytes = await files[0].arrayBuffer();
				const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
				const font = await doc.embedFont(StandardFonts.Helvetica);
				const pages = doc.getPages();
				pages.forEach((page, i) => {
					const label = pageNumFormat === "page-of" ? `Page ${i + 1} of ${pages.length}` : `${i + 1}`;
					const textWidth = font.widthOfTextAtSize(label, 10);
					const { width, height } = page.getSize();
					let x = (width - textWidth) / 2;
					let y = 20;
					if (pageNumPosition === "bottom-right") {
						x = width - textWidth - 28;
						y = 20;
					} else if (pageNumPosition === "top-right") {
						x = width - textWidth - 28;
						y = height - 28;
					}
					page.drawText(label, {
						x,
						y,
						size: 10,
						font,
						color: rgb(.25, .25, .25)
					});
				});
				const saved = await doc.save();
				setOutputs([{
					name: `${baseName}-numbered.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "watermark") {
				const safeWatermark = watermarkText.trim().replace(/[^\x20-\x7E\u00A0-\u00FF]/g, " ").trim();
				if (!safeWatermark) throw new Error("Enter watermark text using standard Latin characters.");
				const { PDFDocument, StandardFonts, rgb, degrees } = await loadPdfLib();
				const bytes = await files[0].arrayBuffer();
				const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
				const font = await doc.embedFont(StandardFonts.HelveticaBold);
				doc.getPages().forEach((page) => {
					const { width, height } = page.getSize();
					const textWidth = font.widthOfTextAtSize(safeWatermark, watermarkSize);
					page.drawText(safeWatermark, {
						x: Math.max(24, (width - textWidth * .7) / 2),
						y: height / 2 - watermarkSize / 2,
						size: watermarkSize,
						font,
						color: rgb(.35, .4, .5),
						opacity: watermarkOpacity,
						rotate: degrees(42)
					});
				});
				const saved = await doc.save();
				setOutputs([{
					name: `${baseName}-watermarked.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			} else if (mode === "docx-to-pdf") {
				setStatusMessage("Reading DOCX paragraphs locally...");
				const [mammoth, { PDFDocument, StandardFonts, rgb }] = await Promise.all([__vitePreload(() => import("./lib-C4yoyqDT.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)), __vite__mapDeps([4,1,2,3])), loadPdfLib()]);
				const arrayBuffer = await files[0].arrayBuffer();
				const rawText = ((await mammoth.extractRawText({ arrayBuffer })).value || "").trim();
				if (!rawText) throw new Error("No readable text content found inside this DOCX file.");
				setProgress(45);
				setStatusMessage("Formatting pages into PDF...");
				const pdfDoc = await PDFDocument.create();
				const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
				const pageWidth = 595.28;
				const pageHeight = 841.89;
				const margin = 52;
				const fontSize = 11;
				const lineHeight = 16;
				const maxWidth = 491.28;
				const paragraphs = rawText.replace(/[^\x20-\x7E\n\r\t\u00A0-\u00FF]/g, " ").split(/\r?\n/);
				let page = pdfDoc.addPage([pageWidth, pageHeight]);
				let y = 789.89;
				for (const para of paragraphs) {
					if (para.trim() === "") {
						y -= lineHeight * .7;
						if (y < margin) {
							page = pdfDoc.addPage([pageWidth, pageHeight]);
							y = 789.89;
						}
						continue;
					}
					const words = para.split(/\s+/);
					let currentLine = "";
					for (const word of words) {
						const candidate = currentLine ? `${currentLine} ${word}` : word;
						if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) currentLine = candidate;
						else {
							if (y < margin) {
								page = pdfDoc.addPage([pageWidth, pageHeight]);
								y = 789.89;
							}
							page.drawText(currentLine, {
								x: margin,
								y,
								size: fontSize,
								font,
								color: rgb(.1, .12, .16)
							});
							y -= lineHeight;
							currentLine = word;
						}
					}
					if (currentLine) {
						if (y < margin) {
							page = pdfDoc.addPage([pageWidth, pageHeight]);
							y = 789.89;
						}
						page.drawText(currentLine, {
							x: margin,
							y,
							size: fontSize,
							font,
							color: rgb(.1, .12, .16)
						});
						y -= lineHeight * 1.15;
					}
				}
				const saved = await pdfDoc.save();
				setOutputs([{
					name: `${baseName}.pdf`,
					blob: new Blob([new Uint8Array(saved)], { type: "application/pdf" })
				}]);
			}
			setProgress(100);
			setStatusMessage("Completed successfully.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "An unexpected error occurred while processing.");
		} finally {
			setProcessing(false);
		}
	};
	const savings = mode === "compress" && files[0] && outputs[0] ? computeCompressionSavings(files[0].size, outputs[0].blob.size) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDropzone, {
				accept,
				multiple: isMultiFile,
				validation: {
					maxSizeBytes: 52428800,
					allowedExtensions
				},
				files,
				onFilesChange: setFiles,
				label: isImageInput ? "Drop JPG, PNG, or WebP images here" : isDocxInput ? "Drop a Word (.docx) document here" : isMultiFile ? "Drop 2 or more PDF documents here" : `Drop your PDF file here for ${toolName}`,
				disabled: processing
			}),
			isMultiFile && files.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300",
					children: "File order (top to bottom)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1.5",
					children: files.map((f, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate font-medium text-slate-800 dark:text-slate-200",
							children: [
								idx + 1,
								". ",
								f.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => moveFile(idx, -1),
								disabled: idx === 0,
								"aria-label": "Move up",
								className: "rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-3.5 w-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => moveFile(idx, 1),
								disabled: idx === files.length - 1,
								"aria-label": "Move down",
								className: "rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-3.5 w-3.5" })
							})]
						})]
					}, `${f.name}-${idx}`))
				})]
			}),
			mode === "pdf-to-editable" || mode === "pdf-to-docx" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Accuracy notice:" }), " Browser-based PDF-to-DOCX extracts selectable text into clean editable paragraphs. Complex multi-column layouts, embedded tables, or scanned image-only pages will not preserve exact visual positioning."] })]
			}) : null,
			loadingPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reading document structure and generating page previews..." })]
			}),
			files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50",
				children: [
					pageCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Pages: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-mono text-slate-900 dark:text-slate-100",
								children: pageCount
							})] }),
							metadata?.firstPageSize && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Page size: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-mono text-slate-900 dark:text-slate-100",
								children: metadata.firstPageSize
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Original size: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-mono text-slate-900 dark:text-slate-100",
								children: formatBytes(files[0].size)
							})] })
						]
					}),
					mode === "compress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setCompressMode("structure"),
								className: `rounded-lg border p-3.5 text-left transition-colors ${compressMode === "structure" ? "border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
									children: "Lossless Stream Optimization"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-600 dark:text-slate-400",
									children: "Preserves selectable text & vector quality while rewriting PDF object streams. Size reduction varies and may be minimal on already-optimized PDFs."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setCompressMode("rasterize"),
								className: `rounded-lg border p-3.5 text-left transition-colors ${compressMode === "rasterize" ? "border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
									children: "Visual Image Compression (Stronger)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-600 dark:text-slate-400",
									children: "Re-encodes pages as compressed JPEGs. Best for heavy scans—reduces visual sharpness and converts text to images."
								})]
							})]
						}), compressMode === "rasterize" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"JPEG Quality: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono",
										children: [Math.round(jpegQuality * 100), "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: .35,
										max: .92,
										step: .05,
										value: jpegQuality,
										onChange: (e) => setJpegQuality(Number(e.target.value)),
										className: "mt-2 w-full accent-blue-600"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"Render Resolution Scale: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono",
										children: [renderScale.toFixed(1), "x"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 1,
										max: 2,
										step: .25,
										value: renderScale,
										onChange: (e) => setRenderScale(Number(e.target.value)),
										className: "mt-2 w-full accent-blue-600"
									})
								]
							})]
						})]
					}),
					(mode === "pdf-to-jpg" || mode === "pdf-to-png") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Render Resolution Scale: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [renderScale.toFixed(1), "x"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 1,
									max: 2.5,
									step: .25,
									value: renderScale,
									onChange: (e) => setRenderScale(Number(e.target.value)),
									className: "mt-2 w-full accent-blue-600"
								})
							]
						}), mode === "pdf-to-jpg" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"JPG Quality: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [Math.round(jpegQuality * 100), "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: .5,
									max: .98,
									step: .04,
									value: jpegQuality,
									onChange: (e) => setJpegQuality(Number(e.target.value)),
									className: "mt-2 w-full accent-blue-600"
								})
							]
						})]
					}),
					(mode === "extract" || mode === "delete") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								mode === "extract" ? "Pages to extract" : "Pages to delete",
								" (e.g., 1-3, 5)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: pageRangeInput,
									onChange: (e) => setPageRangeInput(e.target.value),
									placeholder: "1-3, 5",
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})
							]
						})
					}),
					mode === "rotate" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									90,
									180,
									270
								].map((deg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setRotationAngle(deg),
									className: `rounded-lg border px-3.5 py-2 text-xs font-medium ${rotationAngle === deg ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
									children: [
										"Rotate ",
										deg,
										"° clockwise"
									]
								}, deg))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: rotateAll,
									onChange: (e) => setRotateAll(e.target.checked),
									className: "rounded accent-blue-600"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply rotation to all pages" })]
							}),
							!rotateAll && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: pageRangeInput,
								onChange: (e) => setPageRangeInput(e.target.value),
								placeholder: "Pages to rotate (e.g. 1, 3-4)",
								className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
							})
						]
					}),
					mode === "watermark" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Watermark text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: watermarkText,
									onChange: (e) => setWatermarkText(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"Opacity: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono",
										children: [Math.round(watermarkOpacity * 100), "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: .1,
										max: .75,
										step: .05,
										value: watermarkOpacity,
										onChange: (e) => setWatermarkOpacity(Number(e.target.value)),
										className: "mt-3 w-full accent-blue-600"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"Font size: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono",
										children: [watermarkSize, "pt"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 20,
										max: 72,
										step: 2,
										value: watermarkSize,
										onChange: (e) => setWatermarkSize(Number(e.target.value)),
										className: "mt-3 w-full accent-blue-600"
									})
								]
							})
						]
					}),
					mode === "page-numbers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: ["Position", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: pageNumPosition,
								onChange: (e) => setPageNumPosition(e.target.value),
								className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bottom-center",
										children: "Bottom Center"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bottom-right",
										children: "Bottom Right"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "top-right",
										children: "Top Right"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: ["Format", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: pageNumFormat,
								onChange: (e) => setPageNumFormat(e.target.value),
								className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "page-of",
									children: "Page 1 of N"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "number",
									children: "1, 2, 3..."
								})]
							})]
						})]
					}),
					mode === "pdf-to-docx" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setEditableFormat("docx"),
							className: `rounded-lg border px-3.5 py-2 text-xs font-medium ${editableFormat === "docx" ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
							children: "Word Document (.docx)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setEditableFormat("txt"),
							className: `rounded-lg border px-3.5 py-2 text-xs font-medium ${editableFormat === "txt" ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
							children: "Plain Text (.txt)"
						})]
					}),
					mode === "metadata" && metadata && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: editTitle,
									onChange: (e) => setEditTitle(e.target.value),
									className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Author", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: editAuthor,
									onChange: (e) => setEditAuthor(e.target.value),
									className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Subject", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: editSubject,
									onChange: (e) => setEditSubject(e.target.value),
									className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 sm:col-span-3 dark:text-slate-400",
								children: [
									"Creator: ",
									metadata.creator || "Not specified",
									" · Producer: ",
									metadata.producer || "Not specified"
								]
							})
						]
					}),
					(mode === "protect" || mode === "unlock") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [mode === "protect" ? "Set document password" : "Enter known PDF password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									value: password,
									onChange: (e) => setPassword(e.target.value),
									autoComplete: "new-password",
									className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							}), mode === "protect" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Confirm password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									value: confirmPassword,
									onChange: (e) => setConfirmPassword(e.target.value),
									autoComplete: "new-password",
									className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: authorizedConfirm,
								onChange: (e) => setAuthorizedConfirm(e.target.checked),
								className: "mt-0.5 rounded accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"I confirm that I own or have explicit authorization to",
								" ",
								mode === "protect" ? "password-protect" : "unlock",
								" this PDF document."
							] })]
						})]
					}),
					thumbnails.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-xs font-medium text-slate-600 dark:text-slate-400",
						children: mode === "reorder" ? "Use arrows to reorder pages (showing up to 16 previews)" : mode === "extract" || mode === "delete" ? "Click thumbnails to toggle pages, or type page ranges above" : "Document page preview"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6",
						children: (mode === "reorder" ? pageOrder.slice(0, 16) : thumbnails.map((t) => t.pageIndex)).map((pageIdx, pos) => {
							const thumb = thumbnails.find((t) => t.pageIndex === pageIdx);
							if (!thumb) return null;
							const isSelected = selectedPages.has(pageIdx);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => (mode === "extract" || mode === "delete") && togglePageSelection(pageIdx),
								className: `flex flex-col items-center rounded-lg border p-2 transition-colors ${mode === "extract" || mode === "delete" ? "cursor-pointer" : ""} ${isSelected && (mode === "extract" || mode === "delete") ? "border-blue-600 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/40" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: thumb.dataUrl,
										alt: `Page ${thumb.pageNumber}`,
										className: "h-24 w-auto rounded border border-slate-100 object-contain dark:border-slate-800"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-400",
										children: ["Page ", thumb.pageNumber]
									}),
									mode === "reorder" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => movePageOrder(pos, -1),
											disabled: pos === 0,
											"aria-label": "Move page earlier",
											className: "rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-3 w-3 -rotate-90" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => movePageOrder(pos, 1),
											disabled: pos === pageOrder.length - 1,
											"aria-label": "Move page later",
											className: "rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-3 w-3 -rotate-90" })
										})]
									})
								]
							}, `${pageIdx}-${pos}`);
						})
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleProcess,
						disabled: files.length === 0 || processing,
						className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50",
						children: [processing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processing ? "Processing..." : `Run ${toolName}` })]
					}),
					processing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							cancelRef.current = true;
						},
						className: "inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-slate-900 dark:text-red-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel" })]
					}),
					(files.length > 0 || outputs.length > 0) && !processing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: resetAll,
						className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset" })]
					})
				]
			}),
			processing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs text-slate-600 dark:text-slate-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusMessage }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular-nums",
						children: [progress, "%"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full bg-blue-600 transition-all duration-200",
						style: { width: `${progress}%` }
					})
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			extractedText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
						children: "Extracted Text Preview"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: async () => {
							if (await copyTextToClipboard(extractedText)) {
								setCopied(true);
								setTimeout(() => setCopied(false), 1800);
							}
						},
						className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied" : "Copy text" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					readOnly: true,
					value: extractedText,
					rows: 10,
					className: "w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
				})]
			}),
			outputs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-600 dark:text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Ready to download (",
								outputs.length,
								" ",
								outputs.length === 1 ? "file" : "files",
								")"
							] })]
						}), outputs.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleDownloadAllZip,
							className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download All (.zip)" })]
						})]
					}),
					savings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-700 dark:text-slate-300",
						children: [
							"Original: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-mono",
								children: formatBytes(files[0].size)
							}),
							" → Output:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-mono",
								children: formatBytes(outputs[0].blob.size)
							}),
							" ",
							"(",
							savings.reduced ? `reduced by ${savings.percentChange}%` : `size changed by +${Math.abs(savings.percentChange)}% — this PDF was already tightly compressed`,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: outputs.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 items-center gap-3",
								children: [item.previewUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.previewUrl,
									alt: item.name,
									className: "h-12 w-12 shrink-0 rounded border border-slate-200 object-cover dark:border-slate-700"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs font-semibold text-slate-900 dark:text-slate-100",
										children: item.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400",
										children: formatBytes(item.blob.size)
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => triggerBlobDownload(item.blob, item.name),
								className: "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })]
							})]
						}, `${item.name}-${idx}`))
					})
				]
			})
		]
	});
};
export { PdfToolWorkspace };

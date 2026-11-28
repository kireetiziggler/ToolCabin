import { E as Download, M as require_react, O as CircleCheck, R as __toESM, S as LoaderCircle, a as formatBytes, c as triggerBlobDownload, i as computeCompressionSavings, k as Camera, r as useGlobalProgressSync, s as stripExtension, u as require_jsx_runtime, x as Play } from "./index-m1wy6nG2.js";
import { t as CircleAlert } from "./circle-alert-zvq-YSvt.js";
import { t as TriangleAlert } from "./triangle-alert-B_E58IGh.js";
import { t as Pause } from "./pause-edSL3oaA.js";
import { t as RotateCcw } from "./rotate-ccw-CwBO38SU.js";
import { t as CircleX } from "./circle-x-CInFjZZy.js";
import { t as FileDropzone } from "./FileDropzone-C8tzMByu.js";
// src/features/video/VideoToolWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function detectSupportedVideoMimes() {
	if (typeof MediaRecorder === "undefined") return [];
	return [
		"video/webm;codecs=vp9,opus",
		"video/webm;codecs=vp8,opus",
		"video/webm",
		"video/mp4;codecs=avc1,mp4a.40.2",
		"video/mp4"
	].filter((m) => MediaRecorder.isTypeSupported(m));
}
function formatTime(sec) {
	if (!Number.isFinite(sec) || sec < 0) return "00:00.0";
	const mins = Math.floor(sec / 60);
	const rem = sec % 60;
	return `${String(mins).padStart(2, "0")}:${rem.toFixed(1).padStart(4, "0")}`;
}
function encodeWavFromAudioBuffer(buffer) {
	const numCh = buffer.numberOfChannels;
	const sampleRate = buffer.sampleRate;
	const length = buffer.length * numCh * 2;
	const out = new ArrayBuffer(44 + length);
	const view = new DataView(out);
	const writeStr = (off, s) => {
		for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
	};
	writeStr(0, "RIFF");
	view.setUint32(4, 36 + length, true);
	writeStr(8, "WAVE");
	writeStr(12, "fmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, numCh, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * numCh * 2, true);
	view.setUint16(32, numCh * 2, true);
	view.setUint16(34, 16, true);
	writeStr(36, "data");
	view.setUint32(40, length, true);
	let offset = 44;
	for (let i = 0; i < buffer.length; i++) for (let ch = 0; ch < numCh; ch++) {
		const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
		view.setInt16(offset, sample < 0 ? sample * 32768 : sample * 32767, true);
		offset += 2;
	}
	return new Blob([out], { type: "audio/wav" });
}
var VideoToolWorkspace = ({ mode, toolName }) => {
	const supportedMimes = (0, import_react.useMemo)(() => detectSupportedVideoMimes(), []);
	const isMobile = typeof navigator !== "undefined" && /android|iphone|ipad|ipod/i.test(navigator.userAgent);
	const maxFileBytes = isMobile ? 52428800 : 0x9600000;
	const [estDurationSec, setEstDurationSec] = (0, import_react.useState)(120);
	const [estVideoBitrateKbps, setEstVideoBitrateKbps] = (0, import_react.useState)(2500);
	const [estAudioBitrateKbps, setEstAudioBitrateKbps] = (0, import_react.useState)(128);
	const [files, setFiles] = (0, import_react.useState)([]);
	const [videoUrl, setVideoUrl] = (0, import_react.useState)(null);
	const [meta, setMeta] = (0, import_react.useState)(null);
	const [isPlaying, setIsPlaying] = (0, import_react.useState)(false);
	const [startTime, setStartTime] = (0, import_react.useState)(0);
	const [endTime, setEndTime] = (0, import_react.useState)(10);
	const [compressionPreset, setCompressionPreset] = (0, import_react.useState)("balanced");
	const [customBitrateKbps, setCustomBitrateKbps] = (0, import_react.useState)(1500);
	const [targetHeight, setTargetHeight] = (0, import_react.useState)(720);
	const [rotationDeg, setRotationDeg] = (0, import_react.useState)(90);
	const [selectedMime, setSelectedMime] = (0, import_react.useState)(supportedMimes[0] || "video/webm");
	const [processing, setProcessing] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(0);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [outputBlob, setOutputBlob] = (0, import_react.useState)(null);
	const [outputName, setOutputName] = (0, import_react.useState)("");
	const [outputUrl, setOutputUrl] = (0, import_react.useState)(null);
	const [capturedFrames, setCapturedFrames] = (0, import_react.useState)([]);
	const videoRef = (0, import_react.useRef)(null);
	const cancelRef = (0, import_react.useRef)(false);
	const recorderRef = (0, import_react.useRef)(null);
	useGlobalProgressSync(processing, progress > 0 ? progress : null, statusMsg || `Processing ${toolName}`);
	(0, import_react.useEffect)(() => {
		setFiles([]);
		setMeta(null);
		setOutputBlob(null);
		setCapturedFrames([]);
		setError(null);
		setProgress(0);
	}, [mode]);
	(0, import_react.useEffect)(() => {
		if (files.length === 0) {
			if (videoUrl) URL.revokeObjectURL(videoUrl);
			setVideoUrl(null);
			setMeta(null);
			return;
		}
		const url = URL.createObjectURL(files[0]);
		setVideoUrl(url);
		return () => URL.revokeObjectURL(url);
	}, [files]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (outputUrl) URL.revokeObjectURL(outputUrl);
			capturedFrames.forEach((f) => URL.revokeObjectURL(f.url));
		};
	}, [outputUrl, capturedFrames]);
	const effectiveBitrateKbps = (0, import_react.useMemo)(() => {
		if (compressionPreset === "low") return 3e3;
		if (compressionPreset === "balanced") return 1400;
		if (compressionPreset === "high") return 700;
		return customBitrateKbps;
	}, [compressionPreset, customBitrateKbps]);
	const handleVideoLoadedMetadata = () => {
		const v = videoRef.current;
		if (!v || !files[0]) return;
		const dur = Number.isFinite(v.duration) ? v.duration : 0;
		const estKbps = dur > 0 ? Math.round(files[0].size * 8 / dur / 1e3) : 0;
		setMeta({
			width: v.videoWidth,
			height: v.videoHeight,
			duration: dur,
			aspectRatio: v.videoHeight > 0 ? (v.videoWidth / v.videoHeight).toFixed(2) : "—",
			estimatedBitrateKbps: estKbps
		});
		setStartTime(0);
		setEndTime(Number(dur.toFixed(1)));
		setTargetHeight(Math.min(720, v.videoHeight || 720));
	};
	const captureCurrentFrame = async (format = "image/png") => {
		const v = videoRef.current;
		if (!v) return;
		const canvas = document.createElement("canvas");
		canvas.width = v.videoWidth || 640;
		canvas.height = v.videoHeight || 360;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
		const blob = await new Promise((resolve, reject) => {
			canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("Capture failed")), format, .92);
		});
		const url = URL.createObjectURL(blob);
		setCapturedFrames((prev) => [{
			time: v.currentTime,
			url,
			blob
		}, ...prev]);
	};
	const extractThumbnails = async () => {
		const v = videoRef.current;
		if (!v || !meta) return;
		setProcessing(true);
		setError(null);
		setCapturedFrames([]);
		const count = 6;
		const items = [];
		try {
			const safeDuration = Number.isFinite(meta.duration) && meta.duration > 0 ? meta.duration : 1;
			for (let i = 0; i < count; i++) {
				const t = safeDuration * (i + .5) / count;
				if (Math.abs(v.currentTime - t) > .02) await new Promise((resolve) => {
					let settled = false;
					const finish = () => {
						if (settled) return;
						settled = true;
						v.removeEventListener("seeked", finish);
						resolve();
					};
					v.addEventListener("seeked", finish);
					setTimeout(finish, 1500);
					v.currentTime = t;
				});
				const canvas = document.createElement("canvas");
				canvas.width = v.videoWidth;
				canvas.height = v.videoHeight;
				const ctx = canvas.getContext("2d");
				if (ctx) {
					ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
					const blob = await new Promise((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("Frame render failed")), "image/jpeg", .9));
					items.push({
						time: t,
						url: URL.createObjectURL(blob),
						blob
					});
				}
				setProgress(Math.round((i + 1) / count * 100));
			}
			setCapturedFrames(items);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Thumbnail extraction failed.");
		} finally {
			setProcessing(false);
		}
	};
	const extractAudioTrack = async () => {
		if (!files[0]) return;
		setProcessing(true);
		setError(null);
		setProgress(15);
		setStatusMsg("Decoding audio track locally via Web Audio API...");
		try {
			const arrayBuf = await files[0].arrayBuffer();
			const ctx = new (window.AudioContext || window.webkitAudioContext)();
			const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
			setProgress(70);
			setStatusMsg("Encoding lossless WAV audio...");
			const wavBlob = encodeWavFromAudioBuffer(audioBuffer);
			await ctx.close();
			const name = `${stripExtension(files[0].name)}-audio.wav`;
			setOutputBlob(wavBlob);
			setOutputName(name);
			if (outputUrl) URL.revokeObjectURL(outputUrl);
			setOutputUrl(URL.createObjectURL(wavBlob));
			setProgress(100);
			setStatusMsg("Audio extracted successfully.");
		} catch {
			setError("This browser could not decode the audio codec inside this video container. Try an MP4 (AAC) or WebM (Opus) video.");
		} finally {
			setProcessing(false);
		}
	};
	const recordTransformedVideo = async () => {
		if (files.length === 0 || supportedMimes.length === 0) {
			setError("MediaRecorder video encoding is not supported in this browser.");
			return;
		}
		cancelRef.current = false;
		setProcessing(true);
		setError(null);
		setProgress(0);
		setOutputBlob(null);
		if (outputUrl) URL.revokeObjectURL(outputUrl);
		setOutputUrl(null);
		try {
			const isJoin = mode === "join" && files.length > 1;
			const sourceFiles = isJoin ? files : [files[0]];
			const hiddenVideo = document.createElement("video");
			hiddenVideo.muted = mode === "mute";
			hiddenVideo.playsInline = true;
			hiddenVideo.crossOrigin = "anonymous";
			const loadClip = (file) => new Promise((resolve, reject) => {
				const clipUrl = URL.createObjectURL(file);
				hiddenVideo.src = clipUrl;
				hiddenVideo.onloadedmetadata = () => resolve(clipUrl);
				hiddenVideo.onerror = () => {
					URL.revokeObjectURL(clipUrl);
					reject(/* @__PURE__ */ new Error(`Unable to load video "${file.name}".`));
				};
			});
			const firstUrl = await loadClip(sourceFiles[0]);
			const baseW = hiddenVideo.videoWidth || 640;
			const baseH = hiddenVideo.videoHeight || 360;
			const scale = mode === "resolution" || mode === "compress" ? Math.min(1, targetHeight / Math.max(1, baseH)) : 1;
			const drawW = Math.max(2, Math.round(baseW * scale / 2) * 2);
			const drawH = Math.max(2, Math.round(baseH * scale / 2) * 2);
			const canvas = document.createElement("canvas");
			if (mode === "rotate" && (rotationDeg === 90 || rotationDeg === 270)) {
				canvas.width = drawH;
				canvas.height = drawW;
			} else {
				canvas.width = drawW;
				canvas.height = drawH;
			}
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("Canvas 2D context unavailable.");
			const tracks = [...canvas.captureStream(30).getVideoTracks()];
			let audioCtx = null;
			if (mode !== "mute") try {
				audioCtx = new (window.AudioContext || window.webkitAudioContext)();
				const sourceNode = audioCtx.createMediaElementSource(hiddenVideo);
				const dest = audioCtx.createMediaStreamDestination();
				sourceNode.connect(dest);
				dest.stream.getAudioTracks().forEach((t) => tracks.push(t));
			} catch {}
			const combinedStream = new MediaStream(tracks);
			const mimeToUse = selectedMime && MediaRecorder.isTypeSupported(selectedMime) ? selectedMime : supportedMimes[0];
			const recorder = new MediaRecorder(combinedStream, {
				mimeType: mimeToUse,
				videoBitsPerSecond: effectiveBitrateKbps * 1e3
			});
			recorderRef.current = recorder;
			const chunks = [];
			recorder.ondataavailable = (ev) => {
				if (ev.data.size > 0) chunks.push(ev.data);
			};
			const stoppedPromise = new Promise((resolve) => {
				recorder.onstop = () => {
					resolve(new Blob(chunks, { type: mimeToUse.split(";")[0] }));
				};
			});
			recorder.start(250);
			let activeClipUrl = firstUrl;
			for (let i = 0; i < sourceFiles.length; i++) {
				if (cancelRef.current) break;
				if (i > 0) {
					URL.revokeObjectURL(activeClipUrl);
					activeClipUrl = await loadClip(sourceFiles[i]);
				}
				const clipStart = mode === "trim" ? Math.max(0, startTime) : 0;
				const clipEnd = mode === "trim" ? Math.min(hiddenVideo.duration, Math.max(clipStart + .2, endTime)) : hiddenVideo.duration;
				const clipDuration = Math.max(.2, clipEnd - clipStart);
				if (Math.abs(hiddenVideo.currentTime - clipStart) > .02) await new Promise((res) => {
					let done = false;
					const finish = () => {
						if (done) return;
						done = true;
						hiddenVideo.onseeked = null;
						res();
					};
					hiddenVideo.onseeked = finish;
					setTimeout(finish, 1500);
					hiddenVideo.currentTime = clipStart;
				});
				setStatusMsg(isJoin ? `Encoding clip ${i + 1} of ${sourceFiles.length} in real time...` : `Encoding locally (${formatTime(clipDuration)} segment)...`);
				await hiddenVideo.play();
				await new Promise((resolve) => {
					let rafId = 0;
					const step = () => {
						if (cancelRef.current || hiddenVideo.ended || hiddenVideo.currentTime >= clipEnd) {
							hiddenVideo.pause();
							cancelAnimationFrame(rafId);
							resolve();
							return;
						}
						ctx.save();
						ctx.fillStyle = "#000000";
						ctx.fillRect(0, 0, canvas.width, canvas.height);
						if (mode === "rotate") {
							ctx.translate(canvas.width / 2, canvas.height / 2);
							ctx.rotate(rotationDeg * Math.PI / 180);
							ctx.drawImage(hiddenVideo, -drawW / 2, -drawH / 2, drawW, drawH);
						} else ctx.drawImage(hiddenVideo, 0, 0, canvas.width, canvas.height);
						ctx.restore();
						const elapsed = Math.max(0, hiddenVideo.currentTime - clipStart);
						const clipRatio = Math.min(1, elapsed / clipDuration);
						const totalPct = Math.round((i + clipRatio) / sourceFiles.length * 100);
						setProgress(totalPct);
						rafId = requestAnimationFrame(step);
					};
					rafId = requestAnimationFrame(step);
				});
			}
			URL.revokeObjectURL(activeClipUrl);
			if (recorder.state !== "inactive") recorder.stop();
			const resultBlob = await stoppedPromise;
			if (audioCtx) await audioCtx.close().catch(() => void 0);
			if (cancelRef.current) {
				setStatusMsg("Processing cancelled.");
				return;
			}
			const ext = mimeToUse.includes("mp4") ? "mp4" : "webm";
			const name = `${stripExtension(files[0].name)}-${mode}.${ext}`;
			setOutputBlob(resultBlob);
			setOutputName(name);
			setOutputUrl(URL.createObjectURL(resultBlob));
			setProgress(100);
			setStatusMsg("Video processed locally and ready to download.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Video processing failed.");
		} finally {
			setProcessing(false);
		}
	};
	if (mode === "estimator") {
		const estBytes = estDurationSec * (estVideoBitrateKbps + estAudioBitrateKbps) * 1e3 / 8;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Duration (seconds)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							max: 86400,
							value: estDurationSec,
							onChange: (e) => setEstDurationSec(Math.max(1, Number(e.target.value) || 1)),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Video Bitrate (kbps)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 100,
							max: 1e5,
							value: estVideoBitrateKbps,
							onChange: (e) => setEstVideoBitrateKbps(Math.max(100, Number(e.target.value) || 100)),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Audio Bitrate (kbps)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 32,
							max: 1536,
							value: estAudioBitrateKbps,
							onChange: (e) => setEstAudioBitrateKbps(Math.max(0, Number(e.target.value) || 0)),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Estimated Output Size"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white",
						children: formatBytes(estBytes)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs text-slate-500 dark:text-slate-400",
						children: [
							"Formula: Duration (",
							estDurationSec,
							"s) × (",
							estVideoBitrateKbps,
							" + ",
							estAudioBitrateKbps,
							" kbps) ÷ 8. Actual container size varies slightly with muxing overhead and variable bitrate scenes."
						]
					})
				]
			})]
		});
	}
	const estimatedOutBytes = meta ? (mode === "trim" ? Math.max(.5, endTime - startTime) : meta.duration) * (effectiveBitrateKbps + 128) * 1e3 / 8 : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			isMobile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mobile device detected: keep videos under 50 MB and short clips for smooth in-browser memory usage." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDropzone, {
				accept: "video/*",
				multiple: mode === "join",
				validation: {
					maxSizeBytes: maxFileBytes,
					allowedExtensions: [
						"mp4",
						"webm",
						"mov",
						"ogg",
						"mkv"
					]
				},
				files,
				onFilesChange: setFiles,
				label: mode === "join" ? "Drop 2 or more short video clips to join" : `Drop a video file here for ${toolName}`,
				hint: `Max ${formatBytes(maxFileBytes)} · Processed strictly in your browser`,
				disabled: processing
			}),
			videoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							ref: videoRef,
							src: videoUrl,
							controls: true,
							playsInline: true,
							onLoadedMetadata: handleVideoLoadedMetadata,
							onPlay: () => setIsPlaying(true),
							onPause: () => setIsPlaying(false),
							className: "mx-auto max-h-80 w-full"
						})
					}),
					meta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Resolution"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-mono text-sm font-semibold tabular-nums",
								children: [
									meta.width,
									" × ",
									meta.height
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Duration"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono text-sm font-semibold tabular-nums",
								children: formatTime(meta.duration)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "File Size"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono text-sm font-semibold tabular-nums",
								children: formatBytes(files[0].size)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Avg Bitrate"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-mono text-sm font-semibold tabular-nums",
								children: [meta.estimatedBitrateKbps, " kbps"]
							})] })
						]
					}),
					mode === "trim" && meta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"Start Time: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono",
										children: formatTime(startTime)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 0,
										max: Math.max(.1, endTime - .2),
										step: .1,
										value: startTime,
										onChange: (e) => {
											const val = Number(e.target.value);
											setStartTime(val);
											if (videoRef.current) videoRef.current.currentTime = val;
										},
										className: "mt-2 w-full accent-blue-600"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"End Time: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono",
										children: formatTime(endTime)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: Math.min(meta.duration, startTime + .2),
										max: meta.duration,
										step: .1,
										value: endTime,
										onChange: (e) => {
											const val = Number(e.target.value);
											setEndTime(val);
											if (videoRef.current) videoRef.current.currentTime = val;
										},
										className: "mt-2 w-full accent-blue-600"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-3 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const v = videoRef.current;
									if (!v) return;
									if (isPlaying) v.pause();
									else {
										v.currentTime = startTime;
										v.play();
									}
								},
								className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: [isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Preview Selection (",
									formatTime(Math.max(0, endTime - startTime)),
									")"
								] })]
							})
						})]
					}),
					(mode === "compress" || mode === "resolution" || mode === "convert") && meta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/50",
						children: [
							mode === "compress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Compression Preset", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: compressionPreset,
									onChange: (e) => setCompressionPreset(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "low",
											children: "Low Compression (~3.0 Mbps)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "balanced",
											children: "Balanced (~1.4 Mbps)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "high",
											children: "High Compression (~700 kbps)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "custom",
											children: "Custom Bitrate"
										})
									]
								})]
							}),
							compressionPreset === "custom" && mode === "compress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: [
									"Target Bitrate: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono",
										children: [customBitrateKbps, " kbps"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 300,
										max: 6e3,
										step: 100,
										value: customBitrateKbps,
										onChange: (e) => setCustomBitrateKbps(Number(e.target.value)),
										className: "mt-3 w-full accent-blue-600"
									})
								]
							}),
							(mode === "compress" || mode === "resolution") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Max Height (Resolution)", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: targetHeight,
									onChange: (e) => setTargetHeight(Number(e.target.value)),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 1080,
											children: "1080p (Full HD)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 720,
											children: "720p (HD)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 480,
											children: "480p (SD)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 360,
											children: "360p (Compact)"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
								children: ["Supported Output Container", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: selectedMime,
									onChange: (e) => setSelectedMime(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
									children: supportedMimes.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: m,
										children: m
									}, m))
								})]
							}),
							mode === "compress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 sm:col-span-3 dark:text-slate-400",
								children: ["Estimated output size: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "font-mono text-slate-900 dark:text-slate-100",
									children: ["~", formatBytes(estimatedOutBytes)]
								})]
							})
						]
					}),
					mode === "rotate" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							90,
							180,
							270
						].map((deg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setRotationDeg(deg),
							className: `rounded-lg border px-3.5 py-2 text-xs font-medium ${rotationDeg === deg ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
							children: [
								"Rotate ",
								deg,
								"°"
							]
						}, deg))
					}),
					mode !== "metadata" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [
							mode === "frame-capture" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => captureCurrentFrame("image/png"),
								className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Capture Current Frame (PNG)" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => captureCurrentFrame("image/jpeg"),
								className: "inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Capture JPG" })
							})] }) : mode === "thumbnail" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: extractThumbnails,
								disabled: processing,
								className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50",
								children: [processing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Extract 6 Thumbnails" })]
							}) : mode === "extract-audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: extractAudioTrack,
								disabled: processing,
								className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50",
								children: [processing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Extract Audio (WAV)" })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: recordTransformedVideo,
								disabled: processing,
								className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50",
								children: [processing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processing ? "Encoding..." : `Export ${toolName}` })]
							}),
							processing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									cancelRef.current = true;
									if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
								},
								className: "inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel" })]
							}),
							!processing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setFiles([]);
									setOutputBlob(null);
									setCapturedFrames([]);
									setError(null);
								},
								className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset" })]
							})
						]
					})
				]
			}),
			processing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs text-slate-600 dark:text-slate-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusMsg }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular-nums",
						children: [progress, "%"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full bg-blue-600 transition-all duration-150",
						style: { width: `${progress}%` }
					})
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			capturedFrames.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: capturedFrames.map((frame, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: frame.url,
						alt: `Frame at ${formatTime(frame.time)}`,
						className: "h-36 w-full rounded object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2.5 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-slate-500",
							children: formatTime(frame.time)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => triggerBlobDownload(frame.blob, `frame-${idx + 1}.${frame.blob.type.includes("png") ? "png" : "jpg"}`),
							className: "inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 font-medium text-white hover:bg-blue-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3 w-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save" })]
						})]
					})]
				}, idx))
			}),
			outputBlob && outputUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-600" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: outputName }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-xs font-normal text-slate-600 dark:text-slate-400",
									children: [
										"(",
										formatBytes(outputBlob.size),
										")"
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => triggerBlobDownload(outputBlob, outputName),
							className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download Result" })]
						})]
					}),
					files[0] && mode === "compress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-600 dark:text-slate-400",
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
								children: formatBytes(outputBlob.size)
							}),
							" (",
							computeCompressionSavings(files[0].size, outputBlob.size).reduced ? `reduced by ${computeCompressionSavings(files[0].size, outputBlob.size).percentChange}%` : "output size increased at selected bitrate",
							")"
						]
					}),
					outputBlob.type.startsWith("audio/") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
						src: outputUrl,
						controls: true,
						className: "w-full"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						src: outputUrl,
						controls: true,
						className: "max-h-72 w-full rounded-lg bg-black"
					})
				]
			})
		]
	});
};
export { VideoToolWorkspace };

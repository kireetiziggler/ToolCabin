import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  computeCompressionSavings,
  formatBytes,
  stripExtension,
  triggerBlobDownload,
} from '../../utils/fileValidation';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface ImageToolWorkspaceProps {
  mode: string;
  toolName: string;
}

interface ProcessedImageItem {
  originalName: string;
  originalSize: number;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  outputName: string;
  outputBlob: Blob;
  outputUrl: string;
  outputWidth: number;
  outputHeight: number;
  outputMime: string;
}

function detectWebpEncodingSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

async function readBasicMetadata(file: File) {
  const buf = await file.slice(0, 65536).arrayBuffer();
  const bytes = new Uint8Array(buf);
  let hasExif = false;
  let signature = 'Unknown';

  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    signature = 'JPEG (FF D8)';
    // Look for APP1 EXIF marker (FF E1)
    for (let i = 2; i < bytes.length - 6; i++) {
      if (bytes[i] === 0xff && bytes[i + 1] === 0xe1) {
        const tag = String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]);
        if (tag === 'Exif') {
          hasExif = true;
          break;
        }
      }
    }
  } else if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    signature = 'PNG (89 50 4E 47)';
  } else if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45
  ) {
    signature = 'WebP (RIFF/WEBP)';
  } else if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    signature = 'GIF (47 49 46)';
  }

  return {
    signature,
    hasExif,
    lastModified: new Date(file.lastModified).toLocaleString(),
    mime: file.type || 'Detected from header',
  };
}

export const ImageToolWorkspace: React.FC<ImageToolWorkspaceProps> = ({ mode, toolName }) => {
  const webpSupported = useMemo(() => detectWebpEncodingSupport(), []);

  const defaultFormat = useMemo((): 'image/jpeg' | 'image/png' | 'image/webp' => {
    if (mode === 'jpg-to-png' || mode === 'webp-to-png') return 'image/png';
    if (mode === 'png-to-jpg' || mode === 'webp-to-jpg') return 'image/jpeg';
    if ((mode === 'jpg-to-webp' || mode === 'png-to-webp') && webpSupported) return 'image/webp';
    return 'image/jpeg';
  }, [mode, webpSupported]);

  const [files, setFiles] = useState<File[]>([]);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>(defaultFormat);
  const [quality, setQuality] = useState(0.8);
  const [targetWidth, setTargetWidth] = useState(1280);
  const [targetHeight, setTargetHeight] = useState(720);
  const [maintainAspect, setMaintainAspect] = useState(true);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);
  const [metaInfo, setMetaInfo] = useState<Awaited<ReturnType<typeof readBasicMetadata>> | null>(null);

  // Crop / Transform / Watermark / Background
  const [cropPreset, setCropPreset] = useState<'free' | '1:1' | '16:9' | '4:3' | '3:4'>('1:1');
  const [cropPercent, setCropPercent] = useState(85);
  const [rotationDeg, setRotationDeg] = useState(90);
  const [flipH, setFlipH] = useState(true);
  const [flipV, setFlipV] = useState(false);
  const [watermarkText, setWatermarkText] = useState('ToolCabin');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.5);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [replaceLightBg, setReplaceLightBg] = useState(false);
  const [colorTolerance, setColorTolerance] = useState(32);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ProcessedImageItem[]>([]);

  useGlobalProgressSync(processing, null, `Processing ${toolName}`);

  useEffect(() => {
    setOutputFormat(defaultFormat);
    setFiles([]);
    setResults([]);
    setError(null);
    setNaturalDims(null);
    setMetaInfo(null);
  }, [mode, defaultFormat]);

  useEffect(() => {
    return () => {
      results.forEach((r) => {
        URL.revokeObjectURL(r.originalUrl);
        URL.revokeObjectURL(r.outputUrl);
      });
    };
  }, [results]);

  // Inspect first selected image dimensions & header metadata
  useEffect(() => {
    if (files.length === 0) {
      setNaturalDims(null);
      setMetaInfo(null);
      return;
    }
    const url = URL.createObjectURL(files[0]);
    const img = new Image();
    img.onload = () => {
      setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
      setTargetWidth(img.naturalWidth);
      setTargetHeight(img.naturalHeight);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
    readBasicMetadata(files[0]).then(setMetaInfo).catch(() => setMetaInfo(null));
  }, [files]);

  const handleWidthChange = (w: number) => {
    setTargetWidth(w);
    if (maintainAspect && naturalDims && naturalDims.w > 0) {
      setTargetHeight(Math.max(1, Math.round((w / naturalDims.w) * naturalDims.h)));
    }
  };

  const handleHeightChange = (h: number) => {
    setTargetHeight(h);
    if (maintainAspect && naturalDims && naturalDims.h > 0) {
      setTargetWidth(Math.max(1, Math.round((h / naturalDims.h) * naturalDims.w)));
    }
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
      const processed: ProcessedImageItem[] = [];
      const ext =
        outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpg';

      for (const file of files) {
        const origUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
          el.src = origUrl;
        });

        let outW = img.naturalWidth;
        let outH = img.naturalHeight;
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;

        if (mode === 'resize') {
          outW = Math.max(1, Math.min(8000, targetWidth || img.naturalWidth));
          outH = Math.max(1, Math.min(8000, targetHeight || img.naturalHeight));
        } else if (mode === 'crop') {
          const scale = Math.max(0.2, Math.min(1, cropPercent / 100));
          let ratio = img.naturalWidth / img.naturalHeight;
          if (cropPreset === '1:1') ratio = 1;
          else if (cropPreset === '16:9') ratio = 16 / 9;
          else if (cropPreset === '4:3') ratio = 4 / 3;
          else if (cropPreset === '3:4') ratio = 3 / 4;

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

        const rad = mode === 'rotate' ? (rotationDeg * Math.PI) / 180 : 0;
        const canvas = document.createElement('canvas');
        if (mode === 'rotate') {
          const cos = Math.abs(Math.cos(rad));
          const sin = Math.abs(Math.sin(rad));
          canvas.width = Math.max(1, Math.round(outW * cos + outH * sin));
          canvas.height = Math.max(1, Math.round(outW * sin + outH * cos));
        } else {
          canvas.width = outW;
          canvas.height = outH;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is unavailable in this browser.');

        // Background fill for JPEG or background-colour mode
        if (outputFormat === 'image/jpeg' || mode === 'background') {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.save();
        if (mode === 'rotate') {
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate(rad);
          ctx.drawImage(img, -outW / 2, -outH / 2, outW, outH);
        } else if (mode === 'flip') {
          ctx.translate(flipH ? canvas.width : 0, flipV ? canvas.height : 0);
          ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          ctx.drawImage(img, 0, 0, outW, outH);
        } else {
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
        }
        ctx.restore();

        // Optional uniform edge background replacement
        if (mode === 'background' && replaceLightBg) {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          // Sample top-left pixel as backdrop reference
          const refR = data[0];
          const refG = data[1];
          const refB = data[2];
          const fillR = parseInt(bgColor.slice(1, 3), 16) || 255;
          const fillG = parseInt(bgColor.slice(3, 5), 16) || 255;
          const fillB = parseInt(bgColor.slice(5, 7), 16) || 255;
          for (let i = 0; i < data.length; i += 4) {
            const dist = Math.hypot(data[i] - refR, data[i + 1] - refG, data[i + 2] - refB);
            if (dist <= colorTolerance) {
              data[i] = fillR;
              data[i + 1] = fillG;
              data[i + 2] = fillB;
              data[i + 3] = 255;
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        if (mode === 'watermark' && watermarkText.trim()) {
          const fontSize = Math.max(16, Math.round(canvas.width * 0.05));
          ctx.save();
          ctx.globalAlpha = watermarkOpacity;
          ctx.font = `600 ${fontSize}px sans-serif`;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.lineWidth = Math.max(2, fontSize * 0.08);
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.strokeText(watermarkText, canvas.width - 24, canvas.height - 20);
          ctx.fillText(watermarkText, canvas.width - 24, canvas.height - 20);
          ctx.restore();
        }

        const effectiveMime =
          mode === 'metadata'
            ? file.type === 'image/png'
              ? 'image/png'
              : 'image/jpeg'
            : outputFormat;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Browser failed to encode the output image.'))),
            effectiveMime,
            effectiveMime === 'image/png' ? undefined : quality
          );
        });

        const outExt =
          effectiveMime === 'image/png' ? 'png' : effectiveMime === 'image/webp' ? 'webp' : ext;

        processed.push({
          originalName: file.name,
          originalSize: file.size,
          originalUrl: origUrl,
          originalWidth: img.naturalWidth,
          originalHeight: img.naturalHeight,
          outputName: `${stripExtension(file.name)}-${mode === 'metadata' ? 'clean' : mode}.${outExt}`,
          outputBlob: blob,
          outputUrl: URL.createObjectURL(blob),
          outputWidth: canvas.width,
          outputHeight: canvas.height,
          outputMime: effectiveMime,
        });
      }

      setResults(processed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkZip = async () => {
    if (results.length < 2) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    results.forEach((item) => zip.file(item.outputName, item.outputBlob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerBlobDownload(zipBlob, `toolcabin-images-${mode}.zip`);
  };

  const ratioStr = useMemo(() => {
    if (!naturalDims) return '';
    const d = gcd(naturalDims.w, naturalDims.h);
    return `${naturalDims.w / d}:${naturalDims.h / d}`;
  }, [naturalDims]);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/*"
        multiple={mode !== 'crop' && mode !== 'dimensions' && mode !== 'metadata'}
        validation={{
          maxSizeBytes: 25 * 1024 * 1024,
          allowedExtensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'],
        }}
        files={files}
        onFilesChange={setFiles}
        label={`Drop image files here for ${toolName}`}
      />

      {/* Dimensions & Metadata inspector card */}
      {files.length > 0 && naturalDims && (
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Dimensions</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {naturalDims.w} × {naturalDims.h} px
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Aspect Ratio &amp; MP</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {ratioStr} · {((naturalDims.w * naturalDims.h) / 1_000_000).toFixed(2)} MP
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Detected Format</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {metaInfo?.signature || files[0].type || 'Image'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">EXIF / File Size</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {metaInfo?.hasExif ? 'EXIF Present' : 'No EXIF Marker'} · {formatBytes(files[0].size)}
            </p>
          </div>
        </div>
      )}

      {/* Mode Controls */}
      {files.length > 0 && mode !== 'dimensions' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/50">
          {mode !== 'metadata' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Output Format
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as typeof outputFormat)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="image/jpeg">JPEG (.jpg)</option>
                  <option value="image/png">PNG (.png — lossless)</option>
                  {webpSupported && <option value="image/webp">WebP (.webp — verified supported)</option>}
                </select>
                {!webpSupported && (
                  <span className="mt-1 block text-[11px] text-amber-700 dark:text-amber-300">
                    WebP canvas encoding is not supported by this browser version.
                  </span>
                )}
              </label>

              {outputFormat !== 'image/png' && (
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Compression Quality: <span className="font-mono">{Math.round(quality * 100)}%</span>
                  <input
                    type="range"
                    min={0.15}
                    max={0.98}
                    step={0.03}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-3 w-full accent-blue-600"
                  />
                </label>
              )}
            </div>
          )}

          {mode === 'resize' && (
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Width (px)
                <input
                  type="number"
                  min={1}
                  max={8000}
                  value={targetWidth}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Height (px)
                <input
                  type="number"
                  min={1}
                  max={8000}
                  value={targetHeight}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={maintainAspect}
                  onChange={(e) => setMaintainAspect(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Maintain aspect ratio</span>
              </label>
            </div>
          )}

          {mode === 'crop' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">Aspect Preset</p>
                <div className="flex flex-wrap gap-2">
                  {(['1:1', '16:9', '4:3', '3:4', 'free'] as const).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCropPreset(preset)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                        cropPreset === preset
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {preset === 'free' ? 'Original Ratio' : preset}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Center Crop Area: <span className="font-mono">{cropPercent}%</span>
                <input
                  type="range"
                  min={25}
                  max={100}
                  step={5}
                  value={cropPercent}
                  onChange={(e) => setCropPercent(Number(e.target.value))}
                  className="mt-3 w-full accent-blue-600"
                />
              </label>
            </div>
          )}

          {mode === 'rotate' && (
            <div className="flex flex-wrap items-center gap-2">
              {[90, 180, 270, 45].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setRotationDeg(deg)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    rotationDeg === deg
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          )}

          {mode === 'flip' && (
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} className="accent-blue-600" />
                <span>Flip Horizontally (Mirror)</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} className="accent-blue-600" />
                <span>Flip Vertically</span>
              </label>
            </div>
          )}

          {mode === 'watermark' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Watermark Text
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Opacity: <span className="font-mono">{Math.round(watermarkOpacity * 100)}%</span>
                <input
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.05}
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                  className="mt-3 w-full accent-blue-600"
                />
              </label>
            </div>
          )}

          {(mode === 'background' || outputFormat === 'image/jpeg') && (
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Background Fill Colour:</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-8 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                />
                <span className="font-mono">{bgColor}</span>
              </label>
              {mode === 'background' && (
                <>
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={replaceLightBg}
                      onChange={(e) => setReplaceLightBg(e.target.checked)}
                      className="accent-blue-600"
                    />
                    <span>Also replace solid outer backdrop colour</span>
                  </label>
                  {replaceLightBg && (
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span>Tolerance: {colorTolerance}</span>
                      <input
                        type="range"
                        min={10}
                        max={85}
                        value={colorTolerance}
                        onChange={(e) => setColorTolerance(Number(e.target.value))}
                        className="accent-blue-600"
                      />
                    </label>
                  )}
                </>
              )}
            </div>
          )}

          {mode === 'metadata' && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Re-encoding the image through HTML5 Canvas strips embedded EXIF GPS location, camera model, and software tags locally without uploading your photo.
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      {mode !== 'dimensions' && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleProcess}
            disabled={files.length === 0 || processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{mode === 'metadata' ? 'Strip Metadata & Export Clean Copy' : `Process ${files.length > 1 ? `${files.length} Images` : 'Image'}`}</span>
          </button>
          {(files.length > 0 || results.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setResults([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Before / After Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Processed {results.length} {results.length === 1 ? 'image' : 'images'}</span>
            </div>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleBulkZip}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download All (.zip)</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {results.map((item, idx) => {
              const savings = computeCompressionSavings(item.originalSize, item.outputBlob.size);
              return (
                <div
                  key={`${item.outputName}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
                        Original · <span className="font-mono">{formatBytes(item.originalSize)}</span> ·{' '}
                        <span className="font-mono">{item.originalWidth}×{item.originalHeight}</span>
                      </p>
                      <img
                        src={item.originalUrl}
                        alt={`Original ${item.originalName}`}
                        className="h-44 w-full rounded-lg border border-slate-100 bg-slate-50 object-contain dark:border-slate-800 dark:bg-slate-950"
                      />
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
                        Processed · <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{formatBytes(item.outputBlob.size)}</span> ·{' '}
                        <span className="font-mono">{item.outputWidth}×{item.outputHeight}</span>{' '}
                        ({savings.reduced ? `-${savings.percentChange}%` : `+${Math.abs(savings.percentChange)}%`})
                      </p>
                      <img
                        src={item.outputUrl}
                        alt={`Processed ${item.outputName}`}
                        className="h-44 w-full rounded-lg border border-slate-100 bg-slate-50 object-contain dark:border-slate-800 dark:bg-slate-950"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
                      {item.outputName}
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(item.outputBlob, item.outputName)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  computeCompressionSavings,
  formatBytes,
  stripExtension,
  triggerBlobDownload,
} from '../../utils/fileValidation';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface VideoToolWorkspaceProps {
  mode: string;
  toolName: string;
}

interface VideoMeta {
  width: number;
  height: number;
  duration: number;
  aspectRatio: string;
  estimatedBitrateKbps: number;
}

function detectSupportedVideoMimes(): string[] {
  if (typeof MediaRecorder === 'undefined') return [];
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
  ];
  return candidates.filter((m) => MediaRecorder.isTypeSupported(m));
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00.0';
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

function encodeWavFromAudioBuffer(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numCh * 2;
  const out = new ArrayBuffer(44 + length);
  const view = new DataView(out);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, length, true);

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([out], { type: 'audio/wav' });
}

export const VideoToolWorkspace: React.FC<VideoToolWorkspaceProps> = ({ mode, toolName }) => {
  const supportedMimes = useMemo(() => detectSupportedVideoMimes(), []);
  const isMobile = typeof navigator !== 'undefined' && /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  const maxFileBytes = isMobile ? 50 * 1024 * 1024 : 150 * 1024 * 1024;

  // Standalone Video Size Estimator state
  const [estDurationSec, setEstDurationSec] = useState(120);
  const [estVideoBitrateKbps, setEstVideoBitrateKbps] = useState(2500);
  const [estAudioBitrateKbps, setEstAudioBitrateKbps] = useState(128);

  // File-based video state
  const [files, setFiles] = useState<File[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Controls
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(10);
  const [compressionPreset, setCompressionPreset] = useState<'low' | 'balanced' | 'high' | 'custom'>('balanced');
  const [customBitrateKbps, setCustomBitrateKbps] = useState(1500);
  const [targetHeight, setTargetHeight] = useState<number>(720);
  const [rotationDeg, setRotationDeg] = useState<90 | 180 | 270>(90);
  const [selectedMime, setSelectedMime] = useState(supportedMimes[0] || 'video/webm');

  // Output & progress
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [capturedFrames, setCapturedFrames] = useState<Array<{ time: number; url: string; blob: Blob }>>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cancelRef = useRef(false);
  const recorderRef = useRef<MediaRecorder | null>(null);

  useGlobalProgressSync(
    processing,
    progress > 0 ? progress : null,
    statusMsg || `Processing ${toolName}`
  );

  useEffect(() => {
    setFiles([]);
    setMeta(null);
    setOutputBlob(null);
    setCapturedFrames([]);
    setError(null);
    setProgress(0);
  }, [mode]);

  useEffect(() => {
    if (files.length === 0) {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
      setMeta(null);
      return;
    }
    const url = URL.createObjectURL(files[0]);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      capturedFrames.forEach((f) => URL.revokeObjectURL(f.url));
    };
  }, [outputUrl, capturedFrames]);

  const effectiveBitrateKbps = useMemo(() => {
    if (compressionPreset === 'low') return 3000;
    if (compressionPreset === 'balanced') return 1400;
    if (compressionPreset === 'high') return 700;
    return customBitrateKbps;
  }, [compressionPreset, customBitrateKbps]);

  const handleVideoLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v || !files[0]) return;
    const dur = Number.isFinite(v.duration) ? v.duration : 0;
    const estKbps = dur > 0 ? Math.round((files[0].size * 8) / dur / 1000) : 0;
    setMeta({
      width: v.videoWidth,
      height: v.videoHeight,
      duration: dur,
      aspectRatio: v.videoHeight > 0 ? (v.videoWidth / v.videoHeight).toFixed(2) : '—',
      estimatedBitrateKbps: estKbps,
    });
    setStartTime(0);
    setEndTime(Number(dur.toFixed(1)));
    setTargetHeight(Math.min(720, v.videoHeight || 720));
  };

  const captureCurrentFrame = async (format: 'image/png' | 'image/jpeg' = 'image/png') => {
    const v = videoRef.current;
    if (!v) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth || 640;
    canvas.height = v.videoHeight || 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Capture failed'))), format, 0.92);
    });
    const url = URL.createObjectURL(blob);
    setCapturedFrames((prev) => [{ time: v.currentTime, url, blob }, ...prev]);
  };

  const extractThumbnails = async () => {
    const v = videoRef.current;
    if (!v || !meta) return;
    setProcessing(true);
    setError(null);
    setCapturedFrames([]);
    const count = 6;
    const items: Array<{ time: number; url: string; blob: Blob }> = [];
    try {
      const safeDuration = Number.isFinite(meta.duration) && meta.duration > 0 ? meta.duration : 1;
      for (let i = 0; i < count; i++) {
        const t = (safeDuration * (i + 0.5)) / count;
        if (Math.abs(v.currentTime - t) > 0.02) {
          await new Promise<void>((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              v.removeEventListener('seeked', finish);
              resolve();
            };
            v.addEventListener('seeked', finish);
            setTimeout(finish, 1500);
            v.currentTime = t;
          });
        }
        const canvas = document.createElement('canvas');
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Frame render failed'))), 'image/jpeg', 0.9)
          );
          items.push({ time: t, url: URL.createObjectURL(blob), blob });
        }
        setProgress(Math.round(((i + 1) / count) * 100));
      }
      setCapturedFrames(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thumbnail extraction failed.');
    } finally {
      setProcessing(false);
    }
  };

  const extractAudioTrack = async () => {
    if (!files[0]) return;
    setProcessing(true);
    setError(null);
    setProgress(15);
    setStatusMsg('Decoding audio track locally via Web Audio API...');
    try {
      const arrayBuf = await files[0].arrayBuffer();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
      setProgress(70);
      setStatusMsg('Encoding lossless WAV audio...');
      const wavBlob = encodeWavFromAudioBuffer(audioBuffer);
      await ctx.close();
      const name = `${stripExtension(files[0].name)}-audio.wav`;
      setOutputBlob(wavBlob);
      setOutputName(name);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(wavBlob));
      setProgress(100);
      setStatusMsg('Audio extracted successfully.');
    } catch {
      setError('This browser could not decode the audio codec inside this video container. Try an MP4 (AAC) or WebM (Opus) video.');
    } finally {
      setProcessing(false);
    }
  };

  const recordTransformedVideo = async () => {
    if (files.length === 0 || supportedMimes.length === 0) {
      setError('MediaRecorder video encoding is not supported in this browser.');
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
      const isJoin = mode === 'join' && files.length > 1;
      const sourceFiles = isJoin ? files : [files[0]];
      const hiddenVideo = document.createElement('video');
      hiddenVideo.muted = mode === 'mute';
      hiddenVideo.playsInline = true;
      hiddenVideo.crossOrigin = 'anonymous';

      const loadClip = (file: File) =>
        new Promise<string>((resolve, reject) => {
          const clipUrl = URL.createObjectURL(file);
          hiddenVideo.src = clipUrl;
          hiddenVideo.onloadedmetadata = () => resolve(clipUrl);
          hiddenVideo.onerror = () => {
            URL.revokeObjectURL(clipUrl);
            reject(new Error(`Unable to load video "${file.name}".`));
          };
        });

      const firstUrl = await loadClip(sourceFiles[0]);
      const baseW = hiddenVideo.videoWidth || 640;
      const baseH = hiddenVideo.videoHeight || 360;
      const scale =
        mode === 'resolution' || mode === 'compress'
          ? Math.min(1, targetHeight / Math.max(1, baseH))
          : 1;
      const drawW = Math.max(2, Math.round((baseW * scale) / 2) * 2);
      const drawH = Math.max(2, Math.round((baseH * scale) / 2) * 2);

      const canvas = document.createElement('canvas');
      if (mode === 'rotate' && (rotationDeg === 90 || rotationDeg === 270)) {
        canvas.width = drawH;
        canvas.height = drawW;
      } else {
        canvas.width = drawW;
        canvas.height = drawH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      const canvasStream = canvas.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];

      let audioCtx: AudioContext | null = null;
      if (mode !== 'mute') {
        try {
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioCtx = new AudioCtx();
          const sourceNode = audioCtx.createMediaElementSource(hiddenVideo);
          const dest = audioCtx.createMediaStreamDestination();
          sourceNode.connect(dest);
          dest.stream.getAudioTracks().forEach((t) => tracks.push(t));
        } catch {
          // Proceed video-only if audio capture is unavailable
        }
      }

      const combinedStream = new MediaStream(tracks);
      const mimeToUse = selectedMime && MediaRecorder.isTypeSupported(selectedMime)
        ? selectedMime
        : supportedMimes[0];

      const recorder = new MediaRecorder(combinedStream, {
        mimeType: mimeToUse,
        videoBitsPerSecond: effectiveBitrateKbps * 1000,
      });
      recorderRef.current = recorder;

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const stoppedPromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeToUse.split(';')[0] }));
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

        const clipStart = mode === 'trim' ? Math.max(0, startTime) : 0;
        const clipEnd =
          mode === 'trim'
            ? Math.min(hiddenVideo.duration, Math.max(clipStart + 0.2, endTime))
            : hiddenVideo.duration;
        const clipDuration = Math.max(0.2, clipEnd - clipStart);

        if (Math.abs(hiddenVideo.currentTime - clipStart) > 0.02) {
          await new Promise<void>((res) => {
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
        }

        setStatusMsg(
          isJoin
            ? `Encoding clip ${i + 1} of ${sourceFiles.length} in real time...`
            : `Encoding locally (${formatTime(clipDuration)} segment)...`
        );

        await hiddenVideo.play();

        await new Promise<void>((resolve) => {
          let rafId = 0;
          const step = () => {
            if (cancelRef.current || hiddenVideo.ended || hiddenVideo.currentTime >= clipEnd) {
              hiddenVideo.pause();
              cancelAnimationFrame(rafId);
              resolve();
              return;
            }

            ctx.save();
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (mode === 'rotate') {
              ctx.translate(canvas.width / 2, canvas.height / 2);
              ctx.rotate((rotationDeg * Math.PI) / 180);
              ctx.drawImage(hiddenVideo, -drawW / 2, -drawH / 2, drawW, drawH);
            } else {
              ctx.drawImage(hiddenVideo, 0, 0, canvas.width, canvas.height);
            }
            ctx.restore();

            const elapsed = Math.max(0, hiddenVideo.currentTime - clipStart);
            const clipRatio = Math.min(1, elapsed / clipDuration);
            const totalPct = Math.round(((i + clipRatio) / sourceFiles.length) * 100);
            setProgress(totalPct);

            rafId = requestAnimationFrame(step);
          };
          rafId = requestAnimationFrame(step);
        });
      }

      URL.revokeObjectURL(activeClipUrl);
      if (recorder.state !== 'inactive') recorder.stop();
      const resultBlob = await stoppedPromise;
      if (audioCtx) await audioCtx.close().catch(() => undefined);

      if (cancelRef.current) {
        setStatusMsg('Processing cancelled.');
        return;
      }

      const ext = mimeToUse.includes('mp4') ? 'mp4' : 'webm';
      const name = `${stripExtension(files[0].name)}-${mode}.${ext}`;
      setOutputBlob(resultBlob);
      setOutputName(name);
      setOutputUrl(URL.createObjectURL(resultBlob));
      setProgress(100);
      setStatusMsg('Video processed locally and ready to download.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  // Standalone Video Size Estimator UI
  if (mode === 'estimator') {
    const totalBits = estDurationSec * (estVideoBitrateKbps + estAudioBitrateKbps) * 1000;
    const estBytes = totalBits / 8;
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Duration (seconds)
            <input
              type="number"
              min={1}
              max={86400}
              value={estDurationSec}
              onChange={(e) => setEstDurationSec(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Video Bitrate (kbps)
            <input
              type="number"
              min={100}
              max={100000}
              value={estVideoBitrateKbps}
              onChange={(e) => setEstVideoBitrateKbps(Math.max(100, Number(e.target.value) || 100))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Audio Bitrate (kbps)
            <input
              type="number"
              min={32}
              max={1536}
              value={estAudioBitrateKbps}
              onChange={(e) => setEstAudioBitrateKbps(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-xs text-slate-500 dark:text-slate-400">Estimated Output Size</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatBytes(estBytes)}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Formula: Duration ({estDurationSec}s) × ({estVideoBitrateKbps} + {estAudioBitrateKbps} kbps) ÷ 8. Actual container size varies slightly with muxing overhead and variable bitrate scenes.
          </p>
        </div>
      </div>
    );
  }

  const estimatedOutBytes = meta
    ? ((mode === 'trim' ? Math.max(0.5, endTime - startTime) : meta.duration) * (effectiveBitrateKbps + 128) * 1000) / 8
    : 0;

  return (
    <div className="space-y-6">
      {isMobile && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Mobile device detected: keep videos under 50 MB and short clips for smooth in-browser memory usage.
          </span>
        </div>
      )}

      <FileDropzone
        accept="video/*"
        multiple={mode === 'join'}
        validation={{
          maxSizeBytes: maxFileBytes,
          allowedExtensions: ['mp4', 'webm', 'mov', 'ogg', 'mkv'],
        }}
        files={files}
        onFilesChange={setFiles}
        label={mode === 'join' ? 'Drop 2 or more short video clips to join' : `Drop a video file here for ${toolName}`}
        hint={`Max ${formatBytes(maxFileBytes)} · Processed strictly in your browser`}
        disabled={processing}
      />

      {videoUrl && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              playsInline
              onLoadedMetadata={handleVideoLoadedMetadata}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="mx-auto max-h-80 w-full"
            />
          </div>

          {meta && (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <p className="text-xs text-slate-500">Resolution</p>
                <p className="font-mono text-sm font-semibold tabular-nums">{meta.width} × {meta.height}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Duration</p>
                <p className="font-mono text-sm font-semibold tabular-nums">{formatTime(meta.duration)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">File Size</p>
                <p className="font-mono text-sm font-semibold tabular-nums">{formatBytes(files[0].size)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Avg Bitrate</p>
                <p className="font-mono text-sm font-semibold tabular-nums">{meta.estimatedBitrateKbps} kbps</p>
              </div>
            </div>
          )}

          {/* Mode-specific video settings */}
          {mode === 'trim' && meta && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Start Time: <span className="font-mono">{formatTime(startTime)}</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0.1, endTime - 0.2)}
                    step={0.1}
                    value={startTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setStartTime(val);
                      if (videoRef.current) videoRef.current.currentTime = val;
                    }}
                    className="mt-2 w-full accent-blue-600"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  End Time: <span className="font-mono">{formatTime(endTime)}</span>
                  <input
                    type="range"
                    min={Math.min(meta.duration, startTime + 0.2)}
                    max={meta.duration}
                    step={0.1}
                    value={endTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setEndTime(val);
                      if (videoRef.current) videoRef.current.currentTime = val;
                    }}
                    className="mt-2 w-full accent-blue-600"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const v = videoRef.current;
                    if (!v) return;
                    if (isPlaying) {
                      v.pause();
                    } else {
                      v.currentTime = startTime;
                      v.play();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>Preview Selection ({formatTime(Math.max(0, endTime - startTime))})</span>
                </button>
              </div>
            </div>
          )}

          {(mode === 'compress' || mode === 'resolution' || mode === 'convert') && meta && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/50">
              {mode === 'compress' && (
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Compression Preset
                  <select
                    value={compressionPreset}
                    onChange={(e) => setCompressionPreset(e.target.value as typeof compressionPreset)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="low">Low Compression (~3.0 Mbps)</option>
                    <option value="balanced">Balanced (~1.4 Mbps)</option>
                    <option value="high">High Compression (~700 kbps)</option>
                    <option value="custom">Custom Bitrate</option>
                  </select>
                </label>
              )}
              {compressionPreset === 'custom' && mode === 'compress' && (
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Target Bitrate: <span className="font-mono">{customBitrateKbps} kbps</span>
                  <input
                    type="range"
                    min={300}
                    max={6000}
                    step={100}
                    value={customBitrateKbps}
                    onChange={(e) => setCustomBitrateKbps(Number(e.target.value))}
                    className="mt-3 w-full accent-blue-600"
                  />
                </label>
              )}
              {(mode === 'compress' || mode === 'resolution') && (
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Max Height (Resolution)
                  <select
                    value={targetHeight}
                    onChange={(e) => setTargetHeight(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value={1080}>1080p (Full HD)</option>
                    <option value={720}>720p (HD)</option>
                    <option value={480}>480p (SD)</option>
                    <option value={360}>360p (Compact)</option>
                  </select>
                </label>
              )}
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Supported Output Container
                <select
                  value={selectedMime}
                  onChange={(e) => setSelectedMime(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {supportedMimes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              {mode === 'compress' && (
                <p className="text-xs text-slate-500 sm:col-span-3 dark:text-slate-400">
                  Estimated output size: <strong className="font-mono text-slate-900 dark:text-slate-100">~{formatBytes(estimatedOutBytes)}</strong>
                </p>
              )}
            </div>
          )}

          {mode === 'rotate' && (
            <div className="flex flex-wrap gap-2">
              {([90, 180, 270] as const).map((deg) => (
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
                  Rotate {deg}°
                </button>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          {mode !== 'metadata' && (
            <div className="flex flex-wrap items-center gap-3">
              {mode === 'frame-capture' ? (
                <>
                  <button
                    type="button"
                    onClick={() => captureCurrentFrame('image/png')}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Capture Current Frame (PNG)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => captureCurrentFrame('image/jpeg')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <span>Capture JPG</span>
                  </button>
                </>
              ) : mode === 'thumbnail' ? (
                <button
                  type="button"
                  onClick={extractThumbnails}
                  disabled={processing}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Extract 6 Thumbnails</span>
                </button>
              ) : mode === 'extract-audio' ? (
                <button
                  type="button"
                  onClick={extractAudioTrack}
                  disabled={processing}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Extract Audio (WAV)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={recordTransformedVideo}
                  disabled={processing}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{processing ? 'Encoding...' : `Export ${toolName}`}</span>
                </button>
              )}

              {processing && (
                <button
                  type="button"
                  onClick={() => {
                    cancelRef.current = true;
                    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
                      recorderRef.current.stop();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              )}

              {!processing && (
                <button
                  type="button"
                  onClick={() => {
                    setFiles([]);
                    setOutputBlob(null);
                    setCapturedFrames([]);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {processing && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>{statusMsg}</span>
            <span className="font-mono tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full bg-blue-600 transition-all duration-150" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Captured Frames / Thumbnails */}
      {capturedFrames.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {capturedFrames.map((frame, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <img src={frame.url} alt={`Frame at ${formatTime(frame.time)}`} className="h-36 w-full rounded object-cover" />
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-500">{formatTime(frame.time)}</span>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(frame.blob, `frame-${idx + 1}.${frame.blob.type.includes('png') ? 'png' : 'jpg'}`)}
                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 font-medium text-white hover:bg-blue-700"
                >
                  <Download className="h-3 w-3" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Processed Video / Audio Output */}
      {outputBlob && outputUrl && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{outputName}</span>
              <span className="font-mono text-xs font-normal text-slate-600 dark:text-slate-400">
                ({formatBytes(outputBlob.size)})
              </span>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(outputBlob, outputName)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Result</span>
            </button>
          </div>
          {files[0] && mode === 'compress' && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Original: <strong className="font-mono">{formatBytes(files[0].size)}</strong> → Output:{' '}
              <strong className="font-mono">{formatBytes(outputBlob.size)}</strong> (
              {computeCompressionSavings(files[0].size, outputBlob.size).reduced
                ? `reduced by ${computeCompressionSavings(files[0].size, outputBlob.size).percentChange}%`
                : 'output size increased at selected bitrate'}
              )
            </p>
          )}
          {outputBlob.type.startsWith('audio/') ? (
            <audio src={outputUrl} controls className="w-full" />
          ) : (
            <video src={outputUrl} controls className="max-h-72 w-full rounded-lg bg-black" />
          )}
        </div>
      )}
    </div>
  );
};

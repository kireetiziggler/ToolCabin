import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { formatBytes, stripExtension, triggerBlobDownload } from '../../utils/fileValidation';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface AudioToolWorkspaceProps {
  mode: string;
  toolName: string;
}

interface DecodedTrack {
  file: File;
  buffer: AudioBuffer;
  detectedFormat: string;
}

async function detectAudioMagicFormat(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii4 = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (ascii4 === 'RIFF') return 'WAV / RIFF PCM';
  if (ascii4 === 'OggS') return 'OGG Container (Vorbis / Opus)';
  if (ascii4 === 'fLaC') return 'FLAC Lossless Audio';
  if (ascii4.startsWith('ID3') || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) {
    return 'MP3 (MPEG Audio Layer III)';
  }
  if (String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]) === 'ftyp') {
    return 'M4A / MP4 Audio (AAC / ALAC)';
  }
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return 'WebM / Matroska Audio';
  }
  return file.type || 'Unknown audio stream';
}

function encodeWav(
  buffer: AudioBuffer,
  options?: { mono?: boolean; targetSampleRate?: number }
): Blob {
  const srcRate = buffer.sampleRate;
  const outRate = options?.targetSampleRate && options.targetSampleRate < srcRate ? options.targetSampleRate : srcRate;
  const step = srcRate / outRate;
  const outFrames = Math.max(1, Math.floor(buffer.length / step));
  const numCh = options?.mono ? 1 : buffer.numberOfChannels;
  const dataLength = outFrames * numCh * 2;
  const ab = new ArrayBuffer(44 + dataLength);
  const view = new DataView(ab);

  const str = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, outRate, true);
  view.setUint32(28, outRate * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  str(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < outFrames; i++) {
    const srcIdx = Math.min(buffer.length - 1, Math.floor(i * step));
    if (options?.mono && buffer.numberOfChannels > 1) {
      let sum = 0;
      for (let c = 0; c < buffer.numberOfChannels; c++) sum += buffer.getChannelData(c)[srcIdx];
      const sample = Math.max(-1, Math.min(1, sum / buffer.numberOfChannels));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    } else {
      for (let c = 0; c < numCh; c++) {
        const sample = Math.max(-1, Math.min(1, buffer.getChannelData(c)[srcIdx]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00.00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const base = `${String(mins).padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
  return hrs > 0 ? `${hrs}:${base}` : base;
}

export const AudioToolWorkspace: React.FC<AudioToolWorkspaceProps> = ({ mode, toolName }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [tracks, setTracks] = useState<DecodedTrack[]>([]);
  const [decoding, setDecoding] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useGlobalProgressSync(
    decoding || processing,
    null,
    decoding ? 'Decoding audio waveform' : `Processing ${toolName}`
  );

  // Cutter / Fade / Volume / Compress / Player controls
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(10);
  const [volumePercent, setVolumePercent] = useState(125);
  const [fadeInSec, setFadeInSec] = useState(2);
  const [fadeOutSec, setFadeOutSec] = useState(2);
  const [compressSampleRate, setCompressSampleRate] = useState(22050);
  const [compressMono, setCompressMono] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loopEnabled, setLoopEnabled] = useState(false);

  const [isPlayingSelection, setIsPlayingSelection] = useState(false);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('');

  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playCtxRef = useRef<AudioContext | null>(null);
  const playSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const isMultiFile = mode === 'merge' || mode === 'duration';

  const stopPlayback = () => {
    try {
      playSourceRef.current?.stop();
    } catch {
      // ignore already stopped
    }
    playSourceRef.current = null;
    playCtxRef.current?.close().catch(() => undefined);
    playCtxRef.current = null;
    setIsPlayingSelection(false);
  };

  useEffect(() => {
    stopPlayback();
    setFiles([]);
    setTracks([]);
    setOutputBlob(null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outputUrl]);

  // Decode uploaded audio locally via Web Audio API
  useEffect(() => {
    if (files.length === 0) {
      setTracks([]);
      return;
    }
    let cancelled = false;
    const decodeAll = async () => {
      setDecoding(true);
      setError(null);
      setOutputBlob(null);
      stopPlayback();
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const decoded: DecodedTrack[] = [];
        for (const f of files) {
          const [fmt, buf] = await Promise.all([
            detectAudioMagicFormat(f),
            f.arrayBuffer().then((ab) => ctx.decodeAudioData(ab.slice(0))),
          ]);
          decoded.push({ file: f, buffer: buf, detectedFormat: fmt });
        }
        await ctx.close();
        if (!cancelled) {
          setTracks(decoded);
          if (decoded[0]) {
            setStartSec(0);
            setEndSec(Number(decoded[0].buffer.duration.toFixed(2)));
          }
        }
      } catch {
        if (!cancelled) {
          setError('Could not decode one or more audio files in this browser. Try MP3, WAV, OGG, or M4A.');
        }
      } finally {
        if (!cancelled) setDecoding(false);
      }
    };
    decodeAll();
    return () => {
      cancelled = true;
    };
  }, [files]);

  // Render crisp interactive waveform canvas
  useEffect(() => {
    const canvas = waveformCanvasRef.current;
    const primary = tracks[0];
    if (!canvas || !primary) return;

    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = primary.buffer.getChannelData(0);
    const step = Math.max(1, Math.ceil(data.length / width));
    const amp = height / 2;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Highlight selected region
    if (mode === 'cutter' && primary.buffer.duration > 0) {
      const x1 = (startSec / primary.buffer.duration) * width;
      const x2 = (endSec / primary.buffer.duration) * width;
      ctx.fillStyle = 'rgba(37, 99, 235, 0.25)';
      ctx.fillRect(x1, 0, Math.max(2, x2 - x1), height);
    }

    // Center line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, amp);
    ctx.lineTo(width, amp);
    ctx.stroke();

    // Waveform bars
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < width; i += 2) {
      let min = 1;
      let max = -1;
      for (let j = 0; j < step; j++) {
        const val = data[i * step + j] || 0;
        if (val < min) min = val;
        if (val > max) max = val;
      }
      const barH = Math.max(2, (max - min) * amp * 0.9);
      ctx.fillRect(i, amp - barH / 2, 1.5, barH);
    }
  }, [tracks, startSec, endSec, mode]);

  const handlePlayPreview = () => {
    if (isPlayingSelection) {
      stopPlayback();
      return;
    }
    const primary = tracks[0];
    if (!primary) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const source = ctx.createBufferSource();
    source.buffer = primary.buffer;
    source.playbackRate.value = playbackRate;
    source.loop = loopEnabled;

    const gainNode = ctx.createGain();
    gainNode.gain.value = mode === 'volume' ? volumePercent / 100 : 1;
    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    const offset = mode === 'cutter' ? Math.max(0, startSec) : 0;
    const dur = mode === 'cutter' ? Math.max(0.1, endSec - startSec) : primary.buffer.duration;

    source.onended = () => setIsPlayingSelection(false);
    playCtxRef.current = ctx;
    playSourceRef.current = source;
    setIsPlayingSelection(true);
    source.start(0, offset, loopEnabled ? undefined : dur);
  };

  const handleExportAudio = async () => {
    if (tracks.length === 0) return;
    setProcessing(true);
    setError(null);
    stopPlayback();

    try {
      const primary = tracks[0];
      const baseName = stripExtension(primary.file.name);

      if (mode === 'waveform') {
        const canvas = waveformCanvasRef.current;
        if (!canvas) throw new Error('Waveform canvas is not ready.');
        const pngBlob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png')
        );
        triggerBlobDownload(pngBlob, `${baseName}-waveform.png`);
        setProcessing(false);
        return;
      }

      let outBuffer: AudioBuffer;

      if (mode === 'merge') {
        const sampleRate = primary.buffer.sampleRate;
        const maxCh = Math.max(...tracks.map((t) => t.buffer.numberOfChannels));
        const totalLength = tracks.reduce((acc, t) => acc + t.buffer.length, 0);
        const offline = new OfflineAudioContext(maxCh, Math.max(1, totalLength), sampleRate);
        let cursor = 0;
        for (const t of tracks) {
          const src = offline.createBufferSource();
          src.buffer = t.buffer;
          src.connect(offline.destination);
          src.start(cursor);
          cursor += t.buffer.duration;
        }
        outBuffer = await offline.startRendering();
      } else {
        const sr = primary.buffer.sampleRate;
        const ch = primary.buffer.numberOfChannels;
        const sliceStart = mode === 'cutter' ? Math.max(0, startSec) : 0;
        const sliceEnd = mode === 'cutter' ? Math.min(primary.buffer.duration, Math.max(sliceStart + 0.1, endSec)) : primary.buffer.duration;
        const dur = Math.max(0.1, sliceEnd - sliceStart);
        const frames = Math.max(1, Math.floor(dur * sr));

        const offline = new OfflineAudioContext(ch, frames, sr);
        const src = offline.createBufferSource();
        src.buffer = primary.buffer;
        const gain = offline.createGain();

        if (mode === 'volume') {
          gain.gain.setValueAtTime(volumePercent / 100, 0);
        } else if (mode === 'fade') {
          const fi = Math.min(fadeInSec, dur / 2);
          const fo = Math.min(fadeOutSec, dur / 2);
          gain.gain.setValueAtTime(fi > 0 ? 0.001 : 1, 0);
          if (fi > 0) gain.gain.linearRampToValueAtTime(1, fi);
          if (fo > 0) {
            gain.gain.setValueAtTime(1, Math.max(fi, dur - fo));
            gain.gain.linearRampToValueAtTime(0.001, dur);
          }
        } else {
          gain.gain.setValueAtTime(1, 0);
        }

        src.connect(gain);
        gain.connect(offline.destination);
        src.start(0, sliceStart, dur);
        outBuffer = await offline.startRendering();
      }

      const wavBlob = encodeWav(
        outBuffer,
        mode === 'compress'
          ? { mono: compressMono, targetSampleRate: compressSampleRate }
          : undefined
      );
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(wavBlob);
      setOutputUrl(URL.createObjectURL(wavBlob));
      setOutputName(`${baseName}-${mode}.wav`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Audio export failed.');
    } finally {
      setProcessing(false);
    }
  };

  const primary = tracks[0];
  const totalDuration = tracks.reduce((sum, t) => sum + t.buffer.duration, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="audio/*"
        multiple={isMultiFile}
        validation={{
          maxSizeBytes: 60 * 1024 * 1024,
          allowedExtensions: ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'webm'],
        }}
        files={files}
        onFilesChange={setFiles}
        label={isMultiFile ? 'Drop multiple audio files here' : `Drop an audio file (MP3, WAV, OGG, M4A) for ${toolName}`}
      />

      {decoding && (
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Decoding audio waveform locally...</span>
        </div>
      )}

      {primary && (
        <div className="space-y-5">
          {/* Waveform Canvas */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-3 dark:border-slate-800">
            <canvas ref={waveformCanvasRef} width={960} height={140} className="h-32 w-full rounded" />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayPreview}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 font-medium text-white hover:bg-blue-700"
                >
                  {isPlayingSelection ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlayingSelection ? 'Stop' : mode === 'cutter' ? 'Play Selection' : 'Play Audio'}</span>
                </button>
                {mode === 'player' && (
                  <>
                    <select
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(Number(e.target.value))}
                      aria-label="Playback speed"
                      className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100"
                    >
                      <option value={0.5}>0.5× speed</option>
                      <option value={0.75}>0.75× speed</option>
                      <option value={1}>1.0× normal</option>
                      <option value={1.25}>1.25× speed</option>
                      <option value={1.5}>1.5× speed</option>
                      <option value={2}>2.0× speed</option>
                    </select>
                    <label className="flex items-center gap-1.5 text-xs">
                      <input type="checkbox" checked={loopEnabled} onChange={(e) => setLoopEnabled(e.target.checked)} />
                      <span>Loop</span>
                    </label>
                  </>
                )}
              </div>
              <span className="font-mono tabular-nums">
                {formatDuration(primary.buffer.duration)} · {primary.buffer.sampleRate} Hz ·{' '}
                {primary.buffer.numberOfChannels === 1 ? 'Mono' : 'Stereo'}
              </span>
            </div>
          </div>

          {/* Metadata / Format Detector / Duration Table */}
          {(mode === 'metadata' || mode === 'format-detector' || mode === 'duration') && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              {mode === 'duration' && (
                <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Total Combined Runtime ({tracks.length} tracks)
                  </span>
                  <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatDuration(totalDuration)}
                  </span>
                </div>
              )}
              <div className="space-y-2">
                {tracks.map((t, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="truncate font-semibold text-slate-900 dark:text-slate-100">{t.file.name}</div>
                    <div className="font-mono text-slate-600 dark:text-slate-300">{t.detectedFormat}</div>
                    <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {formatDuration(t.buffer.duration)} · {t.buffer.sampleRate} Hz
                    </div>
                    <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {formatBytes(t.file.size)} · ~{Math.round((t.file.size * 8) / Math.max(0.1, t.buffer.duration) / 1000)} kbps
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cutter Controls */}
          {mode === 'cutter' && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/50">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Start Time: <span className="font-mono">{formatDuration(startSec)}</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0.1, endSec - 0.1)}
                  step={0.05}
                  value={startSec}
                  onChange={(e) => setStartSec(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                End Time: <span className="font-mono">{formatDuration(endSec)}</span>
                <input
                  type="range"
                  min={Math.min(primary.buffer.duration, startSec + 0.1)}
                  max={primary.buffer.duration}
                  step={0.05}
                  value={endSec}
                  onChange={(e) => setEndSec(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
              </label>
              <p className="text-xs text-slate-500 sm:col-span-2">
                Selected clip length: <strong className="font-mono text-slate-900 dark:text-slate-100">{formatDuration(Math.max(0, endSec - startSec))}</strong>
              </p>
            </div>
          )}

          {mode === 'volume' && (
            <label className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
              Volume Gain: <span className="font-mono">{volumePercent}%</span>
              <input
                type="range"
                min={10}
                max={300}
                step={5}
                value={volumePercent}
                onChange={(e) => setVolumePercent(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </label>
          )}

          {mode === 'fade' && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/50">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Fade-In Duration: <span className="font-mono">{fadeInSec.toFixed(1)}s</span>
                <input
                  type="range"
                  min={0}
                  max={Math.min(10, primary.buffer.duration / 2)}
                  step={0.5}
                  value={fadeInSec}
                  onChange={(e) => setFadeInSec(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Fade-Out Duration: <span className="font-mono">{fadeOutSec.toFixed(1)}s</span>
                <input
                  type="range"
                  min={0}
                  max={Math.min(10, primary.buffer.duration / 2)}
                  step={0.5}
                  value={fadeOutSec}
                  onChange={(e) => setFadeOutSec(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
              </label>
            </div>
          )}

          {mode === 'compress' && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/50">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Sample Rate
                <select
                  value={compressSampleRate}
                  onChange={(e) => setCompressSampleRate(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value={44100}>44.1 kHz (CD Quality)</option>
                  <option value={22050}>22.05 kHz (Voice / Podcast — ~50% smaller)</option>
                  <option value={16000}>16 kHz (Compact Speech)</option>
                </select>
              </label>
              <label className="flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={compressMono} onChange={(e) => setCompressMono(e.target.checked)} className="accent-blue-600" />
                <span>Downmix stereo to mono (halves channel payload)</span>
              </label>
            </div>
          )}

          {/* Export Controls */}
          {!['metadata', 'format-detector', 'duration', 'player'].includes(mode) && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportAudio}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{mode === 'waveform' ? 'Export Waveform PNG' : 'Export Processed Audio (WAV)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopPlayback();
                  setFiles([]);
                  setTracks([]);
                  setOutputBlob(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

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
              <span>Download WAV</span>
            </button>
          </div>
          <audio src={outputUrl} controls className="w-full" />
        </div>
      )}
    </div>
  );
};

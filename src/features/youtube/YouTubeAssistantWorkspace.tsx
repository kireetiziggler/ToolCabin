import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Info,
  Loader2,
  Youtube,
} from 'lucide-react';
import {
  fetchYouTubePublicMetadata,
  fetchYouTubeThumbnailBlob,
  type YouTubeThumbnailQuality,
} from '../../platform/apiClient';
import { copyTextToClipboard } from '../../utils/clipboard';
import { triggerBlobDownload } from '../../utils/fileValidation';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface YouTubeOembed {
  videoId: string;
  title: string;
  authorName: string;
  authorUrl: string;
  thumbnailUrl: string;
  providerName: string;
}

const THUMBNAIL_OPTIONS: Array<{
  quality: YouTubeThumbnailQuality;
  label: string;
  resolution: string;
}> = [
  { quality: 'maxresdefault', label: 'Max HD', resolution: '1280×720' },
  { quality: 'sddefault', label: 'Standard', resolution: '640×480' },
  { quality: 'hqdefault', label: 'High', resolution: '480×360' },
  { quality: 'mqdefault', label: 'Medium', resolution: '320×180' },
];

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const input = rawUrl.trim();
  if (!input) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  // Handle pasted text containing a URL
  const urlMatch = input.match(/https?:\/\/[^\s]+/i);
  const candidate = urlMatch ? urlMatch[0] : input;

  try {
    const parsed = new URL(candidate.startsWith('http') ? candidate : `https://${candidate}`);
    const host = parsed.hostname.replace(/^(www\.|m\.|music\.)/, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        ['embed', 'shorts', 'live', 'v'].includes(parts[0]) &&
        parts[1] &&
        /^[a-zA-Z0-9_-]{11}$/.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const YouTubeAssistantWorkspace: React.FC = () => {
  const [urlInput, setUrlInput] = useState('');
  const [videoId, setVideoId] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<YouTubeOembed | null>(null);
  const [metadataNotice, setMetadataNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloadingThumb, setDownloadingThumb] = useState<YouTubeThumbnailQuality | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [privacyEnhanced, setPrivacyEnhanced] = useState(true);
  const [startMinutes, setStartMinutes] = useState(0);
  const [startSeconds, setStartSeconds] = useState(0);

  useGlobalProgressSync(
    loading || downloadingThumb !== null,
    null,
    downloadingThumb ? 'Downloading YouTube thumbnail' : 'Fetching public YouTube metadata'
  );

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMetadata(null);
    setMetadataNotice(null);

    const id = extractYouTubeVideoId(urlInput);
    if (!id) {
      setVideoId(null);
      setError(
        'Enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=..., https://youtu.be/..., Shorts, or an 11-character Video ID).'
      );
      return;
    }

    setVideoId(id);
    setLoading(true);
    try {
      const data = await fetchYouTubePublicMetadata(id);
      setMetadata(data);
    } catch {
      // Keep the player, clean links, embed code, and thumbnail downloader working even if oEmbed is restricted
      setMetadataNotice(
        'Public title metadata could not be loaded for this video (it may be unlisted or embed-restricted), but the clean URL, embed HTML, and thumbnail tools below remain ready.'
      );
    } finally {
      setLoading(false);
    }
  };

  const totalStartSec = Math.max(0, startMinutes * 60 + startSeconds);
  const cleanWatchUrl = videoId
    ? totalStartSec > 0
      ? `https://www.youtube.com/watch?v=${videoId}&t=${totalStartSec}s`
      : `https://www.youtube.com/watch?v=${videoId}`
    : '';
  const shortShareUrl = videoId
    ? totalStartSec > 0
      ? `https://youtu.be/${videoId}?t=${totalStartSec}`
      : `https://youtu.be/${videoId}`
    : '';

  const embedHost = privacyEnhanced ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
  const embedSrc = videoId
    ? `${embedHost}/embed/${videoId}${totalStartSec > 0 ? `?start=${totalStartSec}` : ''}`
    : '';
  const embedCode = videoId
    ? `<iframe width="560" height="315" src="${embedSrc}" title="${(
        metadata?.title || 'YouTube video player'
      ).replace(/"/g, '&quot;')}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : '';

  const copyValue = async (key: string, value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const handleDownloadThumbnail = async (quality: YouTubeThumbnailQuality) => {
    if (!videoId) return;
    setError(null);
    setDownloadingThumb(quality);
    try {
      const blob = await fetchYouTubeThumbnailBlob(videoId, quality);
      triggerBlobDownload(blob, `youtube-${videoId}-${quality}.jpg`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not download thumbnail. Try a standard resolution option.'
      );
    } finally {
      setDownloadingThumb(null);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAnalyze} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste any YouTube link (watch, youtu.be, Shorts, Live, Music, or 11-char ID)"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Youtube className="h-4 w-4" />}
          <span>Inspect Link</span>
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {metadataNotice && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{metadataNotice}</span>
        </div>
      )}

      {videoId && (
        <div className="space-y-6">
          {/* Official Embedded Player */}
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-slate-800">
            <iframe
              src={embedSrc}
              title={metadata?.title || 'Official YouTube video player'}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          {/* Public Metadata & Clean Links */}
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">Extracted Video ID</p>
              <p className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
                {videoId}
              </p>
              {metadata?.title && (
                <>
                  <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">Public Title</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {metadata.title}
                  </p>
                </>
              )}
              {metadata?.authorName && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Channel:{' '}
                  <strong className="text-slate-900 dark:text-slate-200">
                    {metadata.authorName}
                  </strong>
                </p>
              )}
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" /> Start at:
                </span>
                <input
                  type="number"
                  min={0}
                  max={600}
                  aria-label="Start minutes"
                  value={startMinutes}
                  onChange={(e) => setStartMinutes(Math.max(0, Number(e.target.value) || 0))}
                  className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <span className="text-xs text-slate-500">m</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  aria-label="Start seconds"
                  value={startSeconds}
                  onChange={(e) =>
                    setStartSeconds(Math.min(59, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <span className="text-xs text-slate-500">s</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyValue('link', cleanWatchUrl)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {copiedKey === 'link' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedKey === 'link' ? 'Copied Clean URL' : 'Copy Clean URL'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyValue('short', shortShareUrl)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {copiedKey === 'short' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedKey === 'short' ? 'Copied youtu.be' : 'Copy Short Link'}</span>
                </button>
                <a
                  href={cleanWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <span>Open on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Public Thumbnail Downloader */}
          <div className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Public Thumbnail Downloader
              </h3>
            </div>
            <div className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
              <img
                src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                alt={metadata?.title ? `${metadata.title} thumbnail` : 'YouTube thumbnail preview'}
                className="aspect-video w-full rounded-lg border border-slate-200 object-cover dark:border-slate-800"
              />
              <div className="flex flex-wrap gap-2">
                {THUMBNAIL_OPTIONS.map((opt) => (
                  <button
                    key={opt.quality}
                    type="button"
                    disabled={downloadingThumb !== null}
                    onClick={() => handleDownloadThumbnail(opt.quality)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    {downloadingThumb === opt.quality ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    )}
                    <span>
                      {opt.label} ({opt.resolution})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Embed Code Generator */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Official Embed HTML
              </h3>
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={privacyEnhanced}
                  onChange={(e) => setPrivacyEnhanced(e.target.checked)}
                  className="accent-blue-600"
                />
                <span>Use privacy-enhanced mode (youtube-nocookie.com)</span>
              </label>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {embedCode}
            </pre>
            <button
              type="button"
              onClick={() => copyValue('embed', embedCode)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copiedKey === 'embed' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'embed' ? 'Embed Code Copied' : 'Copy Embed Code'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Creator Official Download Guidance */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Downloading your own uploaded YouTube videos (Official &amp; Policy-Compliant)
            </p>
            <p>
              To stay compliant with YouTube Terms of Service and Google Play policies, ToolCabin
              provides public thumbnail downloads, clean links, metadata inspection, and official
              embeds—and does not extract or download third-party YouTube video streams. To download
              your own original uploads:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Open{' '}
                <a
                  href="https://studio.youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-600 underline dark:text-blue-400"
                >
                  YouTube Studio
                </a>{' '}
                → Content → hover over your video → Options (⋮) → Download.
              </li>
              <li>
                For bulk archival copies of your own channel uploads, use{' '}
                <a
                  href="https://takeout.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-600 underline dark:text-blue-400"
                >
                  Google Takeout
                </a>{' '}
                and select YouTube and YouTube Music.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

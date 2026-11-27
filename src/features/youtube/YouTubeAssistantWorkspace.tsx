import React, { useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, Info, Loader2, Youtube } from 'lucide-react';
import { fetchYouTubePublicMetadata } from '../../platform/apiClient';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface YouTubeOembed {
  videoId: string;
  title: string;
  authorName: string;
  authorUrl: string;
  thumbnailUrl: string;
  providerName: string;
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const input = rawUrl.trim();
  if (!input) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const parsed = new URL(input.startsWith('http') ? input : `https://${input}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (['embed', 'shorts', 'live', 'v'].includes(parts[0]) && parts[1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [privacyEnhanced, setPrivacyEnhanced] = useState(true);

  useGlobalProgressSync(loading, null, 'Fetching public YouTube metadata');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMetadata(null);

    const id = extractYouTubeVideoId(urlInput);
    if (!id) {
      setVideoId(null);
      setError('Enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=... or https://youtu.be/...).');
      return;
    }

    setVideoId(id);
    setLoading(true);
    try {
      const data = await fetchYouTubePublicMetadata(id);
      setMetadata(data as YouTubeOembed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the public YouTube oEmbed endpoint right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const cleanWatchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : '';
  const embedHost = privacyEnhanced ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
  const embedCode = videoId
    ? `<iframe width="560" height="315" src="${embedHost}/embed/${videoId}" title="${(
        metadata?.title || 'YouTube video player'
      ).replace(/"/g, '&quot;')}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : '';

  const copyValue = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAnalyze} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste a YouTube link (youtube.com/watch?v=..., youtu.be/..., or Shorts URL)"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Youtube className="h-4 w-4" />}
          <span>Inspect Link</span>
        </button>
      </form>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {videoId && (
        <div className="space-y-6">
          {/* Official Embedded Player */}
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-slate-800">
            <iframe
              src={`${embedHost}/embed/${videoId}`}
              title={metadata?.title || 'Official YouTube video player'}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          {/* Public Metadata & Quick Actions */}
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">Extracted Video ID</p>
              <p className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100">{videoId}</p>
              {metadata?.title && (
                <>
                  <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">Public Title</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{metadata.title}</p>
                </>
              )}
              {metadata?.authorName && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Channel: <strong className="text-slate-900 dark:text-slate-200">{metadata.authorName}</strong>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-start gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => copyValue('link', cleanWatchUrl)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {copiedKey === 'link' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'link' ? 'Copied Link' : 'Copy Clean URL'}</span>
              </button>
              <a
                href={cleanWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <span>Open on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Embed Code Generator */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Official Embed HTML</h3>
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copiedKey === 'embed' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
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
              Are you a creator looking to download your own uploaded YouTube videos?
            </p>
            <p>
              ToolCabin respects YouTube Terms of Service and does not extract or download third-party streams. To legitimately download your own original uploads:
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

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Share2, X } from 'lucide-react';
import {
  emitDownloadNotice,
  shareSavedFile,
  subscribeDownloadNotice,
  type DownloadEventNotice,
} from '../platform/nativeBridge';
import { formatBytes } from '../utils/fileValidation';

/**
 * Displays a touch-friendly confirmation toast when a processed file is saved,
 * with a one-tap Share button powered by Capacitor Share (Android) or Web Share API.
 */
export const DownloadStatusToast: React.FC = () => {
  const [notice, setNotice] = useState<DownloadEventNotice | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    return subscribeDownloadNotice((next) => {
      setNotice(next);
    });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => {
      emitDownloadNotice(null);
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!notice) return null;

  const handleShare = async () => {
    setSharing(true);
    try {
      await shareSavedFile(notice);
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-emerald-200/90 bg-white px-4 py-3 text-slate-900 shadow-2xl md:bottom-5 md:left-auto md:right-5 dark:border-emerald-800/70 dark:bg-[#0f1624] dark:text-slate-100"
    >
      <CheckCircle2
        className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1 text-xs">
        <p className="truncate font-semibold">{notice.filename}</p>
        <p className="mt-0.5 truncate text-slate-500 dark:text-slate-400">
          {formatBytes(notice.sizeBytes)} · Saved to {notice.savedLocation}
        </p>
      </div>
      {notice.canShare && (
        <button
          type="button"
          onClick={handleShare}
          disabled={sharing}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{sharing ? 'Opening...' : 'Share'}</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => emitDownloadNotice(null)}
        aria-label="Dismiss download notification"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

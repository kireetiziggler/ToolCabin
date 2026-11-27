import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { isNativePlatform } from '../platform/nativeBridge';

/**
 * Registers the PWA service worker on web browsers (skipped inside native Capacitor WebView)
 * and displays a non-intrusive update prompt whenever a new version is ready.
 */
export const PWAUpdatePrompt: React.FC = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateSwRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (isNativePlatform()) return;
    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          setNeedRefresh(true);
        },
        onRegisteredSW(_swUrl, registration) {
          if (registration) {
            // Check for updates periodically every 60 minutes while tab is open
            window.setInterval(() => {
              void registration.update();
            }, 60 * 60 * 1000);
          }
        },
      });
      updateSwRef.current = updateSW;
    } catch {
      // Service worker registration unsupported in current context
    }
  }, []);

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 right-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-xl md:bottom-5 dark:border-slate-700 dark:bg-[#0f1624] dark:text-slate-100"
    >
      <RefreshCw className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
      <div className="min-w-0 flex-1 text-xs">
        <p className="font-semibold">New version ready</p>
        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
          Refresh to load the latest tools and fixes.
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          setNeedRefresh(false);
          if (updateSwRef.current) {
            void updateSwRef.current(true);
          } else {
            window.location.reload();
          }
        }}
        className="min-h-[36px] shrink-0 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
      >
        Refresh
      </button>
      <button
        type="button"
        onClick={() => setNeedRefresh(false)}
        aria-label="Dismiss update notification"
        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

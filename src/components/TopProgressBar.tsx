import React, { useEffect, useRef, useState } from 'react';
import {
  subscribeGlobalProgress,
  type ProgressSnapshot,
} from '../utils/globalProgress';

/**
 * Viewport-top linear loading progress indicator for heavy background tool operations
 * (PDF/image/video/audio processing, DOCX export, ATS parsing, live fetches, and lazy engines).
 */
export const TopProgressBar: React.FC = () => {
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>({
    active: false,
    progress: null,
    label: '',
  });
  const [visible, setVisible] = useState(false);
  const [displayPercent, setDisplayPercent] = useState(0);
  const trickleTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeGlobalProgress(setSnapshot);
  }, []);

  useEffect(() => {
    if (trickleTimerRef.current) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }

    if (snapshot.active) {
      setVisible(true);
      if (typeof snapshot.progress === 'number') {
        setDisplayPercent(Math.max(8, Math.min(99, snapshot.progress)));
      } else {
        setDisplayPercent((prev) => (prev < 15 || prev >= 95 ? 16 : prev));
        trickleTimerRef.current = window.setInterval(() => {
          setDisplayPercent((prev) => {
            if (prev >= 88) return prev;
            const step = prev < 45 ? 8 : prev < 72 ? 4 : 1.5;
            return Math.min(88, Number((prev + step).toFixed(1)));
          });
        }, 260);
      }
    } else if (visible) {
      setDisplayPercent(100);
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        setDisplayPercent(0);
      }, 280);
    }

    return () => {
      if (trickleTimerRef.current) window.clearInterval(trickleTimerRef.current);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [snapshot.active, snapshot.progress, visible]);

  if (!visible) return null;

  const scale = Math.max(0.02, Math.min(1, displayPercent / 100));

  return (
    <div
      role="progressbar"
      aria-label={snapshot.label || 'Processing in background'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={typeof snapshot.progress === 'number' ? snapshot.progress : Math.round(displayPercent)}
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] overflow-hidden bg-slate-200/40 dark:bg-slate-800/60"
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 transition-transform duration-200 ease-out"
        style={{
          transform: `scaleX(${scale})`,
          opacity: snapshot.active ? 1 : 0.85,
        }}
      />
    </div>
  );
};

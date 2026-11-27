import { useEffect, useId } from 'react';

export interface ProgressSnapshot {
  active: boolean;
  progress: number | null; // 0..100 when determinate, null when indeterminate
  label: string;
}

interface ActiveTask {
  id: string;
  progress: number | null;
  label: string;
}

type Listener = (snapshot: ProgressSnapshot) => void;

const tasks = new Map<string, ActiveTask>();
const listeners = new Set<Listener>();

function computeSnapshot(): ProgressSnapshot {
  if (tasks.size === 0) {
    return { active: false, progress: null, label: '' };
  }
  const activeList = Array.from(tasks.values());
  const latest = activeList[activeList.length - 1];
  const determinate = activeList.filter((t) => typeof t.progress === 'number');
  const progress =
    determinate.length > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              determinate.reduce((sum, item) => sum + (item.progress ?? 0), 0) /
                determinate.length
            )
          )
        )
      : null;

  return {
    active: true,
    progress,
    label: latest.label || 'Processing in background',
  };
}

function notify() {
  const snapshot = computeSnapshot();
  listeners.forEach((listener) => listener(snapshot));
}

export function setGlobalProgressTask(
  id: string,
  active: boolean,
  progress: number | null = null,
  label = 'Processing'
): void {
  if (!active) {
    if (tasks.delete(id)) {
      notify();
    }
    return;
  }
  tasks.set(id, {
    id,
    progress: typeof progress === 'number' && Number.isFinite(progress) ? progress : null,
    label,
  });
  notify();
}

export function subscribeGlobalProgress(listener: Listener): () => void {
  listeners.add(listener);
  listener(computeSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Syncs a component's local loading/processing state with the global viewport-top progress bar.
 */
export function useGlobalProgressSync(
  active: boolean,
  progress: number | null = null,
  label = 'Processing'
): void {
  const taskId = useId();

  useEffect(() => {
    setGlobalProgressTask(taskId, active, progress, label);
    return () => {
      setGlobalProgressTask(taskId, false);
    };
  }, [taskId, active, progress, label]);
}

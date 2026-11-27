import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export type RuntimePlatform = 'web' | 'android' | 'ios';

export interface DownloadEventNotice {
  id: string;
  filename: string;
  sizeBytes: number;
  savedLocation: string;
  canShare: boolean;
  shareUri?: string;
  blob?: Blob;
}

type DownloadListener = (notice: DownloadEventNotice | null) => void;
const downloadListeners = new Set<DownloadListener>();

export function subscribeDownloadNotice(listener: DownloadListener): () => void {
  downloadListeners.add(listener);
  return () => {
    downloadListeners.delete(listener);
  };
}

export function emitDownloadNotice(notice: DownloadEventNotice | null): void {
  downloadListeners.forEach((fn) => fn(notice));
}

export function getRuntimePlatform(): RuntimePlatform {
  try {
    if (Capacitor.isNativePlatform()) {
      const p = Capacitor.getPlatform();
      if (p === 'android') return 'android';
      if (p === 'ios') return 'ios';
    }
  } catch {
    // Fallback to web
  }
  return 'web';
}

export function isNativePlatform(): boolean {
  return getRuntimePlatform() !== 'web';
}

export function isAndroidNative(): boolean {
  return getRuntimePlatform() === 'android';
}

/**
 * Memory-safe Blob -> Base64 encoder suitable for Android WebView / Capacitor Filesystem.
 */
export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode file for device storage.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Syncs native Android/iOS status bar theme and hides the launch splash screen.
 */
export async function syncNativeChrome(theme: 'light' | 'dark'): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light,
    });
    if (isAndroidNative()) {
      await StatusBar.setBackgroundColor({
        color: theme === 'dark' ? '#090D16' : '#FFFFFF',
      });
    }
  } catch {
    // Ignore on platforms where StatusBar plugin is unavailable
  }
}

export async function hideNativeSplash(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if splash screen already hidden
  }
}

/**
 * Registers Android hardware / predictive back button navigation handler.
 */
export function registerAndroidBackHandler(
  onBack: () => void
): () => void {
  if (!isAndroidNative()) return () => {};
  let removeHandle: (() => Promise<void>) | null = null;
  let disposed = false;

  CapacitorApp.addListener('backButton', () => {
    onBack();
  })
    .then((handle) => {
      if (disposed) {
        void handle.remove();
      } else {
        removeHandle = () => handle.remove();
      }
    })
    .catch(() => {
      // Ignore if App plugin unavailable
    });

  return () => {
    disposed = true;
    if (removeHandle) {
      void removeHandle();
    }
  };
}

export async function exitAndroidApp(): Promise<void> {
  if (!isAndroidNative()) return;
  try {
    await CapacitorApp.exitApp();
  } catch {
    // Ignore
  }
}

/**
 * Saves a processed file cleanly inside Capacitor Android scoped storage (Documents/ToolCabin or Cache)
 * without requiring legacy broad storage permissions, and emits a share-capable notice.
 */
export async function saveBlobOnNativeDevice(
  blob: Blob,
  safeFilename: string
): Promise<DownloadEventNotice> {
  const base64Data = await blobToBase64(blob);
  const relativePath = `ToolCabin/${safeFilename}`;

  let savedUri: string | undefined;
  let savedLocation = 'Documents/ToolCabin';

  try {
    const res = await Filesystem.writeFile({
      path: relativePath,
      data: base64Data,
      directory: Directory.Documents,
      recursive: true,
    });
    savedUri = res.uri;
  } catch {
    // Fallback to app Cache directory if Documents directory is restricted on older Android configs
    const fallback = await Filesystem.writeFile({
      path: safeFilename,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });
    savedUri = fallback.uri;
    savedLocation = 'App Cache (tap Share to save anywhere)';
  }

  const notice: DownloadEventNotice = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    filename: safeFilename,
    sizeBytes: blob.size,
    savedLocation,
    canShare: true,
    shareUri: savedUri,
    blob,
  };
  emitDownloadNotice(notice);
  return notice;
}

/**
 * Shares a processed file via native Android Share Sheet (Capacitor Share) or Web Share API.
 */
export async function shareSavedFile(notice: DownloadEventNotice): Promise<boolean> {
  if (isNativePlatform() && notice.shareUri) {
    try {
      await Share.share({
        title: notice.filename,
        text: `Processed locally with ToolCabin: ${notice.filename}`,
        url: notice.shareUri,
        dialogTitle: `Share or open ${notice.filename}`,
      });
      return true;
    } catch {
      return false;
    }
  }

  if (typeof navigator !== 'undefined' && navigator.share && notice.blob) {
    try {
      const file = new File([notice.blob], notice.filename, {
        type: notice.blob.type || 'application/octet-stream',
      });
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: notice.filename,
          files: [file],
        });
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

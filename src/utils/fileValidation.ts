import {
  emitDownloadNotice,
  isNativePlatform,
  saveBlobOnNativeDevice,
} from '../platform/nativeBridge';

export interface FileValidationOptions {
  maxSizeBytes: number;
  allowedExtensions?: string[];
  allowedMimePrefixes?: string[];
  allowedExactMimes?: string[];
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function sanitizeFilename(name: string, fallback = 'toolnest-output'): string {
  const base = name
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return base || fallback;
}

export function stripExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx > 0 ? filename.slice(0, idx) : filename;
}

export function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx > 0 ? filename.slice(idx + 1).toLowerCase() : '';
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, exp);
  return `${val >= 100 || exp === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[exp]}`;
}

export function validateFile(file: File, options: FileValidationOptions): FileValidationResult {
  if (!file || typeof file.size !== 'number') {
    return { valid: false, error: 'Invalid file object provided.' };
  }
  if (file.size === 0) {
    return { valid: false, error: `"${file.name}" is empty (0 bytes).` };
  }
  if (file.size > options.maxSizeBytes) {
    return {
      valid: false,
      error: `"${file.name}" (${formatBytes(file.size)}) exceeds the ${formatBytes(
        options.maxSizeBytes
      )} browser processing limit.`,
    };
  }

  const ext = getExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  const extOk =
    !options.allowedExtensions ||
    options.allowedExtensions.length === 0 ||
    options.allowedExtensions.includes(ext);

  const mimeOk =
    (!options.allowedMimePrefixes ||
      options.allowedMimePrefixes.length === 0 ||
      options.allowedMimePrefixes.some((p) => mime.startsWith(p))) &&
    (!options.allowedExactMimes ||
      options.allowedExactMimes.length === 0 ||
      options.allowedExactMimes.includes(mime));

  // Some browsers/OSes leave file.type empty for valid files (e.g., .docx or .mkv); allow if extension matches
  if (!extOk) {
    return {
      valid: false,
      error: `Unsupported file type ".${ext || 'unknown'}". Allowed formats: ${options.allowedExtensions?.join(', ')}.`,
    };
  }
  if (mime && !mimeOk && options.allowedExactMimes && options.allowedExactMimes.length > 0) {
    // Allow when extension explicitly matches and mime is generic octet-stream
    if (mime !== 'application/octet-stream') {
      return {
        valid: false,
        error: `Unsupported MIME type "${mime}" for "${file.name}".`,
      };
    }
  }

  return { valid: true };
}

/**
 * Parses a human-friendly 1-indexed page range expression such as "1-3, 5, 8-10"
 * into sorted, unique 0-based page indices.
 */
export function parsePageRange(
  input: string,
  totalPages: number
): { pages: number[]; error?: string } {
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    return { pages: [], error: 'Document has no valid pages.' };
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return { pages: [], error: 'Enter at least one page number or range (e.g., 1-3, 5).' };
  }

  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  const selected = new Set<number>();

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > totalPages) {
        return {
          pages: [],
          error: `Page ${pageNum} is out of range (1–${totalPages}).`,
        };
      }
      selected.add(pageNum - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          pages: [],
          error: `Range "${part}" is out of bounds (1–${totalPages}).`,
        };
      }
      if (start > end) {
        return {
          pages: [],
          error: `Invalid range "${part}": start page must be less than or equal to end page.`,
        };
      }
      for (let i = start; i <= end; i++) {
        selected.add(i - 1);
      }
    } else {
      return {
        pages: [],
        error: `Invalid token "${part}". Use numbers and hyphens like "1-3, 5, 7-9".`,
      };
    }
  }

  const pages = Array.from(selected).sort((a, b) => a - b);
  if (pages.length === 0) {
    return { pages: [], error: 'No pages selected.' };
  }
  return { pages };
}

export function computeCompressionSavings(
  originalBytes: number,
  processedBytes: number
): { deltaBytes: number; percentChange: number; reduced: boolean } {
  if (originalBytes <= 0) {
    return { deltaBytes: 0, percentChange: 0, reduced: false };
  }
  const deltaBytes = originalBytes - processedBytes;
  const percentChange = (deltaBytes / originalBytes) * 100;
  return {
    deltaBytes,
    percentChange: Number(percentChange.toFixed(1)),
    reduced: processedBytes < originalBytes,
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const safeName = sanitizeFilename(filename, 'download');

  if (isNativePlatform()) {
    void saveBlobOnNativeDevice(blob, safeName);
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 15_000);

  const canWebShare =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function';
  emitDownloadNotice({
    id: `${Date.now()}`,
    filename: safeName,
    sizeBytes: blob.size,
    savedLocation: 'Downloads',
    canShare: canWebShare,
    blob,
  });
}

import React, { useId, useRef, useState } from 'react';
import { AlertCircle, File as FileIcon, Upload, X } from 'lucide-react';
import { formatBytes, validateFile, type FileValidationOptions } from '../utils/fileValidation';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  validation: FileValidationOptions;
  files: File[];
  onFilesChange: (files: File[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  accept,
  multiple = false,
  validation,
  files,
  onFilesChange,
  label = 'Drop files here or browse your device',
  hint,
  disabled = false,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleIncoming = (incomingList: FileList | File[]) => {
    setError(null);
    const list = Array.from(incomingList);
    if (list.length === 0) return;

    const accepted: File[] = [];
    const errors: string[] = [];

    for (const file of list) {
      const check = validateFile(file, validation);
      if (check.valid) {
        accepted.push(file);
      } else if (check.error) {
        errors.push(check.error);
      }
    }

    if (errors.length > 0) {
      setError(errors[0]);
    }
    if (accepted.length > 0) {
      if (multiple) {
        onFilesChange([...files, ...accepted]);
      } else {
        onFilesChange([accepted[0]]);
      }
    }
  };

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
    setError(null);
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled && e.dataTransfer.files) {
            handleIncoming(e.dataTransfer.files);
          }
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`flex min-h-[148px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          disabled
            ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-900/50'
            : isDragging
            ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
            : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-slate-100/70 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-blue-400 dark:hover:bg-slate-900'
        }`}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) handleIncoming(e.target.files);
            e.target.value = '';
          }}
        />
        <Upload className="mb-3 h-7 w-7 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hint ||
            `Max ${formatBytes(validation.maxSizeBytes)} per file · Processed locally on your device`}
        </p>
        <span className="mt-3 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
          Browse files
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {files.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileIcon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {file.name}
                </span>
                <span className="shrink-0 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {formatBytes(file.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                aria-label={`Remove ${file.name}`}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

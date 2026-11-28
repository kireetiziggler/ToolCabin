import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  computeCompressionSavings,
  formatBytes,
  parsePageRange,
  stripExtension,
  triggerBlobDownload,
} from '../../utils/fileValidation';
import { copyTextToClipboard } from '../../utils/clipboard';
import { useGlobalProgressSync } from '../../utils/globalProgress';

interface PdfToolWorkspaceProps {
  mode: string;
  toolName: string;
}

interface PageThumbnail {
  pageIndex: number; // 0-based
  pageNumber: number; // 1-based
  dataUrl: string;
  width: number;
  height: number;
}

interface PdfMetadataInfo {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  pageCount: number;
  firstPageSize: string;
}

interface OutputArtifact {
  name: string;
  blob: Blob;
  previewUrl?: string;
}

async function loadPdfJs() {
  const [pdfjsLib, workerUrlMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
  return pdfjsLib;
}

async function loadPdfLib() {
  return import('@cantoo/pdf-lib');
}

export const PdfToolWorkspace: React.FC<PdfToolWorkspaceProps> = ({ mode, toolName }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([]);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [pageCount, setPageCount] = useState<number>(0);

  // Mode-specific controls
  const [pageRangeInput, setPageRangeInput] = useState('1');
  const [compressMode, setCompressMode] = useState<'structure' | 'rasterize'>('structure');
  const [jpegQuality, setJpegQuality] = useState(0.75);
  const [renderScale, setRenderScale] = useState(1.5);
  const [rotationAngle, setRotationAngle] = useState<90 | 180 | 270>(90);
  const [rotateAll, setRotateAll] = useState(true);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.25);
  const [watermarkSize, setWatermarkSize] = useState(44);
  const [pageNumPosition, setPageNumPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [pageNumFormat, setPageNumFormat] = useState<'number' | 'page-of'>('page-of');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authorizedConfirm, setAuthorizedConfirm] = useState(false);
  const [editableFormat, setEditableFormat] = useState<'docx' | 'txt'>('docx');

  // Metadata state
  const [metadata, setMetadata] = useState<PdfMetadataInfo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editSubject, setEditSubject] = useState('');

  // Processing & outputs
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [outputs, setOutputs] = useState<OutputArtifact[]>([]);
  const [copied, setCopied] = useState(false);

  const cancelRef = useRef(false);

  useGlobalProgressSync(
    processing || loadingPreview,
    processing ? progress : null,
    statusMessage || (loadingPreview ? 'Rendering PDF preview' : toolName)
  );

  const isMultiFile = mode === 'merge' || mode === 'images-to-pdf';
  const isImageInput = mode === 'images-to-pdf';
  const isDocxInput = mode === 'docx-to-pdf';

  const accept = isImageInput
    ? 'image/jpeg,image/png,image/webp'
    : isDocxInput
    ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    : '.pdf,application/pdf';

  const allowedExtensions = isImageInput
    ? ['jpg', 'jpeg', 'png', 'webp']
    : isDocxInput
    ? ['docx']
    : ['pdf'];

  const resetAll = () => {
    cancelRef.current = true;
    outputs.forEach((o) => {
      if (o.previewUrl) URL.revokeObjectURL(o.previewUrl);
    });
    setFiles([]);
    setThumbnails([]);
    setPageOrder([]);
    setSelectedPages(new Set());
    setPageCount(0);
    setMetadata(null);
    setExtractedText('');
    setOutputs([]);
    setError(null);
    setProgress(0);
    setStatusMessage('');
    setProcessing(false);
    setPassword('');
    setConfirmPassword('');
  };

  useEffect(() => {
    return () => {
      outputs.forEach((o) => {
        if (o.previewUrl) URL.revokeObjectURL(o.previewUrl);
      });
    };
  }, [outputs]);

  // Reset when switching between PDF tool slugs
  useEffect(() => {
    resetAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Load PDF metadata and thumbnail previews when a single PDF is selected
  useEffect(() => {
    if (isImageInput || isDocxInput || mode === 'merge' || mode === 'unlock' || files.length === 0) {
      return;
    }

    let cancelled = false;
    const inspectPdf = async () => {
      setLoadingPreview(true);
      setError(null);
      setThumbnails([]);
      setOutputs([]);
      setExtractedText('');

      try {
        const buffer = await files[0].arrayBuffer();
        const pdfLib = await loadPdfLib();
        const doc = await pdfLib.PDFDocument.load(buffer, { ignoreEncryption: true });
        const count = doc.getPageCount();
        if (cancelled) return;

        setPageCount(count);
        setPageOrder(Array.from({ length: count }, (_, i) => i));
        setSelectedPages(new Set([0]));
        setPageRangeInput(count > 1 ? `1-${Math.min(count, 3)}` : '1');

        const firstPage = doc.getPages()[0];
        const { width, height } = firstPage ? firstPage.getSize() : { width: 0, height: 0 };
        const info: PdfMetadataInfo = {
          title: doc.getTitle() || '',
          author: doc.getAuthor() || '',
          subject: doc.getSubject() || '',
          keywords: doc.getKeywords() || '',
          creator: doc.getCreator() || '',
          producer: doc.getProducer() || '',
          pageCount: count,
          firstPageSize: `${Math.round(width)} × ${Math.round(height)} pt`,
        };
        setMetadata(info);
        setEditTitle(info.title);
        setEditAuthor(info.author);
        setEditSubject(info.subject);

        // Render thumbnails for first 16 pages for fast visual selection
        const needsThumbnails = ['split', 'extract', 'delete', 'reorder', 'rotate', 'pdf-to-jpg', 'pdf-to-png'].includes(mode);
        if (needsThumbnails) {
          const pdfjs = await loadPdfJs();
          const loadingTask = pdfjs.getDocument({ data: buffer.slice(0) });
          const pdf = await loadingTask.promise;
          const previewLimit = Math.min(pdf.numPages, 16);
          const thumbs: PageThumbnail[] = [];

          for (let i = 1; i <= previewLimit; i++) {
            if (cancelled) break;
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 0.35 });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.floor(viewport.width));
            canvas.height = Math.max(1, Math.floor(viewport.height));
            const ctx = canvas.getContext('2d');
            if (ctx) {
              await page.render({ canvasContext: ctx, viewport, canvas }).promise;
              thumbs.push({
                pageIndex: i - 1,
                pageNumber: i,
                dataUrl: canvas.toDataURL('image/jpeg', 0.72),
                width: Math.round(viewport.width),
                height: Math.round(viewport.height),
              });
            }
          }
          if (!cancelled) setThumbnails(thumbs);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to inspect PDF file.';
          setError(
            msg.toLowerCase().includes('encrypt')
              ? 'This PDF appears to be password-protected. Use the PDF Unlocking tool if you know the password.'
              : `Could not read this PDF (${msg}). It may be corrupted or unsupported.`
          );
        }
      } finally {
        if (!cancelled) setLoadingPreview(false);
      }
    };

    inspectPdf();
    return () => {
      cancelled = true;
    };
  }, [files, isDocxInput, isImageInput, mode]);

  const togglePageSelection = (pageIdx: number) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageIdx)) next.delete(pageIdx);
      else next.add(pageIdx);
      const sorted = Array.from(next).sort((a, b) => a - b);
      if (sorted.length > 0) {
        setPageRangeInput(sorted.map((p) => p + 1).join(', '));
      }
      return next;
    });
  };

  const moveFile = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const movePageOrder = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= pageOrder.length) return;
    const next = [...pageOrder];
    [next[pos], next[target]] = [next[target], next[pos]];
    setPageOrder(next);
  };

  const handleDownloadAllZip = async () => {
    if (outputs.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of outputs) {
      zip.file(item.name, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerBlobDownload(zipBlob, `${stripExtension(files[0]?.name || 'toolnest')}-files.zip`);
  };

  const handleProcess = async () => {
    if (files.length === 0) {
      setError('Please select at least one file first.');
      return;
    }

    cancelRef.current = false;
    setProcessing(true);
    setError(null);
    setProgress(5);
    setStatusMessage('Initializing local processor...');
    outputs.forEach((o) => o.previewUrl && URL.revokeObjectURL(o.previewUrl));
    setOutputs([]);
    setExtractedText('');

    try {
      const baseName = stripExtension(files[0].name);

      // 1. MERGE PDF
      if (mode === 'merge') {
        if (files.length < 2) {
          throw new Error('Select at least 2 PDF files to merge.');
        }
        const { PDFDocument } = await loadPdfLib();
        const merged = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          if (cancelRef.current) throw new Error('Operation cancelled by user.');
          setStatusMessage(`Merging file ${i + 1} of ${files.length}...`);
          const bytes = await files[i].arrayBuffer();
          const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
          setProgress(Math.round(((i + 1) / files.length) * 90));
        }
        const saved = await merged.save();
        const blob = new Blob([new Uint8Array(saved)], { type: 'application/pdf' });
        setOutputs([{ name: `${baseName}-merged.pdf`, blob }]);
      }

      // 2. IMAGES TO PDF
      else if (mode === 'images-to-pdf') {
        const { PDFDocument } = await loadPdfLib();
        const pdfDoc = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          if (cancelRef.current) throw new Error('Operation cancelled by user.');
          setStatusMessage(`Embedding image ${i + 1} of ${files.length}...`);
          const file = files[i];
          const url = URL.createObjectURL(file);
          try {
            const img = await new Promise<HTMLImageElement>((resolve, reject) => {
              const el = new Image();
              el.onload = () => resolve(el);
              el.onerror = () => reject(new Error(`Failed to decode image "${file.name}".`));
              el.src = url;
            });
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas 2D context unavailable.');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);

            const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.9);
            const jpgBytes = await fetch(jpgDataUrl).then((r) => r.arrayBuffer());
            const embedded = await pdfDoc.embedJpg(jpgBytes);
            const margin = 24;
            const page = pdfDoc.addPage([embedded.width + margin * 2, embedded.height + margin * 2]);
            page.drawImage(embedded, {
              x: margin,
              y: margin,
              width: embedded.width,
              height: embedded.height,
            });
          } finally {
            URL.revokeObjectURL(url);
          }
          setProgress(Math.round(((i + 1) / files.length) * 90));
        }
        const saved = await pdfDoc.save();
        setOutputs([{ name: `${baseName}-images.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 3. PDF COMPRESSOR
      else if (mode === 'compress') {
        const bytes = await files[0].arrayBuffer();
        if (compressMode === 'structure') {
          setStatusMessage('Optimizing PDF object streams locally...');
          const { PDFDocument } = await loadPdfLib();
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          doc.setTitle(doc.getTitle() || '');
          setProgress(65);
          const saved = await doc.save({ useObjectStreams: true, addDefaultPage: false });
          setOutputs([
            {
              name: `${baseName}-optimized.pdf`,
              blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }),
            },
          ]);
        } else {
          const [pdfjs, { PDFDocument }] = await Promise.all([loadPdfJs(), loadPdfLib()]);
          const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
          const outDoc = await PDFDocument.create();
          for (let i = 1; i <= pdf.numPages; i++) {
            if (cancelRef.current) throw new Error('Operation cancelled by user.');
            setStatusMessage(`Re-encoding page ${i} of ${pdf.numPages}...`);
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: renderScale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.floor(viewport.width));
            canvas.height = Math.max(1, Math.floor(viewport.height));
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas context unavailable.');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
            const jpgUrl = canvas.toDataURL('image/jpeg', jpegQuality);
            const jpgBuf = await fetch(jpgUrl).then((r) => r.arrayBuffer());
            const embedded = await outDoc.embedJpg(jpgBuf);
            const origVp = page.getViewport({ scale: 1 });
            const newPage = outDoc.addPage([origVp.width, origVp.height]);
            newPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
            setProgress(Math.round((i / pdf.numPages) * 90));
          }
          const saved = await outDoc.save({ useObjectStreams: true });
          setOutputs([
            {
              name: `${baseName}-compressed.pdf`,
              blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }),
            },
          ]);
        }
      }

      // 4. PDF TO JPG / PNG
      else if (mode === 'pdf-to-jpg' || mode === 'pdf-to-png') {
        const isPng = mode === 'pdf-to-png';
        const mime = isPng ? 'image/png' : 'image/jpeg';
        const ext = isPng ? 'png' : 'jpg';
        const pdfjs = await loadPdfJs();
        const bytes = await files[0].arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
        const results: OutputArtifact[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          if (cancelRef.current) throw new Error('Operation cancelled by user.');
          setStatusMessage(`Rendering page ${i} of ${pdf.numPages}...`);
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: renderScale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas context unavailable.');
          if (!isPng) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Failed to export image blob.'))),
              mime,
              isPng ? undefined : jpegQuality
            );
          });
          results.push({
            name: `${baseName}-page-${i}.${ext}`,
            blob,
            previewUrl: URL.createObjectURL(blob),
          });
          setProgress(Math.round((i / pdf.numPages) * 95));
        }
        setOutputs(results);
      }

      // 5. SPLIT / EXTRACT / DELETE / REORDER
      else if (mode === 'split' || mode === 'extract' || mode === 'delete' || mode === 'reorder') {
        const { PDFDocument } = await loadPdfLib();
        const bytes = await files[0].arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const total = srcDoc.getPageCount();

        if (mode === 'split') {
          const results: OutputArtifact[] = [];
          for (let i = 0; i < total; i++) {
            if (cancelRef.current) throw new Error('Operation cancelled by user.');
            setStatusMessage(`Splitting page ${i + 1} of ${total}...`);
            const single = await PDFDocument.create();
            const [copied] = await single.copyPages(srcDoc, [i]);
            single.addPage(copied);
            const saved = await single.save();
            results.push({
              name: `${baseName}-page-${i + 1}.pdf`,
              blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }),
            });
            setProgress(Math.round(((i + 1) / total) * 95));
          }
          setOutputs(results);
        } else if (mode === 'extract') {
          const parsed = parsePageRange(pageRangeInput, total);
          if (parsed.error) throw new Error(parsed.error);
          const outDoc = await PDFDocument.create();
          const copied = await outDoc.copyPages(srcDoc, parsed.pages);
          copied.forEach((p) => outDoc.addPage(p));
          const saved = await outDoc.save();
          setOutputs([{ name: `${baseName}-extracted.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
        } else if (mode === 'delete') {
          const parsed = parsePageRange(pageRangeInput, total);
          if (parsed.error) throw new Error(parsed.error);
          const deleteSet = new Set(parsed.pages);
          const keepIndices = Array.from({ length: total }, (_, i) => i).filter((i) => !deleteSet.has(i));
          if (keepIndices.length === 0) {
            throw new Error('Cannot delete every page of the PDF. Leave at least one page.');
          }
          const outDoc = await PDFDocument.create();
          const copied = await outDoc.copyPages(srcDoc, keepIndices);
          copied.forEach((p) => outDoc.addPage(p));
          const saved = await outDoc.save();
          setOutputs([{ name: `${baseName}-trimmed.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
        } else if (mode === 'reorder') {
          const outDoc = await PDFDocument.create();
          const copied = await outDoc.copyPages(srcDoc, pageOrder);
          copied.forEach((p) => outDoc.addPage(p));
          const saved = await outDoc.save();
          setOutputs([{ name: `${baseName}-reordered.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
        }
      }

      // 6. ROTATE
      else if (mode === 'rotate') {
        const { PDFDocument, degrees } = await loadPdfLib();
        const bytes = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const total = doc.getPageCount();
        let targetIndices = Array.from({ length: total }, (_, i) => i);
        if (!rotateAll) {
          const parsed = parsePageRange(pageRangeInput, total);
          if (parsed.error) throw new Error(parsed.error);
          targetIndices = parsed.pages;
        }
        for (const idx of targetIndices) {
          const page = doc.getPage(idx);
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + rotationAngle) % 360));
        }
        const saved = await doc.save();
        setOutputs([{ name: `${baseName}-rotated.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 7. EXTRACT TEXT / PDF TO EDITABLE DOCX
      else if (mode === 'extract-text' || mode === 'pdf-to-docx') {
        const pdfjs = await loadPdfJs();
        const bytes = await files[0].arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
        const pageTexts: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          if (cancelRef.current) throw new Error('Operation cancelled by user.');
          setStatusMessage(`Extracting text from page ${i} of ${pdf.numPages}...`);
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const line = content.items
            .map((item) => ('str' in item ? item.str : ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          pageTexts.push(line);
          setProgress(Math.round((i / pdf.numPages) * 85));
        }

        const fullText = pageTexts
          .map((t, idx) => `--- Page ${idx + 1} ---\n${t || '(No selectable text found on this page)'}`)
          .join('\n\n');
        setExtractedText(fullText);

        if (mode === 'pdf-to-docx' && editableFormat === 'docx') {
          const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx');
          const children = pageTexts.flatMap((text, idx) => [
            new Paragraph({
              text: `Page ${idx + 1}`,
              heading: HeadingLevel.HEADING_3,
              spacing: { before: 240, after: 120 },
            }),
            new Paragraph({
              children: [new TextRun(text || '[No selectable text detected on this page]')],
              spacing: { after: 200 },
            }),
          ]);
          const wordDoc = new Document({ sections: [{ children }] });
          const docxBlob = await Packer.toBlob(wordDoc);
          setOutputs([{ name: `${baseName}.docx`, blob: docxBlob }]);
        } else {
          setOutputs([
            {
              name: `${baseName}-text.txt`,
              blob: new Blob([fullText], { type: 'text/plain;charset=utf-8' }),
            },
          ]);
        }
      }

      // 8. METADATA SAVE
      else if (mode === 'metadata') {
        const { PDFDocument } = await loadPdfLib();
        const bytes = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        doc.setTitle(editTitle);
        doc.setAuthor(editAuthor);
        doc.setSubject(editSubject);
        const saved = await doc.save();
        setOutputs([{ name: `${baseName}-metadata.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 9. PASSWORD PROTECT
      else if (mode === 'protect') {
        if (!authorizedConfirm) {
          throw new Error('Please confirm you are authorized to modify and encrypt this document.');
        }
        if (password.length < 4) {
          throw new Error('Enter a password of at least 4 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const { PDFDocument } = await loadPdfLib();
        const bytes = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        setStatusMessage('Encrypting PDF locally...');
        doc.encrypt({
          userPassword: password,
          ownerPassword: password,
          permissions: {
            printing: 'highResolution',
            modifying: false,
            copying: false,
            annotating: false,
          },
        });
        const saved = await doc.save();
        setOutputs([{ name: `${baseName}-protected.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 10. UNLOCK PDF (with known password)
      else if (mode === 'unlock') {
        if (!authorizedConfirm) {
          throw new Error('Please confirm you have authorization to unlock this PDF.');
        }
        if (!password) {
          throw new Error('Enter the current password for this PDF.');
        }
        setStatusMessage('Verifying password and rebuilding unlocked pages locally...');
        const [pdfjs, { PDFDocument }] = await Promise.all([loadPdfJs(), loadPdfLib()]);
        const bytes = await files[0].arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), password }).promise;
        const unlockedDoc = await PDFDocument.create();
        for (let i = 1; i <= pdf.numPages; i++) {
          if (cancelRef.current) throw new Error('Operation cancelled by user.');
          setStatusMessage(`Unlocking page ${i} of ${pdf.numPages}...`);
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.75 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas context unavailable.');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const pngUrl = canvas.toDataURL('image/png');
          const pngBuf = await fetch(pngUrl).then((r) => r.arrayBuffer());
          const embedded = await unlockedDoc.embedPng(pngBuf);
          const origVp = page.getViewport({ scale: 1 });
          const outPage = unlockedDoc.addPage([origVp.width, origVp.height]);
          outPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
          setProgress(Math.round((i / pdf.numPages) * 95));
        }
        const saved = await unlockedDoc.save();
        setOutputs([{ name: `${baseName}-unlocked.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 11. PAGE NUMBERING
      else if (mode === 'page-numbers') {
        const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
        const bytes = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const pages = doc.getPages();
        pages.forEach((page, i) => {
          const label = pageNumFormat === 'page-of' ? `Page ${i + 1} of ${pages.length}` : `${i + 1}`;
          const textWidth = font.widthOfTextAtSize(label, 10);
          const { width, height } = page.getSize();
          let x = (width - textWidth) / 2;
          let y = 20;
          if (pageNumPosition === 'bottom-right') {
            x = width - textWidth - 28;
            y = 20;
          } else if (pageNumPosition === 'top-right') {
            x = width - textWidth - 28;
            y = height - 28;
          }
          page.drawText(label, { x, y, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
        });
        const saved = await doc.save();
        setOutputs([{ name: `${baseName}-numbered.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 12. WATERMARK
      else if (mode === 'watermark') {
        const safeWatermark = watermarkText
          .trim()
          .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, ' ')
          .trim();
        if (!safeWatermark) {
          throw new Error('Enter watermark text using standard Latin characters.');
        }
        const { PDFDocument, StandardFonts, rgb, degrees } = await loadPdfLib();
        const bytes = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const pages = doc.getPages();
        pages.forEach((page) => {
          const { width, height } = page.getSize();
          const textWidth = font.widthOfTextAtSize(safeWatermark, watermarkSize);
          page.drawText(safeWatermark, {
            x: Math.max(24, (width - textWidth * 0.7) / 2),
            y: height / 2 - watermarkSize / 2,
            size: watermarkSize,
            font,
            color: rgb(0.35, 0.4, 0.5),
            opacity: watermarkOpacity,
            rotate: degrees(42),
          });
        });
        const saved = await doc.save();
        setOutputs([{ name: `${baseName}-watermarked.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      // 13. WORD (DOCX) TO PDF
      else if (mode === 'docx-to-pdf') {
        setStatusMessage('Reading DOCX paragraphs locally...');
        const [mammoth, { PDFDocument, StandardFonts, rgb }] = await Promise.all([
          import('mammoth'),
          loadPdfLib(),
        ]);
        const arrayBuffer = await files[0].arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        const rawText = (result.value || '').trim();
        if (!rawText) {
          throw new Error('No readable text content found inside this DOCX file.');
        }

        setProgress(45);
        setStatusMessage('Formatting pages into PDF...');
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const pageWidth = 595.28; // A4
        const pageHeight = 841.89;
        const margin = 52;
        const fontSize = 11;
        const lineHeight = 16;
        const maxWidth = pageWidth - margin * 2;

        // Sanitize non-WinAnsi characters safely so Helvetica never throws
        const safeText = rawText.replace(/[^\x20-\x7E\n\r\t\u00A0-\u00FF]/g, ' ');
        const paragraphs = safeText.split(/\r?\n/);

        let page = pdfDoc.addPage([pageWidth, pageHeight]);
        let y = pageHeight - margin;

        for (const para of paragraphs) {
          if (para.trim() === '') {
            y -= lineHeight * 0.7;
            if (y < margin) {
              page = pdfDoc.addPage([pageWidth, pageHeight]);
              y = pageHeight - margin;
            }
            continue;
          }
          const words = para.split(/\s+/);
          let currentLine = '';
          for (const word of words) {
            const candidate = currentLine ? `${currentLine} ${word}` : word;
            if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
              currentLine = candidate;
            } else {
              if (y < margin) {
                page = pdfDoc.addPage([pageWidth, pageHeight]);
                y = pageHeight - margin;
              }
              page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0.1, 0.12, 0.16) });
              y -= lineHeight;
              currentLine = word;
            }
          }
          if (currentLine) {
            if (y < margin) {
              page = pdfDoc.addPage([pageWidth, pageHeight]);
              y = pageHeight - margin;
            }
            page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0.1, 0.12, 0.16) });
            y -= lineHeight * 1.15;
          }
        }

        const saved = await pdfDoc.save();
        setOutputs([{ name: `${baseName}.pdf`, blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }) }]);
      }

      setProgress(100);
      setStatusMessage('Completed successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred while processing.');
    } finally {
      setProcessing(false);
    }
  };

  const savings =
    mode === 'compress' && files[0] && outputs[0]
      ? computeCompressionSavings(files[0].size, outputs[0].blob.size)
      : null;

  return (
    <div className="space-y-6">
      {/* File Upload Zone */}
      <FileDropzone
        accept={accept}
        multiple={isMultiFile}
        validation={{
          maxSizeBytes: 50 * 1024 * 1024,
          allowedExtensions,
        }}
        files={files}
        onFilesChange={setFiles}
        label={
          isImageInput
            ? 'Drop JPG, PNG, or WebP images here'
            : isDocxInput
            ? 'Drop a Word (.docx) document here'
            : isMultiFile
            ? 'Drop 2 or more PDF documents here'
            : `Drop your PDF file here for ${toolName}`
        }
        disabled={processing}
      />

      {/* Multi-file ordering controls */}
      {isMultiFile && files.length > 1 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            File order (top to bottom)
          </p>
          <div className="space-y-1.5">
            {files.map((f, idx) => (
              <div
                key={`${f.name}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                  {idx + 1}. {f.name}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveFile(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFile(idx, 1)}
                    disabled={idx === files.length - 1}
                    aria-label="Move down"
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accuracy warning for PDF to Editable */}
      {mode === 'pdf-to-editable' || mode === 'pdf-to-docx' ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Accuracy notice:</strong> Browser-based PDF-to-DOCX extracts selectable text into clean editable paragraphs. Complex multi-column layouts, embedded tables, or scanned image-only pages will not preserve exact visual positioning.
          </p>
        </div>
      ) : null}

      {/* Loading preview indicator */}
      {loadingPreview && (
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Reading document structure and generating page previews...</span>
        </div>
      )}

      {/* Mode-specific configuration controls */}
      {files.length > 0 && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50">
          {pageCount > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Pages: <strong className="font-mono text-slate-900 dark:text-slate-100">{pageCount}</strong>
              </span>
              {metadata?.firstPageSize && (
                <span>
                  Page size: <strong className="font-mono text-slate-900 dark:text-slate-100">{metadata.firstPageSize}</strong>
                </span>
              )}
              <span>
                Original size: <strong className="font-mono text-slate-900 dark:text-slate-100">{formatBytes(files[0].size)}</strong>
              </span>
            </div>
          )}

          {mode === 'compress' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setCompressMode('structure')}
                  className={`rounded-lg border p-3.5 text-left transition-colors ${
                    compressMode === 'structure'
                      ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Lossless Stream Optimization
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Preserves selectable text &amp; vector quality while rewriting PDF object streams. Size reduction varies and may be minimal on already-optimized PDFs.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setCompressMode('rasterize')}
                  className={`rounded-lg border p-3.5 text-left transition-colors ${
                    compressMode === 'rasterize'
                      ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Visual Image Compression (Stronger)
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Re-encodes pages as compressed JPEGs. Best for heavy scans—reduces visual sharpness and converts text to images.
                  </p>
                </button>
              </div>
              {compressMode === 'rasterize' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    JPEG Quality: <span className="font-mono">{Math.round(jpegQuality * 100)}%</span>
                    <input
                      type="range"
                      min={0.35}
                      max={0.92}
                      step={0.05}
                      value={jpegQuality}
                      onChange={(e) => setJpegQuality(Number(e.target.value))}
                      className="mt-2 w-full accent-blue-600"
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Render Resolution Scale: <span className="font-mono">{renderScale.toFixed(1)}x</span>
                    <input
                      type="range"
                      min={1.0}
                      max={2.0}
                      step={0.25}
                      value={renderScale}
                      onChange={(e) => setRenderScale(Number(e.target.value))}
                      className="mt-2 w-full accent-blue-600"
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {(mode === 'pdf-to-jpg' || mode === 'pdf-to-png') && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Render Resolution Scale: <span className="font-mono">{renderScale.toFixed(1)}x</span>
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.25}
                  value={renderScale}
                  onChange={(e) => setRenderScale(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
              </label>
              {mode === 'pdf-to-jpg' && (
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  JPG Quality: <span className="font-mono">{Math.round(jpegQuality * 100)}%</span>
                  <input
                    type="range"
                    min={0.5}
                    max={0.98}
                    step={0.04}
                    value={jpegQuality}
                    onChange={(e) => setJpegQuality(Number(e.target.value))}
                    className="mt-2 w-full accent-blue-600"
                  />
                </label>
              )}
            </div>
          )}

          {(mode === 'extract' || mode === 'delete') && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {mode === 'extract' ? 'Pages to extract' : 'Pages to delete'} (e.g., 1-3, 5)
                <input
                  type="text"
                  value={pageRangeInput}
                  onChange={(e) => setPageRangeInput(e.target.value)}
                  placeholder="1-3, 5"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
          )}

          {mode === 'rotate' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {([90, 180, 270] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setRotationAngle(deg)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                      rotationAngle === deg
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    Rotate {deg}° clockwise
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={rotateAll}
                  onChange={(e) => setRotateAll(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>Apply rotation to all pages</span>
              </label>
              {!rotateAll && (
                <input
                  type="text"
                  value={pageRangeInput}
                  onChange={(e) => setPageRangeInput(e.target.value)}
                  placeholder="Pages to rotate (e.g. 1, 3-4)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              )}
            </div>
          )}

          {mode === 'watermark' && (
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Watermark text
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Opacity: <span className="font-mono">{Math.round(watermarkOpacity * 100)}%</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.75}
                  step={0.05}
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                  className="mt-3 w-full accent-blue-600"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Font size: <span className="font-mono">{watermarkSize}pt</span>
                <input
                  type="range"
                  min={20}
                  max={72}
                  step={2}
                  value={watermarkSize}
                  onChange={(e) => setWatermarkSize(Number(e.target.value))}
                  className="mt-3 w-full accent-blue-600"
                />
              </label>
            </div>
          )}

          {mode === 'page-numbers' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Position
                <select
                  value={pageNumPosition}
                  onChange={(e) => setPageNumPosition(e.target.value as typeof pageNumPosition)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="bottom-center">Bottom Center</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="top-right">Top Right</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Format
                <select
                  value={pageNumFormat}
                  onChange={(e) => setPageNumFormat(e.target.value as typeof pageNumFormat)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="page-of">Page 1 of N</option>
                  <option value="number">1, 2, 3...</option>
                </select>
              </label>
            </div>
          )}

          {mode === 'pdf-to-docx' && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEditableFormat('docx')}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  editableFormat === 'docx'
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                Word Document (.docx)
              </button>
              <button
                type="button"
                onClick={() => setEditableFormat('txt')}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  editableFormat === 'txt'
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                Plain Text (.txt)
              </button>
            </div>
          )}

          {mode === 'metadata' && metadata && (
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Title
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Author
                <input
                  type="text"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Subject
                <input
                  type="text"
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
              <p className="text-xs text-slate-500 sm:col-span-3 dark:text-slate-400">
                Creator: {metadata.creator || 'Not specified'} · Producer: {metadata.producer || 'Not specified'}
              </p>
            </div>
          )}

          {(mode === 'protect' || mode === 'unlock') && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {mode === 'protect' ? 'Set document password' : 'Enter known PDF password'}
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                {mode === 'protect' && (
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Confirm password
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </label>
                )}
              </div>
              <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={authorizedConfirm}
                  onChange={(e) => setAuthorizedConfirm(e.target.checked)}
                  className="mt-0.5 rounded accent-blue-600"
                />
                <span>
                  I confirm that I own or have explicit authorization to{' '}
                  {mode === 'protect' ? 'password-protect' : 'unlock'} this PDF document.
                </span>
              </label>
            </div>
          )}

          {/* Visual Thumbnail Grid for Selection or Reorder */}
          {thumbnails.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                {mode === 'reorder'
                  ? 'Use arrows to reorder pages (showing up to 16 previews)'
                  : mode === 'extract' || mode === 'delete'
                  ? 'Click thumbnails to toggle pages, or type page ranges above'
                  : 'Document page preview'}
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {(mode === 'reorder' ? pageOrder.slice(0, 16) : thumbnails.map((t) => t.pageIndex)).map(
                  (pageIdx, pos) => {
                    const thumb = thumbnails.find((t) => t.pageIndex === pageIdx);
                    if (!thumb) return null;
                    const isSelected = selectedPages.has(pageIdx);
                    return (
                      <div
                        key={`${pageIdx}-${pos}`}
                        onClick={() =>
                          (mode === 'extract' || mode === 'delete') && togglePageSelection(pageIdx)
                        }
                        className={`flex flex-col items-center rounded-lg border p-2 transition-colors ${
                          mode === 'extract' || mode === 'delete' ? 'cursor-pointer' : ''
                        } ${
                          isSelected && (mode === 'extract' || mode === 'delete')
                            ? 'border-blue-600 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/40'
                            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                        }`}
                      >
                        <img
                          src={thumb.dataUrl}
                          alt={`Page ${thumb.pageNumber}`}
                          className="h-24 w-auto rounded border border-slate-100 object-contain dark:border-slate-800"
                        />
                        <span className="mt-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          Page {thumb.pageNumber}
                        </span>
                        {mode === 'reorder' && (
                          <div className="mt-1 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => movePageOrder(pos, -1)}
                              disabled={pos === 0}
                              aria-label="Move page earlier"
                              className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300"
                            >
                              <ArrowUp className="h-3 w-3 -rotate-90" />
                            </button>
                            <button
                              type="button"
                              onClick={() => movePageOrder(pos, 1)}
                              disabled={pos === pageOrder.length - 1}
                              aria-label="Move page later"
                              className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300"
                            >
                              <ArrowDown className="h-3 w-3 -rotate-90" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleProcess}
          disabled={files.length === 0 || processing}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? 'Processing...' : `Run ${toolName}`}</span>
        </button>

        {processing && (
          <button
            type="button"
            onClick={() => {
              cancelRef.current = true;
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-slate-900 dark:text-red-300"
          >
            <XCircle className="h-4 w-4" />
            <span>Cancel</span>
          </button>
        )}

        {(files.length > 0 || outputs.length > 0) && !processing && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Real Progress Bar */}
      {processing && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>{statusMessage}</span>
            <span className="font-mono tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error Box */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Extracted Text Display */}
      {extractedText && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Extracted Text Preview
            </h3>
            <button
              type="button"
              onClick={async () => {
                if (await copyTextToClipboard(extractedText)) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? 'Copied' : 'Copy text'}</span>
            </button>
          </div>
          <textarea
            readOnly
            value={extractedText}
            rows={10}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          />
        </div>
      )}

      {/* Output Downloads */}
      {outputs.length > 0 && (
        <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                Ready to download ({outputs.length} {outputs.length === 1 ? 'file' : 'files'})
              </span>
            </div>
            {outputs.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadAllZip}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download All (.zip)</span>
              </button>
            )}
          </div>

          {savings && (
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Original: <strong className="font-mono">{formatBytes(files[0].size)}</strong> → Output:{' '}
              <strong className="font-mono">{formatBytes(outputs[0].blob.size)}</strong>{' '}
              ({savings.reduced
                ? `reduced by ${savings.percentChange}%`
                : `size changed by +${Math.abs(savings.percentChange)}% — this PDF was already tightly compressed`})
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {outputs.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.previewUrl && (
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded border border-slate-200 object-cover dark:border-slate-700"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {formatBytes(item.blob.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(item.blob, item.name)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

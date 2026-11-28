import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download } from 'lucide-react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { triggerBlobDownload } from '../../utils/fileValidation';

interface QrBarcodeWorkspaceProps {
  mode: 'qr' | 'barcode';
}

export const QrBarcodeWorkspace: React.FC<QrBarcodeWorkspaceProps> = ({ mode }) => {
  // QR state
  const [qrText, setQrText] = useState('https://toolcabin.app');
  const [qrSize, setQrSize] = useState(280);
  const [qrFg, setQrFg] = useState('#0f172a');
  const [qrBg, setQrBg] = useState('#ffffff');
  const [qrEcLevel, setQrEcLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');

  // Barcode state
  const [barcodeVal, setBarcodeVal] = useState('TOOLCABIN-2026');
  const [barcodeFmt, setBarcodeFmt] = useState<'CODE128' | 'EAN13' | 'UPC' | 'CODE39'>('CODE128');
  const [barcodeError, setBarcodeError] = useState<string | null>(null);
  const barcodeSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (mode !== 'qr') return;
    const text = qrText.trim() || ' ';
    QRCode.toDataURL(text, {
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: qrEcLevel,
      color: { dark: qrFg, light: qrBg },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));

    QRCode.toString(text, {
      type: 'svg',
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: qrEcLevel,
      color: { dark: qrFg, light: qrBg },
    })
      .then(setQrSvg)
      .catch(() => setQrSvg(''));
  }, [mode, qrText, qrSize, qrFg, qrBg, qrEcLevel]);

  useEffect(() => {
    if (mode !== 'barcode' || !barcodeSvgRef.current) return;
    setBarcodeError(null);
    try {
      JsBarcode(barcodeSvgRef.current, barcodeVal || '000000000000', {
        format: barcodeFmt,
        lineColor: '#0f172a',
        background: '#ffffff',
        width: 2,
        height: 90,
        displayValue: true,
        margin: 12,
      });
    } catch {
      setBarcodeError(
        `Invalid value for ${barcodeFmt}. ${
          barcodeFmt === 'EAN13'
            ? 'EAN-13 requires 12 or 13 numeric digits.'
            : barcodeFmt === 'UPC'
            ? 'UPC requires 11 or 12 numeric digits.'
            : 'Check supported characters for this format.'
        }`
      );
    }
  }, [mode, barcodeVal, barcodeFmt]);

  if (mode === 'qr') {
    const downloadQrPng = () => {
      if (!qrDataUrl) return;
      const [header, base64] = qrDataUrl.split(',');
      const mime = header?.match(/data:([^;]+)/)?.[1] || 'image/png';
      const binary = atob(base64 || '');
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      triggerBlobDownload(new Blob([bytes], { type: mime }), 'toolcabin-qrcode.png');
    };

    const downloadQrSvg = () => {
      if (!qrSvg) return;
      triggerBlobDownload(new Blob([qrSvg], { type: 'image/svg+xml' }), 'toolcabin-qrcode.svg');
    };

    return (
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            URL, Text, or Payload
            <textarea
              rows={4}
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              placeholder="Enter URL or text..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium">
              Size: <span className="font-mono">{qrSize}px</span>
              <input type="range" min={160} max={512} step={16} value={qrSize} onChange={(e) => setQrSize(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
            </label>
            <label className="block text-xs font-medium">
              Error Correction
              <select value={qrEcLevel} onChange={(e) => setQrEcLevel(e.target.value as typeof qrEcLevel)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950">
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input type="color" value={qrFg} onChange={(e) => setQrFg(e.target.value)} className="h-8 w-10 rounded border" />
              <span>Foreground</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input type="color" value={qrBg} onChange={(e) => setQrBg(e.target.value)} className="h-8 w-10 rounded border" />
              <span>Background</span>
            </label>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950/60">
          {qrDataUrl && (
            <img src={qrDataUrl} alt="Generated QR Code" className="max-w-full rounded-lg border border-slate-200 bg-white p-2" />
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={downloadQrPng} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              <Download className="h-3.5 w-3.5" />
              <span>Download PNG</span>
            </button>
            <button type="button" onClick={downloadQrSvg} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              <Download className="h-3.5 w-3.5" />
              <span>Download SVG</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // BARCODE MODE
  const downloadBarcodeSvg = () => {
    if (!barcodeSvgRef.current) return;
    const xml = new XMLSerializer().serializeToString(barcodeSvgRef.current);
    triggerBlobDownload(new Blob([xml], { type: 'image/svg+xml' }), `barcode-${barcodeFmt}.svg`);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium">
          Barcode Value
          <input
            type="text"
            value={barcodeVal}
            onChange={(e) => setBarcodeVal(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="block text-xs font-medium">
          Symbology Format
          <select
            value={barcodeFmt}
            onChange={(e) => {
              const fmt = e.target.value as typeof barcodeFmt;
              setBarcodeFmt(fmt);
              if (fmt === 'EAN13' && !/^\d{12,13}$/.test(barcodeVal)) setBarcodeVal('890123456789');
              else if (fmt === 'UPC' && !/^\d{11,12}$/.test(barcodeVal)) setBarcodeVal('01234567890');
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="CODE128">CODE 128 (Alphanumeric)</option>
            <option value="EAN13">EAN-13 (12–13 digits)</option>
            <option value="UPC">UPC-A (11–12 digits)</option>
            <option value="CODE39">CODE 39</option>
          </select>
        </label>
      </div>

      {barcodeError && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{barcodeError}</span>
        </div>
      )}

      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800">
        <svg ref={barcodeSvgRef} />
        <button
          type="button"
          onClick={downloadBarcodeSvg}
          disabled={Boolean(barcodeError)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download Barcode SVG</span>
        </button>
      </div>
    </div>
  );
};

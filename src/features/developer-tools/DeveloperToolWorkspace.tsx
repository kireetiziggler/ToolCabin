import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, RefreshCw, RotateCcw } from 'lucide-react';
import { copyTextToClipboard } from '../../utils/clipboard';

interface DeveloperToolWorkspaceProps {
  mode: string;
}

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

function decodeBase64Utf8(b64: string): string {
  const binary = atob(b64.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function escapeHtmlEntities(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function unescapeHtmlEntities(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace(/^#/, '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      case bn: h = (rn - gn) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(rgb1: { r: number; g: number; b: number }, rgb2: { r: number; g: number; b: number }): number {
  const l1 = relativeLuminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = relativeLuminance(rgb2.r, rgb2.g, rgb2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function generateCryptoPassword(opts: {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
}): string {
  let pool = '';
  if (opts.upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (opts.lower) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (opts.numbers) pool += '0123456789';
  if (opts.symbols) pool += '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';

  const arr = new Uint32Array(opts.length);
  crypto.getRandomValues(arr);
  let out = '';
  for (let i = 0; i < opts.length; i++) {
    out += pool[arr[i] % pool.length];
  }
  return out;
}

export const DeveloperToolWorkspace: React.FC<DeveloperToolWorkspaceProps> = ({ mode }) => {
  const [input, setInput] = useState(
    mode.startsWith('json')
      ? '{"product":"ToolCabin","privacy":"local-first","tools":116,"free":true}'
      : ''
  );
  const [indent, setIndent] = useState(2);
  const [htmlAction, setHtmlAction] = useState<'encode' | 'decode'>('encode');
  const [copied, setCopied] = useState(false);

  // UUID & Password state
  const [uuidCount, setUuidCount] = useState(5);
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, () => crypto.randomUUID()));
  const [pwLength, setPwLength] = useState(16);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwNums, setPwNums] = useState(true);
  const [pwSyms, setPwSyms] = useState(true);
  const [password, setPassword] = useState(() =>
    generateCryptoPassword({ length: 16, upper: true, lower: true, numbers: true, symbols: true })
  );

  // Colour picker state
  const [hexColor, setHexColor] = useState('#2563eb');

  // Timestamp state
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [isoInput, setIsoInput] = useState(() => new Date().toISOString().slice(0, 19));

  // Regex tester state
  const [regexPattern, setRegexPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexSample, setRegexSample] = useState('Reach us at support@example.com or billing@toolnest.dev for inquiries.');

  const copyOut = async (text: string) => {
    if (await copyTextToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  // JSON / Base64 / URL / HTML live computed output
  const transformResult = useMemo((): { output: string; error: string | null; meta?: string } => {
    try {
      if (mode === 'json-format' || mode === 'json-validate' || mode === 'json-minify') {
        if (!input.trim()) return { output: '', error: null };
        const parsed = JSON.parse(input);
        if (mode === 'json-minify') {
          const min = JSON.stringify(parsed);
          return {
            output: min,
            error: null,
            meta: `Valid JSON · ${input.length} → ${min.length} chars`,
          };
        }
        const formatted = JSON.stringify(parsed, null, indent);
        return {
          output: formatted,
          error: null,
          meta: `Valid JSON (${Array.isArray(parsed) ? `Array[${parsed.length}]` : typeof parsed})`,
        };
      }
      if (mode === 'base64-encode') return { output: input ? encodeBase64Utf8(input) : '', error: null };
      if (mode === 'base64-decode') return { output: input ? decodeBase64Utf8(input) : '', error: null };
      if (mode === 'url-encode') return { output: input ? encodeURIComponent(input) : '', error: null };
      if (mode === 'url-decode') return { output: input ? decodeURIComponent(input) : '', error: null };
      if (mode === 'html-entities') {
        return {
          output: htmlAction === 'encode' ? escapeHtmlEntities(input) : unescapeHtmlEntities(input),
          error: null,
        };
      }
      return { output: '', error: null };
    } catch (err) {
      return { output: '', error: err instanceof Error ? err.message : 'Invalid input syntax.' };
    }
  }, [mode, input, indent, htmlAction]);

  // 1. UUID GENERATOR
  if (mode === 'uuid') {
    const refresh = (count = uuidCount) =>
      setUuids(Array.from({ length: Math.min(100, Math.max(1, count)) }, () => crypto.randomUUID()));
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Count (1–100)
            <input
              type="number"
              min={1}
              max={100}
              value={uuidCount}
              onChange={(e) => {
                const v = Math.min(100, Math.max(1, Number(e.target.value) || 1));
                setUuidCount(v);
                refresh(v);
              }}
              className="mt-1.5 w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <button
            type="button"
            onClick={() => refresh()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Generate New UUID v4</span>
          </button>
          <button
            type="button"
            onClick={() => copyOut(uuids.join('\n'))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied All' : 'Copy All'}</span>
          </button>
        </div>
        <textarea
          readOnly
          rows={Math.min(14, uuids.length + 1)}
          value={uuids.join('\n')}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>
    );
  }

  // 2. PASSWORD GENERATOR
  if (mode === 'password') {
    const regen = (overrides?: Partial<{ length: number; upper: boolean; lower: boolean; numbers: boolean; symbols: boolean }>) => {
      const cfg = {
        length: overrides?.length ?? pwLength,
        upper: overrides?.upper ?? pwUpper,
        lower: overrides?.lower ?? pwLower,
        numbers: overrides?.numbers ?? pwNums,
        symbols: overrides?.symbols ?? pwSyms,
      };
      setPassword(generateCryptoPassword(cfg));
    };
    const poolSize = (pwUpper ? 26 : 0) + (pwLower ? 26 : 0) + (pwNums ? 10 : 0) + (pwSyms ? 28 : 0);
    const entropyBits = Math.round(pwLength * Math.log2(Math.max(2, poolSize)));

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
          <code className="break-all font-mono text-lg font-semibold text-slate-950 dark:text-white">
            {password}
          </code>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copyOut(password)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => regen()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Regenerate</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Length: <span className="font-mono font-semibold">{pwLength} characters</span> · Entropy: ~{entropyBits} bits
            <input
              type="range"
              min={8}
              max={64}
              value={pwLength}
              onChange={(e) => {
                const v = Number(e.target.value);
                setPwLength(v);
                regen({ length: v });
              }}
              className="mt-2 w-full accent-blue-600"
            />
          </label>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pwUpper} onChange={(e) => { setPwUpper(e.target.checked); regen({ upper: e.target.checked }); }} className="accent-blue-600" />
              <span>A–Z</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pwLower} onChange={(e) => { setPwLower(e.target.checked); regen({ lower: e.target.checked }); }} className="accent-blue-600" />
              <span>a–z</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pwNums} onChange={(e) => { setPwNums(e.target.checked); regen({ numbers: e.target.checked }); }} className="accent-blue-600" />
              <span>0–9</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pwSyms} onChange={(e) => { setPwSyms(e.target.checked); regen({ symbols: e.target.checked }); }} className="accent-blue-600" />
              <span>Symbols</span>
            </label>
          </div>
        </div>
      </div>
    );
  }

  // 3. COLOUR PICKER & HEX TO RGB
  if (mode === 'colour-picker') {
    const rgb = hexToRgb(hexColor) || { r: 37, g: 99, b: 235 };
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const onWhite = contrastRatio(rgb, { r: 255, g: 255, b: 255 });
    const onBlack = contrastRatio(rgb, { r: 15, g: 23, b: 42 });
    const hexNorm = `#${[rgb.r, rgb.g, rgb.b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
    const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-4">
          <div className="h-36 w-full rounded-xl border border-slate-200 dark:border-slate-800" style={{ backgroundColor: hexNorm }} />
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={hexNorm}
              onChange={(e) => setHexColor(e.target.value)}
              className="h-10 w-16 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
            />
            <input
              type="text"
              value={hexColor}
              onChange={(e) => setHexColor(e.target.value)}
              placeholder="#2563eb"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
        <div className="space-y-3">
          {[
            { label: 'HEX', val: hexNorm.toUpperCase() },
            { label: 'RGB', val: rgbStr },
            { label: 'HSL', val: hslStr },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
              <div>
                <p className="text-[11px] text-slate-500">{row.label}</p>
                <p className="font-mono text-sm font-semibold">{row.val}</p>
              </div>
              <button type="button" onClick={() => copyOut(row.val)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">
                Copy
              </button>
            </div>
          ))}
          <div className="rounded-lg border border-slate-200 p-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            WCAG Contrast vs White: <strong className="font-mono">{onWhite}:1</strong> ({onWhite >= 4.5 ? 'AA Pass' : 'Low'}) · vs Dark Slate:{' '}
            <strong className="font-mono">{onBlack}:1</strong> ({onBlack >= 4.5 ? 'AA Pass' : 'Low'})
          </div>
        </div>
      </div>
    );
  }

  // 4. TIMESTAMP CONVERTER
  if (mode === 'timestamp') {
    const rawNum = Number(epochInput.trim());
    const ms = Number.isFinite(rawNum) ? (Math.abs(rawNum) < 1e12 ? rawNum * 1000 : rawNum) : NaN;
    const dateObj = Number.isFinite(ms) ? new Date(ms) : null;
    const parsedFromIso = new Date(isoInput);

    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold">Unix Timestamp → Human Date</h3>
            <button
              type="button"
              onClick={() => setEpochInput(String(Math.floor(Date.now() / 1000)))}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Use Now
            </button>
          </div>
          <input
            type="text"
            value={epochInput}
            onChange={(e) => setEpochInput(e.target.value)}
            placeholder="Unix seconds or milliseconds"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          {dateObj && !Number.isNaN(dateObj.getTime()) ? (
            <div className="space-y-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
              <p>UTC ISO: <strong>{dateObj.toISOString()}</strong></p>
              <p>Local: <strong>{dateObj.toLocaleString()}</strong></p>
              <p>India (IST): <strong>{dateObj.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</strong></p>
            </div>
          ) : (
            <p className="text-xs text-red-600">Enter a valid numeric Unix timestamp.</p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold">Date / Time → Unix Timestamp</h3>
          <input
            type="datetime-local"
            value={isoInput}
            onChange={(e) => setIsoInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          {!Number.isNaN(parsedFromIso.getTime()) && (
            <div className="space-y-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
              <p>Seconds: <strong>{Math.floor(parsedFromIso.getTime() / 1000)}</strong></p>
              <p>Milliseconds: <strong>{parsedFromIso.getTime()}</strong></p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 5. REGEX TESTER
  if (mode === 'regex') {
    let matches: Array<{ text: string; index: number; groups: string[] }> = [];
    let regexErr: string | null = null;
    try {
      const safeFlags = regexFlags.replace(/[^gimsuy]/g, '');
      const rx = new RegExp(regexPattern, safeFlags.includes('g') ? safeFlags : `${safeFlags}g`);
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = rx.exec(regexSample)) !== null && guard < 200) {
        matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
        if (m[0].length === 0) rx.lastIndex += 1;
        guard += 1;
      }
    } catch (err) {
      regexErr = err instanceof Error ? err.message : 'Invalid regular expression';
    }

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Pattern
            <input
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Flags
            <input
              type="text"
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
        </div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Test String
          <textarea
            rows={5}
            value={regexSample}
            onChange={(e) => setRegexSample(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        {regexErr ? (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{regexErr}</span>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {matches.length} {matches.length === 1 ? 'Match' : 'Matches'} Found
            </p>
            {matches.length > 0 && (
              <ul className="mt-2 space-y-1.5 font-mono text-xs">
                {matches.map((m, i) => (
                  <li key={i} className="rounded border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-slate-400">#{i + 1} (index {m.index}):</span>{' '}
                    <strong className="text-blue-700 dark:text-blue-400">{m.text}</strong>
                    {m.groups.length > 0 && <span className="ml-2 text-slate-500">groups: [{m.groups.join(', ')}]</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }

  // 6. DEFAULT EDITOR MODE: JSON, BASE64, URL, HTML ENTITIES
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'json-format' && (
            <select
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value))}
              aria-label="Indentation"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          )}
          {mode === 'html-entities' && (
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['encode', 'decode'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setHtmlAction(a)}
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    htmlAction === a ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {a === 'encode' ? 'Encode HTML' : 'Decode HTML'}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {transformResult.output && (
            <button
              type="button"
              onClick={() => copyOut(transformResult.output)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Output'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Input
          <textarea
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste or type content here..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Output
          <textarea
            readOnly
            rows={12}
            value={transformResult.output}
            placeholder="Transformed output appears here instantaneously..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100"
          />
        </label>
      </div>

      {transformResult.error ? (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{transformResult.error}</span>
        </div>
      ) : transformResult.meta ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{transformResult.meta}</span>
        </div>
      ) : null}
    </div>
  );
};

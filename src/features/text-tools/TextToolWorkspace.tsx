import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { copyTextToClipboard } from '../../utils/clipboard';

interface TextToolWorkspaceProps {
  mode: string;
}

const LOREM_SENTENCES = [
  'Modern web utilities should be fast, accessible, and respectful of user privacy.',
  'Processing documents directly inside the browser removes unnecessary server transfers.',
  'Clear typography and structured spacing make everyday digital workflows effortless.',
  'Consistent keyboard navigation ensures every visitor can complete tasks smoothly.',
  'Modular software architecture allows teams to add new tools without adding clutter.',
  'Verified calculation constants prevent subtle rounding discrepancies across devices.',
  'Responsive layouts adapt gracefully from compact smartphones to widescreen displays.',
];

export const TextToolWorkspace: React.FC<TextToolWorkspaceProps> = ({ mode }) => {
  const [text, setText] = useState(
    mode === 'markdown'
      ? '# ToolCabin Markdown Preview\n\nWrite **clean Markdown** with live, XSS-sanitized HTML rendering.\n\n- Supports lists and `inline code`\n- Supports [safe links](https://example.com)\n- Zero data leaves your browser\n'
      : ''
  );
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  // Specific options
  const [caseSensitiveDedupe, setCaseSensitiveDedupe] = useState(false);
  const [loremCount, setLoremCount] = useState(3);
  const [loremUnit, setLoremUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');

  useEffect(() => {
    setOutput('');
  }, [mode]);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
    const readingMins = Math.max(0, Math.ceil(words / 220));
    return { words, chars, charsNoSpaces, sentences, paragraphs, readingMins };
  }, [text]);

  const sanitizedMarkdownHtml = useMemo(() => {
    if (mode !== 'markdown') return '';
    const rawHtml = marked.parse(text, { async: false }) as string;
    return DOMPurify.sanitize(rawHtml);
  }, [mode, text]);

  const copyValue = async (val: string) => {
    if (await copyTextToClipboard(val)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  // LOREM IPSUM GENERATOR
  if (mode === 'lorem') {
    const generate = () => {
      if (loremUnit === 'words') {
        const allWords = LOREM_SENTENCES.join(' ').split(/\s+/);
        const res: string[] = [];
        for (let i = 0; i < loremCount; i++) res.push(allWords[i % allWords.length]);
        setOutput(res.join(' '));
      } else if (loremUnit === 'sentences') {
        const res: string[] = [];
        for (let i = 0; i < loremCount; i++) res.push(LOREM_SENTENCES[i % LOREM_SENTENCES.length]);
        setOutput(res.join(' '));
      } else {
        const paras: string[] = [];
        for (let p = 0; p < loremCount; p++) {
          paras.push(
            [0, 1, 2, 3].map((i) => LOREM_SENTENCES[(p * 2 + i) % LOREM_SENTENCES.length]).join(' ')
          );
        }
        setOutput(paras.join('\n\n'));
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block text-xs font-medium">
            Quantity
            <input
              type="number"
              min={1}
              max={100}
              value={loremCount}
              onChange={(e) => setLoremCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
              className="mt-1 w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="block text-xs font-medium">
            Unit
            <select
              value={loremUnit}
              onChange={(e) => setLoremUnit(e.target.value as typeof loremUnit)}
              className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="paragraphs">Paragraphs</option>
              <option value="sentences">Sentences</option>
              <option value="words">Words</option>
            </select>
          </label>
          <button
            type="button"
            onClick={generate}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Generate Placeholder Text
          </button>
          {output && (
            <button
              type="button"
              onClick={() => copyValue(output)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>
        <textarea
          readOnly
          rows={10}
          value={output}
          placeholder="Click Generate Placeholder Text..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed dark:border-slate-800 dark:bg-slate-950"
        />
      </div>
    );
  }

  // MARKDOWN PREVIEWER
  if (mode === 'markdown') {
    return (
      <div className="space-y-4">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => copyValue(sanitizedMarkdownHtml)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied HTML' : 'Copy Sanitized HTML'}</span>
          </button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <textarea
            rows={14}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type Markdown here..."
            className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <div
            className="prose prose-sm max-w-none overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-5 dark:prose-invert dark:border-slate-800 dark:bg-slate-950/60"
            dangerouslySetInnerHTML={{ __html: sanitizedMarkdownHtml }}
          />
        </div>
      </div>
    );
  }

  // TEXT COUNTER + TRANSFORMERS
  const applyTransform = (action: string) => {
    const lines = text.split(/\r?\n/);
    switch (action) {
      case 'upper': setOutput(text.toUpperCase()); break;
      case 'lower': setOutput(text.toLowerCase()); break;
      case 'title':
        setOutput(text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()));
        break;
      case 'sentence':
        setOutput(
          text
            .toLowerCase()
            .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase())
        );
        break;
      case 'camel':
        setOutput(
          text
            .toLowerCase()
            .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr: string) => chr.toUpperCase())
        );
        break;
      case 'snake':
        setOutput(
          text
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '')
        );
        break;
      case 'reverse-chars':
        setOutput(Array.from(text).reverse().join(''));
        break;
      case 'reverse-words':
        setOutput(text.split(/\s+/).reverse().join(' '));
        break;
      case 'reverse-lines':
        setOutput([...lines].reverse().join('\n'));
        break;
      case 'dedupe': {
        const seen = new Set<string>();
        const unique: string[] = [];
        for (const l of lines) {
          const key = caseSensitiveDedupe ? l.trim() : l.trim().toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            unique.push(l);
          }
        }
        setOutput(unique.join('\n'));
        break;
      }
      case 'sort-az': setOutput([...lines].sort((a, b) => a.localeCompare(b)).join('\n')); break;
      case 'sort-za': setOutput([...lines].sort((a, b) => b.localeCompare(a)).join('\n')); break;
      case 'sort-len': setOutput([...lines].sort((a, b) => a.length - b.length).join('\n')); break;
      case 'clean-spaces':
        setOutput(
          text
            .replace(/[ \t]+/g, ' ')
            .replace(/ *\n */g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim()
        );
        break;
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Stats Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Words', val: stats.words },
          { label: 'Characters', val: stats.chars },
          { label: 'No Spaces', val: stats.charsNoSpaces },
          { label: 'Sentences', val: stats.sentences },
          { label: 'Paragraphs', val: stats.paragraphs },
          { label: 'Read Time', val: `${stats.readingMins} min` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {item.val}
            </p>
          </div>
        ))}
      </div>

      {/* Mode-Specific Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {mode === 'case' && (
          <>
            <button type="button" onClick={() => applyTransform('upper')} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">UPPERCASE</button>
            <button type="button" onClick={() => applyTransform('lower')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">lowercase</button>
            <button type="button" onClick={() => applyTransform('title')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">Title Case</button>
            <button type="button" onClick={() => applyTransform('sentence')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">Sentence case</button>
            <button type="button" onClick={() => applyTransform('camel')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">camelCase</button>
            <button type="button" onClick={() => applyTransform('snake')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">snake_case</button>
          </>
        )}
        {mode === 'reverse' && (
          <>
            <button type="button" onClick={() => applyTransform('reverse-chars')} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">Reverse Characters</button>
            <button type="button" onClick={() => applyTransform('reverse-words')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">Reverse Words</button>
            <button type="button" onClick={() => applyTransform('reverse-lines')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">Reverse Lines</button>
          </>
        )}
        {mode === 'dedupe' && (
          <>
            <button type="button" onClick={() => applyTransform('dedupe')} className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">Remove Duplicate Lines</button>
            <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <input type="checkbox" checked={caseSensitiveDedupe} onChange={(e) => setCaseSensitiveDedupe(e.target.checked)} className="accent-blue-600" />
              <span>Case sensitive</span>
            </label>
          </>
        )}
        {mode === 'sort' && (
          <>
            <button type="button" onClick={() => applyTransform('sort-az')} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">Sort A → Z</button>
            <button type="button" onClick={() => applyTransform('sort-za')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">Sort Z → A</button>
            <button type="button" onClick={() => applyTransform('sort-len')} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">Sort by Length</button>
          </>
        )}
        {mode === 'spaces' && (
          <button type="button" onClick={() => applyTransform('clean-spaces')} className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">Clean Extra Spaces &amp; Blank Lines</button>
        )}

        <button
          type="button"
          onClick={() => { setText(''); setOutput(''); }}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className={mode === 'counter' ? '' : 'grid gap-4 lg:grid-cols-2'}>
        <textarea
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {mode !== 'counter' && (
          <div className="space-y-2">
            <textarea
              readOnly
              rows={10}
              value={output}
              placeholder="Result will appear here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100"
            />
            {output && (
              <button
                type="button"
                onClick={() => copyValue(output)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied Result' : 'Copy Result'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

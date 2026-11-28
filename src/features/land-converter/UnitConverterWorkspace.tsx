import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  STANDARD_UNIT_CATEGORIES,
  convertStandardUnit,
  formatUnitNumber,
  type StandardUnitCategoryId,
} from './unitEngine';

interface UnitConverterWorkspaceProps {
  category: StandardUnitCategoryId;
}

export const UnitConverterWorkspace: React.FC<UnitConverterWorkspaceProps> = ({ category }) => {
  const spec = STANDARD_UNIT_CATEGORIES[category] || STANDARD_UNIT_CATEGORIES.length;
  const [inputVal, setInputVal] = useState('1');
  const [fromUnit, setFromUnit] = useState(spec.units[0].id);
  const [toUnit, setToUnit] = useState(spec.units[1]?.id || spec.units[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const nextSpec = STANDARD_UNIT_CATEGORIES[category] || STANDARD_UNIT_CATEGORIES.length;
    setFromUnit(nextSpec.units[0].id);
    setToUnit(nextSpec.units[1]?.id || nextSpec.units[0].id);
    setInputVal('1');
  }, [category]);

  const numericVal = Number(inputVal);
  const safeVal = Number.isFinite(numericVal) ? numericVal : 0;

  const converted = useMemo(
    () => convertStandardUnit(spec.id, safeVal, fromUnit, toUnit),
    [spec.id, safeVal, fromUnit, toUnit]
  );

  const allRows = useMemo(
    () =>
      spec.units.map((u) => ({
        unit: u,
        formatted: formatUnitNumber(convertStandardUnit(spec.id, safeVal, fromUnit, u.id)),
      })),
    [spec, safeVal, fromUnit]
  );

  const copyText = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const toObj = spec.units.find((u) => u.id === toUnit);

  return (
    <div className="space-y-6">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto_1fr]">
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Value
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          From
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {spec.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            setFromUnit(toUnit);
            setToUnit(fromUnit);
          }}
          aria-label="Swap units"
          className="inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowRightLeft className="h-4 w-4" />
        </button>

        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          To
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {spec.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
        <div>
          <p className="text-xs text-slate-600 dark:text-slate-400">Converted Result</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-800 sm:text-3xl dark:text-blue-200">
            {formatUnitNumber(converted)} {toObj?.symbol}
          </p>
        </div>
        <button
          type="button"
          onClick={() => copyText('main', `${formatUnitNumber(converted)} ${toObj?.symbol || ''}`)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          {copiedId === 'main' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedId === 'main' ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {allRows.map(({ unit, formatted }) => (
          <div
            key={unit.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="min-w-0">
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{unit.label}</p>
              <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formatted} <span className="text-xs font-normal text-slate-500">{unit.symbol}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(unit.id, `${formatted} ${unit.symbol}`)}
              aria-label={`Copy ${unit.label}`}
              className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              {copiedId === unit.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

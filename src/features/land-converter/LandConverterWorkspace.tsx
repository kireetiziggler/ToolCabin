import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRightLeft, Check, Copy, MapPin } from 'lucide-react';
import {
  LAND_LEGAL_DISCLAIMER,
  LAND_REGION_PRESETS,
  getLandUnits,
  type AnkanamConvention,
  type LandRegionId,
} from '../../config/landUnitsConfig';
import { convertLandArea, convertLandAreaToAll, formatUnitNumber } from './unitEngine';
import { copyTextToClipboard } from '../../utils/clipboard';

export const LandConverterWorkspace: React.FC = () => {
  const [regionId, setRegionId] = useState<LandRegionId>('tirupati-rayalaseema');
  const [ankanamOption, setAnkanamOption] = useState<AnkanamConvention>(36);
  const [customAnkanamSqFt, setCustomAnkanamSqFt] = useState<number>(36);
  const [customBighaSqFt, setCustomBighaSqFt] = useState<number>(27_225);

  const [inputValue, setInputValue] = useState<string>('10');
  const [fromUnit, setFromUnit] = useState<string>('ankanam');
  const [toUnit, setToUnit] = useState<string>('sq_ft');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeAnkanamSqFt =
    ankanamOption === 'custom'
      ? Math.max(1, customAnkanamSqFt || 36)
      : ankanamOption;

  const regionPreset = LAND_REGION_PRESETS[regionId];
  const allUnits = useMemo(
    () => getLandUnits(activeAnkanamSqFt, customBighaSqFt),
    [activeAnkanamSqFt, customBighaSqFt]
  );

  const numericValue = Number(inputValue);
  const safeVal = Number.isFinite(numericValue) ? numericValue : 0;

  const directResult = useMemo(
    () => convertLandArea(safeVal, fromUnit, toUnit, activeAnkanamSqFt, customBighaSqFt),
    [safeVal, fromUnit, toUnit, activeAnkanamSqFt, customBighaSqFt]
  );

  const allConversions = useMemo(
    () => convertLandAreaToAll(safeVal, fromUnit, activeAnkanamSqFt, customBighaSqFt),
    [safeVal, fromUnit, activeAnkanamSqFt, customBighaSqFt]
  );

  const handleSelectRegion = (nextRegion: LandRegionId) => {
    setRegionId(nextRegion);
    const preset = LAND_REGION_PRESETS[nextRegion];
    if (nextRegion === 'custom') {
      setAnkanamOption('custom');
    } else if (preset.defaultAnkanamSqFt === 36 || preset.defaultAnkanamSqFt === 72) {
      setAnkanamOption(preset.defaultAnkanamSqFt);
      setCustomAnkanamSqFt(preset.defaultAnkanamSqFt);
    }
    if (nextRegion === 'telangana') {
      setFromUnit('sq_yd');
      setToUnit('sq_ft');
    } else if (nextRegion === 'tirupati-rayalaseema') {
      setFromUnit('ankanam');
      setToUnit('sq_ft');
    } else if (nextRegion === 'other-andhra-pradesh') {
      setFromUnit('cent');
      setToUnit('sq_ft');
    }
  };

  const copyResult = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const fromUnitObj = allUnits.find((u) => u.id === fromUnit);
  const toUnitObj = allUnits.find((u) => u.id === toUnit);

  return (
    <div className="space-y-6">
      {/* Regional Preset Selector */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span>Select Regional Land Measurement Preset</span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(LAND_REGION_PRESETS) as LandRegionId[]).map((id) => {
            const preset = LAND_REGION_PRESETS[id];
            const active = regionId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectRegion(id)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {preset.name}
                </p>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {regionPreset.regionalNote}
        </p>
      </div>

      {/* Explicit Selectable Ankanam Convention */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Ankanam Local Convention (Explicitly Required)
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Active factor used in calculations:{' '}
              <strong className="font-mono text-blue-700 dark:text-blue-400">
                1 Ankanam = {activeAnkanamSqFt} sq ft
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {([36, 72, 'custom'] as const).map((opt) => (
              <button
                key={String(opt)}
                type="button"
                onClick={() => setAnkanamOption(opt)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  ankanamOption === opt
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {opt === 'custom' ? 'Custom sq ft' : `${opt} sq ft`}
              </button>
            ))}
          </div>
        </div>

        {(ankanamOption === 'custom' || regionId === 'custom') && (
          <div className="mt-3 grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2 dark:border-slate-800">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Custom 1 Ankanam (in sq ft)
              <input
                type="number"
                min={1}
                step={0.5}
                value={customAnkanamSqFt}
                onChange={(e) => setCustomAnkanamSqFt(Math.max(1, Number(e.target.value) || 36))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Custom 1 Bigha (in sq ft)
              <input
                type="number"
                min={1}
                step={100}
                value={customBighaSqFt}
                onChange={(e) => setCustomBighaSqFt(Math.max(1, Number(e.target.value) || 27_225))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
          </div>
        )}
      </div>

      {/* Main Pair Converter */}
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto_1fr]">
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Area Value
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter area"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          From Unit
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {allUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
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
          className="inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowRightLeft className="h-4 w-4" />
        </button>

        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          To Unit
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {allUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Primary Result Box */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 sm:flex-row sm:items-center dark:border-blue-900/60 dark:bg-blue-950/30">
        <div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {formatUnitNumber(safeVal)} {fromUnitObj?.label} equals
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-800 sm:text-3xl dark:text-blue-200">
            {formatUnitNumber(directResult)} {toUnitObj?.symbol}
          </p>
          {(fromUnit === 'ankanam' || toUnit === 'ankanam') && (
            <p className="mt-1.5 text-xs font-medium text-blue-700 dark:text-blue-300">
              Calculated using 1 Ankanam = {activeAnkanamSqFt} sq ft ({regionPreset.name})
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => copyResult('primary', `${formatUnitNumber(directResult)} ${toUnitObj?.symbol || ''}`)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:self-center"
        >
          {copiedId === 'primary' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedId === 'primary' ? 'Copied' : 'Copy Result'}</span>
        </button>
      </div>

      {/* Complete Instant Conversion Grid */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
          All Equivalent Land Measurements
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {allConversions.map(({ unit, formatted }) => (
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
                onClick={() => copyResult(unit.id, `${formatted} ${unit.symbol}`)}
                aria-label={`Copy ${unit.label}`}
                className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                {copiedId === unit.id ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Legal Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>{LAND_LEGAL_DISCLAIMER}</p>
      </div>
    </div>
  );
};

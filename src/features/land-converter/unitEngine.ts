import { getLandUnits, type LandUnitDefinition } from '../../config/landUnitsConfig';

export interface LandConversionRow {
  unit: LandUnitDefinition;
  value: number;
  formatted: string;
}

export function formatUnitNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  if (abs >= 1) {
    return value.toLocaleString('en-IN', { maximumFractionDigits: 4 });
  }
  if (abs >= 0.0001) {
    return value.toFixed(6).replace(/\.?0+$/, '');
  }
  return value.toExponential(4);
}

export function convertLandArea(
  value: number,
  fromUnitId: string,
  toUnitId: string,
  ankanamSqFt: number,
  bighaSqFt = 27_225
): number {
  const units = getLandUnits(ankanamSqFt, bighaSqFt);
  const fromUnit = units.find((u) => u.id === fromUnitId);
  const toUnit = units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit || !Number.isFinite(value)) return 0;

  const valueInSqFt = value * fromUnit.sqFtFactor;
  return valueInSqFt / toUnit.sqFtFactor;
}

export function convertLandAreaToAll(
  value: number,
  fromUnitId: string,
  ankanamSqFt: number,
  bighaSqFt = 27_225
): LandConversionRow[] {
  const units = getLandUnits(ankanamSqFt, bighaSqFt);
  const fromUnit = units.find((u) => u.id === fromUnitId) || units[0];
  const valueInSqFt = (Number.isFinite(value) ? value : 0) * fromUnit.sqFtFactor;

  return units.map((unit) => {
    const converted = valueInSqFt / unit.sqFtFactor;
    return {
      unit,
      value: converted,
      formatted: formatUnitNumber(converted),
    };
  });
}

export type StandardUnitCategoryId =
  | 'length'
  | 'distance'
  | 'weight'
  | 'temperature'
  | 'area'
  | 'volume'
  | 'speed'
  | 'time'
  | 'data-storage'
  | 'pressure';

export interface LinearUnit {
  id: string;
  label: string;
  symbol: string;
  toBaseFactor: number; // multiplier to convert to category base unit
}

export interface UnitCategorySpec {
  id: StandardUnitCategoryId;
  name: string;
  baseUnitName: string;
  units: LinearUnit[];
}

export const STANDARD_UNIT_CATEGORIES: Record<StandardUnitCategoryId, UnitCategorySpec> = {
  length: {
    id: 'length',
    name: 'Length',
    baseUnitName: 'Metre',
    units: [
      { id: 'mm', label: 'Millimetre', symbol: 'mm', toBaseFactor: 0.001 },
      { id: 'cm', label: 'Centimetre', symbol: 'cm', toBaseFactor: 0.01 },
      { id: 'm', label: 'Metre', symbol: 'm', toBaseFactor: 1 },
      { id: 'km', label: 'Kilometre', symbol: 'km', toBaseFactor: 1000 },
      { id: 'in', label: 'Inch', symbol: 'in', toBaseFactor: 0.0254 },
      { id: 'ft', label: 'Foot', symbol: 'ft', toBaseFactor: 0.3048 },
      { id: 'yd', label: 'Yard', symbol: 'yd', toBaseFactor: 0.9144 },
      { id: 'mi', label: 'Mile', symbol: 'mi', toBaseFactor: 1609.344 },
      { id: 'nmi', label: 'Nautical Mile', symbol: 'nmi', toBaseFactor: 1852 },
    ],
  },
  distance: {
    id: 'distance',
    name: 'Distance',
    baseUnitName: 'Kilometre',
    units: [
      { id: 'm', label: 'Metre', symbol: 'm', toBaseFactor: 0.001 },
      { id: 'km', label: 'Kilometre', symbol: 'km', toBaseFactor: 1 },
      { id: 'mi', label: 'Statute Mile', symbol: 'mi', toBaseFactor: 1.609344 },
      { id: 'nmi', label: 'Nautical Mile', symbol: 'nmi', toBaseFactor: 1.852 },
      { id: 'ft', label: 'Foot', symbol: 'ft', toBaseFactor: 0.0003048 },
      { id: 'yd', label: 'Yard', symbol: 'yd', toBaseFactor: 0.0009144 },
    ],
  },
  weight: {
    id: 'weight',
    name: 'Weight & Mass',
    baseUnitName: 'Kilogram',
    units: [
      { id: 'mg', label: 'Milligram', symbol: 'mg', toBaseFactor: 0.000001 },
      { id: 'g', label: 'Gram', symbol: 'g', toBaseFactor: 0.001 },
      { id: 'kg', label: 'Kilogram', symbol: 'kg', toBaseFactor: 1 },
      { id: 't', label: 'Metric Tonne', symbol: 't', toBaseFactor: 1000 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', toBaseFactor: 0.028349523125 },
      { id: 'lb', label: 'Pound', symbol: 'lb', toBaseFactor: 0.45359237 },
      { id: 'st', label: 'Stone', symbol: 'st', toBaseFactor: 6.35029318 },
      { id: 'qtl', label: 'Quintal (India)', symbol: 'qtl', toBaseFactor: 100 },
    ],
  },
  temperature: {
    id: 'temperature',
    name: 'Temperature',
    baseUnitName: 'Celsius',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBaseFactor: 1 },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBaseFactor: 1 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBaseFactor: 1 },
    ],
  },
  area: {
    id: 'area',
    name: 'Area',
    baseUnitName: 'Square Metre',
    units: [
      { id: 'sq_mm', label: 'Square Millimetre', symbol: 'mm²', toBaseFactor: 0.000001 },
      { id: 'sq_cm', label: 'Square Centimetre', symbol: 'cm²', toBaseFactor: 0.0001 },
      { id: 'sq_m', label: 'Square Metre', symbol: 'm²', toBaseFactor: 1 },
      { id: 'sq_km', label: 'Square Kilometre', symbol: 'km²', toBaseFactor: 1_000_000 },
      { id: 'sq_ft', label: 'Square Foot', symbol: 'ft²', toBaseFactor: 0.09290304 },
      { id: 'sq_yd', label: 'Square Yard', symbol: 'yd²', toBaseFactor: 0.83612736 },
      { id: 'acre', label: 'Acre', symbol: 'ac', toBaseFactor: 4046.8564224 },
      { id: 'ha', label: 'Hectare', symbol: 'ha', toBaseFactor: 10_000 },
    ],
  },
  volume: {
    id: 'volume',
    name: 'Volume',
    baseUnitName: 'Litre',
    units: [
      { id: 'ml', label: 'Millilitre', symbol: 'mL', toBaseFactor: 0.001 },
      { id: 'l', label: 'Litre', symbol: 'L', toBaseFactor: 1 },
      { id: 'm3', label: 'Cubic Metre', symbol: 'm³', toBaseFactor: 1000 },
      { id: 'ft3', label: 'Cubic Foot', symbol: 'ft³', toBaseFactor: 28.316846592 },
      { id: 'gal_us', label: 'US Gallon', symbol: 'gal (US)', toBaseFactor: 3.785411784 },
      { id: 'gal_uk', label: 'Imperial Gallon', symbol: 'gal (UK)', toBaseFactor: 4.54609 },
      { id: 'cup', label: 'Metric Cup (250 mL)', symbol: 'cup', toBaseFactor: 0.25 },
      { id: 'fl_oz', label: 'US Fluid Ounce', symbol: 'fl oz', toBaseFactor: 0.0295735295625 },
    ],
  },
  speed: {
    id: 'speed',
    name: 'Speed',
    baseUnitName: 'Metres per second',
    units: [
      { id: 'mps', label: 'Metres / Second', symbol: 'm/s', toBaseFactor: 1 },
      { id: 'kph', label: 'Kilometres / Hour', symbol: 'km/h', toBaseFactor: 1 / 3.6 },
      { id: 'mph', label: 'Miles / Hour', symbol: 'mph', toBaseFactor: 0.44704 },
      { id: 'knot', label: 'Knot', symbol: 'kn', toBaseFactor: 1852 / 3600 },
      { id: 'fps', label: 'Feet / Second', symbol: 'ft/s', toBaseFactor: 0.3048 },
    ],
  },
  time: {
    id: 'time',
    name: 'Time',
    baseUnitName: 'Second',
    units: [
      { id: 'ms', label: 'Millisecond', symbol: 'ms', toBaseFactor: 0.001 },
      { id: 's', label: 'Second', symbol: 's', toBaseFactor: 1 },
      { id: 'min', label: 'Minute', symbol: 'min', toBaseFactor: 60 },
      { id: 'hr', label: 'Hour', symbol: 'hr', toBaseFactor: 3600 },
      { id: 'day', label: 'Day', symbol: 'd', toBaseFactor: 86400 },
      { id: 'wk', label: 'Week', symbol: 'wk', toBaseFactor: 604800 },
      { id: 'mo', label: 'Month (30.4375 d avg)', symbol: 'mo', toBaseFactor: 2_629_800 },
      { id: 'yr', label: 'Year (365.25 d avg)', symbol: 'yr', toBaseFactor: 31_557_600 },
    ],
  },
  'data-storage': {
    id: 'data-storage',
    name: 'Data Storage (Binary IEC / Decimal)',
    baseUnitName: 'Byte',
    units: [
      { id: 'bit', label: 'Bit', symbol: 'b', toBaseFactor: 0.125 },
      { id: 'B', label: 'Byte', symbol: 'B', toBaseFactor: 1 },
      { id: 'KB', label: 'Kilobyte (1,024 B)', symbol: 'KB', toBaseFactor: 1024 },
      { id: 'MB', label: 'Megabyte (1,024 KB)', symbol: 'MB', toBaseFactor: 1024 ** 2 },
      { id: 'GB', label: 'Gigabyte (1,024 MB)', symbol: 'GB', toBaseFactor: 1024 ** 3 },
      { id: 'TB', label: 'Terabyte (1,024 GB)', symbol: 'TB', toBaseFactor: 1024 ** 4 },
      { id: 'PB', label: 'Petabyte (1,024 TB)', symbol: 'PB', toBaseFactor: 1024 ** 5 },
    ],
  },
  pressure: {
    id: 'pressure',
    name: 'Pressure',
    baseUnitName: 'Pascal',
    units: [
      { id: 'pa', label: 'Pascal', symbol: 'Pa', toBaseFactor: 1 },
      { id: 'kpa', label: 'Kilopascal', symbol: 'kPa', toBaseFactor: 1000 },
      { id: 'bar', label: 'Bar', symbol: 'bar', toBaseFactor: 100_000 },
      { id: 'atm', label: 'Standard Atmosphere', symbol: 'atm', toBaseFactor: 101_325 },
      { id: 'psi', label: 'Pounds per sq inch', symbol: 'psi', toBaseFactor: 6894.757293168 },
      { id: 'mmhg', label: 'Millimetre of Mercury', symbol: 'mmHg', toBaseFactor: 133.322387415 },
    ],
  },
};

export function convertStandardUnit(
  category: StandardUnitCategoryId,
  value: number,
  fromUnitId: string,
  toUnitId: string
): number {
  if (!Number.isFinite(value)) return 0;
  if (fromUnitId === toUnitId) return value;

  if (category === 'temperature') {
    let celsius = value;
    if (fromUnitId === 'f') celsius = ((value - 32) * 5) / 9;
    else if (fromUnitId === 'k') celsius = value - 273.15;

    if (toUnitId === 'f') return (celsius * 9) / 5 + 32;
    if (toUnitId === 'k') return celsius + 273.15;
    return celsius;
  }

  const spec = STANDARD_UNIT_CATEGORIES[category];
  const fromUnit = spec.units.find((u) => u.id === fromUnitId);
  const toUnit = spec.units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) return 0;

  return (value * fromUnit.toBaseFactor) / toUnit.toBaseFactor;
}

export type LandRegionId =
  | 'tirupati-rayalaseema'
  | 'other-andhra-pradesh'
  | 'telangana'
  | 'north-india-bigha'
  | 'custom';

export type AnkanamConvention = 36 | 72 | 'custom';

export interface LandRegionPreset {
  id: LandRegionId;
  name: string;
  subtitle: string;
  defaultAnkanamSqFt: number;
  defaultBighaSqFt: number;
  featuredUnits: string[];
  regionalNote: string;
}

export interface LandUnitDefinition {
  id: string;
  label: string;
  symbol: string;
  /** Exact area in square feet for fixed units; dynamic for regional units like ankanam or bigha */
  sqFtFactor: number;
  isRegional?: boolean;
  regionHint?: string;
}

/**
 * Exact standard conversion constants:
 * - 1 Acre = 43,560 sq ft
 * - 1 Acre = 100 Cents -> 1 Cent = 435.6 sq ft
 * - 1 Square Yard (Gajam) = 9 sq ft
 * - 1 Gunta = 1,089 sq ft (121 sq yd; 40 Guntas = 1 Acre)
 * - 1 Hectare = 10,000 sq m; 1 sq m = 1 / (0.3048^2) sq ft = 10.763910416709722 sq ft
 *   -> 1 Hectare = 107,639.10416709722 sq ft
 */
export const SQ_FT_PER_SQ_METRE = 1 / (0.3048 * 0.3048); // 10.763910416709722

export const LAND_REGION_PRESETS: Record<LandRegionId, LandRegionPreset> = {
  'tirupati-rayalaseema': {
    id: 'tirupati-rayalaseema',
    name: 'Tirupati / Rayalaseema (AP)',
    subtitle: 'Chittoor, Tirupati, Kadapa, Nellore & Rayalaseema conventions',
    defaultAnkanamSqFt: 36,
    defaultBighaSqFt: 27_225,
    featuredUnits: ['ankanam', 'sq_ft', 'sq_yd', 'cent', 'acre', 'gunta', 'sq_m', 'hectare'],
    regionalNote:
      'In Tirupati, Chittoor, and parts of Nellore/Rayalaseema, 1 Ankanam is commonly measured as 36 sq ft (6 ft × 6 ft) in urban layouts, while 72 sq ft is used in other pockets of Andhra Pradesh. Select the exact local convention used in your sale deed or survey record.',
  },
  'other-andhra-pradesh': {
    id: 'other-andhra-pradesh',
    name: 'Other Andhra Pradesh Regions',
    subtitle: 'Coastal AP, Guntur, Krishna, Visakhapatnam & Godavari districts',
    defaultAnkanamSqFt: 72,
    defaultBighaSqFt: 27_225,
    featuredUnits: ['cent', 'sq_yd', 'sq_ft', 'acre', 'ankanam', 'gunta', 'sq_m', 'hectare'],
    regionalNote:
      'Across Coastal Andhra Pradesh, Cents and Square Yards (Gajalu) are standard for residential plots, while Ankanam may follow either 72 sq ft or 36 sq ft depending on the municipality and historical document.',
  },
  telangana: {
    id: 'telangana',
    name: 'Telangana',
    subtitle: 'Hyderabad, Warangal, Karimnagar & Telangana districts',
    defaultAnkanamSqFt: 72,
    defaultBighaSqFt: 27_225,
    featuredUnits: ['sq_yd', 'sq_ft', 'gunta', 'acre', 'cent', 'sq_m', 'hectare'],
    regionalNote:
      'In Telangana, urban plots are standardly measured in Square Yards (Gajalu = 9 sq ft) and agricultural land in Acres and Guntas (1 Gunta = 1,089 sq ft = 121 sq yd; 40 Guntas = 1 Acre).',
  },
  'north-india-bigha': {
    id: 'north-india-bigha',
    name: 'Other Indian Regional Units',
    subtitle: 'Includes Bigha, Katha, Marla, Kanal, Ground & Biswa',
    defaultAnkanamSqFt: 72,
    defaultBighaSqFt: 27_225,
    featuredUnits: ['sq_ft', 'sq_yd', 'acre', 'hectare', 'bigha', 'katha', 'ground', 'marla', 'kanal'],
    regionalNote:
      'Regional units such as Bigha, Katha, and Biswa vary significantly by state and district. Default values here use common reference standards (e.g., Pucca Bigha = 27,225 sq ft) and can be customized.',
  },
  custom: {
    id: 'custom',
    name: 'Custom Regional Conversion',
    subtitle: 'Define your exact local sq ft factor for Ankanam and Bigha',
    defaultAnkanamSqFt: 36,
    defaultBighaSqFt: 27_225,
    featuredUnits: ['ankanam', 'sq_ft', 'sq_yd', 'cent', 'gunta', 'acre', 'sq_m', 'hectare', 'bigha'],
    regionalNote:
      'Use custom regional factors directly from your official title deed, FMB sketch, or licensed surveyor measurement.',
  },
};

export function getLandUnits(ankanamSqFt: number, bighaSqFt = 27_225): LandUnitDefinition[] {
  const safeAnkanam = Number.isFinite(ankanamSqFt) && ankanamSqFt > 0 ? ankanamSqFt : 36;
  const safeBigha = Number.isFinite(bighaSqFt) && bighaSqFt > 0 ? bighaSqFt : 27_225;

  return [
    { id: 'sq_ft', label: 'Square Feet', symbol: 'sq ft', sqFtFactor: 1 },
    { id: 'sq_yd', label: 'Square Yards (Gajam / Gajalu)', symbol: 'sq yd', sqFtFactor: 9 },
    { id: 'sq_m', label: 'Square Metres', symbol: 'sq m', sqFtFactor: SQ_FT_PER_SQ_METRE },
    { id: 'acre', label: 'Acres', symbol: 'acre', sqFtFactor: 43_560 },
    { id: 'cent', label: 'Cents', symbol: 'cent', sqFtFactor: 435.6 },
    { id: 'gunta', label: 'Guntas', symbol: 'gunta', sqFtFactor: 1_089 },
    { id: 'hectare', label: 'Hectares', symbol: 'ha', sqFtFactor: 10_000 * SQ_FT_PER_SQ_METRE },
    {
      id: 'ankanam',
      label: `Ankanam (${safeAnkanam} sq ft)`,
      symbol: 'ankanam',
      sqFtFactor: safeAnkanam,
      isRegional: true,
      regionHint: `Active convention: 1 Ankanam = ${safeAnkanam} sq ft`,
    },
    {
      id: 'ground',
      label: 'Ground (Tamil Nadu / South India)',
      symbol: 'ground',
      sqFtFactor: 2_400,
      isRegional: true,
      regionHint: '1 Ground = 2,400 sq ft',
    },
    {
      id: 'bigha',
      label: `Bigha (${safeBigha.toLocaleString('en-IN')} sq ft)`,
      symbol: 'bigha',
      sqFtFactor: safeBigha,
      isRegional: true,
      regionHint: `Active convention: 1 Bigha = ${safeBigha} sq ft`,
    },
    {
      id: 'katha',
      label: 'Katha (1,361.25 sq ft)',
      symbol: 'katha',
      sqFtFactor: 1_361.25,
      isRegional: true,
      regionHint: '1 Katha ≈ 1,361.25 sq ft (Bihar/Bengal reference)',
    },
    {
      id: 'marla',
      label: 'Marla (272.25 sq ft)',
      symbol: 'marla',
      sqFtFactor: 272.25,
      isRegional: true,
      regionHint: '1 Marla = 272.25 sq ft (Punjab/Haryana standard)',
    },
    {
      id: 'kanal',
      label: 'Kanal (5,445 sq ft)',
      symbol: 'kanal',
      sqFtFactor: 5_445,
      isRegional: true,
      regionHint: '1 Kanal = 20 Marlas = 5,445 sq ft',
    },
  ];
}

export const LAND_LEGAL_DISCLAIMER =
  'Local land measurement conventions (especially Ankanam, Bigha, and Katha) can differ across mandals, municipalities, and historical sale deeds. Always verify official revenue records, FMB sketches, and registered land documents before any property transaction.';

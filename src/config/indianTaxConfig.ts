export type FinancialYearId = 'FY2025-26' | 'FY2024-25';
export type TaxRegime = 'new' | 'old';

export interface TaxSlab {
  min: number;
  max: number | null;
  rate: number; // decimal, e.g. 0.05 for 5%
}

export interface SurchargeSlab {
  min: number;
  max: number | null;
  rate: number;
}

export interface FinancialYearTaxConfig {
  id: FinancialYearId;
  label: string;
  assessmentYear: string;
  lastVerifiedDate: string;
  sourceReference: string;
  cessRate: number;
  newRegime: {
    standardDeduction: number;
    rebate87ALimit: number;
    rebate87AMaxTax: number;
    marginalRelief87A: boolean;
    slabs: TaxSlab[];
    surchargeSlabs: SurchargeSlab[];
  };
  oldRegime: {
    standardDeduction: number;
    rebate87ALimit: number;
    rebate87AMaxTax: number;
    max80C: number;
    max80DDefault: number;
    max80CCD1B: number;
    slabs: TaxSlab[];
    surchargeSlabs: SurchargeSlab[];
  };
}

export const INDIAN_TAX_CONFIGS: Record<FinancialYearId, FinancialYearTaxConfig> = {
  'FY2025-26': {
    id: 'FY2025-26',
    label: 'FY 2025–26 (AY 2026–27)',
    assessmentYear: 'AY 2026–27',
    lastVerifiedDate: '2026-04-01',
    sourceReference: 'Income-tax Act, 1961 (as amended by Finance Act, 2025 — Section 115BAC)',
    cessRate: 0.04,
    newRegime: {
      standardDeduction: 75_000,
      rebate87ALimit: 1_200_000,
      rebate87AMaxTax: 60_000,
      marginalRelief87A: true,
      slabs: [
        { min: 0, max: 400_000, rate: 0 },
        { min: 400_000, max: 800_000, rate: 0.05 },
        { min: 800_000, max: 1_200_000, rate: 0.1 },
        { min: 1_200_000, max: 1_600_000, rate: 0.15 },
        { min: 1_600_000, max: 2_000_000, rate: 0.2 },
        { min: 2_000_000, max: 2_400_000, rate: 0.25 },
        { min: 2_400_000, max: null, rate: 0.3 },
      ],
      surchargeSlabs: [
        { min: 0, max: 5_000_000, rate: 0 },
        { min: 5_000_000, max: 10_000_000, rate: 0.1 },
        { min: 10_000_000, max: 20_000_000, rate: 0.15 },
        { min: 20_000_000, max: null, rate: 0.25 },
      ],
    },
    oldRegime: {
      standardDeduction: 50_000,
      rebate87ALimit: 500_000,
      rebate87AMaxTax: 12_500,
      max80C: 150_000,
      max80DDefault: 25_000,
      max80CCD1B: 50_000,
      slabs: [
        { min: 0, max: 250_000, rate: 0 },
        { min: 250_000, max: 500_000, rate: 0.05 },
        { min: 500_000, max: 1_000_000, rate: 0.2 },
        { min: 1_000_000, max: null, rate: 0.3 },
      ],
      surchargeSlabs: [
        { min: 0, max: 5_000_000, rate: 0 },
        { min: 5_000_000, max: 10_000_000, rate: 0.1 },
        { min: 10_000_000, max: 20_000_000, rate: 0.15 },
        { min: 20_000_000, max: 50_000_000, rate: 0.25 },
        { min: 50_000_000, max: null, rate: 0.37 },
      ],
    },
  },
  'FY2024-25': {
    id: 'FY2024-25',
    label: 'FY 2024–25 (AY 2025–26)',
    assessmentYear: 'AY 2025–26',
    lastVerifiedDate: '2026-04-01',
    sourceReference: 'Income-tax Act, 1961 (as amended by Finance (No. 2) Act, 2024 — Section 115BAC)',
    cessRate: 0.04,
    newRegime: {
      standardDeduction: 75_000,
      rebate87ALimit: 700_000,
      rebate87AMaxTax: 25_000,
      marginalRelief87A: true,
      slabs: [
        { min: 0, max: 300_000, rate: 0 },
        { min: 300_000, max: 700_000, rate: 0.05 },
        { min: 700_000, max: 1_000_000, rate: 0.1 },
        { min: 1_000_000, max: 1_200_000, rate: 0.15 },
        { min: 1_200_000, max: 1_500_000, rate: 0.2 },
        { min: 1_500_000, max: null, rate: 0.3 },
      ],
      surchargeSlabs: [
        { min: 0, max: 5_000_000, rate: 0 },
        { min: 5_000_000, max: 10_000_000, rate: 0.1 },
        { min: 10_000_000, max: 20_000_000, rate: 0.15 },
        { min: 20_000_000, max: null, rate: 0.25 },
      ],
    },
    oldRegime: {
      standardDeduction: 50_000,
      rebate87ALimit: 500_000,
      rebate87AMaxTax: 12_500,
      max80C: 150_000,
      max80DDefault: 25_000,
      max80CCD1B: 50_000,
      slabs: [
        { min: 0, max: 250_000, rate: 0 },
        { min: 250_000, max: 500_000, rate: 0.05 },
        { min: 500_000, max: 1_000_000, rate: 0.2 },
        { min: 1_000_000, max: null, rate: 0.3 },
      ],
      surchargeSlabs: [
        { min: 0, max: 5_000_000, rate: 0 },
        { min: 5_000_000, max: 10_000_000, rate: 0.1 },
        { min: 10_000_000, max: 20_000_000, rate: 0.15 },
        { min: 20_000_000, max: 50_000_000, rate: 0.25 },
        { min: 50_000_000, max: null, rate: 0.37 },
      ],
    },
  },
};

export interface ProfessionalTaxState {
  id: string;
  name: string;
  annualMax: number;
  computeMonthly: (monthlyGross: number) => number;
  notes: string;
}

export const PROFESSIONAL_TAX_STATES: ProfessionalTaxState[] = [
  {
    id: 'andhra-pradesh',
    name: 'Andhra Pradesh',
    annualMax: 2400,
    computeMonthly: (gross) => (gross <= 15000 ? 0 : gross <= 20000 ? 150 : 200),
    notes: '₹0 up to ₹15,000; ₹150 (₹15,001–₹20,000); ₹200 above ₹20,000/month.',
  },
  {
    id: 'telangana',
    name: 'Telangana',
    annualMax: 2400,
    computeMonthly: (gross) => (gross <= 15000 ? 0 : gross <= 20000 ? 150 : 200),
    notes: '₹0 up to ₹15,000; ₹150 (₹15,001–₹20,000); ₹200 above ₹20,000/month.',
  },
  {
    id: 'karnataka',
    name: 'Karnataka',
    annualMax: 2400,
    computeMonthly: (gross) => (gross < 25000 ? 0 : 200),
    notes: '₹0 below ₹25,000; ₹200/month for ₹25,000 and above.',
  },
  {
    id: 'maharashtra',
    name: 'Maharashtra',
    annualMax: 2500,
    computeMonthly: (gross) => (gross <= 7500 ? 0 : gross <= 10000 ? 175 : 200),
    notes: '₹200/month (₹300 in February) for salaries above ₹10,000/month; statutory annual cap ₹2,500.',
  },
  {
    id: 'tamil-nadu',
    name: 'Tamil Nadu',
    annualMax: 2500,
    computeMonthly: (gross) => (gross <= 12500 ? 0 : 208.33),
    notes: 'Levied half-yearly; approx ₹208/month (₹1,250 half-yearly) for higher salary slabs.',
  },
  {
    id: 'west-bengal',
    name: 'West Bengal',
    annualMax: 2400,
    computeMonthly: (gross) =>
      gross <= 10000 ? 0 : gross <= 15000 ? 110 : gross <= 25000 ? 130 : gross <= 40000 ? 150 : 200,
    notes: 'Slabbed from ₹110 to ₹200/month based on gross monthly salary.',
  },
  {
    id: 'delhi-ncr',
    name: 'Delhi / Haryana / UP (No PT)',
    annualMax: 0,
    computeMonthly: () => 0,
    notes: 'Professional Tax is not levied in Delhi, Haryana, or Uttar Pradesh.',
  },
];

export const TAX_DISCLAIMER =
  'Results are estimates for informational and planning purposes only and do not constitute professional tax, legal, or financial advice. Verify figures with the Income Tax Department of India or a qualified Chartered Accountant before filing.';

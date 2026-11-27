import {
  INDIAN_TAX_CONFIGS,
  PROFESSIONAL_TAX_STATES,
  type FinancialYearId,
  type TaxRegime,
  type TaxSlab,
} from '../../config/indianTaxConfig';

export interface SlabBreakdownRow {
  rangeLabel: string;
  ratePercent: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface IncomeTaxInput {
  financialYear: FinancialYearId;
  regime: TaxRegime;
  grossAnnualIncome: number;
  isSalaried?: boolean;
  deduction80C?: number;
  deduction80D?: number;
  deduction80CCD1B?: number;
  hraExemption?: number;
  otherExemptions?: number;
}

export interface IncomeTaxResult {
  financialYear: FinancialYearId;
  regime: TaxRegime;
  grossAnnualIncome: number;
  standardDeduction: number;
  chapterVIDeductions: number;
  taxableIncome: number;
  slabTax: number;
  rebate87A: number;
  marginalRelief: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveTaxRate: number;
  slabBreakdown: SlabBreakdownRow[];
}

function roundINR(val: number): number {
  return Math.round(Math.max(0, Number.isFinite(val) ? val : 0));
}

function computeSlabTax(taxableIncome: number, slabs: TaxSlab[]): { total: number; rows: SlabBreakdownRow[] } {
  let total = 0;
  const rows: SlabBreakdownRow[] = [];

  for (const slab of slabs) {
    if (taxableIncome <= slab.min) {
      rows.push({
        rangeLabel:
          slab.max === null
            ? `Above ₹${(slab.min / 100_000).toFixed(1)}L`
            : `₹${(slab.min / 100_000).toFixed(1)}L – ₹${(slab.max / 100_000).toFixed(1)}L`,
        ratePercent: slab.rate * 100,
        taxableAmount: 0,
        taxAmount: 0,
      });
      continue;
    }
    const upper = slab.max === null ? taxableIncome : Math.min(taxableIncome, slab.max);
    const amountInSlab = Math.max(0, upper - slab.min);
    const taxInSlab = amountInSlab * slab.rate;
    total += taxInSlab;
    rows.push({
      rangeLabel:
        slab.max === null
          ? `Above ₹${(slab.min / 100_000).toFixed(1)}L`
          : `₹${(slab.min / 100_000).toFixed(1)}L – ₹${(slab.max / 100_000).toFixed(1)}L`,
      ratePercent: slab.rate * 100,
      taxableAmount: Math.round(amountInSlab),
      taxAmount: Math.round(taxInSlab),
    });
  }
  return { total, rows };
}

export function calculateIndianIncomeTax(input: IncomeTaxInput): IncomeTaxResult {
  const config = INDIAN_TAX_CONFIGS[input.financialYear];
  const gross = Math.max(0, Number(input.grossAnnualIncome) || 0);
  const isSalaried = input.isSalaried !== false;

  const regimeCfg = input.regime === 'new' ? config.newRegime : config.oldRegime;
  const standardDeduction = isSalaried ? Math.min(gross, regimeCfg.standardDeduction) : 0;

  let chapterVIDeductions = 0;
  if (input.regime === 'old') {
    const d80c = Math.min(Math.max(0, input.deduction80C || 0), config.oldRegime.max80C);
    const d80d = Math.max(0, input.deduction80D || 0);
    const d80ccd = Math.min(Math.max(0, input.deduction80CCD1B || 0), config.oldRegime.max80CCD1B);
    const hra = Math.max(0, input.hraExemption || 0);
    const other = Math.max(0, input.otherExemptions || 0);
    chapterVIDeductions = d80c + d80d + d80ccd + hra + other;
  }

  const taxableIncome = Math.max(0, gross - standardDeduction - chapterVIDeductions);
  const { total: slabTax, rows: slabBreakdown } = computeSlabTax(taxableIncome, regimeCfg.slabs);

  let rebate87A = 0;
  let marginalRelief = 0;
  let taxAfterRebate = slabTax;

  if (taxableIncome <= regimeCfg.rebate87ALimit) {
    rebate87A = Math.min(slabTax, regimeCfg.rebate87AMaxTax);
    taxAfterRebate = Math.max(0, slabTax - rebate87A);
  } else if (input.regime === 'new' && config.newRegime.marginalRelief87A) {
    // Under Section 87A for New Tax Regime, tax payable cannot exceed income over the rebate threshold
    const excessIncome = taxableIncome - regimeCfg.rebate87ALimit;
    if (slabTax > excessIncome) {
      marginalRelief = slabTax - excessIncome;
      taxAfterRebate = excessIncome;
    }
  }

  // Surcharge
  let surchargeRate = 0;
  for (const s of regimeCfg.surchargeSlabs) {
    if (taxableIncome > s.min && (s.max === null || taxableIncome <= s.max)) {
      surchargeRate = s.rate;
      break;
    }
  }
  const surcharge = taxAfterRebate * surchargeRate;
  const taxBeforeCess = taxAfterRebate + surcharge;
  const cess = taxBeforeCess * config.cessRate;
  const totalTax = roundINR(taxBeforeCess + cess);
  const effectiveTaxRate = gross > 0 ? Number(((totalTax / gross) * 100).toFixed(2)) : 0;

  return {
    financialYear: input.financialYear,
    regime: input.regime,
    grossAnnualIncome: roundINR(gross),
    standardDeduction: roundINR(standardDeduction),
    chapterVIDeductions: roundINR(chapterVIDeductions),
    taxableIncome: roundINR(taxableIncome),
    slabTax: roundINR(slabTax),
    rebate87A: roundINR(rebate87A),
    marginalRelief: roundINR(marginalRelief),
    surcharge: roundINR(surcharge),
    cess: roundINR(cess),
    totalTax,
    effectiveTaxRate,
    slabBreakdown,
  };
}

export interface SalaryCtcInput {
  annualCtc: number;
  variablePayPercent: number; // % of CTC
  basicPercentOfFixed: number; // typically 40% - 50%
  hraPercentOfBasic: number; // typically 40% or 50%
  pfMode: '12-percent-basic' | 'capped-1800' | 'none';
  employerPfIncludedInCtc: boolean;
  includeGratuityInCtc: boolean;
  professionalTaxStateId: string;
  financialYear: FinancialYearId;
  regime: TaxRegime;
  deduction80C?: number;
  deduction80D?: number;
  hraExemption?: number;
  otherDeductions?: number;
}

export interface SalaryCtcResult {
  annualCtc: number;
  fixedAnnualCtc: number;
  variableBonusAnnual: number;
  basicAnnual: number;
  hraAnnual: number;
  specialAllowanceAnnual: number;
  employerPfAnnual: number;
  gratuityAnnual: number;
  grossAnnualSalary: number;
  employeePfAnnual: number;
  professionalTaxAnnual: number;
  incomeTaxResult: IncomeTaxResult;
  totalAnnualDeductions: number;
  annualInHand: number;
  monthlyInHand: number;
  monthlyGross: number;
  monthlyEmployeePf: number;
  monthlyProfessionalTax: number;
  monthlyIncomeTax: number;
}

export function calculateCtcToInHand(input: SalaryCtcInput): SalaryCtcResult {
  const ctc = Math.max(0, input.annualCtc || 0);
  const varPct = Math.min(Math.max(0, input.variablePayPercent || 0), 50);
  const variableBonusAnnual = (ctc * varPct) / 100;
  const fixedAnnualCtc = Math.max(0, ctc - variableBonusAnnual);

  const basicPct = Math.min(Math.max(20, input.basicPercentOfFixed || 40), 70);
  const basicAnnual = (fixedAnnualCtc * basicPct) / 100;
  const hraPct = Math.min(Math.max(0, input.hraPercentOfBasic || 40), 60);
  const hraAnnual = (basicAnnual * hraPct) / 100;

  let pfBaseAnnual = 0;
  if (input.pfMode === '12-percent-basic') {
    pfBaseAnnual = basicAnnual * 0.12;
  } else if (input.pfMode === 'capped-1800') {
    pfBaseAnnual = Math.min(basicAnnual * 0.12, 21_600);
  }

  const employerPfAnnual = pfBaseAnnual;
  const employeePfAnnual = pfBaseAnnual;
  // Exact statutory employer gratuity provisioning = 4.81% of Basic (15/26/12 = 15/312)
  const exactGratuityProvision = input.includeGratuityInCtc ? basicAnnual * (15 / 312) : 0;

  const employerRetiralsInCtc =
    (input.employerPfIncludedInCtc ? employerPfAnnual : 0) + exactGratuityProvision;

  const grossAnnualSalary = Math.max(0, ctc - employerRetiralsInCtc);
  const specialAllowanceAnnual = Math.max(0, grossAnnualSalary - variableBonusAnnual - basicAnnual - hraAnnual);

  const monthlyGross = grossAnnualSalary / 12;
  const ptState =
    PROFESSIONAL_TAX_STATES.find((s) => s.id === input.professionalTaxStateId) ||
    PROFESSIONAL_TAX_STATES[0];
  const monthlyPT = ptState.computeMonthly(monthlyGross);
  const professionalTaxAnnual = Math.min(ptState.annualMax, monthlyPT * 12);

  // Under Old Regime, employee PF counts toward 80C and PT is deductible under Section 16(iii)
  const effective80C =
    input.regime === 'old'
      ? Math.max(input.deduction80C || 0, Math.min(150_000, employeePfAnnual))
      : 0;
  const ptTaxDeduction = input.regime === 'old' ? professionalTaxAnnual : 0;

  const incomeTaxResult = calculateIndianIncomeTax({
    financialYear: input.financialYear,
    regime: input.regime,
    grossAnnualIncome: grossAnnualSalary,
    isSalaried: true,
    deduction80C: effective80C,
    deduction80D: input.deduction80D || 0,
    hraExemption: input.hraExemption || 0,
    otherExemptions: (input.otherDeductions || 0) + ptTaxDeduction,
  });

  const totalAnnualDeductions =
    employeePfAnnual + professionalTaxAnnual + incomeTaxResult.totalTax;
  const annualInHand = Math.max(0, grossAnnualSalary - totalAnnualDeductions);
  const monthlyInHand = annualInHand / 12;

  return {
    annualCtc: roundINR(ctc),
    fixedAnnualCtc: roundINR(fixedAnnualCtc),
    variableBonusAnnual: roundINR(variableBonusAnnual),
    basicAnnual: roundINR(basicAnnual),
    hraAnnual: roundINR(hraAnnual),
    specialAllowanceAnnual: roundINR(specialAllowanceAnnual),
    employerPfAnnual: roundINR(employerPfAnnual),
    gratuityAnnual: roundINR(exactGratuityProvision),
    grossAnnualSalary: roundINR(grossAnnualSalary),
    employeePfAnnual: roundINR(employeePfAnnual),
    professionalTaxAnnual: roundINR(professionalTaxAnnual),
    incomeTaxResult,
    totalAnnualDeductions: roundINR(totalAnnualDeductions),
    annualInHand: roundINR(annualInHand),
    monthlyInHand: roundINR(monthlyInHand),
    monthlyGross: roundINR(monthlyGross),
    monthlyEmployeePf: roundINR(employeePfAnnual / 12),
    monthlyProfessionalTax: roundINR(professionalTaxAnnual / 12),
    monthlyIncomeTax: roundINR(incomeTaxResult.totalTax / 12),
  };
}

export function calculateSalaryHike(currentSalary: number, hikePercent: number) {
  const base = Math.max(0, currentSalary || 0);
  const pct = Number(hikePercent) || 0;
  const hikeAmount = (base * pct) / 100;
  const newSalary = base + hikeAmount;
  return {
    currentSalary: roundINR(base),
    hikePercent: Number(pct.toFixed(2)),
    hikeAmount: roundINR(hikeAmount),
    newSalary: roundINR(newSalary),
    monthlyCurrent: roundINR(base / 12),
    monthlyNew: roundINR(newSalary / 12),
    monthlyIncrease: roundINR(hikeAmount / 12),
  };
}

export function calculatePercentageChange(fromValue: number, toValue: number) {
  const diff = toValue - fromValue;
  const percentChange = fromValue === 0 ? (toValue === 0 ? 0 : Infinity) : (diff / Math.abs(fromValue)) * 100;
  return {
    fromValue,
    toValue,
    difference: Number(diff.toFixed(4)),
    percentChange: Number.isFinite(percentChange) ? Number(percentChange.toFixed(2)) : Infinity,
  };
}

export function calculateHraExemption(input: {
  annualBasicPlusDa: number;
  annualHraReceived: number;
  annualRentPaid: number;
  isMetroCity: boolean;
}) {
  const basic = Math.max(0, input.annualBasicPlusDa || 0);
  const hraReceived = Math.max(0, input.annualHraReceived || 0);
  const rentPaid = Math.max(0, input.annualRentPaid || 0);

  const rule1ActualHra = hraReceived;
  const rule2RentMinus10Pct = Math.max(0, rentPaid - 0.1 * basic);
  const rule3MetroRule = (input.isMetroCity ? 0.5 : 0.4) * basic;

  const exemptHra = Math.min(rule1ActualHra, rule2RentMinus10Pct, rule3MetroRule);
  const taxableHra = Math.max(0, hraReceived - exemptHra);

  return {
    rule1ActualHra: roundINR(rule1ActualHra),
    rule2RentMinus10Pct: roundINR(rule2RentMinus10Pct),
    rule3MetroRule: roundINR(rule3MetroRule),
    exemptHra: roundINR(exemptHra),
    taxableHra: roundINR(taxableHra),
  };
}

export function calculateGratuity(lastDrawnMonthlyBasicPlusDa: number, yearsOfService: number) {
  const salary = Math.max(0, lastDrawnMonthlyBasicPlusDa || 0);
  const years = Math.max(0, yearsOfService || 0);
  // Payment of Gratuity Act, 1972: (15 * Last Drawn Basic+DA * Completed Years) / 26
  const completedYears = years >= 5 ? Math.round(years) : Math.floor(years);
  const eligible = years >= 4.5; // 4 years 240 days threshold often rounded to 5 in practice; flag clearly
  const gratuityAmount = (15 * salary * completedYears) / 26;
  return {
    eligible,
    completedYears,
    gratuityAmount: roundINR(gratuityAmount),
    taxExemptLimit: 2_000_000,
    taxableGratuity: roundINR(Math.max(0, gratuityAmount - 2_000_000)),
  };
}

export function calculatePfCorpus(input: {
  monthlyBasic: number;
  employeePercent: number;
  employerPercent: number;
  years: number;
  annualInterestRate: number; // e.g., 8.25%
  annualSalaryGrowthPercent?: number;
}) {
  const years = Math.max(1, Math.min(45, Math.floor(input.years || 1)));
  const monthlyRate = (Math.max(0, input.annualInterestRate || 8.25) / 100) / 12;
  const growthRate = (Math.max(0, input.annualSalaryGrowthPercent || 0) / 100);

  let balance = 0;
  let totalEmployee = 0;
  let totalEmployer = 0;
  let currentBasic = Math.max(0, input.monthlyBasic || 0);

  for (let y = 0; y < years; y++) {
    for (let m = 0; m < 12; m++) {
      const empContrib = (currentBasic * Math.max(0, input.employeePercent)) / 100;
      const erContrib = (currentBasic * Math.max(0, input.employerPercent)) / 100;
      totalEmployee += empContrib;
      totalEmployer += erContrib;
      balance = (balance + empContrib + erContrib) * (1 + monthlyRate);
    }
    currentBasic = currentBasic * (1 + growthRate);
  }

  const totalContribution = totalEmployee + totalEmployer;
  const totalInterest = Math.max(0, balance - totalContribution);

  return {
    totalEmployeeContribution: roundINR(totalEmployee),
    totalEmployerContribution: roundINR(totalEmployer),
    totalContribution: roundINR(totalContribution),
    totalInterest: roundINR(totalInterest),
    maturityBalance: roundINR(balance),
  };
}

export function calculateGst(amount: number, gstRatePercent: number, mode: 'exclusive' | 'inclusive') {
  const val = Math.max(0, amount || 0);
  const rate = Math.max(0, gstRatePercent || 0);

  if (mode === 'exclusive') {
    const gstAmount = (val * rate) / 100;
    const totalAmount = val + gstAmount;
    return {
      baseAmount: Number(val.toFixed(2)),
      gstAmount: Number(gstAmount.toFixed(2)),
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      igst: Number(gstAmount.toFixed(2)),
      totalAmount: Number(totalAmount.toFixed(2)),
    };
  }

  const baseAmount = val / (1 + rate / 100);
  const gstAmount = val - baseAmount;
  return {
    baseAmount: Number(baseAmount.toFixed(2)),
    gstAmount: Number(gstAmount.toFixed(2)),
    cgst: Number((gstAmount / 2).toFixed(2)),
    sgst: Number((gstAmount / 2).toFixed(2)),
    igst: Number(gstAmount.toFixed(2)),
    totalAmount: Number(val.toFixed(2)),
  };
}

export function calculateSimpleInterest(principal: number, annualRatePercent: number, years: number) {
  const p = Math.max(0, principal || 0);
  const r = Math.max(0, annualRatePercent || 0);
  const t = Math.max(0, years || 0);
  const interest = (p * r * t) / 100;
  return {
    principal: Number(p.toFixed(2)),
    interest: Number(interest.toFixed(2)),
    totalAmount: Number((p + interest).toFixed(2)),
  };
}

export function calculateCompoundInterest(
  principal: number,
  annualRatePercent: number,
  years: number,
  compoundsPerYear = 4
) {
  const p = Math.max(0, principal || 0);
  const r = Math.max(0, annualRatePercent || 0) / 100;
  const t = Math.max(0, years || 0);
  const n = Math.max(1, compoundsPerYear || 1);
  const totalAmount = p * Math.pow(1 + r / n, n * t);
  const interest = totalAmount - p;
  return {
    principal: Number(p.toFixed(2)),
    interest: Number(interest.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
  };
}

export interface EmiResult {
  emi: number;
  principal: number;
  totalInterest: number;
  totalPayment: number;
  tenureMonths: number;
  yearlySchedule: Array<{
    year: number;
    principalPaid: number;
    interestPaid: number;
    remainingBalance: number;
  }>;
}

export function calculateEmi(principal: number, annualRatePercent: number, tenureMonths: number): EmiResult {
  const p = Math.max(0, principal || 0);
  const n = Math.max(1, Math.round(tenureMonths || 1));
  const monthlyRate = Math.max(0, annualRatePercent || 0) / 12 / 100;

  let emi = 0;
  if (monthlyRate === 0) {
    emi = p / n;
  } else {
    const factor = Math.pow(1 + monthlyRate, n);
    emi = (p * monthlyRate * factor) / (factor - 1);
  }

  let balance = p;
  const yearlySchedule: EmiResult['yearlySchedule'] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= n; m++) {
    const interest = balance * monthlyRate;
    const principalPart = Math.min(balance, emi - interest);
    balance = Math.max(0, balance - principalPart);
    yearPrincipal += principalPart;
    yearInterest += interest;

    if (m % 12 === 0 || m === n) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        principalPaid: roundINR(yearPrincipal),
        interestPaid: roundINR(yearInterest),
        remainingBalance: roundINR(balance),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  const totalPayment = emi * n;
  const totalInterest = Math.max(0, totalPayment - p);

  return {
    emi: roundINR(emi),
    principal: roundINR(p),
    totalInterest: roundINR(totalInterest),
    totalPayment: roundINR(totalPayment),
    tenureMonths: n,
    yearlySchedule,
  };
}

export function calculateLoanEligibility(input: {
  monthlyNetIncome: number;
  existingMonthlyEmis: number;
  annualInterestRate: number;
  tenureYears: number;
  foirPercent?: number; // Fixed Obligation to Income Ratio, typically 50%
}) {
  const income = Math.max(0, input.monthlyNetIncome || 0);
  const existing = Math.max(0, input.existingMonthlyEmis || 0);
  const foir = Math.min(Math.max(20, input.foirPercent || 50), 65) / 100;
  const maxAffordableEmi = Math.max(0, income * foir - existing);
  const n = Math.max(1, Math.round((input.tenureYears || 1) * 12));
  const r = Math.max(0, input.annualInterestRate || 0) / 12 / 100;

  let eligibleLoanAmount = 0;
  if (r === 0) {
    eligibleLoanAmount = maxAffordableEmi * n;
  } else {
    const factor = Math.pow(1 + r, n);
    eligibleLoanAmount = (maxAffordableEmi * (factor - 1)) / (r * factor);
  }

  return {
    maxAffordableEmi: roundINR(maxAffordableEmi),
    eligibleLoanAmount: roundINR(eligibleLoanAmount),
    foirPercent: Math.round(foir * 100),
  };
}

export function calculateFd(principal: number, annualRatePercent: number, years: number, compoundingPerYear = 4) {
  return calculateCompoundInterest(principal, annualRatePercent, years, compoundingPerYear);
}

export function calculateRd(monthlyDeposit: number, annualRatePercent: number, months: number) {
  const p = Math.max(0, monthlyDeposit || 0);
  const n = Math.max(1, Math.round(months || 1));
  const r = Math.max(0, annualRatePercent || 0) / 100;
  // Standard Indian bank RD quarterly compounding formula per installment
  let maturity = 0;
  for (let i = 1; i <= n; i++) {
    const remainingMonths = n - i + 1;
    maturity += p * Math.pow(1 + r / 4, (4 * remainingMonths) / 12);
  }
  const totalDeposited = p * n;
  const totalInterest = Math.max(0, maturity - totalDeposited);
  return {
    totalDeposited: roundINR(totalDeposited),
    totalInterest: roundINR(totalInterest),
    maturityAmount: roundINR(maturity),
  };
}

export function calculateSipReturn(monthlyInvestment: number, expectedAnnualReturnPercent: number, years: number) {
  const p = Math.max(0, monthlyInvestment || 0);
  const n = Math.max(1, Math.round((years || 1) * 12));
  const i = Math.max(0, expectedAnnualReturnPercent || 0) / 12 / 100;
  const investedAmount = p * n;
  let futureValue = investedAmount;
  if (i > 0) {
    futureValue = p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  }
  const estimatedReturns = Math.max(0, futureValue - investedAmount);
  return {
    investedAmount: roundINR(investedAmount),
    estimatedReturns: roundINR(estimatedReturns),
    totalValue: roundINR(futureValue),
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

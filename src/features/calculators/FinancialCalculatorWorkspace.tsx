import React, { useMemo, useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import {
  INDIAN_TAX_CONFIGS,
  PROFESSIONAL_TAX_STATES,
  TAX_DISCLAIMER,
  type FinancialYearId,
  type TaxRegime,
} from '../../config/indianTaxConfig';
import {
  calculateCompoundInterest,
  calculateCtcToInHand,
  calculateEmi,
  calculateFd,
  calculateGratuity,
  calculateGst,
  calculateHraExemption,
  calculateIndianIncomeTax,
  calculateLoanEligibility,
  calculatePercentageChange,
  calculatePfCorpus,
  calculateRd,
  calculateSalaryHike,
  calculateSimpleInterest,
  calculateSipReturn,
  formatINR,
} from './financialEngine';

interface FinancialCalculatorWorkspaceProps {
  mode: string;
}

const NumberField: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
}> = ({ label, value, onChange, min = 0, max, step = 1, prefix, suffix }) => (
  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
    {label}
    <div className="relative mt-1.5 flex items-center">
      {prefix && (
        <span className="pointer-events-none absolute left-3 font-mono text-xs text-slate-400">
          {prefix}
        </span>
      )}
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className={`w-full rounded-lg border border-slate-300 bg-white py-2 font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 ${
          prefix ? 'pl-8' : 'px-3'
        } ${suffix ? 'pr-10' : 'pr-3'}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3 font-mono text-xs text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  </label>
);

const MetricBox: React.FC<{ label: string; value: string; highlight?: boolean; sub?: string }> = ({
  label,
  value,
  highlight = false,
  sub,
}) => (
  <div
    className={`rounded-xl border p-4 ${
      highlight
        ? 'border-blue-200 bg-blue-50/70 dark:border-blue-900/60 dark:bg-blue-950/30'
        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60'
    }`}
  >
    <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
    <p
      className={`mt-1 font-mono text-xl font-bold tabular-nums sm:text-2xl ${
        highlight ? 'text-blue-700 dark:text-blue-300' : 'text-slate-900 dark:text-slate-50'
      }`}
    >
      {value}
    </p>
    {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
  </div>
);

export const FinancialCalculatorWorkspace: React.FC<FinancialCalculatorWorkspaceProps> = ({
  mode,
}) => {
  // Tax & Salary state
  const [fy, setFy] = useState<FinancialYearId>('FY2025-26');
  const [regime, setRegime] = useState<TaxRegime>(mode === 'old-tax' ? 'old' : 'new');
  const [annualCtc, setAnnualCtc] = useState(1_200_000);
  const [variablePct, setVariablePct] = useState(10);
  const [basicPct, setBasicPct] = useState(40);
  const [hraPct, setHraPct] = useState(40);
  const [pfMode, setPfMode] = useState<'12-percent-basic' | 'capped-1800' | 'none'>('capped-1800');
  const [employerPfInCtc, setEmployerPfInCtc] = useState(true);
  const [gratuityInCtc, setGratuityInCtc] = useState(false);
  const [ptStateId, setPtStateId] = useState('andhra-pradesh');
  const [d80C, setD80C] = useState(150_000);
  const [d80D, setD80D] = useState(25_000);
  const [d80CCD, setD80CCD] = useState(0);
  const [hraExemptInput, setHraExemptInput] = useState(0);

  // Hike / Percentage
  const [currentSalary, setCurrentSalary] = useState(800_000);
  const [hikePct, setHikePct] = useState(25);
  const [pctFrom, setPctFrom] = useState(500);
  const [pctTo, setPctTo] = useState(650);

  // HRA / Gratuity / PF / PT
  const [hraBasic, setHraBasic] = useState(480_000);
  const [hraReceived, setHraReceived] = useState(192_000);
  const [annualRent, setAnnualRent] = useState(216_000);
  const [isMetro, setIsMetro] = useState(false);
  const [monthlyBasic, setMonthlyBasic] = useState(45_000);
  const [serviceYears, setServiceYears] = useState(6);
  const [pfYears, setPfYears] = useState(15);
  const [pfRate, setPfRate] = useState(8.25);
  const [pfGrowth, setPfGrowth] = useState(6);
  const [monthlyGrossPt, setMonthlyGrossPt] = useState(75_000);

  // GST / Interest / EMI / Loan / FD / RD / SIP
  const [gstAmount, setGstAmount] = useState(10_000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  const [principal, setPrincipal] = useState(
    mode === 'home-loan' ? 5_000_000 : mode === 'car-loan' ? 800_000 : mode === 'personal-loan' ? 300_000 : 1_000_000
  );
  const [interestRate, setInterestRate] = useState(
    mode === 'home-loan' ? 8.5 : mode === 'car-loan' ? 9.2 : mode === 'personal-loan' ? 12.5 : mode === 'fd' ? 7.25 : mode === 'rd' ? 7.0 : mode === 'sip' ? 12 : 9.0
  );
  const [tenureYears, setTenureYears] = useState(
    mode === 'home-loan' ? 20 : mode === 'car-loan' ? 5 : mode === 'personal-loan' ? 3 : 10
  );
  const [compoundingFreq, setCompoundingFreq] = useState(4);
  const [monthlyDeposit, setMonthlyDeposit] = useState(10_000);
  const [monthlyNetIncome, setMonthlyNetIncome] = useState(90_000);
  const [existingEmis, setExistingEmis] = useState(10_000);
  const [foirPct, setFoirPct] = useState(50);

  const [salaryConvertVal, setSalaryConvertVal] = useState(mode === 'monthly-to-annual' ? 85_000 : 1_200_000);

  const taxCfg = INDIAN_TAX_CONFIGS[fy];

  const ctcResult = useMemo(
    () =>
      calculateCtcToInHand({
        annualCtc,
        variablePayPercent: variablePct,
        basicPercentOfFixed: basicPct,
        hraPercentOfBasic: hraPct,
        pfMode,
        employerPfIncludedInCtc: employerPfInCtc,
        includeGratuityInCtc: gratuityInCtc,
        professionalTaxStateId: ptStateId,
        financialYear: fy,
        regime,
        deduction80C: d80C,
        deduction80D: d80D,
        hraExemption: hraExemptInput,
      }),
    [annualCtc, variablePct, basicPct, hraPct, pfMode, employerPfInCtc, gratuityInCtc, ptStateId, fy, regime, d80C, d80D, hraExemptInput]
  );

  const newTaxRes = useMemo(
    () =>
      calculateIndianIncomeTax({
        financialYear: fy,
        regime: 'new',
        grossAnnualIncome: annualCtc,
        isSalaried: true,
      }),
    [fy, annualCtc]
  );

  const oldTaxRes = useMemo(
    () =>
      calculateIndianIncomeTax({
        financialYear: fy,
        regime: 'old',
        grossAnnualIncome: annualCtc,
        isSalaried: true,
        deduction80C: d80C,
        deduction80D: d80D,
        deduction80CCD1B: d80CCD,
        hraExemption: hraExemptInput,
      }),
    [fy, annualCtc, d80C, d80D, d80CCD, hraExemptInput]
  );

  const renderTaxMetadataBanner = () => (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-slate-900 dark:text-slate-100">{taxCfg.label}</span>
        <span aria-hidden="true">·</span>
        <span>Last verified: {taxCfg.lastVerifiedDate}</span>
        <span aria-hidden="true">·</span>
        <span>{taxCfg.sourceReference}</span>
      </div>
      <p className="mt-1.5">{TAX_DISCLAIMER}</p>
    </div>
  );

  // 1. CTC TO IN-HAND & SALARY BREAKDOWN
  if (mode === 'ctc-to-inhand' || mode === 'salary-breakdown') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(INDIAN_TAX_CONFIGS) as FinancialYearId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setFy(id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  fy === id
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {INDIAN_TAX_CONFIGS[id].label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['new', 'old'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegime(r)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  regime === r
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {r === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Annual CTC (₹)" value={annualCtc} onChange={setAnnualCtc} step={50_000} prefix="₹" />
          <NumberField label="Variable / Bonus (% of CTC)" value={variablePct} onChange={setVariablePct} max={50} suffix="%" />
          <NumberField label="Basic Salary (% of Fixed)" value={basicPct} onChange={setBasicPct} min={20} max={70} suffix="%" />
          <NumberField label="HRA (% of Basic)" value={hraPct} onChange={setHraPct} max={60} suffix="%" />

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            EPF Contribution Option
            <select
              value={pfMode}
              onChange={(e) => setPfMode(e.target.value as typeof pfMode)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="capped-1800">Statutory Cap (₹1,800/month)</option>
              <option value="12-percent-basic">12% of Basic Salary</option>
              <option value="none">No EPF</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            State (Professional Tax)
            <select
              value={ptStateId}
              onChange={(e) => setPtStateId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {PROFESSIONAL_TAX_STATES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={employerPfInCtc} onChange={(e) => setEmployerPfInCtc(e.target.checked)} className="accent-blue-600" />
            <span>Employer PF included in CTC</span>
          </label>
          <label className="flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={gratuityInCtc} onChange={(e) => setGratuityInCtc(e.target.checked)} className="accent-blue-600" />
            <span>Gratuity (4.81% Basic) in CTC</span>
          </label>
        </div>

        {regime === 'old' && (
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/50">
            <NumberField label="Section 80C (max ₹1.5L)" value={d80C} onChange={setD80C} max={150_000} prefix="₹" />
            <NumberField label="Section 80D Health Insurance" value={d80D} onChange={setD80D} max={100_000} prefix="₹" />
            <NumberField label="HRA Tax Exemption (Annual)" value={hraExemptInput} onChange={setHraExemptInput} prefix="₹" />
          </div>
        )}

        {/* Headline KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricBox
            label="Estimated Monthly In-Hand"
            value={formatINR(ctcResult.monthlyInHand)}
            highlight
            sub="Average across 12 months (incl. bonus)"
          />
          <MetricBox
            label="Estimated Annual In-Hand"
            value={formatINR(ctcResult.annualInHand)}
            sub={`Gross Salary: ${formatINR(ctcResult.grossAnnualSalary)}`}
          />
          <MetricBox
            label="Estimated Income Tax (Annual)"
            value={formatINR(ctcResult.incomeTaxResult.totalTax)}
            sub={`Effective rate: ${ctcResult.incomeTaxResult.effectiveTaxRate}% · Cess incl.`}
          />
          <MetricBox
            label="Total Deductions (Annual)"
            value={formatINR(ctcResult.totalAnnualDeductions)}
            sub={`EPF + PT + Income Tax`}
          />
        </div>

        {/* Component Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Salary Component</th>
                <th className="px-4 py-3 text-right">Monthly (₹)</th>
                <th className="px-4 py-3 text-right">Annual (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums dark:divide-slate-800">
              <tr>
                <td className="px-4 py-2.5 font-sans font-medium text-slate-900 dark:text-slate-100">Basic Salary</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.basicAnnual / 12)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.basicAnnual)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans text-slate-700 dark:text-slate-300">House Rent Allowance (HRA)</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.hraAnnual / 12)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.hraAnnual)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans text-slate-700 dark:text-slate-300">Special / Flexible Allowance</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.specialAllowanceAnnual / 12)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.specialAllowanceAnnual)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans text-slate-700 dark:text-slate-300">Variable Pay / Performance Bonus</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.variableBonusAnnual / 12)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.variableBonusAnnual)}</td>
              </tr>
              <tr className="bg-slate-50/70 font-semibold dark:bg-slate-950/60">
                <td className="px-4 py-2.5 font-sans text-slate-900 dark:text-white">Gross Salary</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.monthlyGross)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(ctcResult.grossAnnualSalary)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans text-slate-600 dark:text-slate-400">Less: Employee EPF</td>
                <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">-{formatINR(ctcResult.monthlyEmployeePf)}</td>
                <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">-{formatINR(ctcResult.employeePfAnnual)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans text-slate-600 dark:text-slate-400">Less: Professional Tax</td>
                <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">-{formatINR(ctcResult.monthlyProfessionalTax)}</td>
                <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">-{formatINR(ctcResult.professionalTaxAnnual)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans text-slate-600 dark:text-slate-400">
                  Less: Estimated Income Tax ({regime === 'new' ? 'New' : 'Old'} Regime)
                </td>
                <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">-{formatINR(ctcResult.monthlyIncomeTax)}</td>
                <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">-{formatINR(ctcResult.incomeTaxResult.totalTax)}</td>
              </tr>
              <tr className="bg-blue-50/70 font-bold dark:bg-blue-950/30">
                <td className="px-4 py-3 font-sans text-blue-900 dark:text-blue-200">Estimated Net Take-Home Pay</td>
                <td className="px-4 py-3 text-right text-blue-700 dark:text-blue-300">{formatINR(ctcResult.monthlyInHand)}</td>
                <td className="px-4 py-3 text-right text-blue-700 dark:text-blue-300">{formatINR(ctcResult.annualInHand)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {renderTaxMetadataBanner()}
      </div>
    );
  }

  // 2. INCOME TAX CALCULATORS (OLD, NEW, COMPARE)
  if (mode === 'old-tax' || mode === 'new-tax' || mode === 'income-tax-compare') {
    const activeRes = mode === 'old-tax' ? oldTaxRes : newTaxRes;
    const savingsDiff = oldTaxRes.totalTax - newTaxRes.totalTax;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(INDIAN_TAX_CONFIGS) as FinancialYearId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFy(id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                fy === id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {INDIAN_TAX_CONFIGS[id].label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Gross Annual Salary Income (₹)" value={annualCtc} onChange={setAnnualCtc} step={50_000} prefix="₹" />
          {mode !== 'new-tax' && (
            <>
              <NumberField label="Section 80C (Old Regime, max ₹1.5L)" value={d80C} onChange={setD80C} max={150_000} prefix="₹" />
              <NumberField label="Section 80D Health (Old Regime)" value={d80D} onChange={setD80D} max={100_000} prefix="₹" />
              <NumberField label="NPS 80CCD(1B) + HRA Exemption" value={d80CCD + hraExemptInput} onChange={(v) => { setD80CCD(Math.min(50_000, v)); setHraExemptInput(Math.max(0, v - 50_000)); }} prefix="₹" />
            </>
          )}
        </div>

        {mode === 'income-tax-compare' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 dark:border-blue-900/60 dark:bg-blue-950/20">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">New Tax Regime (Section 115BAC)</p>
                <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatINR(newTaxRes.totalTax)}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  Standard Deduction: {formatINR(newTaxRes.standardDeduction)} · Taxable Income: {formatINR(newTaxRes.taxableIncome)} · Rebate 87A: {formatINR(newTaxRes.rebate87A)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Old Tax Regime (With Deductions)</p>
                <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatINR(oldTaxRes.totalTax)}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  Standard Deduction: {formatINR(oldTaxRes.standardDeduction)} · Chapter VI-A: {formatINR(oldTaxRes.chapterVIDeductions)} · Taxable: {formatINR(oldTaxRes.taxableIncome)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
              <Info className="h-4 w-4 shrink-0" />
              <span>
                {savingsDiff > 0
                  ? `New Tax Regime saves an estimated ${formatINR(savingsDiff)} per year with these inputs.`
                  : savingsDiff < 0
                  ? `Old Tax Regime saves an estimated ${formatINR(Math.abs(savingsDiff))} per year with these deductions.`
                  : 'Both regimes produce the same estimated tax liability.'}
              </span>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-4">
              <MetricBox label="Taxable Income" value={formatINR(activeRes.taxableIncome)} />
              <MetricBox label="Slab Tax" value={formatINR(activeRes.slabTax)} sub={`Rebate 87A: -${formatINR(activeRes.rebate87A)}`} />
              <MetricBox label="4% Health & Ed. Cess" value={formatINR(activeRes.cess)} sub={`Surcharge: ${formatINR(activeRes.surcharge)}`} />
              <MetricBox label="Total Estimated Tax" value={formatINR(activeRes.totalTax)} highlight sub={`Effective: ${activeRes.effectiveTaxRate}%`} />
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Income Slab</th>
                    <th className="px-4 py-2.5 text-right">Rate</th>
                    <th className="px-4 py-2.5 text-right">Taxable Portion</th>
                    <th className="px-4 py-2.5 text-right">Tax</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                  {activeRes.slabBreakdown.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 font-sans">{row.rangeLabel}</td>
                      <td className="px-4 py-2 text-right">{row.ratePercent}%</td>
                      <td className="px-4 py-2 text-right">{formatINR(row.taxableAmount)}</td>
                      <td className="px-4 py-2 text-right">{formatINR(row.taxAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {renderTaxMetadataBanner()}
      </div>
    );
  }

  // 3. SALARY HIKE
  if (mode === 'hike') {
    const res = calculateSalaryHike(currentSalary, hikePct);
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Current Annual CTC (₹)" value={currentSalary} onChange={setCurrentSalary} step={25_000} prefix="₹" />
          <NumberField label="Appraisal / Hike (%)" value={hikePct} onChange={setHikePct} step={1} suffix="%" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricBox label="Revised Annual CTC" value={formatINR(res.newSalary)} highlight sub={`Monthly: ${formatINR(res.monthlyNew)}`} />
          <MetricBox label="Annual Increment" value={formatINR(res.hikeAmount)} sub={`Monthly jump: +${formatINR(res.monthlyIncrease)}`} />
          <MetricBox label="Previous Monthly Gross" value={formatINR(res.monthlyCurrent)} />
        </div>
      </div>
    );
  }

  // 4. PERCENTAGE INCREASE
  if (mode === 'percentage-increase') {
    const res = calculatePercentageChange(pctFrom, pctTo);
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Initial Value" value={pctFrom} onChange={setPctFrom} />
          <NumberField label="New Value" value={pctTo} onChange={setPctTo} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <MetricBox
            label="Percentage Change"
            value={Number.isFinite(res.percentChange) ? `${res.percentChange >= 0 ? '+' : ''}${res.percentChange}%` : 'Undefined (div by 0)'}
            highlight
          />
          <MetricBox label="Absolute Difference" value={`${res.difference >= 0 ? '+' : ''}${res.difference}`} />
        </div>
      </div>
    );
  }

  // 5. HRA CALCULATOR
  if (mode === 'hra') {
    const res = calculateHraExemption({
      annualBasicPlusDa: hraBasic,
      annualHraReceived: hraReceived,
      annualRentPaid: annualRent,
      isMetroCity: isMetro,
    });
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Annual Basic + DA (₹)" value={hraBasic} onChange={setHraBasic} step={10_000} prefix="₹" />
          <NumberField label="Annual HRA Received (₹)" value={hraReceived} onChange={setHraReceived} step={10_000} prefix="₹" />
          <NumberField label="Annual Rent Paid (₹)" value={annualRent} onChange={setAnnualRent} step={10_000} prefix="₹" />
          <label className="flex items-center gap-2 pt-5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={isMetro} onChange={(e) => setIsMetro(e.target.checked)} className="accent-blue-600" />
            <span>Metro City (Delhi, Mumbai, Kolkata, Chennai — 50%)</span>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <MetricBox label="Exempt HRA (Section 10(13A))" value={formatINR(res.exemptHra)} highlight sub="Least of the 3 statutory conditions (Old Regime only)" />
          <MetricBox label="Taxable HRA" value={formatINR(res.taxableHra)} />
        </div>
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/60">
          <div>1. Actual HRA Received: <strong className="font-mono">{formatINR(res.rule1ActualHra)}</strong></div>
          <div>2. Rent Paid − 10% Basic: <strong className="font-mono">{formatINR(res.rule2RentMinus10Pct)}</strong></div>
          <div>3. {isMetro ? '50%' : '40%'} of Basic + DA: <strong className="font-mono">{formatINR(res.rule3MetroRule)}</strong></div>
        </div>
        {renderTaxMetadataBanner()}
      </div>
    );
  }

  // 6. GRATUITY
  if (mode === 'gratuity') {
    const res = calculateGratuity(monthlyBasic, serviceYears);
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Last Drawn Monthly Basic + DA (₹)" value={monthlyBasic} onChange={setMonthlyBasic} step={2_000} prefix="₹" />
          <NumberField label="Completed Years of Continuous Service" value={serviceYears} onChange={setServiceYears} step={0.5} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricBox label="Estimated Gratuity Payable" value={formatINR(res.gratuityAmount)} highlight sub="(15 × Basic+DA × Years) ÷ 26" />
          <MetricBox label="Statutory Eligibility" value={res.eligible ? 'Eligible (≥5 yrs)' : 'Under 5 Years'} />
          <MetricBox label="Taxable Portion (Above ₹20L)" value={formatINR(res.taxableGratuity)} />
        </div>
      </div>
    );
  }

  // 7. PF CALCULATOR
  if (mode === 'pf') {
    const res = calculatePfCorpus({
      monthlyBasic,
      employeePercent: 12,
      employerPercent: 3.67,
      years: pfYears,
      annualInterestRate: pfRate,
      annualSalaryGrowthPercent: pfGrowth,
    });
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Monthly Basic + DA (₹)" value={monthlyBasic} onChange={setMonthlyBasic} step={2_000} prefix="₹" />
          <NumberField label="Contribution Period (Years)" value={pfYears} onChange={setPfYears} min={1} max={40} />
          <NumberField label="EPF Annual Interest Rate (%)" value={pfRate} onChange={setPfRate} step={0.05} suffix="%" />
          <NumberField label="Expected Annual Salary Growth (%)" value={pfGrowth} onChange={setPfGrowth} step={1} suffix="%" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricBox label="Projected EPF Corpus" value={formatINR(res.maturityBalance)} highlight />
          <MetricBox label="Total Contributions" value={formatINR(res.totalContribution)} sub={`Employee (12%) + Employer EPF (3.67%)`} />
          <MetricBox label="Estimated Interest Earned" value={formatINR(res.totalInterest)} />
        </div>
      </div>
    );
  }

  // 8. PROFESSIONAL TAX
  if (mode === 'professional-tax') {
    const state = PROFESSIONAL_TAX_STATES.find((s) => s.id === ptStateId) || PROFESSIONAL_TAX_STATES[0];
    const monthly = Math.round(state.computeMonthly(monthlyGrossPt));
    const annual = Math.min(state.annualMax, monthly * 12);
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Select Indian State
            <select
              value={ptStateId}
              onChange={(e) => setPtStateId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {PROFESSIONAL_TAX_STATES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <NumberField label="Monthly Gross Salary (₹)" value={monthlyGrossPt} onChange={setMonthlyGrossPt} step={2_000} prefix="₹" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricBox label="Monthly Professional Tax" value={formatINR(monthly)} highlight />
          <MetricBox label="Estimated Annual PT" value={formatINR(annual)} sub={`State statutory cap: ${formatINR(state.annualMax)}`} />
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <strong className="block text-slate-900 dark:text-slate-100">{state.name} Slab Note</strong>
            <span className="mt-1 block">{state.notes}</span>
          </div>
        </div>
      </div>
    );
  }

  // 9. GST CALCULATOR
  if (mode === 'gst') {
    const res = calculateGst(gstAmount, gstRate, gstMode);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {(['exclusive', 'inclusive'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setGstMode(m)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                gstMode === m
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {m === 'exclusive' ? 'Add GST (Exclusive)' : 'Extract GST (Inclusive)'}
            </button>
          ))}
          <div className="flex items-center gap-1.5 pl-2">
            {[5, 12, 18, 28].map((slab) => (
              <button
                key={slab}
                type="button"
                onClick={() => setGstRate(slab)}
                className={`rounded-md border px-2.5 py-1.5 font-mono text-xs ${
                  gstRate === slab
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {slab}%
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label={gstMode === 'exclusive' ? 'Net Amount (Excl. GST)' : 'Gross Amount (Incl. GST)'} value={gstAmount} onChange={setGstAmount} prefix="₹" />
          <NumberField label="GST Rate (%)" value={gstRate} onChange={setGstRate} suffix="%" />
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <MetricBox label="Base Amount" value={`₹${res.baseAmount.toLocaleString('en-IN')}`} />
          <MetricBox label="Total GST / IGST" value={`₹${res.gstAmount.toLocaleString('en-IN')}`} />
          <MetricBox label="CGST + SGST (Each)" value={`₹${res.cgst.toLocaleString('en-IN')}`} sub={`${(gstRate / 2).toFixed(1)}% each`} />
          <MetricBox label="Final Invoice Total" value={`₹${res.totalAmount.toLocaleString('en-IN')}`} highlight />
        </div>
      </div>
    );
  }

  // 10. SIMPLE & COMPOUND INTEREST & FD
  if (mode === 'simple-interest' || mode === 'compound-interest' || mode === 'fd') {
    const res =
      mode === 'simple-interest'
        ? calculateSimpleInterest(principal, interestRate, tenureYears)
        : mode === 'fd'
        ? calculateFd(principal, interestRate, tenureYears, compoundingFreq)
        : calculateCompoundInterest(principal, interestRate, tenureYears, compoundingFreq);

    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Principal Amount (₹)" value={principal} onChange={setPrincipal} step={10_000} prefix="₹" />
          <NumberField label="Annual Interest Rate (%)" value={interestRate} onChange={setInterestRate} step={0.25} suffix="%" />
          <NumberField label="Tenure (Years)" value={tenureYears} onChange={setTenureYears} step={0.5} />
          {mode !== 'simple-interest' && (
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Compounding Frequency
              <select
                value={compoundingFreq}
                onChange={(e) => setCompoundingFreq(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value={1}>Annually (1×/yr)</option>
                <option value={2}>Half-Yearly (2×/yr)</option>
                <option value={4}>Quarterly (4×/yr — Indian FD standard)</option>
                <option value={12}>Monthly (12×/yr)</option>
              </select>
            </label>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricBox label="Principal Invested" value={formatINR(res.principal)} />
          <MetricBox label="Total Interest Earned" value={formatINR(res.interest)} />
          <MetricBox label="Maturity Amount" value={formatINR(res.totalAmount)} highlight />
        </div>
      </div>
    );
  }

  // 11. RD & SIP INVESTMENT RETURN
  if (mode === 'rd' || mode === 'sip') {
    const rd = calculateRd(monthlyDeposit, interestRate, tenureYears * 12);
    const sip = calculateSipReturn(monthlyDeposit, interestRate, tenureYears);
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField label={mode === 'rd' ? 'Monthly RD Deposit (₹)' : 'Monthly SIP Investment (₹)'} value={monthlyDeposit} onChange={setMonthlyDeposit} step={1_000} prefix="₹" />
          <NumberField label={mode === 'rd' ? 'Annual RD Interest (%)' : 'Expected Annual Return (%)'} value={interestRate} onChange={setInterestRate} step={0.25} suffix="%" />
          <NumberField label="Investment Period (Years)" value={tenureYears} onChange={setTenureYears} min={1} max={40} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricBox label="Total Invested" value={formatINR(mode === 'rd' ? rd.totalDeposited : sip.investedAmount)} />
          <MetricBox label="Estimated Gains / Interest" value={formatINR(mode === 'rd' ? rd.totalInterest : sip.estimatedReturns)} />
          <MetricBox label="Maturity Value" value={formatINR(mode === 'rd' ? rd.maturityAmount : sip.totalValue)} highlight />
        </div>
      </div>
    );
  }

  // 12. LOAN ELIGIBILITY
  if (mode === 'loan-eligibility') {
    const res = calculateLoanEligibility({
      monthlyNetIncome,
      existingMonthlyEmis: existingEmis,
      annualInterestRate: interestRate,
      tenureYears,
      foirPercent: foirPct,
    });
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <NumberField label="Monthly Net Income (₹)" value={monthlyNetIncome} onChange={setMonthlyNetIncome} step={5_000} prefix="₹" />
          <NumberField label="Existing Monthly EMIs (₹)" value={existingEmis} onChange={setExistingEmis} step={1_000} prefix="₹" />
          <NumberField label="Interest Rate (% p.a.)" value={interestRate} onChange={setInterestRate} step={0.25} suffix="%" />
          <NumberField label="Loan Tenure (Years)" value={tenureYears} onChange={setTenureYears} min={1} max={30} />
          <NumberField label="Bank FOIR Ratio (%)" value={foirPct} onChange={setFoirPct} min={25} max={65} suffix="%" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <MetricBox label="Estimated Maximum Loan Eligibility" value={formatINR(res.eligibleLoanAmount)} highlight />
          <MetricBox label="Max Affordable Monthly EMI" value={formatINR(res.maxAffordableEmi)} sub={`Based on ${res.foirPercent}% FOIR`} />
        </div>
      </div>
    );
  }

  // 13. ANNUAL <-> MONTHLY SALARY CONVERTER
  if (mode === 'annual-to-monthly' || mode === 'monthly-to-annual') {
    const isToAnnual = mode === 'monthly-to-annual';
    const annual = isToAnnual ? salaryConvertVal * 12 : salaryConvertVal;
    const monthly = annual / 12;
    const weekly = annual / 52;
    const daily = annual / 260;
    const hourly = daily / 8;

    return (
      <div className="space-y-6">
        <NumberField
          label={isToAnnual ? 'Monthly Salary (₹)' : 'Annual Salary / CTC (₹)'}
          value={salaryConvertVal}
          onChange={setSalaryConvertVal}
          step={isToAnnual ? 5_000 : 50_000}
          prefix="₹"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <MetricBox label="Annual (LPA)" value={formatINR(annual)} highlight={isToAnnual} sub={`${(annual / 100_000).toFixed(2)} LPA`} />
          <MetricBox label="Monthly" value={formatINR(monthly)} highlight={!isToAnnual} />
          <MetricBox label="Weekly (52 wks)" value={formatINR(weekly)} />
          <MetricBox label="Daily (260 work days)" value={formatINR(daily)} />
          <MetricBox label="Hourly (8 hrs/day)" value={formatINR(hourly)} />
        </div>
      </div>
    );
  }

  // 14. EMI, HOME LOAN, CAR LOAN, PERSONAL LOAN (Default Calculator View)
  const emiRes = calculateEmi(principal, interestRate, tenureYears * 12);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="Loan Amount (₹)" value={principal} onChange={setPrincipal} step={50_000} prefix="₹" />
        <NumberField label="Annual Interest Rate (%)" value={interestRate} onChange={setInterestRate} step={0.1} suffix="%" />
        <NumberField label="Tenure (Years)" value={tenureYears} onChange={setTenureYears} min={1} max={35} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricBox label="Monthly EMI" value={formatINR(emiRes.emi)} highlight sub={`${emiRes.tenureMonths} monthly installments`} />
        <MetricBox label="Total Interest Payable" value={formatINR(emiRes.totalInterest)} />
        <MetricBox label="Total Repayment (Principal + Interest)" value={formatINR(emiRes.totalPayment)} />
      </div>

      {emiRes.yearlySchedule.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Year</th>
                <th className="px-4 py-2.5 text-right">Principal Paid</th>
                <th className="px-4 py-2.5 text-right">Interest Paid</th>
                <th className="px-4 py-2.5 text-right">Remaining Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
              {emiRes.yearlySchedule.map((row) => (
                <tr key={row.year}>
                  <td className="px-4 py-2">Year {row.year}</td>
                  <td className="px-4 py-2 text-right">{formatINR(row.principalPaid)}</td>
                  <td className="px-4 py-2 text-right">{formatINR(row.interestPaid)}</td>
                  <td className="px-4 py-2 text-right">{formatINR(row.remainingBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setPrincipal(1_000_000);
            setInterestRate(9.0);
            setTenureYears(10);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset defaults</span>
        </button>
      </div>
    </div>
  );
};

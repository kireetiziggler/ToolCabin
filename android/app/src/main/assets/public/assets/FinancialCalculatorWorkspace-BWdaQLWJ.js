import { C as Info, M as require_react, R as __toESM, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as RotateCcw } from "./rotate-ccw-CwBO38SU.js";
// src/config/indianTaxConfig.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var INDIAN_TAX_CONFIGS = {
	"FY2025-26": {
		id: "FY2025-26",
		label: "FY 2025–26 (AY 2026–27)",
		assessmentYear: "AY 2026–27",
		lastVerifiedDate: "2026-04-01",
		sourceReference: "Income-tax Act, 1961 (as amended by Finance Act, 2025 — Section 115BAC)",
		cessRate: .04,
		newRegime: {
			standardDeduction: 75e3,
			rebate87ALimit: 12e5,
			rebate87AMaxTax: 6e4,
			marginalRelief87A: true,
			slabs: [
				{
					min: 0,
					max: 4e5,
					rate: 0
				},
				{
					min: 4e5,
					max: 8e5,
					rate: .05
				},
				{
					min: 8e5,
					max: 12e5,
					rate: .1
				},
				{
					min: 12e5,
					max: 16e5,
					rate: .15
				},
				{
					min: 16e5,
					max: 2e6,
					rate: .2
				},
				{
					min: 2e6,
					max: 24e5,
					rate: .25
				},
				{
					min: 24e5,
					max: null,
					rate: .3
				}
			],
			surchargeSlabs: [
				{
					min: 0,
					max: 5e6,
					rate: 0
				},
				{
					min: 5e6,
					max: 1e7,
					rate: .1
				},
				{
					min: 1e7,
					max: 2e7,
					rate: .15
				},
				{
					min: 2e7,
					max: null,
					rate: .25
				}
			]
		},
		oldRegime: {
			standardDeduction: 5e4,
			rebate87ALimit: 5e5,
			rebate87AMaxTax: 12500,
			max80C: 15e4,
			max80DDefault: 25e3,
			max80CCD1B: 5e4,
			slabs: [
				{
					min: 0,
					max: 25e4,
					rate: 0
				},
				{
					min: 25e4,
					max: 5e5,
					rate: .05
				},
				{
					min: 5e5,
					max: 1e6,
					rate: .2
				},
				{
					min: 1e6,
					max: null,
					rate: .3
				}
			],
			surchargeSlabs: [
				{
					min: 0,
					max: 5e6,
					rate: 0
				},
				{
					min: 5e6,
					max: 1e7,
					rate: .1
				},
				{
					min: 1e7,
					max: 2e7,
					rate: .15
				},
				{
					min: 2e7,
					max: 5e7,
					rate: .25
				},
				{
					min: 5e7,
					max: null,
					rate: .37
				}
			]
		}
	},
	"FY2024-25": {
		id: "FY2024-25",
		label: "FY 2024–25 (AY 2025–26)",
		assessmentYear: "AY 2025–26",
		lastVerifiedDate: "2026-04-01",
		sourceReference: "Income-tax Act, 1961 (as amended by Finance (No. 2) Act, 2024 — Section 115BAC)",
		cessRate: .04,
		newRegime: {
			standardDeduction: 75e3,
			rebate87ALimit: 7e5,
			rebate87AMaxTax: 25e3,
			marginalRelief87A: true,
			slabs: [
				{
					min: 0,
					max: 3e5,
					rate: 0
				},
				{
					min: 3e5,
					max: 7e5,
					rate: .05
				},
				{
					min: 7e5,
					max: 1e6,
					rate: .1
				},
				{
					min: 1e6,
					max: 12e5,
					rate: .15
				},
				{
					min: 12e5,
					max: 15e5,
					rate: .2
				},
				{
					min: 15e5,
					max: null,
					rate: .3
				}
			],
			surchargeSlabs: [
				{
					min: 0,
					max: 5e6,
					rate: 0
				},
				{
					min: 5e6,
					max: 1e7,
					rate: .1
				},
				{
					min: 1e7,
					max: 2e7,
					rate: .15
				},
				{
					min: 2e7,
					max: null,
					rate: .25
				}
			]
		},
		oldRegime: {
			standardDeduction: 5e4,
			rebate87ALimit: 5e5,
			rebate87AMaxTax: 12500,
			max80C: 15e4,
			max80DDefault: 25e3,
			max80CCD1B: 5e4,
			slabs: [
				{
					min: 0,
					max: 25e4,
					rate: 0
				},
				{
					min: 25e4,
					max: 5e5,
					rate: .05
				},
				{
					min: 5e5,
					max: 1e6,
					rate: .2
				},
				{
					min: 1e6,
					max: null,
					rate: .3
				}
			],
			surchargeSlabs: [
				{
					min: 0,
					max: 5e6,
					rate: 0
				},
				{
					min: 5e6,
					max: 1e7,
					rate: .1
				},
				{
					min: 1e7,
					max: 2e7,
					rate: .15
				},
				{
					min: 2e7,
					max: 5e7,
					rate: .25
				},
				{
					min: 5e7,
					max: null,
					rate: .37
				}
			]
		}
	}
};
var PROFESSIONAL_TAX_STATES = [
	{
		id: "andhra-pradesh",
		name: "Andhra Pradesh",
		annualMax: 2400,
		computeMonthly: (gross) => gross <= 15e3 ? 0 : gross <= 2e4 ? 150 : 200,
		notes: "₹0 up to ₹15,000; ₹150 (₹15,001–₹20,000); ₹200 above ₹20,000/month."
	},
	{
		id: "telangana",
		name: "Telangana",
		annualMax: 2400,
		computeMonthly: (gross) => gross <= 15e3 ? 0 : gross <= 2e4 ? 150 : 200,
		notes: "₹0 up to ₹15,000; ₹150 (₹15,001–₹20,000); ₹200 above ₹20,000/month."
	},
	{
		id: "karnataka",
		name: "Karnataka",
		annualMax: 2400,
		computeMonthly: (gross) => gross < 25e3 ? 0 : 200,
		notes: "₹0 below ₹25,000; ₹200/month for ₹25,000 and above."
	},
	{
		id: "maharashtra",
		name: "Maharashtra",
		annualMax: 2500,
		computeMonthly: (gross) => gross <= 7500 ? 0 : gross <= 1e4 ? 175 : 200,
		notes: "₹200/month (₹300 in February) for salaries above ₹10,000/month; statutory annual cap ₹2,500."
	},
	{
		id: "tamil-nadu",
		name: "Tamil Nadu",
		annualMax: 2500,
		computeMonthly: (gross) => gross <= 12500 ? 0 : 208.33,
		notes: "Levied half-yearly; approx ₹208/month (₹1,250 half-yearly) for higher salary slabs."
	},
	{
		id: "west-bengal",
		name: "West Bengal",
		annualMax: 2400,
		computeMonthly: (gross) => gross <= 1e4 ? 0 : gross <= 15e3 ? 110 : gross <= 25e3 ? 130 : gross <= 4e4 ? 150 : 200,
		notes: "Slabbed from ₹110 to ₹200/month based on gross monthly salary."
	},
	{
		id: "delhi-ncr",
		name: "Delhi / Haryana / UP (No PT)",
		annualMax: 0,
		computeMonthly: () => 0,
		notes: "Professional Tax is not levied in Delhi, Haryana, or Uttar Pradesh."
	}
];
var TAX_DISCLAIMER = "Results are estimates for informational and planning purposes only and do not constitute professional tax, legal, or financial advice. Verify figures with the Income Tax Department of India or a qualified Chartered Accountant before filing.";
// src/features/calculators/financialEngine.ts
function roundINR(val) {
	return Math.round(Math.max(0, Number.isFinite(val) ? val : 0));
}
function computeSlabTax(taxableIncome, slabs) {
	let total = 0;
	const rows = [];
	for (const slab of slabs) {
		if (taxableIncome <= slab.min) {
			rows.push({
				rangeLabel: slab.max === null ? `Above ₹${(slab.min / 1e5).toFixed(1)}L` : `₹${(slab.min / 1e5).toFixed(1)}L – ₹${(slab.max / 1e5).toFixed(1)}L`,
				ratePercent: slab.rate * 100,
				taxableAmount: 0,
				taxAmount: 0
			});
			continue;
		}
		const upper = slab.max === null ? taxableIncome : Math.min(taxableIncome, slab.max);
		const amountInSlab = Math.max(0, upper - slab.min);
		const taxInSlab = amountInSlab * slab.rate;
		total += taxInSlab;
		rows.push({
			rangeLabel: slab.max === null ? `Above ₹${(slab.min / 1e5).toFixed(1)}L` : `₹${(slab.min / 1e5).toFixed(1)}L – ₹${(slab.max / 1e5).toFixed(1)}L`,
			ratePercent: slab.rate * 100,
			taxableAmount: Math.round(amountInSlab),
			taxAmount: Math.round(taxInSlab)
		});
	}
	return {
		total,
		rows
	};
}
function calculateIndianIncomeTax(input) {
	const config = INDIAN_TAX_CONFIGS[input.financialYear];
	const gross = Math.max(0, Number(input.grossAnnualIncome) || 0);
	const isSalaried = input.isSalaried !== false;
	const regimeCfg = input.regime === "new" ? config.newRegime : config.oldRegime;
	const standardDeduction = isSalaried ? Math.min(gross, regimeCfg.standardDeduction) : 0;
	let chapterVIDeductions = 0;
	if (input.regime === "old") {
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
	} else if (input.regime === "new" && config.newRegime.marginalRelief87A) {
		const excessIncome = taxableIncome - regimeCfg.rebate87ALimit;
		if (slabTax > excessIncome) {
			marginalRelief = slabTax - excessIncome;
			taxAfterRebate = excessIncome;
		}
	}
	let surchargeRate = 0;
	for (const s of regimeCfg.surchargeSlabs) if (taxableIncome > s.min && (s.max === null || taxableIncome <= s.max)) {
		surchargeRate = s.rate;
		break;
	}
	const surcharge = taxAfterRebate * surchargeRate;
	const taxBeforeCess = taxAfterRebate + surcharge;
	const cess = taxBeforeCess * config.cessRate;
	const totalTax = roundINR(taxBeforeCess + cess);
	const effectiveTaxRate = gross > 0 ? Number((totalTax / gross * 100).toFixed(2)) : 0;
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
		slabBreakdown
	};
}
function calculateCtcToInHand(input) {
	const ctc = Math.max(0, input.annualCtc || 0);
	const variableBonusAnnual = ctc * Math.min(Math.max(0, input.variablePayPercent || 0), 50) / 100;
	const fixedAnnualCtc = Math.max(0, ctc - variableBonusAnnual);
	const basicAnnual = fixedAnnualCtc * Math.min(Math.max(20, input.basicPercentOfFixed || 40), 70) / 100;
	const hraAnnual = basicAnnual * Math.min(Math.max(0, input.hraPercentOfBasic || 40), 60) / 100;
	let pfBaseAnnual = 0;
	if (input.pfMode === "12-percent-basic") pfBaseAnnual = basicAnnual * .12;
	else if (input.pfMode === "capped-1800") pfBaseAnnual = Math.min(basicAnnual * .12, 21600);
	const employerPfAnnual = pfBaseAnnual;
	const employeePfAnnual = pfBaseAnnual;
	const exactGratuityProvision = input.includeGratuityInCtc ? basicAnnual * (15 / 312) : 0;
	const employerRetiralsInCtc = (input.employerPfIncludedInCtc ? employerPfAnnual : 0) + exactGratuityProvision;
	const grossAnnualSalary = Math.max(0, ctc - employerRetiralsInCtc);
	const specialAllowanceAnnual = Math.max(0, grossAnnualSalary - variableBonusAnnual - basicAnnual - hraAnnual);
	const monthlyGross = grossAnnualSalary / 12;
	const ptState = PROFESSIONAL_TAX_STATES.find((s) => s.id === input.professionalTaxStateId) || PROFESSIONAL_TAX_STATES[0];
	const monthlyPT = ptState.computeMonthly(monthlyGross);
	const professionalTaxAnnual = Math.min(ptState.annualMax, monthlyPT * 12);
	const effective80C = input.regime === "old" ? Math.max(input.deduction80C || 0, Math.min(15e4, employeePfAnnual)) : 0;
	const ptTaxDeduction = input.regime === "old" ? professionalTaxAnnual : 0;
	const incomeTaxResult = calculateIndianIncomeTax({
		financialYear: input.financialYear,
		regime: input.regime,
		grossAnnualIncome: grossAnnualSalary,
		isSalaried: true,
		deduction80C: effective80C,
		deduction80D: input.deduction80D || 0,
		hraExemption: input.hraExemption || 0,
		otherExemptions: (input.otherDeductions || 0) + ptTaxDeduction
	});
	const totalAnnualDeductions = employeePfAnnual + professionalTaxAnnual + incomeTaxResult.totalTax;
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
		monthlyIncomeTax: roundINR(incomeTaxResult.totalTax / 12)
	};
}
function calculateSalaryHike(currentSalary, hikePercent) {
	const base = Math.max(0, currentSalary || 0);
	const pct = Number(hikePercent) || 0;
	const hikeAmount = base * pct / 100;
	const newSalary = base + hikeAmount;
	return {
		currentSalary: roundINR(base),
		hikePercent: Number(pct.toFixed(2)),
		hikeAmount: roundINR(hikeAmount),
		newSalary: roundINR(newSalary),
		monthlyCurrent: roundINR(base / 12),
		monthlyNew: roundINR(newSalary / 12),
		monthlyIncrease: roundINR(hikeAmount / 12)
	};
}
function calculatePercentageChange(fromValue, toValue) {
	const diff = toValue - fromValue;
	const percentChange = fromValue === 0 ? toValue === 0 ? 0 : 1e400 : diff / Math.abs(fromValue) * 100;
	return {
		fromValue,
		toValue,
		difference: Number(diff.toFixed(4)),
		percentChange: Number.isFinite(percentChange) ? Number(percentChange.toFixed(2)) : 1e400
	};
}
function calculateHraExemption(input) {
	const basic = Math.max(0, input.annualBasicPlusDa || 0);
	const hraReceived = Math.max(0, input.annualHraReceived || 0);
	const rentPaid = Math.max(0, input.annualRentPaid || 0);
	const rule1ActualHra = hraReceived;
	const rule2RentMinus10Pct = Math.max(0, rentPaid - .1 * basic);
	const rule3MetroRule = (input.isMetroCity ? .5 : .4) * basic;
	const exemptHra = Math.min(rule1ActualHra, rule2RentMinus10Pct, rule3MetroRule);
	const taxableHra = Math.max(0, hraReceived - exemptHra);
	return {
		rule1ActualHra: roundINR(rule1ActualHra),
		rule2RentMinus10Pct: roundINR(rule2RentMinus10Pct),
		rule3MetroRule: roundINR(rule3MetroRule),
		exemptHra: roundINR(exemptHra),
		taxableHra: roundINR(taxableHra)
	};
}
function calculateGratuity(lastDrawnMonthlyBasicPlusDa, yearsOfService) {
	const salary = Math.max(0, lastDrawnMonthlyBasicPlusDa || 0);
	const years = Math.max(0, yearsOfService || 0);
	const completedYears = years >= 5 ? Math.round(years) : Math.floor(years);
	const eligible = years >= 4.5;
	const gratuityAmount = 15 * salary * completedYears / 26;
	return {
		eligible,
		completedYears,
		gratuityAmount: roundINR(gratuityAmount),
		taxExemptLimit: 2e6,
		taxableGratuity: roundINR(Math.max(0, gratuityAmount - 2e6))
	};
}
function calculatePfCorpus(input) {
	const years = Math.max(1, Math.min(45, Math.floor(input.years || 1)));
	const monthlyRate = Math.max(0, input.annualInterestRate || 8.25) / 100 / 12;
	const growthRate = Math.max(0, input.annualSalaryGrowthPercent || 0) / 100;
	let balance = 0;
	let totalEmployee = 0;
	let totalEmployer = 0;
	let currentBasic = Math.max(0, input.monthlyBasic || 0);
	for (let y = 0; y < years; y++) {
		for (let m = 0; m < 12; m++) {
			const empContrib = currentBasic * Math.max(0, input.employeePercent) / 100;
			const erContrib = currentBasic * Math.max(0, input.employerPercent) / 100;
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
		maturityBalance: roundINR(balance)
	};
}
function calculateGst(amount, gstRatePercent, mode) {
	const val = Math.max(0, amount || 0);
	const rate = Math.max(0, gstRatePercent || 0);
	if (mode === "exclusive") {
		const gstAmount = val * rate / 100;
		const totalAmount = val + gstAmount;
		return {
			baseAmount: Number(val.toFixed(2)),
			gstAmount: Number(gstAmount.toFixed(2)),
			cgst: Number((gstAmount / 2).toFixed(2)),
			sgst: Number((gstAmount / 2).toFixed(2)),
			igst: Number(gstAmount.toFixed(2)),
			totalAmount: Number(totalAmount.toFixed(2))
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
		totalAmount: Number(val.toFixed(2))
	};
}
function calculateSimpleInterest(principal, annualRatePercent, years) {
	const p = Math.max(0, principal || 0);
	const r = Math.max(0, annualRatePercent || 0);
	const t = Math.max(0, years || 0);
	const interest = p * r * t / 100;
	return {
		principal: Number(p.toFixed(2)),
		interest: Number(interest.toFixed(2)),
		totalAmount: Number((p + interest).toFixed(2))
	};
}
function calculateCompoundInterest(principal, annualRatePercent, years, compoundsPerYear = 4) {
	const p = Math.max(0, principal || 0);
	const r = Math.max(0, annualRatePercent || 0) / 100;
	const t = Math.max(0, years || 0);
	const n = Math.max(1, compoundsPerYear || 1);
	const totalAmount = p * Math.pow(1 + r / n, n * t);
	const interest = totalAmount - p;
	return {
		principal: Number(p.toFixed(2)),
		interest: Number(interest.toFixed(2)),
		totalAmount: Number(totalAmount.toFixed(2))
	};
}
function calculateEmi(principal, annualRatePercent, tenureMonths) {
	const p = Math.max(0, principal || 0);
	const n = Math.max(1, Math.round(tenureMonths || 1));
	const monthlyRate = Math.max(0, annualRatePercent || 0) / 12 / 100;
	let emi = 0;
	if (monthlyRate === 0) emi = p / n;
	else {
		const factor = Math.pow(1 + monthlyRate, n);
		emi = p * monthlyRate * factor / (factor - 1);
	}
	let balance = p;
	const yearlySchedule = [];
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
				remainingBalance: roundINR(balance)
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
		yearlySchedule
	};
}
function calculateLoanEligibility(input) {
	const income = Math.max(0, input.monthlyNetIncome || 0);
	const existing = Math.max(0, input.existingMonthlyEmis || 0);
	const foir = Math.min(Math.max(20, input.foirPercent || 50), 65) / 100;
	const maxAffordableEmi = Math.max(0, income * foir - existing);
	const n = Math.max(1, Math.round((input.tenureYears || 1) * 12));
	const r = Math.max(0, input.annualInterestRate || 0) / 12 / 100;
	let eligibleLoanAmount = 0;
	if (r === 0) eligibleLoanAmount = maxAffordableEmi * n;
	else {
		const factor = Math.pow(1 + r, n);
		eligibleLoanAmount = maxAffordableEmi * (factor - 1) / (r * factor);
	}
	return {
		maxAffordableEmi: roundINR(maxAffordableEmi),
		eligibleLoanAmount: roundINR(eligibleLoanAmount),
		foirPercent: Math.round(foir * 100)
	};
}
function calculateFd(principal, annualRatePercent, years, compoundingPerYear = 4) {
	return calculateCompoundInterest(principal, annualRatePercent, years, compoundingPerYear);
}
function calculateRd(monthlyDeposit, annualRatePercent, months) {
	const p = Math.max(0, monthlyDeposit || 0);
	const n = Math.max(1, Math.round(months || 1));
	const r = Math.max(0, annualRatePercent || 0) / 100;
	let maturity = 0;
	for (let i = 1; i <= n; i++) {
		const remainingMonths = n - i + 1;
		maturity += p * Math.pow(1 + r / 4, 4 * remainingMonths / 12);
	}
	const totalDeposited = p * n;
	const totalInterest = Math.max(0, maturity - totalDeposited);
	return {
		totalDeposited: roundINR(totalDeposited),
		totalInterest: roundINR(totalInterest),
		maturityAmount: roundINR(maturity)
	};
}
function calculateSipReturn(monthlyInvestment, expectedAnnualReturnPercent, years) {
	const p = Math.max(0, monthlyInvestment || 0);
	const n = Math.max(1, Math.round((years || 1) * 12));
	const i = Math.max(0, expectedAnnualReturnPercent || 0) / 12 / 100;
	const investedAmount = p * n;
	let futureValue = investedAmount;
	if (i > 0) futureValue = p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
	const estimatedReturns = Math.max(0, futureValue - investedAmount);
	return {
		investedAmount: roundINR(investedAmount),
		estimatedReturns: roundINR(estimatedReturns),
		totalValue: roundINR(futureValue)
	};
}
function formatINR(amount) {
	const safe = Number.isFinite(amount) ? amount : 0;
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0
	}).format(safe);
}
// src/features/calculators/FinancialCalculatorWorkspace.tsx
var import_jsx_runtime = require_jsx_runtime();
var NumberField = ({ label, value, onChange, min = 0, max, step = 1, prefix, suffix }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
	className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
	children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative mt-1.5 flex items-center",
		children: [
			prefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pointer-events-none absolute left-3 font-mono text-xs text-slate-400",
				children: prefix
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "number",
				value: Number.isFinite(value) ? value : 0,
				min,
				max,
				step,
				onChange: (e) => onChange(Number(e.target.value) || 0),
				className: `w-full rounded-lg border border-slate-300 bg-white py-2 font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 ${prefix ? "pl-8" : "px-3"} ${suffix ? "pr-10" : "pr-3"}`
			}),
			suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pointer-events-none absolute right-3 font-mono text-xs text-slate-400",
				children: suffix
			})
		]
	})]
});
var MetricBox = ({ label, value, highlight = false, sub }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: `rounded-xl border p-4 ${highlight ? "border-blue-200 bg-blue-50/70 dark:border-blue-900/60 dark:bg-blue-950/30" : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60"}`,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-slate-500 dark:text-slate-400",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-mono text-xl font-bold tabular-nums sm:text-2xl ${highlight ? "text-blue-700 dark:text-blue-300" : "text-slate-900 dark:text-slate-50"}`,
			children: value
		}),
		sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-slate-500 dark:text-slate-400",
			children: sub
		})
	]
});
var FinancialCalculatorWorkspace = ({ mode }) => {
	const [fy, setFy] = (0, import_react.useState)("FY2025-26");
	const [regime, setRegime] = (0, import_react.useState)(mode === "old-tax" ? "old" : "new");
	const [annualCtc, setAnnualCtc] = (0, import_react.useState)(12e5);
	const [variablePct, setVariablePct] = (0, import_react.useState)(10);
	const [basicPct, setBasicPct] = (0, import_react.useState)(40);
	const [hraPct, setHraPct] = (0, import_react.useState)(40);
	const [pfMode, setPfMode] = (0, import_react.useState)("capped-1800");
	const [employerPfInCtc, setEmployerPfInCtc] = (0, import_react.useState)(true);
	const [gratuityInCtc, setGratuityInCtc] = (0, import_react.useState)(false);
	const [ptStateId, setPtStateId] = (0, import_react.useState)("andhra-pradesh");
	const [d80C, setD80C] = (0, import_react.useState)(15e4);
	const [d80D, setD80D] = (0, import_react.useState)(25e3);
	const [d80CCD, setD80CCD] = (0, import_react.useState)(0);
	const [hraExemptInput, setHraExemptInput] = (0, import_react.useState)(0);
	const [currentSalary, setCurrentSalary] = (0, import_react.useState)(8e5);
	const [hikePct, setHikePct] = (0, import_react.useState)(25);
	const [pctFrom, setPctFrom] = (0, import_react.useState)(500);
	const [pctTo, setPctTo] = (0, import_react.useState)(650);
	const [hraBasic, setHraBasic] = (0, import_react.useState)(48e4);
	const [hraReceived, setHraReceived] = (0, import_react.useState)(192e3);
	const [annualRent, setAnnualRent] = (0, import_react.useState)(216e3);
	const [isMetro, setIsMetro] = (0, import_react.useState)(false);
	const [monthlyBasic, setMonthlyBasic] = (0, import_react.useState)(45e3);
	const [serviceYears, setServiceYears] = (0, import_react.useState)(6);
	const [pfYears, setPfYears] = (0, import_react.useState)(15);
	const [pfRate, setPfRate] = (0, import_react.useState)(8.25);
	const [pfGrowth, setPfGrowth] = (0, import_react.useState)(6);
	const [monthlyGrossPt, setMonthlyGrossPt] = (0, import_react.useState)(75e3);
	const [gstAmount, setGstAmount] = (0, import_react.useState)(1e4);
	const [gstRate, setGstRate] = (0, import_react.useState)(18);
	const [gstMode, setGstMode] = (0, import_react.useState)("exclusive");
	const [principal, setPrincipal] = (0, import_react.useState)(mode === "home-loan" ? 5e6 : mode === "car-loan" ? 8e5 : mode === "personal-loan" ? 3e5 : 1e6);
	const [interestRate, setInterestRate] = (0, import_react.useState)(mode === "home-loan" ? 8.5 : mode === "car-loan" ? 9.2 : mode === "personal-loan" ? 12.5 : mode === "fd" ? 7.25 : mode === "rd" ? 7 : mode === "sip" ? 12 : 9);
	const [tenureYears, setTenureYears] = (0, import_react.useState)(mode === "home-loan" ? 20 : mode === "car-loan" ? 5 : mode === "personal-loan" ? 3 : 10);
	const [compoundingFreq, setCompoundingFreq] = (0, import_react.useState)(4);
	const [monthlyDeposit, setMonthlyDeposit] = (0, import_react.useState)(1e4);
	const [monthlyNetIncome, setMonthlyNetIncome] = (0, import_react.useState)(9e4);
	const [existingEmis, setExistingEmis] = (0, import_react.useState)(1e4);
	const [foirPct, setFoirPct] = (0, import_react.useState)(50);
	const [salaryConvertVal, setSalaryConvertVal] = (0, import_react.useState)(mode === "monthly-to-annual" ? 85e3 : 12e5);
	const taxCfg = INDIAN_TAX_CONFIGS[fy];
	const ctcResult = (0, import_react.useMemo)(() => calculateCtcToInHand({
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
		hraExemption: hraExemptInput
	}), [
		annualCtc,
		variablePct,
		basicPct,
		hraPct,
		pfMode,
		employerPfInCtc,
		gratuityInCtc,
		ptStateId,
		fy,
		regime,
		d80C,
		d80D,
		hraExemptInput
	]);
	const newTaxRes = (0, import_react.useMemo)(() => calculateIndianIncomeTax({
		financialYear: fy,
		regime: "new",
		grossAnnualIncome: annualCtc,
		isSalaried: true
	}), [fy, annualCtc]);
	const oldTaxRes = (0, import_react.useMemo)(() => calculateIndianIncomeTax({
		financialYear: fy,
		regime: "old",
		grossAnnualIncome: annualCtc,
		isSalaried: true,
		deduction80C: d80C,
		deduction80D: d80D,
		deduction80CCD1B: d80CCD,
		hraExemption: hraExemptInput
	}), [
		fy,
		annualCtc,
		d80C,
		d80D,
		d80CCD,
		hraExemptInput
	]);
	const renderTaxMetadataBanner = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold text-slate-900 dark:text-slate-100",
					children: taxCfg.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "·"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Last verified: ", taxCfg.lastVerifiedDate] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "·"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: taxCfg.sourceReference })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1.5",
			children: TAX_DISCLAIMER
		})]
	});
	if (mode === "ctc-to-inhand" || mode === "salary-breakdown") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: Object.keys(INDIAN_TAX_CONFIGS).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFy(id),
						className: `rounded-lg border px-3 py-1.5 text-xs font-medium ${fy === id ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
						children: INDIAN_TAX_CONFIGS[id].label
					}, id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800",
					children: ["new", "old"].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setRegime(r),
						className: `rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${regime === r ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
						children: r === "new" ? "New Tax Regime" : "Old Tax Regime"
					}, r))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Annual CTC (₹)",
						value: annualCtc,
						onChange: setAnnualCtc,
						step: 5e4,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Variable / Bonus (% of CTC)",
						value: variablePct,
						onChange: setVariablePct,
						max: 50,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Basic Salary (% of Fixed)",
						value: basicPct,
						onChange: setBasicPct,
						min: 20,
						max: 70,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "HRA (% of Basic)",
						value: hraPct,
						onChange: setHraPct,
						max: 60,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["EPF Contribution Option", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: pfMode,
							onChange: (e) => setPfMode(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "capped-1800",
									children: "Statutory Cap (₹1,800/month)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "12-percent-basic",
									children: "12% of Basic Salary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "none",
									children: "No EPF"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["State (Professional Tax)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: ptStateId,
							onChange: (e) => setPtStateId(e.target.value),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: PROFESSIONAL_TAX_STATES.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: st.id,
								children: st.name
							}, st.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: employerPfInCtc,
							onChange: (e) => setEmployerPfInCtc(e.target.checked),
							className: "accent-blue-600"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Employer PF included in CTC" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 pt-5 text-xs text-slate-700 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: gratuityInCtc,
							onChange: (e) => setGratuityInCtc(e.target.checked),
							className: "accent-blue-600"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Gratuity (4.81% Basic) in CTC" })]
					})
				]
			}),
			regime === "old" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/50",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Section 80C (max ₹1.5L)",
						value: d80C,
						onChange: setD80C,
						max: 15e4,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Section 80D Health Insurance",
						value: d80D,
						onChange: setD80D,
						max: 1e5,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "HRA Tax Exemption (Annual)",
						value: hraExemptInput,
						onChange: setHraExemptInput,
						prefix: "₹"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Monthly In-Hand",
						value: formatINR(ctcResult.monthlyInHand),
						highlight: true,
						sub: "Average across 12 months (incl. bonus)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Annual In-Hand",
						value: formatINR(ctcResult.annualInHand),
						sub: `Gross Salary: ${formatINR(ctcResult.grossAnnualSalary)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Income Tax (Annual)",
						value: formatINR(ctcResult.incomeTaxResult.totalTax),
						sub: `Effective rate: ${ctcResult.incomeTaxResult.effectiveTaxRate}% · Cess incl.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Total Deductions (Annual)",
						value: formatINR(ctcResult.totalAnnualDeductions),
						sub: `EPF + PT + Income Tax`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "Salary Component"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 text-right",
								children: "Monthly (₹)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 text-right",
								children: "Annual (₹)"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-slate-100 font-mono text-xs tabular-nums dark:divide-slate-800",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-sans font-medium text-slate-900 dark:text-slate-100",
									children: "Basic Salary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.basicAnnual / 12)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.basicAnnual)
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-sans text-slate-700 dark:text-slate-300",
									children: "House Rent Allowance (HRA)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.hraAnnual / 12)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.hraAnnual)
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-sans text-slate-700 dark:text-slate-300",
									children: "Special / Flexible Allowance"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.specialAllowanceAnnual / 12)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.specialAllowanceAnnual)
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-sans text-slate-700 dark:text-slate-300",
									children: "Variable Pay / Performance Bonus"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.variableBonusAnnual / 12)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-right",
									children: formatINR(ctcResult.variableBonusAnnual)
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "bg-slate-50/70 font-semibold dark:bg-slate-950/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2.5 font-sans text-slate-900 dark:text-white",
										children: "Gross Salary"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2.5 text-right",
										children: formatINR(ctcResult.monthlyGross)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2.5 text-right",
										children: formatINR(ctcResult.grossAnnualSalary)
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-sans text-slate-600 dark:text-slate-400",
									children: "Less: Employee EPF"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-right text-red-600 dark:text-red-400",
									children: ["-", formatINR(ctcResult.monthlyEmployeePf)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-right text-red-600 dark:text-red-400",
									children: ["-", formatINR(ctcResult.employeePfAnnual)]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-sans text-slate-600 dark:text-slate-400",
									children: "Less: Professional Tax"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-right text-red-600 dark:text-red-400",
									children: ["-", formatINR(ctcResult.monthlyProfessionalTax)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-right text-red-600 dark:text-red-400",
									children: ["-", formatINR(ctcResult.professionalTaxAnnual)]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 font-sans text-slate-600 dark:text-slate-400",
									children: [
										"Less: Estimated Income Tax (",
										regime === "new" ? "New" : "Old",
										" Regime)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-right text-red-600 dark:text-red-400",
									children: ["-", formatINR(ctcResult.monthlyIncomeTax)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-right text-red-600 dark:text-red-400",
									children: ["-", formatINR(ctcResult.incomeTaxResult.totalTax)]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "bg-blue-50/70 font-bold dark:bg-blue-950/30",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-sans text-blue-900 dark:text-blue-200",
										children: "Estimated Net Take-Home Pay"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 text-right text-blue-700 dark:text-blue-300",
										children: formatINR(ctcResult.monthlyInHand)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 text-right text-blue-700 dark:text-blue-300",
										children: formatINR(ctcResult.annualInHand)
									})
								]
							})
						]
					})]
				})
			}),
			renderTaxMetadataBanner()
		]
	});
	if (mode === "old-tax" || mode === "new-tax" || mode === "income-tax-compare") {
		const activeRes = mode === "old-tax" ? oldTaxRes : newTaxRes;
		const savingsDiff = oldTaxRes.totalTax - newTaxRes.totalTax;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: Object.keys(INDIAN_TAX_CONFIGS).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFy(id),
						className: `rounded-lg border px-3 py-1.5 text-xs font-medium ${fy === id ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
						children: INDIAN_TAX_CONFIGS[id].label
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Gross Annual Salary Income (₹)",
						value: annualCtc,
						onChange: setAnnualCtc,
						step: 5e4,
						prefix: "₹"
					}), mode !== "new-tax" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Section 80C (Old Regime, max ₹1.5L)",
							value: d80C,
							onChange: setD80C,
							max: 15e4,
							prefix: "₹"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Section 80D Health (Old Regime)",
							value: d80D,
							onChange: setD80D,
							max: 1e5,
							prefix: "₹"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "NPS 80CCD(1B) + HRA Exemption",
							value: d80CCD + hraExemptInput,
							onChange: (v) => {
								setD80CCD(Math.min(5e4, v));
								setHraExemptInput(Math.max(0, v - 5e4));
							},
							prefix: "₹"
						})
					] })]
				}),
				mode === "income-tax-compare" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-blue-200 bg-blue-50/50 p-5 dark:border-blue-900/60 dark:bg-blue-950/20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-blue-700 dark:text-blue-300",
								children: "New Tax Regime (Section 115BAC)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white",
								children: formatINR(newTaxRes.totalTax)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-slate-600 dark:text-slate-400",
								children: [
									"Standard Deduction: ",
									formatINR(newTaxRes.standardDeduction),
									" · Taxable Income: ",
									formatINR(newTaxRes.taxableIncome),
									" · Rebate 87A: ",
									formatINR(newTaxRes.rebate87A)
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-700 dark:text-slate-300",
								children: "Old Tax Regime (With Deductions)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white",
								children: formatINR(oldTaxRes.totalTax)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-slate-600 dark:text-slate-400",
								children: [
									"Standard Deduction: ",
									formatINR(oldTaxRes.standardDeduction),
									" · Chapter VI-A: ",
									formatINR(oldTaxRes.chapterVIDeductions),
									" · Taxable: ",
									formatINR(oldTaxRes.taxableIncome)
								]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingsDiff > 0 ? `New Tax Regime saves an estimated ${formatINR(savingsDiff)} per year with these inputs.` : savingsDiff < 0 ? `Old Tax Regime saves an estimated ${formatINR(Math.abs(savingsDiff))} per year with these deductions.` : "Both regimes produce the same estimated tax liability." })]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
								label: "Taxable Income",
								value: formatINR(activeRes.taxableIncome)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
								label: "Slab Tax",
								value: formatINR(activeRes.slabTax),
								sub: `Rebate 87A: -${formatINR(activeRes.rebate87A)}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
								label: "4% Health & Ed. Cess",
								value: formatINR(activeRes.cess),
								sub: `Surcharge: ${formatINR(activeRes.surcharge)}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
								label: "Total Estimated Tax",
								value: formatINR(activeRes.totalTax),
								highlight: true,
								sub: `Effective: ${activeRes.effectiveTaxRate}%`
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-2.5",
										children: "Income Slab"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-2.5 text-right",
										children: "Rate"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-2.5 text-right",
										children: "Taxable Portion"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-2.5 text-right",
										children: "Tax"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800",
								children: activeRes.slabBreakdown.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2 font-sans",
										children: row.rangeLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-4 py-2 text-right",
										children: [row.ratePercent, "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2 text-right",
										children: formatINR(row.taxableAmount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2 text-right",
										children: formatINR(row.taxAmount)
									})
								] }, idx))
							})]
						})
					})]
				}),
				renderTaxMetadataBanner()
			]
		});
	}
	if (mode === "hike") {
		const res = calculateSalaryHike(currentSalary, hikePct);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Current Annual CTC (₹)",
					value: currentSalary,
					onChange: setCurrentSalary,
					step: 25e3,
					prefix: "₹"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Appraisal / Hike (%)",
					value: hikePct,
					onChange: setHikePct,
					step: 1,
					suffix: "%"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Revised Annual CTC",
						value: formatINR(res.newSalary),
						highlight: true,
						sub: `Monthly: ${formatINR(res.monthlyNew)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Annual Increment",
						value: formatINR(res.hikeAmount),
						sub: `Monthly jump: +${formatINR(res.monthlyIncrease)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Previous Monthly Gross",
						value: formatINR(res.monthlyCurrent)
					})
				]
			})]
		});
	}
	if (mode === "percentage-increase") {
		const res = calculatePercentageChange(pctFrom, pctTo);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Initial Value",
					value: pctFrom,
					onChange: setPctFrom
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "New Value",
					value: pctTo,
					onChange: setPctTo
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
					label: "Percentage Change",
					value: Number.isFinite(res.percentChange) ? `${res.percentChange >= 0 ? "+" : ""}${res.percentChange}%` : "Undefined (div by 0)",
					highlight: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
					label: "Absolute Difference",
					value: `${res.difference >= 0 ? "+" : ""}${res.difference}`
				})]
			})]
		});
	}
	if (mode === "hra") {
		const res = calculateHraExemption({
			annualBasicPlusDa: hraBasic,
			annualHraReceived: hraReceived,
			annualRentPaid: annualRent,
			isMetroCity: isMetro
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Annual Basic + DA (₹)",
							value: hraBasic,
							onChange: setHraBasic,
							step: 1e4,
							prefix: "₹"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Annual HRA Received (₹)",
							value: hraReceived,
							onChange: setHraReceived,
							step: 1e4,
							prefix: "₹"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Annual Rent Paid (₹)",
							value: annualRent,
							onChange: setAnnualRent,
							step: 1e4,
							prefix: "₹"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 pt-5 text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: isMetro,
								onChange: (e) => setIsMetro(e.target.checked),
								className: "accent-blue-600"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Metro City (Delhi, Mumbai, Kolkata, Chennai — 50%)" })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Exempt HRA (Section 10(13A))",
						value: formatINR(res.exemptHra),
						highlight: true,
						sub: "Least of the 3 statutory conditions (Old Regime only)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Taxable HRA",
						value: formatINR(res.taxableHra)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/60",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["1. Actual HRA Received: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-mono",
							children: formatINR(res.rule1ActualHra)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["2. Rent Paid − 10% Basic: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-mono",
							children: formatINR(res.rule2RentMinus10Pct)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"3. ",
							isMetro ? "50%" : "40%",
							" of Basic + DA: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-mono",
								children: formatINR(res.rule3MetroRule)
							})
						] })
					]
				}),
				renderTaxMetadataBanner()
			]
		});
	}
	if (mode === "gratuity") {
		const res = calculateGratuity(monthlyBasic, serviceYears);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Last Drawn Monthly Basic + DA (₹)",
					value: monthlyBasic,
					onChange: setMonthlyBasic,
					step: 2e3,
					prefix: "₹"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Completed Years of Continuous Service",
					value: serviceYears,
					onChange: setServiceYears,
					step: .5
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Gratuity Payable",
						value: formatINR(res.gratuityAmount),
						highlight: true,
						sub: "(15 × Basic+DA × Years) ÷ 26"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Statutory Eligibility",
						value: res.eligible ? "Eligible (≥5 yrs)" : "Under 5 Years"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Taxable Portion (Above ₹20L)",
						value: formatINR(res.taxableGratuity)
					})
				]
			})]
		});
	}
	if (mode === "pf") {
		const res = calculatePfCorpus({
			monthlyBasic,
			employeePercent: 12,
			employerPercent: 3.67,
			years: pfYears,
			annualInterestRate: pfRate,
			annualSalaryGrowthPercent: pfGrowth
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Monthly Basic + DA (₹)",
						value: monthlyBasic,
						onChange: setMonthlyBasic,
						step: 2e3,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Contribution Period (Years)",
						value: pfYears,
						onChange: setPfYears,
						min: 1,
						max: 40
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "EPF Annual Interest Rate (%)",
						value: pfRate,
						onChange: setPfRate,
						step: .05,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Expected Annual Salary Growth (%)",
						value: pfGrowth,
						onChange: setPfGrowth,
						step: 1,
						suffix: "%"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Projected EPF Corpus",
						value: formatINR(res.maturityBalance),
						highlight: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Total Contributions",
						value: formatINR(res.totalContribution),
						sub: `Employee (12%) + Employer EPF (3.67%)`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Interest Earned",
						value: formatINR(res.totalInterest)
					})
				]
			})]
		});
	}
	if (mode === "professional-tax") {
		const state = PROFESSIONAL_TAX_STATES.find((s) => s.id === ptStateId) || PROFESSIONAL_TAX_STATES[0];
		const monthly = Math.round(state.computeMonthly(monthlyGrossPt));
		const annual = Math.min(state.annualMax, monthly * 12);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
					children: ["Select Indian State", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: ptStateId,
						onChange: (e) => setPtStateId(e.target.value),
						className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
						children: PROFESSIONAL_TAX_STATES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s.id,
							children: s.name
						}, s.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Monthly Gross Salary (₹)",
					value: monthlyGrossPt,
					onChange: setMonthlyGrossPt,
					step: 2e3,
					prefix: "₹"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Monthly Professional Tax",
						value: formatINR(monthly),
						highlight: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Annual PT",
						value: formatINR(annual),
						sub: `State statutory cap: ${formatINR(state.annualMax)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "block text-slate-900 dark:text-slate-100",
							children: [state.name, " Slab Note"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block",
							children: state.notes
						})]
					})
				]
			})]
		});
	}
	if (mode === "gst") {
		const res = calculateGst(gstAmount, gstRate, gstMode);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [["exclusive", "inclusive"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setGstMode(m),
						className: `rounded-lg border px-3.5 py-2 text-xs font-medium ${gstMode === m ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`,
						children: m === "exclusive" ? "Add GST (Exclusive)" : "Extract GST (Inclusive)"
					}, m)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 pl-2",
						children: [
							5,
							12,
							18,
							28
						].map((slab) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setGstRate(slab),
							className: `rounded-md border px-2.5 py-1.5 font-mono text-xs ${gstRate === slab ? "border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600" : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`,
							children: [slab, "%"]
						}, slab))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: gstMode === "exclusive" ? "Net Amount (Excl. GST)" : "Gross Amount (Incl. GST)",
						value: gstAmount,
						onChange: setGstAmount,
						prefix: "₹"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "GST Rate (%)",
						value: gstRate,
						onChange: setGstRate,
						suffix: "%"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
							label: "Base Amount",
							value: `₹${res.baseAmount.toLocaleString("en-IN")}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
							label: "Total GST / IGST",
							value: `₹${res.gstAmount.toLocaleString("en-IN")}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
							label: "CGST + SGST (Each)",
							value: `₹${res.cgst.toLocaleString("en-IN")}`,
							sub: `${(gstRate / 2).toFixed(1)}% each`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
							label: "Final Invoice Total",
							value: `₹${res.totalAmount.toLocaleString("en-IN")}`,
							highlight: true
						})
					]
				})
			]
		});
	}
	if (mode === "simple-interest" || mode === "compound-interest" || mode === "fd") {
		const res = mode === "simple-interest" ? calculateSimpleInterest(principal, interestRate, tenureYears) : mode === "fd" ? calculateFd(principal, interestRate, tenureYears, compoundingFreq) : calculateCompoundInterest(principal, interestRate, tenureYears, compoundingFreq);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Principal Amount (₹)",
						value: principal,
						onChange: setPrincipal,
						step: 1e4,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Annual Interest Rate (%)",
						value: interestRate,
						onChange: setInterestRate,
						step: .25,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Tenure (Years)",
						value: tenureYears,
						onChange: setTenureYears,
						step: .5
					}),
					mode !== "simple-interest" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
						children: ["Compounding Frequency", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: compoundingFreq,
							onChange: (e) => setCompoundingFreq(Number(e.target.value)),
							className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 1,
									children: "Annually (1×/yr)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 2,
									children: "Half-Yearly (2×/yr)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 4,
									children: "Quarterly (4×/yr — Indian FD standard)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 12,
									children: "Monthly (12×/yr)"
								})
							]
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Principal Invested",
						value: formatINR(res.principal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Total Interest Earned",
						value: formatINR(res.interest)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Maturity Amount",
						value: formatINR(res.totalAmount),
						highlight: true
					})
				]
			})]
		});
	}
	if (mode === "rd" || mode === "sip") {
		const rd = calculateRd(monthlyDeposit, interestRate, tenureYears * 12);
		const sip = calculateSipReturn(monthlyDeposit, interestRate, tenureYears);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: mode === "rd" ? "Monthly RD Deposit (₹)" : "Monthly SIP Investment (₹)",
						value: monthlyDeposit,
						onChange: setMonthlyDeposit,
						step: 1e3,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: mode === "rd" ? "Annual RD Interest (%)" : "Expected Annual Return (%)",
						value: interestRate,
						onChange: setInterestRate,
						step: .25,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Investment Period (Years)",
						value: tenureYears,
						onChange: setTenureYears,
						min: 1,
						max: 40
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Total Invested",
						value: formatINR(mode === "rd" ? rd.totalDeposited : sip.investedAmount)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Estimated Gains / Interest",
						value: formatINR(mode === "rd" ? rd.totalInterest : sip.estimatedReturns)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Maturity Value",
						value: formatINR(mode === "rd" ? rd.maturityAmount : sip.totalValue),
						highlight: true
					})
				]
			})]
		});
	}
	if (mode === "loan-eligibility") {
		const res = calculateLoanEligibility({
			monthlyNetIncome,
			existingMonthlyEmis: existingEmis,
			annualInterestRate: interestRate,
			tenureYears,
			foirPercent: foirPct
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Monthly Net Income (₹)",
						value: monthlyNetIncome,
						onChange: setMonthlyNetIncome,
						step: 5e3,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Existing Monthly EMIs (₹)",
						value: existingEmis,
						onChange: setExistingEmis,
						step: 1e3,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Interest Rate (% p.a.)",
						value: interestRate,
						onChange: setInterestRate,
						step: .25,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Loan Tenure (Years)",
						value: tenureYears,
						onChange: setTenureYears,
						min: 1,
						max: 30
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Bank FOIR Ratio (%)",
						value: foirPct,
						onChange: setFoirPct,
						min: 25,
						max: 65,
						suffix: "%"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
					label: "Estimated Maximum Loan Eligibility",
					value: formatINR(res.eligibleLoanAmount),
					highlight: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
					label: "Max Affordable Monthly EMI",
					value: formatINR(res.maxAffordableEmi),
					sub: `Based on ${res.foirPercent}% FOIR`
				})]
			})]
		});
	}
	if (mode === "annual-to-monthly" || mode === "monthly-to-annual") {
		const isToAnnual = mode === "monthly-to-annual";
		const annual = isToAnnual ? salaryConvertVal * 12 : salaryConvertVal;
		const monthly = annual / 12;
		const weekly = annual / 52;
		const daily = annual / 260;
		const hourly = daily / 8;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
				label: isToAnnual ? "Monthly Salary (₹)" : "Annual Salary / CTC (₹)",
				value: salaryConvertVal,
				onChange: setSalaryConvertVal,
				step: isToAnnual ? 5e3 : 5e4,
				prefix: "₹"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Annual (LPA)",
						value: formatINR(annual),
						highlight: isToAnnual,
						sub: `${(annual / 1e5).toFixed(2)} LPA`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Monthly",
						value: formatINR(monthly),
						highlight: !isToAnnual
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Weekly (52 wks)",
						value: formatINR(weekly)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Daily (260 work days)",
						value: formatINR(daily)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Hourly (8 hrs/day)",
						value: formatINR(hourly)
					})
				]
			})]
		});
	}
	const emiRes = calculateEmi(principal, interestRate, tenureYears * 12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Loan Amount (₹)",
						value: principal,
						onChange: setPrincipal,
						step: 5e4,
						prefix: "₹"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Annual Interest Rate (%)",
						value: interestRate,
						onChange: setInterestRate,
						step: .1,
						suffix: "%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
						label: "Tenure (Years)",
						value: tenureYears,
						onChange: setTenureYears,
						min: 1,
						max: 35
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Monthly EMI",
						value: formatINR(emiRes.emi),
						highlight: true,
						sub: `${emiRes.tenureMonths} monthly installments`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Total Interest Payable",
						value: formatINR(emiRes.totalInterest)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricBox, {
						label: "Total Repayment (Principal + Interest)",
						value: formatINR(emiRes.totalPayment)
					})
				]
			}),
			emiRes.yearlySchedule.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5",
								children: "Year"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 text-right",
								children: "Principal Paid"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 text-right",
								children: "Interest Paid"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 text-right",
								children: "Remaining Balance"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800",
						children: emiRes.yearlySchedule.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-4 py-2",
								children: ["Year ", row.year]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2 text-right",
								children: formatINR(row.principalPaid)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2 text-right",
								children: formatINR(row.interestPaid)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-2 text-right",
								children: formatINR(row.remainingBalance)
							})
						] }, row.year))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setPrincipal(1e6);
						setInterestRate(9);
						setTenureYears(10);
					},
					className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset defaults" })]
				})
			})
		]
	});
};
export { FinancialCalculatorWorkspace };

import { describe, it, expect } from 'vitest';
import {
  calculateIndianIncomeTax,
  calculateCtcToInHand,
  calculateSalaryHike,
  calculatePercentageChange,
  calculateHraExemption,
  calculateGratuity,
  calculatePfCorpus,
  calculateSimpleInterest,
  calculateCompoundInterest,
  calculateGst,
  calculateEmi,
  calculateFd,
  calculateRd,
  calculateSipReturn,
  calculateLoanEligibility,
  formatINR,
} from '../../src/features/calculators/financialEngine';
import {
  STANDARD_UNIT_CATEGORIES,
  convertLandArea,
  convertLandAreaToAll,
  convertStandardUnit,
  type StandardUnitCategoryId,
} from '../../src/features/land-converter/unitEngine';
import { extractYouTubeVideoId } from '../../src/features/youtube/YouTubeAssistantWorkspace';
import { PDFDocument, StandardFonts, degrees } from '@cantoo/pdf-lib';
import QRCode from 'qrcode';
import { marked } from 'marked';
import { Document, Packer, Paragraph } from 'docx';
import { analyzeResumeHeuristic } from '../../src/features/ats-checker/atsEngine';
import {
  parsePageRange,
  sanitizeFilename,
  computeCompressionSavings,
  formatBytes,
} from '../../src/utils/fileValidation';
import {
  isAllowedCurrencyProviderUrl,
  isValidCurrencyCode,
} from '../../server/services/currencyService';
import {
  setGlobalProgressTask,
  subscribeGlobalProgress,
  type ProgressSnapshot,
} from '../../src/utils/globalProgress';
import {
  TOOLS_REGISTRY,
  TOOL_CATEGORIES,
  getCategoryMeta,
  getToolsByCategory,
} from '../../src/config/toolsRegistry';
import { getCategoryTheme } from '../../src/config/categoryThemes';
import { generateMetadata, SITE_NAME } from '../../src/utils/generateMetadata';
import {
  ADS_ENABLED,
  WEB_ADSENSE_CONFIG,
  ANDROID_ADMOB_CONFIG,
  GOOGLE_TEST_ADMOB_IDS,
} from '../../src/config/monetization';
import { resolveApiUrl } from '../../src/platform/apiClient';

describe('Indian Financial Calculation Engine', () => {
  it('computes FY 2025-26 New Regime zero tax up to ₹12.75L for salaried taxpayers', () => {
    const res = calculateIndianIncomeTax({
      financialYear: 'FY2025-26',
      regime: 'new',
      grossAnnualIncome: 1_275_000,
      isSalaried: true,
    });
    expect(res.standardDeduction).toBe(75_000);
    expect(res.taxableIncome).toBe(1_200_000);
    expect(res.totalTax).toBe(0);
    expect(res.rebate87A).toBe(res.slabTax);
  });

  it('applies Section 87A marginal relief slightly above ₹12L taxable income in FY 2025-26 New Regime', () => {
    const res = calculateIndianIncomeTax({
      financialYear: 'FY2025-26',
      regime: 'new',
      grossAnnualIncome: 1_285_000, // taxable = 12,10,000 -> excess = 10,000
      isSalaried: true,
    });
    expect(res.taxableIncome).toBe(1_210_000);
    expect(res.marginalRelief).toBeGreaterThan(0);
    // Tax before cess should be capped at 10,000, plus 4% cess = 10,400
    expect(res.totalTax).toBe(10_400);
  });

  it('computes FY 2024-25 New Regime rebate up to ₹7.75L salaried gross', () => {
    const res = calculateIndianIncomeTax({
      financialYear: 'FY2024-25',
      regime: 'new',
      grossAnnualIncome: 775_000,
      isSalaried: true,
    });
    expect(res.standardDeduction).toBe(75_000);
    expect(res.taxableIncome).toBe(700_000);
    expect(res.totalTax).toBe(0);
  });

  it('applies Old Regime Chapter VI-A deductions and caps 80C at ₹1.5L', () => {
    const res = calculateIndianIncomeTax({
      financialYear: 'FY2025-26',
      regime: 'old',
      grossAnnualIncome: 1_000_000,
      isSalaried: true,
      deduction80C: 250_000, // capped to 150,000
      deduction80D: 25_000,
      hraExemption: 100_000,
    });
    expect(res.standardDeduction).toBe(50_000);
    expect(res.chapterVIDeductions).toBe(275_000);
    expect(res.taxableIncome).toBe(675_000);
    expect(res.totalTax).toBeGreaterThan(0);
  });

  it('calculates CTC to in-hand salary cleanly with positive monthly take-home', () => {
    const res = calculateCtcToInHand({
      annualCtc: 1_200_000,
      variablePayPercent: 10,
      basicPercentOfFixed: 40,
      hraPercentOfBasic: 40,
      pfMode: 'capped-1800',
      employerPfIncludedInCtc: true,
      includeGratuityInCtc: true,
      professionalTaxStateId: 'ap',
      financialYear: 'FY2025-26',
      regime: 'new',
    });
    expect(res.employerPfAnnual).toBe(21_600);
    expect(res.employeePfAnnual).toBe(21_600);
    expect(res.incomeTaxResult.totalTax).toBe(0);
    expect(res.annualInHand).toBeLessThan(res.annualCtc);
    expect(res.monthlyInHand).toBeGreaterThan(80_000);
  });

  it('calculates salary hike and percentage change accurately', () => {
    const hike = calculateSalaryHike(1_000_000, 25);
    expect(hike.hikeAmount).toBe(250_000);
    expect(hike.newSalary).toBe(1_250_000);

    const pct = calculatePercentageChange(800_000, 1_000_000);
    expect(pct.difference).toBe(200_000);
    expect(pct.percentChange).toBe(25);
  });

  it('computes HRA exemption correctly for metro vs non-metro cities', () => {
    const metro = calculateHraExemption({
      annualBasicPlusDa: 600_000,
      annualHraReceived: 300_000,
      annualRentPaid: 360_000,
      isMetroCity: true,
    });
    // min(300k, 360k-60k=300k, 50% of 600k=300k) = 300k
    expect(metro.exemptHra).toBe(300_000);
    expect(metro.taxableHra).toBe(0);

    const nonMetro = calculateHraExemption({
      annualBasicPlusDa: 600_000,
      annualHraReceived: 300_000,
      annualRentPaid: 360_000,
      isMetroCity: false,
    });
    // min(300k, 300k, 40% of 600k=240k) = 240k
    expect(nonMetro.exemptHra).toBe(240_000);
    expect(nonMetro.taxableHra).toBe(60_000);
  });

  it('calculates statutory gratuity formula (15 * basic * years) / 26', () => {
    const res = calculateGratuity(52_000, 10);
    expect(res.eligible).toBe(true);
    expect(res.gratuityAmount).toBe(300_000);
  });

  it('calculates GST exclusive and inclusive amounts cleanly', () => {
    const excl = calculateGst(10_000, 18, 'exclusive');
    expect(excl.gstAmount).toBe(1_800);
    expect(excl.cgst).toBe(900);
    expect(excl.sgst).toBe(900);
    expect(excl.totalAmount).toBe(11_800);

    const incl = calculateGst(11_800, 18, 'inclusive');
    expect(incl.baseAmount).toBe(10_000);
    expect(incl.gstAmount).toBe(1_800);
  });

  it('computes EMI, FD, RD, SIP, and Loan Eligibility reliably', () => {
    const emi = calculateEmi(1_000_000, 9, 120);
    expect(emi.emi).toBeCloseTo(12_668, -1);
    expect(emi.yearlySchedule.length).toBe(10);
    expect(emi.yearlySchedule[emi.yearlySchedule.length - 1].remainingBalance).toBe(0);

    const fd = calculateFd(100_000, 8, 5, 4);
    expect(fd.totalAmount).toBeGreaterThan(148_000);

    const rd = calculateRd(5_000, 7, 24);
    expect(rd.totalDeposited).toBe(120_000);
    expect(rd.maturityAmount).toBeGreaterThan(128_000);

    const sip = calculateSipReturn(10_000, 12, 10);
    expect(sip.investedAmount).toBe(1_200_000);
    expect(sip.totalValue).toBeGreaterThan(2_200_000);

    const elig = calculateLoanEligibility({
      monthlyNetIncome: 100_000,
      existingMonthlyEmis: 10_000,
      annualInterestRate: 8.5,
      tenureYears: 20,
      foirPercent: 50,
    });
    expect(elig.maxAffordableEmi).toBe(40_000);
    expect(elig.eligibleLoanAmount).toBeGreaterThan(4_500_000);
  });
});

describe('Indian Land Area & Standard Unit Converters', () => {
  it('enforces verified standard land conversion constants', () => {
    expect(convertLandArea(1, 'acre', 'sq_ft', 36)).toBeCloseTo(43_560, 6);
    expect(convertLandArea(1, 'acre', 'cent', 36)).toBeCloseTo(100, 6);
    expect(convertLandArea(1, 'sq_yd', 'sq_ft', 36)).toBeCloseTo(9, 6);
    expect(convertLandArea(1, 'cent', 'sq_ft', 36)).toBeCloseTo(435.6, 6);
    expect(convertLandArea(1, 'gunta', 'sq_ft', 36)).toBeCloseTo(1_089, 6);
    expect(convertLandArea(1, 'hectare', 'sq_m', 36)).toBeCloseTo(10_000, 4);
  });

  it('explicitly supports both 36 sq ft (Tirupati/Rayalaseema) and 72 sq ft (AP/Nellore) Ankanam conventions', () => {
    expect(convertLandArea(1, 'ankanam', 'sq_ft', 36)).toBeCloseTo(36, 6);
    expect(convertLandArea(1, 'ankanam', 'sq_yd', 36)).toBeCloseTo(4, 6);
    expect(convertLandArea(1, 'cent', 'ankanam', 36)).toBeCloseTo(12.1, 4);

    expect(convertLandArea(1, 'ankanam', 'sq_ft', 72)).toBeCloseTo(72, 6);
    expect(convertLandArea(1, 'ankanam', 'sq_yd', 72)).toBeCloseTo(8, 6);
    expect(convertLandArea(1, 'cent', 'ankanam', 72)).toBeCloseTo(6.05, 4);

    const allRows = convertLandAreaToAll(1, 'acre', 36);
    expect(allRows.length).toBeGreaterThanOrEqual(8);
  });

  it('converts standard units including temperature, length, weight, and data storage', () => {
    expect(convertStandardUnit('temperature', 0, 'c', 'f')).toBeCloseTo(32, 6);
    expect(convertStandardUnit('temperature', 100, 'c', 'f')).toBeCloseTo(212, 6);
    expect(convertStandardUnit('temperature', 0, 'c', 'k')).toBeCloseTo(273.15, 6);
    expect(convertStandardUnit('length', 1, 'km', 'm')).toBeCloseTo(1000, 6);
    expect(convertStandardUnit('weight', 1, 'kg', 'g')).toBeCloseTo(1000, 6);
    expect(convertStandardUnit('data-storage', 1, 'GB', 'MB')).toBeCloseTo(1024, 6);
  });
});

describe('File Validation, Page Range Parser & Helpers', () => {
  it('parses valid 1-based page ranges into sorted unique 0-based indices', () => {
    const res = parsePageRange('1-3, 5, 2, 7-8', 10);
    expect(res.error).toBeUndefined();
    expect(res.pages).toEqual([0, 1, 2, 4, 6, 7]);
  });

  it('rejects out-of-bounds and reversed page ranges', () => {
    expect(parsePageRange('1-12', 10).error).toBeTruthy();
    expect(parsePageRange('5-2', 10).error).toBeTruthy();
    expect(parsePageRange('abc', 10).error).toBeTruthy();
  });

  it('sanitizes unsafe filenames and calculates compression savings', () => {
    expect(sanitizeFilename('my ../report:final?.pdf')).toBe('my-..-report-final-.pdf');
    expect(formatBytes(1536)).toBe('1.50 KB');
    const savings = computeCompressionSavings(1000, 650);
    expect(savings.reduced).toBe(true);
    expect(savings.deltaBytes).toBe(350);
    expect(savings.percentChange).toBe(35);
  });
});

describe('ATS Heuristic Analyzer & Currency Validation', () => {
  it('scores a well-structured resume and compares keywords against a job description', () => {
    const resume = `
      Aarav Sharma
      aarav.sharma@example.com | +91 98765 43210 | https://github.com/aarav
      Professional Summary
      Full-stack TypeScript engineer who built scalable React and Node.js applications for 10000+ users.
      Work Experience
      Senior Software Engineer — Architected microservices, reduced API latency by 42%, automated CI pipelines, and delivered 15+ releases.
      Education
      B.Tech Computer Science, NIT Warangal, 2020
      Skills
      TypeScript, React, Node.js, PostgreSQL, Docker, Tailwind, Vitest
      Projects
      Built open-source PDF processing toolkit with 99% test coverage.
    `;
    const jd = 'Looking for a Senior Engineer skilled in TypeScript, React, Node.js, Docker, Kubernetes, GraphQL, PostgreSQL.';
    const analysis = analyzeResumeHeuristic(resume, jd);
    expect(analysis.overallScore).toBeGreaterThanOrEqual(60);
    expect(analysis.matchedKeywords).toContain('typescript');
    expect(analysis.matchedKeywords).toContain('react');
    expect(analysis.missingKeywords).toContain('kubernetes');
    expect(analysis.jdMatchPercent).not.toBeNull();
  });

  it('validates 3-letter ISO currency codes strictly', () => {
    expect(isValidCurrencyCode('USD')).toBe(true);
    expect(isValidCurrencyCode('INR')).toBe(true);
    expect(isValidCurrencyCode('usd')).toBe(false);
    expect(isValidCurrencyCode('US$')).toBe(false);
    expect(isValidCurrencyCode('EURO')).toBe(false);
    expect(isValidCurrencyCode('../etc')).toBe(false);
  });

  it('restricts currency provider URLs to allowlisted HTTPS hosts', () => {
    expect(isAllowedCurrencyProviderUrl('https://open.er-api.com/v6/latest')).toBe(true);
    expect(isAllowedCurrencyProviderUrl('https://api.frankfurter.app/latest')).toBe(true);
    expect(isAllowedCurrencyProviderUrl('http://open.er-api.com/v6/latest')).toBe(false);
    expect(isAllowedCurrencyProviderUrl('http://127.0.0.1:8080/latest')).toBe(false);
    expect(isAllowedCurrencyProviderUrl('http://169.254.169.254/latest/meta-data/')).toBe(false);
    expect(isAllowedCurrencyProviderUrl('https://evil.example.com/rates')).toBe(false);
  });
});

describe('Global Progress Indicator & Category Theme Coverage', () => {
  it('tracks concurrent determinate and indeterminate background tasks and resets cleanly', () => {
    let latest: ProgressSnapshot = { active: false, progress: null, label: '' };
    const unsub = subscribeGlobalProgress((snap) => {
      latest = snap;
    });

    setGlobalProgressTask('pdf-task', true, 40, 'Compressing PDF');
    expect(latest.active).toBe(true);
    expect(latest.progress).toBe(40);
    expect(latest.label).toBe('Compressing PDF');

    setGlobalProgressTask('video-task', true, 80, 'Trimming video');
    expect(latest.progress).toBe(60);

    setGlobalProgressTask('pdf-task', false);
    expect(latest.active).toBe(true);
    expect(latest.progress).toBe(80);

    setGlobalProgressTask('video-task', false);
    expect(latest.active).toBe(false);
    expect(latest.progress).toBeNull();
    unsub();
  });

  it('defines a complete accessible color theme for every tool category', () => {
    for (const cat of TOOL_CATEGORIES) {
      const theme = getCategoryTheme(cat.id);
      expect(theme.iconSurface).toBeTruthy();
      expect(theme.solidBadge).toBeTruthy();
      expect(theme.cardHoverBorder).toBeTruthy();
    }
  });
});

describe('Dynamic SEO generateMetadata Helper', () => {
  it('generates SEO title, clamped description, canonical URL, and rich JSON-LD for active tool pages', () => {
    const tool = TOOLS_REGISTRY[0];
    expect(tool).toBeDefined();
    const category = getCategoryMeta(tool.category);
    const meta = generateMetadata({
      tool,
      category,
      origin: 'https://toolcabin.app',
    });

    expect(meta.title).toContain(tool.name);
    expect(meta.title).toContain(SITE_NAME);
    expect(meta.description.length).toBeLessThanOrEqual(160);
    expect(meta.canonicalPath).toBe(`/tools/${tool.slug}`);
    expect(meta.keywords).toContain(SITE_NAME);

    const graph = (meta.jsonLd as { '@graph': Array<{ '@type': string }> })['@graph'];
    const types = graph.map((node) => node['@type']);
    expect(types).toContain('SoftwareApplication');
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('HowTo');
    expect(types).toContain('FAQPage');
  });

  it('generates CollectionPage + ItemList metadata for category pages', () => {
    const category = TOOL_CATEGORIES[0];
    const categoryTools = getToolsByCategory(category.id);
    const meta = generateMetadata({
      category,
      categoryTools,
      origin: 'https://toolcabin.app',
    });

    expect(meta.title).toContain(category.name);
    expect(meta.title).toContain(SITE_NAME);
    expect(meta.canonicalPath).toBe(`/categories/${category.id}`);
    expect(meta.description.length).toBeLessThanOrEqual(160);

    const graph = (meta.jsonLd as { '@graph': Array<{ '@type': string }> })['@graph'];
    const types = graph.map((node) => node['@type']);
    expect(types).toContain('CollectionPage');
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('ItemList');
  });

  it('falls back cleanly to branded ToolCabin default metadata for generic pages', () => {
    const meta = generateMetadata({ canonicalPath: '/' });
    expect(meta.title).toContain('ToolCabin');
    expect(meta.canonicalPath).toBe('/');
    expect(meta.description.length).toBeGreaterThan(20);
    expect(meta.description.length).toBeLessThanOrEqual(160);
  });
});

describe('Monetization Separation & Capacitor Platform Safety', () => {
  it('keeps ADS_ENABLED disabled by default across both Website AdSense and Android AdMob', () => {
    expect(ADS_ENABLED).toBe(false);
    expect(WEB_ADSENSE_CONFIG.enabled).toBe(false);
    expect(ANDROID_ADMOB_CONFIG.enabled).toBe(false);
  });

  it('uses official Google test AdMob IDs in development and keeps AdSense separate from AdMob', () => {
    expect(GOOGLE_TEST_ADMOB_IDS.appId).toBe('ca-app-pub-3940256099942544~3347511713');
    expect(GOOGLE_TEST_ADMOB_IDS.banner).toBe('ca-app-pub-3940256099942544/6300978111');
    expect(GOOGLE_TEST_ADMOB_IDS.native).toBe('ca-app-pub-3940256099942544/2247696110');
    expect(GOOGLE_TEST_ADMOB_IDS.rewarded).toBe('ca-app-pub-3940256099942544/5224354917');
    expect(WEB_ADSENSE_CONFIG.publisherId).not.toBe(GOOGLE_TEST_ADMOB_IDS.appId);
  });

  it('resolves relative API paths cleanly on web builds', () => {
    expect(resolveApiUrl('/api/currency/rates?base=USD')).toBe('/api/currency/rates?base=USD');
    expect(resolveApiUrl('api/youtube/oembed?id=dQw4w9WgXcQ')).toBe('/api/youtube/oembed?id=dQw4w9WgXcQ');
  });
});

describe('Full Tool Registry & Engine Integrity Audit (All 129 Tools)', () => {
  it('validates unique slugs, valid categories, supported engines, and SEO metadata for every registered tool', () => {
    const validCategories = new Set(TOOL_CATEGORIES.map((c) => c.id));
    const supportedEngines = new Set([
      'pdf',
      'image',
      'video',
      'audio',
      'calculator',
      'land-converter',
      'unit-converter',
      'currency',
      'resume',
      'ats',
      'text',
      'developer',
      'qr-barcode',
      'youtube',
    ]);
    const seenSlugs = new Set<string>();

    expect(TOOLS_REGISTRY.length).toBeGreaterThanOrEqual(120);
    for (const tool of TOOLS_REGISTRY) {
      expect(seenSlugs.has(tool.slug)).toBe(false);
      seenSlugs.add(tool.slug);
      expect(validCategories.has(tool.category)).toBe(true);
      expect(supportedEngines.has(tool.engine)).toBe(true);
      expect(tool.name.trim().length).toBeGreaterThan(2);
      expect(tool.shortDescription.trim().length).toBeGreaterThan(10);
      expect(tool.mode.trim().length).toBeGreaterThan(0);

      const category = getCategoryMeta(tool.category);
      const seo = generateMetadata({ tool, category, origin: 'https://toolcabin.app' });
      expect(seo.title).toContain(tool.name);
      expect(seo.description.length).toBeLessThanOrEqual(160);
    }
  });

  it('extracts 11-character YouTube Video IDs across all official URL formats and rejects invalid input', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?si=test123')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://www.youtube.com/live/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://music.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('Watch this https://youtu.be/dQw4w9WgXcQ right now')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeVideoId('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(extractYouTubeVideoId('not-a-valid-id')).toBeNull();
  });

  it('verifies every standard unit converter category produces finite results across all units', () => {
    const categories = Object.keys(STANDARD_UNIT_CATEGORIES) as StandardUnitCategoryId[];
    expect(categories.length).toBeGreaterThanOrEqual(8);
    for (const catId of categories) {
      const spec = STANDARD_UNIT_CATEGORIES[catId];
      expect(spec.units.length).toBeGreaterThanOrEqual(2);
      const first = spec.units[0].id;
      for (const unit of spec.units) {
        const forward = convertStandardUnit(catId, 100, first, unit.id);
        const back = convertStandardUnit(catId, forward, unit.id, first);
        expect(Number.isFinite(forward)).toBe(true);
        expect(back).toBeCloseTo(100, 3);
      }
    }
  });

  it('verifies PF corpus, simple/compound interest, and INR formatting', () => {
    const pf = calculatePfCorpus({
      monthlyBasic: 40_000,
      employeePercent: 12,
      employerPercent: 12,
      annualInterestRate: 8.25,
      years: 10,
    });
    expect(pf.maturityBalance).toBeGreaterThan(pf.totalContribution);

    const si = calculateSimpleInterest(100_000, 10, 2);
    expect(si.interest).toBe(20_000);
    expect(si.totalAmount).toBe(120_000);

    const ci = calculateCompoundInterest(100_000, 10, 2, 1);
    expect(ci.totalAmount).toBeCloseTo(121_000, 1);
    expect(formatINR(125000)).toContain('₹');
  });

  it('smoke-tests real PDF, QR Code, Markdown, and DOCX processing libraries end-to-end', async () => {
    // 1. PDF creation, merge, rotation, and text watermarking via @cantoo/pdf-lib
    const pdfA = await PDFDocument.create();
    const font = await pdfA.embedFont(StandardFonts.Helvetica);
    const pageA = pdfA.addPage([595, 842]);
    pageA.drawText('ToolCabin PDF Test Page 1', { x: 50, y: 760, size: 16, font });
    pageA.setRotation(degrees(90));
    const bytesA = await pdfA.save();

    const pdfB = await PDFDocument.create();
    pdfB.addPage([595, 842]);
    const bytesB = await pdfB.save();

    const merged = await PDFDocument.create();
    const loadedA = await PDFDocument.load(bytesA, { ignoreEncryption: true });
    const loadedB = await PDFDocument.load(bytesB, { ignoreEncryption: true });
    const [copiedA] = await merged.copyPages(loadedA, [0]);
    const [copiedB] = await merged.copyPages(loadedB, [0]);
    merged.addPage(copiedA);
    merged.addPage(copiedB);
    const mergedBytes = await merged.save();
    expect(mergedBytes.length).toBeGreaterThan(500);

    const reloaded = await PDFDocument.load(mergedBytes);
    expect(reloaded.getPageCount()).toBe(2);

    // 2. QR Code SVG generation
    const qrSvg = await QRCode.toString('https://toolcabin.app', { type: 'svg' });
    expect(qrSvg).toContain('<svg');

    // 3. Markdown rendering
    const renderedHtml = await marked.parse('# ToolCabin\n\n- Fast\n- Local');
    expect(renderedHtml).toContain('<h1>ToolCabin</h1>');

    // 4. DOCX generation via docx Packer
    const doc = new Document({
      sections: [{ children: [new Paragraph('ToolCabin Resume Export Test')] }],
    });
    const docxBuffer = await Packer.toBuffer(doc);
    expect(docxBuffer.byteLength).toBeGreaterThan(1000);
  });
});


import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { triggerBlobDownload } from '../../utils/fileValidation';
import { useGlobalProgressSync } from '../../utils/globalProgress';

type ResumeTemplateId =
  | 'modern'
  | 'minimal'
  | 'ats'
  | 'software-engineer'
  | 'qa-automation'
  | 'sdet'
  | 'fresher'
  | 'experienced'
  | 'traditional';

type SectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'certifications'
  | 'achievements'
  | 'languages';

interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  bullets: string;
}

interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  details: string;
}

interface ProjectItem {
  name: string;
  tech: string;
  description: string;
}

interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  summary: string;
  skills: string;
  certifications: string;
  achievements: string;
  languages: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
}

const TEMPLATES: Array<{ id: ResumeTemplateId; name: string; defaultOrder: SectionKey[] }> = [
  { id: 'modern', name: 'Modern Professional', defaultOrder: ['summary', 'experience', 'skills', 'projects', 'education', 'certifications', 'achievements', 'languages'] },
  { id: 'minimal', name: 'Minimal', defaultOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements', 'languages'] },
  { id: 'ats', name: 'ATS-Friendly', defaultOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications', 'achievements', 'languages'] },
  { id: 'software-engineer', name: 'Software Engineer', defaultOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications', 'achievements', 'languages'] },
  { id: 'qa-automation', name: 'QA Automation Engineer', defaultOrder: ['summary', 'skills', 'experience', 'projects', 'certifications', 'education', 'achievements', 'languages'] },
  { id: 'sdet', name: 'SDET', defaultOrder: ['summary', 'skills', 'experience', 'projects', 'certifications', 'education', 'achievements', 'languages'] },
  { id: 'fresher', name: 'Fresher / Graduate', defaultOrder: ['summary', 'education', 'projects', 'skills', 'certifications', 'achievements', 'experience', 'languages'] },
  { id: 'experienced', name: 'Experienced Professional', defaultOrder: ['summary', 'experience', 'achievements', 'skills', 'education', 'certifications', 'projects', 'languages'] },
  { id: 'traditional', name: 'Traditional Professional', defaultOrder: ['summary', 'experience', 'education', 'skills', 'certifications', 'achievements', 'projects', 'languages'] },
];

const SECTION_LABELS: Record<SectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  projects: 'Key Projects',
  skills: 'Skills & Technologies',
  education: 'Education',
  certifications: 'Certifications',
  achievements: 'Achievements',
  languages: 'Languages',
};

const DEFAULT_DATA: ResumeData = {
  fullName: 'Aarav Sharma',
  headline: 'Senior Software Development Engineer in Test (SDET)',
  email: 'aarav.sharma@example.com',
  phone: '+91 98765 43210',
  location: 'Bengaluru, India',
  linkedin: 'linkedin.com/in/aaravsharma',
  portfolio: 'github.com/aaravsharma',
  summary:
    'Detail-oriented Software & QA Automation Engineer with 4+ years of experience designing resilient Playwright/Selenium test frameworks, CI/CD quality gates, and API validation pipelines for high-traffic web applications.',
  skills:
    'TypeScript, Java, Playwright, Selenium WebDriver, Cypress, REST Assured, GitHub Actions, Docker, SQL, Performance Testing (k6)',
  certifications: 'ISTQB Certified Tester Foundation Level (CTFL)\nAWS Certified Cloud Practitioner',
  achievements:
    'Reduced regression suite execution time by 62% through parallelized browser shards.\nCut production escaped defects by 41% across 3 quarterly releases.',
  languages: 'English (Fluent), Telugu (Native), Hindi (Conversational)',
  experience: [
    {
      role: 'Senior QA Automation Engineer',
      company: 'FinStack Technologies',
      period: '2023 – Present',
      bullets:
        'Architected end-to-end Playwright + TypeScript framework covering 420+ critical checkout and payment flows.\nIntegrated automated API contract tests into GitHub Actions, blocking breaking schema regressions prior to merge.',
    },
    {
      role: 'Software Test Engineer',
      company: 'CloudWave Systems',
      period: '2021 – 2023',
      bullets:
        'Automated cross-browser UI & REST API test suites in Java, Selenium, and TestNG.\nCollaborated with backend engineers to triage latency bottlenecks and improve API SLA compliance to 99.95%.',
    },
  ],
  education: [
    {
      degree: 'B.Tech in Computer Science & Engineering',
      institution: 'Sri Venkateswara University College of Engineering',
      period: '2017 – 2021',
      details: 'CGPA: 8.6 / 10',
    },
  ],
  projects: [
    {
      name: 'Unified API & UI Quality Dashboard',
      tech: 'TypeScript, Playwright, Node.js, PostgreSQL',
      description:
        'Built an internal flakiness tracker and automated test reporter that categorized failure roots across 8 microservices.',
    },
  ],
};

const DRAFT_KEY = 'toolnest-resume-draft-v1';

export const ResumeBuilderWorkspace: React.FC = () => {
  const [template, setTemplate] = useState<ResumeTemplateId>('modern');
  const [accentColor, setAccentColor] = useState('#1d4ed8');
  const [fontStyle, setFontStyle] = useState<'sans' | 'serif' | 'mono-headings'>('sans');
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(TEMPLATES[0].defaultOrder);
  const [hiddenSections, setHiddenSections] = useState<Set<SectionKey>>(new Set());
  const [allowLocalSave, setAllowLocalSave] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(DRAFT_KEY));
    } catch {
      return false;
    }
  });
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return { ...DEFAULT_DATA, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_DATA;
  });
  const [exportingDocx, setExportingDocx] = useState(false);

  useGlobalProgressSync(exportingDocx, null, 'Generating DOCX resume');

  useEffect(() => {
    try {
      if (allowLocalSave) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      } else {
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [allowLocalSave, data]);

  const handleTemplateSelect = (id: ResumeTemplateId) => {
    setTemplate(id);
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (tpl) setSectionOrder(tpl.defaultOrder);
    if (id === 'ats' || id === 'traditional') {
      setAccentColor('#0f172a');
    } else if (id === 'sdet' || id === 'software-engineer') {
      setAccentColor('#1d4ed8');
    }
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sectionOrder.length) return;
    const next = [...sectionOrder];
    [next[index], next[target]] = [next[target], next[index]];
    setSectionOrder(next);
  };

  const toggleSection = (key: SectionKey) => {
    setHiddenSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx');
      const children: InstanceType<typeof Paragraph>[] = [
        new Paragraph({
          text: data.fullName || 'Resume',
          heading: HeadingLevel.TITLE,
          spacing: { after: 80 },
        }),
        new Paragraph({
          children: [new TextRun({ text: data.headline, bold: true })],
          spacing: { after: 80 },
        }),
        new Paragraph({
          children: [
            new TextRun(
              [data.email, data.phone, data.location, data.linkedin, data.portfolio]
                .filter(Boolean)
                .join('  |  ')
            ),
          ],
          spacing: { after: 200 },
        }),
      ];

      for (const sec of sectionOrder) {
        if (hiddenSections.has(sec)) continue;
        if (sec === 'summary' && data.summary.trim()) {
          children.push(new Paragraph({ text: 'PROFESSIONAL SUMMARY', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          children.push(new Paragraph({ text: data.summary, spacing: { after: 140 } }));
        } else if (sec === 'skills' && data.skills.trim()) {
          children.push(new Paragraph({ text: 'SKILLS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          children.push(new Paragraph({ text: data.skills, spacing: { after: 140 } }));
        } else if (sec === 'experience' && data.experience.length > 0) {
          children.push(new Paragraph({ text: 'WORK EXPERIENCE', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          data.experience.forEach((exp) => {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `${exp.role} — ${exp.company}`, bold: true }),
                  new TextRun({ text: `  (${exp.period})` }),
                ],
                spacing: { before: 80, after: 40 },
              })
            );
            exp.bullets
              .split('\n')
              .map((b) => b.trim())
              .filter(Boolean)
              .forEach((b) => {
                children.push(new Paragraph({ text: `• ${b}`, spacing: { after: 40 } }));
              });
          });
        } else if (sec === 'projects' && data.projects.length > 0) {
          children.push(new Paragraph({ text: 'PROJECTS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          data.projects.forEach((proj) => {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: proj.name, bold: true }),
                  new TextRun({ text: proj.tech ? ` (${proj.tech})` : '' }),
                ],
                spacing: { before: 80, after: 40 },
              })
            );
            children.push(new Paragraph({ text: proj.description, spacing: { after: 80 } }));
          });
        } else if (sec === 'education' && data.education.length > 0) {
          children.push(new Paragraph({ text: 'EDUCATION', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          data.education.forEach((ed) => {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `${ed.degree} — ${ed.institution}`, bold: true }),
                  new TextRun({ text: ` (${ed.period}) ${ed.details}` }),
                ],
                spacing: { after: 80 },
              })
            );
          });
        } else if (sec === 'certifications' && data.certifications.trim()) {
          children.push(new Paragraph({ text: 'CERTIFICATIONS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          data.certifications.split('\n').filter(Boolean).forEach((line) => children.push(new Paragraph({ text: `• ${line}` })));
        } else if (sec === 'achievements' && data.achievements.trim()) {
          children.push(new Paragraph({ text: 'ACHIEVEMENTS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          data.achievements.split('\n').filter(Boolean).forEach((line) => children.push(new Paragraph({ text: `• ${line}` })));
        } else if (sec === 'languages' && data.languages.trim()) {
          children.push(new Paragraph({ text: 'LANGUAGES', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
          children.push(new Paragraph({ text: data.languages }));
        }
      }

      const doc = new Document({ sections: [{ children }] });
      const blob = await Packer.toBlob(doc);
      triggerBlobDownload(blob, `${data.fullName || 'resume'}-toolnest.docx`);
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportPdfDirect = async () => {
    const { PDFDocument, StandardFonts, rgb } = await import('@cantoo/pdf-lib');
    const pdfDoc = await PDFDocument.create();
    const fontRegular = await pdfDoc.embedFont(
      fontStyle === 'serif' ? StandardFonts.TimesRoman : StandardFonts.Helvetica
    );
    const fontBold = await pdfDoc.embedFont(
      fontStyle === 'serif' ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold
    );

    const pageW = 595.28;
    const pageH = 841.89;
    const margin = 48;
    const maxW = pageW - margin * 2;
    let page = pdfDoc.addPage([pageW, pageH]);
    let y = pageH - margin;

    const clean = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, ' ');
    const ensureSpace = (needed: number) => {
      if (y - needed < margin) {
        page = pdfDoc.addPage([pageW, pageH]);
        y = pageH - margin;
      }
    };

    const drawWrapped = (text: string, size: number, bold = false, color = rgb(0.12, 0.14, 0.18)) => {
      const f = bold ? fontBold : fontRegular;
      const words = clean(text).split(/\s+/).filter(Boolean);
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (f.widthOfTextAtSize(test, size) <= maxW) {
          line = test;
        } else {
          ensureSpace(size + 5);
          page.drawText(line, { x: margin, y, size, font: f, color });
          y -= size + 4.5;
          line = w;
        }
      }
      if (line) {
        ensureSpace(size + 5);
        page.drawText(line, { x: margin, y, size, font: f, color });
        y -= size + 5;
      }
    };

    // Header
    drawWrapped(data.fullName || 'Your Name', 20, true, rgb(0.06, 0.09, 0.16));
    if (data.headline) drawWrapped(data.headline, 11, true, rgb(0.15, 0.35, 0.72));
    drawWrapped([data.email, data.phone, data.location, data.linkedin, data.portfolio].filter(Boolean).join('  |  '), 9, false, rgb(0.35, 0.4, 0.48));
    y -= 8;

    for (const sec of sectionOrder) {
      if (hiddenSections.has(sec)) continue;
      const drawHeading = (title: string) => {
        y -= 6;
        ensureSpace(26);
        page.drawText(title.toUpperCase(), { x: margin, y, size: 10, font: fontBold, color: rgb(0.15, 0.35, 0.72) });
        y -= 4;
        page.drawLine({ start: { x: margin, y }, end: { x: pageW - margin, y }, thickness: 0.7, color: rgb(0.8, 0.84, 0.9) });
        y -= 13;
      };

      if (sec === 'summary' && data.summary.trim()) {
        drawHeading('Professional Summary');
        drawWrapped(data.summary, 10);
      } else if (sec === 'skills' && data.skills.trim()) {
        drawHeading('Skills');
        drawWrapped(data.skills, 10);
      } else if (sec === 'experience' && data.experience.length > 0) {
        drawHeading('Work Experience');
        data.experience.forEach((e) => {
          drawWrapped(`${e.role} — ${e.company} (${e.period})`, 10.5, true);
          e.bullets.split('\n').filter(Boolean).forEach((b) => drawWrapped(`• ${b.trim()}`, 9.5));
          y -= 4;
        });
      } else if (sec === 'projects' && data.projects.length > 0) {
        drawHeading('Projects');
        data.projects.forEach((p) => {
          drawWrapped(`${p.name}${p.tech ? ` | ${p.tech}` : ''}`, 10.5, true);
          drawWrapped(p.description, 9.5);
          y -= 3;
        });
      } else if (sec === 'education' && data.education.length > 0) {
        drawHeading('Education');
        data.education.forEach((ed) => {
          drawWrapped(`${ed.degree} — ${ed.institution} (${ed.period}) ${ed.details}`, 10);
        });
      } else if (sec === 'certifications' && data.certifications.trim()) {
        drawHeading('Certifications');
        data.certifications.split('\n').filter(Boolean).forEach((l) => drawWrapped(`• ${l}`, 9.5));
      } else if (sec === 'achievements' && data.achievements.trim()) {
        drawHeading('Achievements');
        data.achievements.split('\n').filter(Boolean).forEach((l) => drawWrapped(`• ${l}`, 9.5));
      } else if (sec === 'languages' && data.languages.trim()) {
        drawHeading('Languages');
        drawWrapped(data.languages, 10);
      }
    }

    const bytes = await pdfDoc.save();
    triggerBlobDownload(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), `${data.fullName || 'resume'}-toolnest.pdf`);
  };

  const previewFontClass =
    fontStyle === 'serif' ? 'font-serif' : fontStyle === 'mono-headings' ? 'font-sans' : 'font-sans';

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Template:
            <select
              value={template}
              onChange={(e) => handleTemplateSelect(e.target.value as ResumeTemplateId)}
              className="ml-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Typography:
            <select
              value={fontStyle}
              onChange={(e) => setFontStyle(e.target.value as typeof fontStyle)}
              className="ml-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="sans">Modern Sans</option>
              <option value="serif">Executive Serif</option>
              <option value="mono-headings">Technical Mono Headings</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Accent:</span>
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-7 w-9 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportPdfDirect}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportDocx}
            disabled={exportingDocx}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{exportingDocx ? 'Generating...' : 'Download DOCX'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {/* Explicit Local Draft Consent */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={allowLocalSave}
            onChange={(e) => setAllowLocalSave(e.target.checked)}
            className="accent-blue-600"
          />
          <span>Save draft locally in this browser only (off by default — never sent to a server)</span>
        </label>
        <button
          type="button"
          onClick={() => setData(DEFAULT_DATA)}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset sample data</span>
        </button>
      </div>

      {/* Split Editor + Live Preview */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Editor */}
        <div className="no-print space-y-6 lg:col-span-5">
          {/* Contact Details */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Personal &amp; Contact Information</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input value={data.fullName} onChange={(e) => setData({ ...data, fullName: e.target.value })} placeholder="Full Name" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={data.headline} onChange={(e) => setData({ ...data, headline: e.target.value })} placeholder="Job Title / Headline" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} placeholder="Email" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })} placeholder="Phone" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={data.location} onChange={(e) => setData({ ...data, location: e.target.value })} placeholder="City, Country" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={data.linkedin} onChange={(e) => setData({ ...data, linkedin: e.target.value })} placeholder="LinkedIn URL" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={data.portfolio} onChange={(e) => setData({ ...data, portfolio: e.target.value })} placeholder="GitHub / Portfolio" className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
            </div>
          </div>

          {/* Section Order & Visibility */}
          <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Section Order &amp; Visibility</h3>
            <div className="space-y-1.5">
              {sectionOrder.map((sec, idx) => (
                <div key={sec} className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={!hiddenSections.has(sec)} onChange={() => toggleSection(sec)} className="accent-blue-600" />
                    <span>{SECTION_LABELS[sec]}</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} aria-label="Move section up" className="p-0.5 text-slate-500 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === sectionOrder.length - 1} aria-label="Move section down" className="p-0.5 text-slate-500 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary & Skills */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
              Professional Summary
              <textarea rows={3} value={data.summary} onChange={(e) => setData({ ...data, summary: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
              Skills (comma-separated)
              <textarea rows={2} value={data.skills} onChange={(e) => setData({ ...data, skills: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
          </div>

          {/* Experience */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Work Experience</h3>
              <button
                type="button"
                onClick={() => setData({ ...data, experience: [...data.experience, { role: '', company: '', period: '', bullets: '' }] })}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Plus className="h-3.5 w-3.5" /> Add Role
              </button>
            </div>
            {data.experience.map((exp, idx) => (
              <div key={idx} className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex justify-between gap-2">
                  <input value={exp.role} onChange={(e) => { const next = [...data.experience]; next[idx] = { ...exp, role: e.target.value }; setData({ ...data, experience: next }); }} placeholder="Role / Title" className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <button type="button" onClick={() => setData({ ...data, experience: data.experience.filter((_, i) => i !== idx) })} aria-label="Delete role" className="text-slate-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input value={exp.company} onChange={(e) => { const next = [...data.experience]; next[idx] = { ...exp, company: e.target.value }; setData({ ...data, experience: next }); }} placeholder="Company" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <input value={exp.period} onChange={(e) => { const next = [...data.experience]; next[idx] = { ...exp, period: e.target.value }; setData({ ...data, experience: next }); }} placeholder="2023 – Present" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                </div>
                <textarea rows={3} value={exp.bullets} onChange={(e) => { const next = [...data.experience]; next[idx] = { ...exp, bullets: e.target.value }; setData({ ...data, experience: next }); }} placeholder="One impact bullet per line" className="w-full rounded border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              </div>
            ))}
          </div>

          {/* Education & Projects */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Education</h3>
              <button
                type="button"
                onClick={() => setData({ ...data, education: [...data.education, { degree: '', institution: '', period: '', details: '' }] })}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {data.education.map((ed, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-2 dark:border-slate-800">
                <input value={ed.degree} onChange={(e) => { const next = [...data.education]; next[idx] = { ...ed, degree: e.target.value }; setData({ ...data, education: next }); }} placeholder="Degree" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                <input value={ed.institution} onChange={(e) => { const next = [...data.education]; next[idx] = { ...ed, institution: e.target.value }; setData({ ...data, education: next }); }} placeholder="University / School" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                <input value={ed.period} onChange={(e) => { const next = [...data.education]; next[idx] = { ...ed, period: e.target.value }; setData({ ...data, education: next }); }} placeholder="Period" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                <input value={ed.details} onChange={(e) => { const next = [...data.education]; next[idx] = { ...ed, details: e.target.value }; setData({ ...data, education: next }); }} placeholder="CGPA / Honors" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Projects</h3>
              <button
                type="button"
                onClick={() => setData({ ...data, projects: [...data.projects, { name: '', tech: '', description: '' }] })}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {data.projects.map((p, idx) => (
              <div key={idx} className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="grid grid-cols-2 gap-2">
                  <input value={p.name} onChange={(e) => { const next = [...data.projects]; next[idx] = { ...p, name: e.target.value }; setData({ ...data, projects: next }); }} placeholder="Project Name" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <input value={p.tech} onChange={(e) => { const next = [...data.projects]; next[idx] = { ...p, tech: e.target.value }; setData({ ...data, projects: next }); }} placeholder="Tech Stack" className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                </div>
                <textarea rows={2} value={p.description} onChange={(e) => { const next = [...data.projects]; next[idx] = { ...p, description: e.target.value }; setData({ ...data, projects: next }); }} placeholder="Project impact & outcome" className="w-full rounded border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <label className="block text-xs font-semibold">
              Certifications (one per line)
              <textarea rows={2} value={data.certifications} onChange={(e) => setData({ ...data, certifications: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="block text-xs font-semibold">
              Achievements (one per line)
              <textarea rows={2} value={data.achievements} onChange={(e) => setData({ ...data, achievements: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="block text-xs font-semibold">
              Languages
              <input value={data.languages} onChange={(e) => setData({ ...data, languages: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
          </div>
        </div>

        {/* Right Live A4 Preview */}
        <div className="lg:col-span-7">
          <div
            className={`print-only-resume sticky top-20 rounded-xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm ${previewFontClass}`}
          >
            {/* Preview Header */}
            <div
              className={`border-b pb-4 ${
                template === 'traditional' || template === 'minimal' ? 'text-center' : 'text-left'
              }`}
              style={{ borderColor: `${accentColor}40` }}
            >
              <h2 className="text-2xl font-bold tracking-tight text-slate-950">
                {data.fullName || 'Your Full Name'}
              </h2>
              {data.headline && (
                <p className="mt-1 text-sm font-semibold" style={{ color: accentColor }}>
                  {data.headline}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-600">
                {[data.email, data.phone, data.location, data.linkedin, data.portfolio]
                  .filter(Boolean)
                  .join('  ·  ')}
              </p>
            </div>

            {/* Dynamic Ordered Sections */}
            <div className="mt-5 space-y-5">
              {sectionOrder.map((sec) => {
                if (hiddenSections.has(sec)) return null;
                const headingClass = `mb-2 border-b border-slate-200 pb-1 text-xs font-bold tracking-wider uppercase ${
                  fontStyle === 'mono-headings' ? 'font-mono' : ''
                }`;

                if (sec === 'summary' && data.summary.trim()) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Professional Summary</h3>
                      <p className="text-xs leading-relaxed text-slate-700">{data.summary}</p>
                    </section>
                  );
                }
                if (sec === 'skills' && data.skills.trim()) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Skills &amp; Technologies</h3>
                      <p className="text-xs leading-relaxed text-slate-700">{data.skills}</p>
                    </section>
                  );
                }
                if (sec === 'experience' && data.experience.length > 0) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Work Experience</h3>
                      <div className="space-y-3">
                        {data.experience.map((exp, i) => (
                          <div key={i}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900">
                                {exp.role} {exp.company ? `— ${exp.company}` : ''}
                              </p>
                              <span className="font-mono text-[11px] text-slate-500">{exp.period}</span>
                            </div>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                              {exp.bullets.split('\n').filter(Boolean).map((b, bi) => (
                                <li key={bi}>{b.trim()}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                }
                if (sec === 'projects' && data.projects.length > 0) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Projects</h3>
                      <div className="space-y-2.5">
                        {data.projects.map((p, i) => (
                          <div key={i}>
                            <p className="text-xs font-bold text-slate-900">
                              {p.name} {p.tech && <span className="font-normal text-slate-500">· {p.tech}</span>}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{p.description}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                }
                if (sec === 'education' && data.education.length > 0) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Education</h3>
                      <div className="space-y-2">
                        {data.education.map((ed, i) => (
                          <div key={i} className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                            <div>
                              <strong className="text-slate-900">{ed.degree}</strong> — {ed.institution}
                              {ed.details && <span className="text-slate-500"> · {ed.details}</span>}
                            </div>
                            <span className="font-mono text-[11px] text-slate-500">{ed.period}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                }
                if (sec === 'certifications' && data.certifications.trim()) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Certifications</h3>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                        {data.certifications.split('\n').filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}
                      </ul>
                    </section>
                  );
                }
                if (sec === 'achievements' && data.achievements.trim()) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Achievements</h3>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                        {data.achievements.split('\n').filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}
                      </ul>
                    </section>
                  );
                }
                if (sec === 'languages' && data.languages.trim()) {
                  return (
                    <section key={sec}>
                      <h3 className={headingClass} style={{ color: accentColor }}>Languages</h3>
                      <p className="text-xs text-slate-700">{data.languages}</p>
                    </section>
                  );
                }
                return null;
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

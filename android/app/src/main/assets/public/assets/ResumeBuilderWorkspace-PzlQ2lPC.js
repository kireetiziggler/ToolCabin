const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/es-CFKcXuJ_.js","assets/index-IL67OyNZ.js","assets/index-bdHwF9o6.css"])))=>i.map(i=>d[i]);
import { C as FileText, F as __toESM, O as createLucideIcon, _ as Trash2, f as __vitePreload, k as require_react, l as require_jsx_runtime, n as useGlobalProgressSync, s as triggerBlobDownload, w as Download } from "./index-IL67OyNZ.js";
import { n as ArrowDown, t as ArrowUp } from "./arrow-up-CZwWdU3F.js";
import { t as RotateCcw } from "./rotate-ccw-YE2A_rLF.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plus = createLucideIcon("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Printer = createLucideIcon("printer", [
	["path", {
		d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
		key: "143wyd"
	}],
	["path", {
		d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",
		key: "1itne7"
	}],
	["rect", {
		x: "6",
		y: "14",
		width: "12",
		height: "8",
		rx: "1",
		key: "1ue0tg"
	}]
]);
// src/features/resume/ResumeBuilderWorkspace.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var TEMPLATES = [
	{
		id: "modern",
		name: "Modern Professional",
		defaultOrder: [
			"summary",
			"experience",
			"skills",
			"projects",
			"education",
			"certifications",
			"achievements",
			"languages"
		]
	},
	{
		id: "minimal",
		name: "Minimal",
		defaultOrder: [
			"summary",
			"experience",
			"education",
			"skills",
			"projects",
			"certifications",
			"achievements",
			"languages"
		]
	},
	{
		id: "ats",
		name: "ATS-Friendly",
		defaultOrder: [
			"summary",
			"skills",
			"experience",
			"projects",
			"education",
			"certifications",
			"achievements",
			"languages"
		]
	},
	{
		id: "software-engineer",
		name: "Software Engineer",
		defaultOrder: [
			"summary",
			"skills",
			"experience",
			"projects",
			"education",
			"certifications",
			"achievements",
			"languages"
		]
	},
	{
		id: "qa-automation",
		name: "QA Automation Engineer",
		defaultOrder: [
			"summary",
			"skills",
			"experience",
			"projects",
			"certifications",
			"education",
			"achievements",
			"languages"
		]
	},
	{
		id: "sdet",
		name: "SDET",
		defaultOrder: [
			"summary",
			"skills",
			"experience",
			"projects",
			"certifications",
			"education",
			"achievements",
			"languages"
		]
	},
	{
		id: "fresher",
		name: "Fresher / Graduate",
		defaultOrder: [
			"summary",
			"education",
			"projects",
			"skills",
			"certifications",
			"achievements",
			"experience",
			"languages"
		]
	},
	{
		id: "experienced",
		name: "Experienced Professional",
		defaultOrder: [
			"summary",
			"experience",
			"achievements",
			"skills",
			"education",
			"certifications",
			"projects",
			"languages"
		]
	},
	{
		id: "traditional",
		name: "Traditional Professional",
		defaultOrder: [
			"summary",
			"experience",
			"education",
			"skills",
			"certifications",
			"achievements",
			"projects",
			"languages"
		]
	}
];
var SECTION_LABELS = {
	summary: "Professional Summary",
	experience: "Work Experience",
	projects: "Key Projects",
	skills: "Skills & Technologies",
	education: "Education",
	certifications: "Certifications",
	achievements: "Achievements",
	languages: "Languages"
};
var DEFAULT_DATA = {
	fullName: "Aarav Sharma",
	headline: "Senior Software Development Engineer in Test (SDET)",
	email: "aarav.sharma@example.com",
	phone: "+91 98765 43210",
	location: "Bengaluru, India",
	linkedin: "linkedin.com/in/aaravsharma",
	portfolio: "github.com/aaravsharma",
	summary: "Detail-oriented Software & QA Automation Engineer with 4+ years of experience designing resilient Playwright/Selenium test frameworks, CI/CD quality gates, and API validation pipelines for high-traffic web applications.",
	skills: "TypeScript, Java, Playwright, Selenium WebDriver, Cypress, REST Assured, GitHub Actions, Docker, SQL, Performance Testing (k6)",
	certifications: "ISTQB Certified Tester Foundation Level (CTFL)\nAWS Certified Cloud Practitioner",
	achievements: "Reduced regression suite execution time by 62% through parallelized browser shards.\nCut production escaped defects by 41% across 3 quarterly releases.",
	languages: "English (Fluent), Telugu (Native), Hindi (Conversational)",
	experience: [{
		role: "Senior QA Automation Engineer",
		company: "FinStack Technologies",
		period: "2023 – Present",
		bullets: "Architected end-to-end Playwright + TypeScript framework covering 420+ critical checkout and payment flows.\nIntegrated automated API contract tests into GitHub Actions, blocking breaking schema regressions prior to merge."
	}, {
		role: "Software Test Engineer",
		company: "CloudWave Systems",
		period: "2021 – 2023",
		bullets: "Automated cross-browser UI & REST API test suites in Java, Selenium, and TestNG.\nCollaborated with backend engineers to triage latency bottlenecks and improve API SLA compliance to 99.95%."
	}],
	education: [{
		degree: "B.Tech in Computer Science & Engineering",
		institution: "Sri Venkateswara University College of Engineering",
		period: "2017 – 2021",
		details: "CGPA: 8.6 / 10"
	}],
	projects: [{
		name: "Unified API & UI Quality Dashboard",
		tech: "TypeScript, Playwright, Node.js, PostgreSQL",
		description: "Built an internal flakiness tracker and automated test reporter that categorized failure roots across 8 microservices."
	}]
};
var DRAFT_KEY = "toolnest-resume-draft-v1";
var ResumeBuilderWorkspace = () => {
	const [template, setTemplate] = (0, import_react.useState)("modern");
	const [accentColor, setAccentColor] = (0, import_react.useState)("#1d4ed8");
	const [fontStyle, setFontStyle] = (0, import_react.useState)("sans");
	const [sectionOrder, setSectionOrder] = (0, import_react.useState)(TEMPLATES[0].defaultOrder);
	const [hiddenSections, setHiddenSections] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [allowLocalSave, setAllowLocalSave] = (0, import_react.useState)(() => {
		try {
			return Boolean(localStorage.getItem(DRAFT_KEY));
		} catch {
			return false;
		}
	});
	const [data, setData] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem(DRAFT_KEY);
			if (saved) return {
				...DEFAULT_DATA,
				...JSON.parse(saved)
			};
		} catch {}
		return DEFAULT_DATA;
	});
	const [exportingDocx, setExportingDocx] = (0, import_react.useState)(false);
	useGlobalProgressSync(exportingDocx, null, "Generating DOCX resume");
	(0, import_react.useEffect)(() => {
		try {
			if (allowLocalSave) localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
			else localStorage.removeItem(DRAFT_KEY);
		} catch {}
	}, [allowLocalSave, data]);
	const handleTemplateSelect = (id) => {
		setTemplate(id);
		const tpl = TEMPLATES.find((t) => t.id === id);
		if (tpl) setSectionOrder(tpl.defaultOrder);
		if (id === "ats" || id === "traditional") setAccentColor("#0f172a");
		else if (id === "sdet" || id === "software-engineer") setAccentColor("#1d4ed8");
	};
	const moveSection = (index, dir) => {
		const target = index + dir;
		if (target < 0 || target >= sectionOrder.length) return;
		const next = [...sectionOrder];
		[next[index], next[target]] = [next[target], next[index]];
		setSectionOrder(next);
	};
	const toggleSection = (key) => {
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
			const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await __vitePreload(async () => {
				const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("./dist-BEA_4D4F.js");
				return {
					Document,
					HeadingLevel,
					Packer,
					Paragraph,
					TextRun
				};
			}, []);
			const children = [
				new Paragraph({
					text: data.fullName || "Resume",
					heading: HeadingLevel.TITLE,
					spacing: { after: 80 }
				}),
				new Paragraph({
					children: [new TextRun({
						text: data.headline,
						bold: true
					})],
					spacing: { after: 80 }
				}),
				new Paragraph({
					children: [new TextRun([
						data.email,
						data.phone,
						data.location,
						data.linkedin,
						data.portfolio
					].filter(Boolean).join("  |  "))],
					spacing: { after: 200 }
				})
			];
			for (const sec of sectionOrder) {
				if (hiddenSections.has(sec)) continue;
				if (sec === "summary" && data.summary.trim()) {
					children.push(new Paragraph({
						text: "PROFESSIONAL SUMMARY",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					children.push(new Paragraph({
						text: data.summary,
						spacing: { after: 140 }
					}));
				} else if (sec === "skills" && data.skills.trim()) {
					children.push(new Paragraph({
						text: "SKILLS",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					children.push(new Paragraph({
						text: data.skills,
						spacing: { after: 140 }
					}));
				} else if (sec === "experience" && data.experience.length > 0) {
					children.push(new Paragraph({
						text: "WORK EXPERIENCE",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					data.experience.forEach((exp) => {
						children.push(new Paragraph({
							children: [new TextRun({
								text: `${exp.role} — ${exp.company}`,
								bold: true
							}), new TextRun({ text: `  (${exp.period})` })],
							spacing: {
								before: 80,
								after: 40
							}
						}));
						exp.bullets.split("\n").map((b) => b.trim()).filter(Boolean).forEach((b) => {
							children.push(new Paragraph({
								text: `• ${b}`,
								spacing: { after: 40 }
							}));
						});
					});
				} else if (sec === "projects" && data.projects.length > 0) {
					children.push(new Paragraph({
						text: "PROJECTS",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					data.projects.forEach((proj) => {
						children.push(new Paragraph({
							children: [new TextRun({
								text: proj.name,
								bold: true
							}), new TextRun({ text: proj.tech ? ` (${proj.tech})` : "" })],
							spacing: {
								before: 80,
								after: 40
							}
						}));
						children.push(new Paragraph({
							text: proj.description,
							spacing: { after: 80 }
						}));
					});
				} else if (sec === "education" && data.education.length > 0) {
					children.push(new Paragraph({
						text: "EDUCATION",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					data.education.forEach((ed) => {
						children.push(new Paragraph({
							children: [new TextRun({
								text: `${ed.degree} — ${ed.institution}`,
								bold: true
							}), new TextRun({ text: ` (${ed.period}) ${ed.details}` })],
							spacing: { after: 80 }
						}));
					});
				} else if (sec === "certifications" && data.certifications.trim()) {
					children.push(new Paragraph({
						text: "CERTIFICATIONS",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					data.certifications.split("\n").filter(Boolean).forEach((line) => children.push(new Paragraph({ text: `• ${line}` })));
				} else if (sec === "achievements" && data.achievements.trim()) {
					children.push(new Paragraph({
						text: "ACHIEVEMENTS",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					data.achievements.split("\n").filter(Boolean).forEach((line) => children.push(new Paragraph({ text: `• ${line}` })));
				} else if (sec === "languages" && data.languages.trim()) {
					children.push(new Paragraph({
						text: "LANGUAGES",
						heading: HeadingLevel.HEADING_2,
						spacing: {
							before: 160,
							after: 80
						}
					}));
					children.push(new Paragraph({ text: data.languages }));
				}
			}
			const doc = new Document({ sections: [{ children }] });
			const blob = await Packer.toBlob(doc);
			triggerBlobDownload(blob, `${data.fullName || "resume"}-toolnest.docx`);
		} finally {
			setExportingDocx(false);
		}
	};
	const handleExportPdfDirect = async () => {
		const { PDFDocument, StandardFonts, rgb } = await __vitePreload(async () => {
			const { PDFDocument, StandardFonts, rgb } = await import("./es-CFKcXuJ_.js");
			return {
				PDFDocument,
				StandardFonts,
				rgb
			};
		}, __vite__mapDeps([0,1,2]));
		const pdfDoc = await PDFDocument.create();
		const fontRegular = await pdfDoc.embedFont(fontStyle === "serif" ? StandardFonts.TimesRoman : StandardFonts.Helvetica);
		const fontBold = await pdfDoc.embedFont(fontStyle === "serif" ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
		const pageW = 595.28;
		const pageH = 841.89;
		const margin = 48;
		const maxW = 499.28;
		let page = pdfDoc.addPage([pageW, pageH]);
		let y = 793.89;
		const clean = (s) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, " ");
		const ensureSpace = (needed) => {
			if (y - needed < margin) {
				page = pdfDoc.addPage([pageW, pageH]);
				y = 793.89;
			}
		};
		const drawWrapped = (text, size, bold = false, color = rgb(.12, .14, .18)) => {
			const f = bold ? fontBold : fontRegular;
			const words = clean(text).split(/\s+/).filter(Boolean);
			let line = "";
			for (const w of words) {
				const test = line ? `${line} ${w}` : w;
				if (f.widthOfTextAtSize(test, size) <= maxW) line = test;
				else {
					ensureSpace(size + 5);
					page.drawText(line, {
						x: margin,
						y,
						size,
						font: f,
						color
					});
					y -= size + 4.5;
					line = w;
				}
			}
			if (line) {
				ensureSpace(size + 5);
				page.drawText(line, {
					x: margin,
					y,
					size,
					font: f,
					color
				});
				y -= size + 5;
			}
		};
		drawWrapped(data.fullName || "Your Name", 20, true, rgb(.06, .09, .16));
		if (data.headline) drawWrapped(data.headline, 11, true, rgb(.15, .35, .72));
		drawWrapped([
			data.email,
			data.phone,
			data.location,
			data.linkedin,
			data.portfolio
		].filter(Boolean).join("  |  "), 9, false, rgb(.35, .4, .48));
		y -= 8;
		for (const sec of sectionOrder) {
			if (hiddenSections.has(sec)) continue;
			const drawHeading = (title) => {
				y -= 6;
				ensureSpace(26);
				page.drawText(title.toUpperCase(), {
					x: margin,
					y,
					size: 10,
					font: fontBold,
					color: rgb(.15, .35, .72)
				});
				y -= 4;
				page.drawLine({
					start: {
						x: margin,
						y
					},
					end: {
						x: 547.28,
						y
					},
					thickness: .7,
					color: rgb(.8, .84, .9)
				});
				y -= 13;
			};
			if (sec === "summary" && data.summary.trim()) {
				drawHeading("Professional Summary");
				drawWrapped(data.summary, 10);
			} else if (sec === "skills" && data.skills.trim()) {
				drawHeading("Skills");
				drawWrapped(data.skills, 10);
			} else if (sec === "experience" && data.experience.length > 0) {
				drawHeading("Work Experience");
				data.experience.forEach((e) => {
					drawWrapped(`${e.role} — ${e.company} (${e.period})`, 10.5, true);
					e.bullets.split("\n").filter(Boolean).forEach((b) => drawWrapped(`• ${b.trim()}`, 9.5));
					y -= 4;
				});
			} else if (sec === "projects" && data.projects.length > 0) {
				drawHeading("Projects");
				data.projects.forEach((p) => {
					drawWrapped(`${p.name}${p.tech ? ` | ${p.tech}` : ""}`, 10.5, true);
					drawWrapped(p.description, 9.5);
					y -= 3;
				});
			} else if (sec === "education" && data.education.length > 0) {
				drawHeading("Education");
				data.education.forEach((ed) => {
					drawWrapped(`${ed.degree} — ${ed.institution} (${ed.period}) ${ed.details}`, 10);
				});
			} else if (sec === "certifications" && data.certifications.trim()) {
				drawHeading("Certifications");
				data.certifications.split("\n").filter(Boolean).forEach((l) => drawWrapped(`• ${l}`, 9.5));
			} else if (sec === "achievements" && data.achievements.trim()) {
				drawHeading("Achievements");
				data.achievements.split("\n").filter(Boolean).forEach((l) => drawWrapped(`• ${l}`, 9.5));
			} else if (sec === "languages" && data.languages.trim()) {
				drawHeading("Languages");
				drawWrapped(data.languages, 10);
			}
		}
		const bytes = await pdfDoc.save();
		triggerBlobDownload(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), `${data.fullName || "resume"}-toolnest.pdf`);
	};
	const previewFontClass = fontStyle === "serif" ? "font-serif" : fontStyle === "mono-headings" ? "font-sans" : "font-sans";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs font-medium text-slate-700 dark:text-slate-300",
							children: ["Template:", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: template,
								onChange: (e) => handleTemplateSelect(e.target.value),
								className: "ml-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: TEMPLATES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t.id,
									children: t.name
								}, t.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs font-medium text-slate-700 dark:text-slate-300",
							children: ["Typography:", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: fontStyle,
								onChange: (e) => setFontStyle(e.target.value),
								className: "ml-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "sans",
										children: "Modern Sans"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "serif",
										children: "Executive Serif"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "mono-headings",
										children: "Technical Mono Headings"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accent:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "color",
								value: accentColor,
								onChange: (e) => setAccentColor(e.target.value),
								className: "h-7 w-9 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleExportPdfDirect,
							className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download PDF" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleExportDocx,
							disabled: exportingDocx,
							className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exportingDocx ? "Generating..." : "Download DOCX" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => window.print(),
							className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Print PDF" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: allowLocalSave,
						onChange: (e) => setAllowLocalSave(e.target.checked),
						className: "accent-blue-600"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save draft locally in this browser only (off by default — never sent to a server)" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setData(DEFAULT_DATA),
					className: "inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3 w-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset sample data" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-8 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print space-y-6 lg:col-span-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
								children: "Personal & Contact Information"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2.5 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.fullName,
										onChange: (e) => setData({
											...data,
											fullName: e.target.value
										}),
										placeholder: "Full Name",
										className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.headline,
										onChange: (e) => setData({
											...data,
											headline: e.target.value
										}),
										placeholder: "Job Title / Headline",
										className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.email,
										onChange: (e) => setData({
											...data,
											email: e.target.value
										}),
										placeholder: "Email",
										className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.phone,
										onChange: (e) => setData({
											...data,
											phone: e.target.value
										}),
										placeholder: "Phone",
										className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.location,
										onChange: (e) => setData({
											...data,
											location: e.target.value
										}),
										placeholder: "City, Country",
										className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.linkedin,
										onChange: (e) => setData({
											...data,
											linkedin: e.target.value
										}),
										placeholder: "LinkedIn URL",
										className: "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.portfolio,
										onChange: (e) => setData({
											...data,
											portfolio: e.target.value
										}),
										placeholder: "GitHub / Portfolio",
										className: "sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
								children: "Section Order & Visibility"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5",
								children: sectionOrder.map((sec, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: !hiddenSections.has(sec),
											onChange: () => toggleSection(sec),
											className: "accent-blue-600"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: SECTION_LABELS[sec] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => moveSection(idx, -1),
											disabled: idx === 0,
											"aria-label": "Move section up",
											className: "p-0.5 text-slate-500 disabled:opacity-30",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-3.5 w-3.5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => moveSection(idx, 1),
											disabled: idx === sectionOrder.length - 1,
											"aria-label": "Move section down",
											className: "p-0.5 text-slate-500 disabled:opacity-30",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-3.5 w-3.5" })
										})]
									})]
								}, sec))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-semibold text-slate-900 dark:text-slate-100",
								children: ["Professional Summary", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 3,
									value: data.summary,
									onChange: (e) => setData({
										...data,
										summary: e.target.value
									}),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs font-normal dark:border-slate-700 dark:bg-slate-950"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-semibold text-slate-900 dark:text-slate-100",
								children: ["Skills (comma-separated)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									value: data.skills,
									onChange: (e) => setData({
										...data,
										skills: e.target.value
									}),
									className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs font-normal dark:border-slate-700 dark:bg-slate-950"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: "Work Experience"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setData({
										...data,
										experience: [...data.experience, {
											role: "",
											company: "",
											period: "",
											bullets: ""
										}]
									}),
									className: "inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Add Role"]
								})]
							}), data.experience.map((exp, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: exp.role,
											onChange: (e) => {
												const next = [...data.experience];
												next[idx] = {
													...exp,
													role: e.target.value
												};
												setData({
													...data,
													experience: next
												});
											},
											placeholder: "Role / Title",
											className: "flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setData({
												...data,
												experience: data.experience.filter((_, i) => i !== idx)
											}),
											"aria-label": "Delete role",
											className: "text-slate-400 hover:text-red-600",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: exp.company,
											onChange: (e) => {
												const next = [...data.experience];
												next[idx] = {
													...exp,
													company: e.target.value
												};
												setData({
													...data,
													experience: next
												});
											},
											placeholder: "Company",
											className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: exp.period,
											onChange: (e) => {
												const next = [...data.experience];
												next[idx] = {
													...exp,
													period: e.target.value
												};
												setData({
													...data,
													experience: next
												});
											},
											placeholder: "2023 – Present",
											className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 3,
										value: exp.bullets,
										onChange: (e) => {
											const next = [...data.experience];
											next[idx] = {
												...exp,
												bullets: e.target.value
											};
											setData({
												...data,
												experience: next
											});
										},
										placeholder: "One impact bullet per line",
										className: "w-full rounded border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950"
									})
								]
							}, idx))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: "Education"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setData({
										...data,
										education: [...data.education, {
											degree: "",
											institution: "",
											period: "",
											details: ""
										}]
									}),
									className: "inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Add"]
								})]
							}), data.education.map((ed, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-2 dark:border-slate-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ed.degree,
										onChange: (e) => {
											const next = [...data.education];
											next[idx] = {
												...ed,
												degree: e.target.value
											};
											setData({
												...data,
												education: next
											});
										},
										placeholder: "Degree",
										className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ed.institution,
										onChange: (e) => {
											const next = [...data.education];
											next[idx] = {
												...ed,
												institution: e.target.value
											};
											setData({
												...data,
												education: next
											});
										},
										placeholder: "University / School",
										className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ed.period,
										onChange: (e) => {
											const next = [...data.education];
											next[idx] = {
												...ed,
												period: e.target.value
											};
											setData({
												...data,
												education: next
											});
										},
										placeholder: "Period",
										className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ed.details,
										onChange: (e) => {
											const next = [...data.education];
											next[idx] = {
												...ed,
												details: e.target.value
											};
											setData({
												...data,
												education: next
											});
										},
										placeholder: "CGPA / Honors",
										className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
									})
								]
							}, idx))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: "Projects"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setData({
										...data,
										projects: [...data.projects, {
											name: "",
											tech: "",
											description: ""
										}]
									}),
									className: "inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Add"]
								})]
							}), data.projects.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: p.name,
										onChange: (e) => {
											const next = [...data.projects];
											next[idx] = {
												...p,
												name: e.target.value
											};
											setData({
												...data,
												projects: next
											});
										},
										placeholder: "Project Name",
										className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: p.tech,
										onChange: (e) => {
											const next = [...data.projects];
											next[idx] = {
												...p,
												tech: e.target.value
											};
											setData({
												...data,
												projects: next
											});
										},
										placeholder: "Tech Stack",
										className: "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									value: p.description,
									onChange: (e) => {
										const next = [...data.projects];
										next[idx] = {
											...p,
											description: e.target.value
										};
										setData({
											...data,
											projects: next
										});
									},
									placeholder: "Project impact & outcome",
									className: "w-full rounded border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950"
								})]
							}, idx))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold",
									children: ["Certifications (one per line)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 2,
										value: data.certifications,
										onChange: (e) => setData({
											...data,
											certifications: e.target.value
										}),
										className: "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-normal dark:border-slate-700 dark:bg-slate-950"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold",
									children: ["Achievements (one per line)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 2,
										value: data.achievements,
										onChange: (e) => setData({
											...data,
											achievements: e.target.value
										}),
										className: "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-normal dark:border-slate-700 dark:bg-slate-950"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold",
									children: ["Languages", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: data.languages,
										onChange: (e) => setData({
											...data,
											languages: e.target.value
										}),
										className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-normal dark:border-slate-700 dark:bg-slate-950"
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-7",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `print-only-resume sticky top-20 rounded-xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm ${previewFontClass}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `border-b pb-4 ${template === "traditional" || template === "minimal" ? "text-center" : "text-left"}`,
							style: { borderColor: `${accentColor}40` },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-2xl font-bold tracking-tight text-slate-950",
									children: data.fullName || "Your Full Name"
								}),
								data.headline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm font-semibold",
									style: { color: accentColor },
									children: data.headline
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-slate-600",
									children: [
										data.email,
										data.phone,
										data.location,
										data.linkedin,
										data.portfolio
									].filter(Boolean).join("  ·  ")
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 space-y-5",
							children: sectionOrder.map((sec) => {
								if (hiddenSections.has(sec)) return null;
								const headingClass = `mb-2 border-b border-slate-200 pb-1 text-xs font-bold tracking-wider uppercase ${fontStyle === "mono-headings" ? "font-mono" : ""}`;
								if (sec === "summary" && data.summary.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Professional Summary"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs leading-relaxed text-slate-700",
									children: data.summary
								})] }, sec);
								if (sec === "skills" && data.skills.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Skills & Technologies"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs leading-relaxed text-slate-700",
									children: data.skills
								})] }, sec);
								if (sec === "experience" && data.experience.length > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Work Experience"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: data.experience.map((exp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-bold text-slate-900",
											children: [
												exp.role,
												" ",
												exp.company ? `— ${exp.company}` : ""
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[11px] text-slate-500",
											children: exp.period
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700",
										children: exp.bullets.split("\n").filter(Boolean).map((b, bi) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b.trim() }, bi))
									})] }, i))
								})] }, sec);
								if (sec === "projects" && data.projects.length > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Projects"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2.5",
									children: data.projects.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-slate-900",
										children: [
											p.name,
											" ",
											p.tech && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-normal text-slate-500",
												children: ["· ", p.tech]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-xs leading-relaxed text-slate-700",
										children: p.description
									})] }, i))
								})] }, sec);
								if (sec === "education" && data.education.length > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Education"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: data.education.map((ed, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-baseline justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-slate-900",
												children: ed.degree
											}),
											" — ",
											ed.institution,
											ed.details && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-slate-500",
												children: [" · ", ed.details]
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[11px] text-slate-500",
											children: ed.period
										})]
									}, i))
								})] }, sec);
								if (sec === "certifications" && data.certifications.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Certifications"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc space-y-1 pl-4 text-xs text-slate-700",
									children: data.certifications.split("\n").filter(Boolean).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
								})] }, sec);
								if (sec === "achievements" && data.achievements.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Achievements"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc space-y-1 pl-4 text-xs text-slate-700",
									children: data.achievements.split("\n").filter(Boolean).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, i))
								})] }, sec);
								if (sec === "languages" && data.languages.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: headingClass,
									style: { color: accentColor },
									children: "Languages"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-700",
									children: data.languages
								})] }, sec);
								return null;
							})
						})]
					})
				})]
			})
		]
	});
};
export { ResumeBuilderWorkspace };

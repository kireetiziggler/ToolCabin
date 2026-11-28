const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/lib-C4yoyqDT.js","assets/index-m1wy6nG2.js","assets/index-Blu_3g3l.css","assets/jszip.min-1yP2dQNZ.js"])))=>i.map(i=>d[i]);
import { C as Info, M as require_react, O as CircleCheck, R as __toESM, S as LoaderCircle, p as __vitePreload, r as useGlobalProgressSync, u as require_jsx_runtime } from "./index-m1wy6nG2.js";
import { t as CircleAlert } from "./circle-alert-zvq-YSvt.js";
import { t as RotateCcw } from "./rotate-ccw-CwBO38SU.js";
import { t as CircleX } from "./circle-x-CInFjZZy.js";
import { t as FileDropzone } from "./FileDropzone-C8tzMByu.js";
// src/features/ats-checker/atsEngine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var STOP_WORDS = /* @__PURE__ */ new Set([
	"the",
	"and",
	"for",
	"with",
	"that",
	"this",
	"from",
	"have",
	"will",
	"your",
	"are",
	"you",
	"our",
	"who",
	"can",
	"all",
	"not",
	"but",
	"was",
	"were",
	"has",
	"had",
	"been",
	"into",
	"about",
	"more",
	"other",
	"such",
	"their",
	"they",
	"them",
	"then",
	"than",
	"also",
	"work",
	"team",
	"role",
	"years",
	"experience",
	"strong",
	"ability",
	"skills",
	"working",
	"using",
	"must",
	"should",
	"would",
	"preferred",
	"required",
	"responsibilities",
	"requirements",
	"including",
	"across",
	"within",
	"well",
	"good",
	"excellent",
	"great",
	"new",
	"high"
]);
function extractSignificantTerms(text) {
	const tokens = text.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/).map((t) => t.replace(/^[.-]+|[.-]+$/g, "")).filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));
	const freq = /* @__PURE__ */ new Map();
	for (const t of tokens) freq.set(t, (freq.get(t) || 0) + 1);
	return Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).map(([term]) => term);
}
function analyzeResumeHeuristic(resumeText, jobDescription = "") {
	const normalized = resumeText.replace(/\r\n/g, "\n").trim();
	const lower = normalized.toLowerCase();
	const wordCount = normalized.split(/\s+/).filter(Boolean).length;
	const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(normalized);
	const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(normalized);
	const hasProfileLink = /(linkedin\.com|github\.com|portfolio|https?:\/\/)/i.test(normalized);
	const hasSummary = /\b(summary|objective|profile|about me|professional overview)\b/i.test(lower);
	const hasExperience = /\b(experience|employment|work history|career history|internship)\b/i.test(lower);
	const hasEducation = /\b(education|university|college|b\.?tech|bachelor|master|m\.?sc|b\.?sc|degree|cgpa|gpa)\b/i.test(lower);
	const hasSkills = /\b(skills|technologies|technical stack|competencies|tools|frameworks)\b/i.test(lower);
	const hasProjectsOrCerts = /\b(projects|certifications|achievements|awards)\b/i.test(lower);
	const sectionChecks = [
		{
			name: "Contact Information",
			found: hasEmail && hasPhone,
			note: hasEmail && hasPhone ? `Detected email, phone${hasProfileLink ? ", and portfolio/LinkedIn link" : ""}.` : `Missing ${!hasEmail ? "email address" : ""}${!hasEmail && !hasPhone ? " and " : ""}${!hasPhone ? "phone number" : ""}.`
		},
		{
			name: "Professional Summary",
			found: hasSummary,
			note: hasSummary ? "Summary or objective heading detected." : "Add a concise 2–3 line professional summary near the top."
		},
		{
			name: "Work Experience",
			found: hasExperience,
			note: hasExperience ? "Experience / internship section found." : "Include a clearly labeled \"Work Experience\" or \"Internships\" heading."
		},
		{
			name: "Education",
			found: hasEducation,
			note: hasEducation ? "Education credentials detected." : "Add an \"Education\" section with degree, institution, and graduation year."
		},
		{
			name: "Skills & Technical Keywords",
			found: hasSkills,
			note: hasSkills ? "Dedicated skills section detected." : "Add a dedicated \"Skills\" section so ATS parsers index core tools reliably."
		},
		{
			name: "Projects / Certifications",
			found: hasProjectsOrCerts,
			note: hasProjectsOrCerts ? "Projects, certifications, or achievements included." : "Consider adding Projects or Certifications to strengthen technical credibility."
		}
	];
	const formattingIssues = [];
	const nonAsciiRatio = normalized.replace(/[\x20-\x7E\n\r\t]/g, "").length / Math.max(1, normalized.length);
	if (wordCount < 150) formattingIssues.push("Very low extracted word count (<150 words). If this was a PDF, check whether it is a scanned image or uses non-standard fonts.");
	if (wordCount > 1200) formattingIssues.push("Resume exceeds ~1,200 words. Most recruiters prefer concise 1–2 page resumes.");
	if (nonAsciiRatio > .05) formattingIssues.push("High number of special symbols/icons detected. Fancy glyphs, progress bars, or icon fonts can break ATS parsing.");
	if (!/(\d+%|\$\d+|₹\d+|\d+\+|\d+\s*(users|ms|seconds|hours|projects|clients|teams|flows))/i.test(normalized)) formattingIssues.push("Few or no quantified metrics detected (e.g., \"% improvement\", latency reduction, or scale numbers).");
	if (/\|\s*\|/.test(normalized) || /\t{2,}/.test(normalized)) formattingIssues.push("Multi-column or heavy tab alignment detected; complex table layouts can scramble reading order in older ATS parsers.");
	const readabilityNotes = [];
	const sentences = normalized.split(/[.!?\n]+/).filter((s) => s.trim().length > 4);
	const avgWordsPerLine = sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0;
	readabilityNotes.push(`Extracted ${wordCount} words across ${sentences.length} lines/bullets (avg ~${avgWordsPerLine} words per line).`);
	const actionVerbs = (lower.match(/\b(built|designed|engineered|developed|led|improved|reduced|automated|delivered|architected|optimized|managed|implemented|launched|increased)\b/g) || []).length;
	readabilityNotes.push(actionVerbs >= 4 ? `Strong action-verb usage detected (${actionVerbs} impact verbs).` : `Low action-verb density (${actionVerbs} found). Start bullets with verbs like "Architected", "Automated", "Reduced", or "Delivered".`);
	let matchedKeywords = [];
	let missingKeywords = [];
	let jdMatchPercent = null;
	if (jobDescription.trim().length > 20) {
		const jdTerms = extractSignificantTerms(jobDescription).slice(0, 35);
		const resumeTokenSet = new Set(extractSignificantTerms(normalized));
		for (const term of jdTerms) if (resumeTokenSet.has(term) || lower.includes(term)) matchedKeywords.push(term);
		else missingKeywords.push(term);
		jdMatchPercent = jdTerms.length > 0 ? Math.round(matchedKeywords.length / jdTerms.length * 100) : 0;
	}
	let score = 0;
	const passedSections = sectionChecks.filter((s) => s.found).length;
	score += Math.round(passedSections / sectionChecks.length * 45);
	score += wordCount >= 220 && wordCount <= 1100 ? 15 : wordCount >= 120 ? 8 : 2;
	score += actionVerbs >= 5 ? 10 : Math.min(10, actionVerbs * 2);
	score += Math.max(0, 15 - formattingIssues.length * 4);
	if (jdMatchPercent !== null) score += Math.round(jdMatchPercent / 100 * 15);
	else score += hasProfileLink ? 12 : 8;
	const overallScore = Math.max(0, Math.min(100, score));
	const improvements = [];
	sectionChecks.filter((s) => !s.found).forEach((s) => improvements.push(s.note));
	if (missingKeywords.length > 0) improvements.push(`Consider naturally incorporating truthful experience matching these JD keywords: ${missingKeywords.slice(0, 8).join(", ")}.`);
	if (formattingIssues.length > 0) improvements.push(...formattingIssues.slice(0, 2));
	return {
		overallScore,
		wordCount,
		estimatedReadingSeconds: Math.max(10, Math.round(wordCount / 220 * 60)),
		sectionChecks,
		formattingIssues,
		readabilityNotes,
		improvements,
		matchedKeywords,
		missingKeywords,
		jdMatchPercent
	};
}
// src/features/ats-checker/AtsCheckerWorkspace.tsx
var import_jsx_runtime = require_jsx_runtime();
var AtsCheckerWorkspace = () => {
	const [files, setFiles] = (0, import_react.useState)([]);
	const [resumeText, setResumeText] = (0, import_react.useState)("");
	const [jobDescription, setJobDescription] = (0, import_react.useState)("");
	const [parsing, setParsing] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [result, setResult] = (0, import_react.useState)(null);
	useGlobalProgressSync(parsing, null, "Extracting resume text locally");
	const handleFilesChange = async (nextFiles) => {
		setFiles(nextFiles);
		setError(null);
		setResult(null);
		if (nextFiles.length === 0) return;
		const file = nextFiles[0];
		const lowerName = file.name.toLowerCase();
		setParsing(true);
		try {
			let extracted = "";
			if (lowerName.endsWith(".docx")) {
				const mammoth = await __vitePreload(() => import("./lib-C4yoyqDT.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)), __vite__mapDeps([0,1,2,3]));
				const buf = await file.arrayBuffer();
				extracted = (await mammoth.extractRawText({ arrayBuffer: buf })).value || "";
			} else if (lowerName.endsWith(".pdf")) {
				const [pdfjs, workerUrlMod] = await Promise.all([__vitePreload(() => import("./pdf-Da2hRdzu.js"), []), __vitePreload(() => import("./pdf.worker.min-Bkh8PfwT.js"), [])]);
				pdfjs.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
				const buf = await file.arrayBuffer();
				const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
				const pages = [];
				for (let i = 1; i <= pdf.numPages; i++) {
					const content = await (await pdf.getPage(i)).getTextContent();
					pages.push(content.items.map((it) => "str" in it ? it.str : "").join(" "));
				}
				extracted = pages.join("\n\n");
			} else extracted = await file.text();
			if (!extracted.trim()) setError("No selectable text could be extracted from this file. Scanned image-only PDFs require OCR before an ATS can read them.");
			else setResumeText(extracted.trim());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to parse uploaded resume file.");
		} finally {
			setParsing(false);
		}
	};
	const handleRunAnalysis = () => {
		setError(null);
		if (resumeText.trim().length < 30) {
			setError("Upload a PDF/DOCX resume or paste at least a short resume text to analyze.");
			return;
		}
		setResult(analyzeResumeHeuristic(resumeText, jobDescription));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Heuristic assessment notice:" }), " Your resume is parsed 100% locally in your browser and is never uploaded to any external server or AI provider. The score reflects transparent structural, readability, and keyword heuristics—not a proprietary score from any specific employer’s ATS."] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDropzone, {
				accept: ".pdf,.docx,.txt",
				validation: {
					maxSizeBytes: 0xf00000,
					allowedExtensions: [
						"pdf",
						"docx",
						"txt"
					]
				},
				files,
				onFilesChange: handleFilesChange,
				label: "Upload your Resume (PDF, DOCX, or TXT)",
				hint: "Parsed locally in your browser · Max 15 MB"
			}),
			parsing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs text-slate-500",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Extracting resume text locally..." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-semibold text-slate-800 dark:text-slate-200",
					children: ["Resume Text (auto-filled from upload or paste directly)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 8,
						value: resumeText,
						onChange: (e) => setResumeText(e.target.value),
						placeholder: "Upload a PDF/DOCX above or paste your resume content here...",
						className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-xs font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs font-semibold text-slate-800 dark:text-slate-200",
					children: ["Target Job Description (optional — enables keyword gap matching)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 8,
						value: jobDescription,
						onChange: (e) => setJobDescription(e.target.value),
						placeholder: "Paste the job description to compare required skills and technical keywords against your resume...",
						className: "mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-xs font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleRunAnalysis,
					disabled: parsing,
					className: "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Analyze Resume Locally" })
				}), (files.length > 0 || resumeText || result) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setFiles([]);
						setResumeText("");
						setJobDescription("");
						setResult(null);
						setError(null);
					},
					className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset" })]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 border-t border-slate-200 pt-6 dark:border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-400",
										children: "Heuristic ATS Readiness Score"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 font-mono text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-300",
										children: [result.overallScore, " / 100"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[11px] text-slate-500 dark:text-slate-400",
										children: "Transparent rule-based check"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-400",
										children: "Job Description Keyword Match"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100",
										children: result.jdMatchPercent !== null ? `${result.jdMatchPercent}%` : "No JD Pasted"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[11px] text-slate-500 dark:text-slate-400",
										children: result.jdMatchPercent !== null ? `${result.matchedKeywords.length} matched · ${result.missingKeywords.length} missing` : "Paste a JD above for keyword comparison"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-400",
										children: "Extracted Length"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100",
										children: [result.wordCount, " words"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-[11px] text-slate-500 dark:text-slate-400",
										children: [
											"Est. recruiter skim ~",
											result.estimatedReadingSeconds,
											"s"
										]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100",
						children: "Section-wise Structure Audit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: result.sectionChecks.map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900",
							children: [sec.found ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "mt-0.5 h-4 w-4 shrink-0 text-red-500 dark:text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold text-slate-900 dark:text-slate-100",
								children: [
									sec.name,
									" — ",
									sec.found ? "Present" : "Missing"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-slate-600 dark:text-slate-400",
								children: sec.note
							})] })]
						}, sec.name))
					})] }),
					result.jdMatchPercent !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-semibold text-emerald-700 dark:text-emerald-400",
								children: [
									"Matched Keywords (",
									result.matchedKeywords.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300",
								children: result.matchedKeywords.length > 0 ? result.matchedKeywords.join(" · ") : "None matched yet"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 p-4 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-semibold text-amber-700 dark:text-amber-400",
								children: [
									"Missing Keywords from JD (",
									result.missingKeywords.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300",
								children: result.missingKeywords.length > 0 ? result.missingKeywords.join(" · ") : "All extracted JD terms covered!"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
							children: "Formatting & Readability Notes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400",
							children: [result.readabilityNotes.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: n }, `r-${i}`)), result.formattingIssues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-emerald-700 dark:text-emerald-400",
								children: "No major ATS formatting red flags detected."
							}) : result.formattingIssues.map((issue, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-amber-800 dark:text-amber-300",
								children: issue
							}, `f-${i}`))]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
							children: "Suggested Improvements"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400",
							children: result.improvements.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-emerald-700 dark:text-emerald-400",
								children: "Great structure! Tailor your top bullets to each role’s exact outcomes."
							}) : result.improvements.map((imp, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: imp }, i))
						})] })]
					})
				]
			})
		]
	});
};
export { AtsCheckerWorkspace };

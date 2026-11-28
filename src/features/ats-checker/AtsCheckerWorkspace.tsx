import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, RotateCcw, XCircle } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { analyzeResumeHeuristic, type AtsAnalysisResult } from './atsEngine';
import { useGlobalProgressSync } from '../../utils/globalProgress';

export const AtsCheckerWorkspace: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AtsAnalysisResult | null>(null);

  useGlobalProgressSync(parsing, null, 'Extracting resume text locally');

  const handleFilesChange = async (nextFiles: File[]) => {
    setFiles(nextFiles);
    setError(null);
    setResult(null);
    if (nextFiles.length === 0) return;

    const file = nextFiles[0];
    const lowerName = file.name.toLowerCase();
    setParsing(true);
    try {
      let extracted = '';
      if (lowerName.endsWith('.docx')) {
        const mammoth = await import('mammoth');
        const buf = await file.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer: buf });
        extracted = res.value || '';
      } else if (lowerName.endsWith('.pdf')) {
        const [pdfjs, workerUrlMod] = await Promise.all([
          import('pdfjs-dist'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
        ]);
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
        const buf = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
        const pages: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          pages.push(content.items.map((it) => ('str' in it ? it.str : '')).join(' '));
        }
        extracted = pages.join('\n\n');
      } else {
        extracted = await file.text();
      }

      if (!extracted.trim()) {
        setError(
          'No selectable text could be extracted from this file. Scanned image-only PDFs require OCR before an ATS can read them.'
        );
      } else {
        setResumeText(extracted.trim());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse uploaded resume file.');
    } finally {
      setParsing(false);
    }
  };

  const handleRunAnalysis = () => {
    setError(null);
    if (resumeText.trim().length < 30) {
      setError('Upload a PDF/DOCX resume or paste at least a short resume text to analyze.');
      return;
    }
    setResult(analyzeResumeHeuristic(resumeText, jobDescription));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
        <p>
          <strong>Heuristic assessment notice:</strong> Your resume is parsed 100% locally in your browser and is never uploaded to any external server or AI provider. The score reflects transparent structural, readability, and keyword heuristics—not a proprietary score from any specific employer’s ATS.
        </p>
      </div>

      <FileDropzone
        accept=".pdf,.docx,.txt"
        validation={{
          maxSizeBytes: 15 * 1024 * 1024,
          allowedExtensions: ['pdf', 'docx', 'txt'],
        }}
        files={files}
        onFilesChange={handleFilesChange}
        label="Upload your Resume (PDF, DOCX, or TXT)"
        hint="Parsed locally in your browser · Max 15 MB"
      />

      {parsing && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Extracting resume text locally...</span>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
          Resume Text (auto-filled from upload or paste directly)
          <textarea
            rows={8}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Upload a PDF/DOCX above or paste your resume content here..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-xs font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
          Target Job Description (optional — enables keyword gap matching)
          <textarea
            rows={8}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description to compare required skills and technical keywords against your resume..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-xs font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRunAnalysis}
          disabled={parsing}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <span>Analyze Resume Locally</span>
        </button>
        {(files.length > 0 || resumeText || result) && (
          <button
            type="button"
            onClick={() => {
              setFiles([]);
              setResumeText('');
              setJobDescription('');
              setResult(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-6 border-t border-slate-200 pt-6 dark:border-slate-800">
          {/* Score Summary Row */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
              <p className="text-xs text-slate-600 dark:text-slate-400">Heuristic ATS Readiness Score</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-300">
                {result.overallScore} / 100
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Transparent rule-based check
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-xs text-slate-600 dark:text-slate-400">Job Description Keyword Match</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {result.jdMatchPercent !== null ? `${result.jdMatchPercent}%` : 'No JD Pasted'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {result.jdMatchPercent !== null
                  ? `${result.matchedKeywords.length} matched · ${result.missingKeywords.length} missing`
                  : 'Paste a JD above for keyword comparison'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-xs text-slate-600 dark:text-slate-400">Extracted Length</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {result.wordCount} words
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Est. recruiter skim ~{result.estimatedReadingSeconds}s
              </p>
            </div>
          </div>

          {/* Section-by-Section Feedback */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Section-wise Structure Audit
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {result.sectionChecks.map((sec) => (
                <div
                  key={sec.name}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  {sec.found ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500 dark:text-red-400" />
                  )}
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {sec.name} — {sec.found ? 'Present' : 'Missing'}
                    </p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-400">{sec.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Keyword Comparison */}
          {result.jdMatchPercent !== null && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Matched Keywords ({result.matchedKeywords.length})
                </h4>
                <p className="mt-2 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {result.matchedKeywords.length > 0 ? result.matchedKeywords.join(' · ') : 'None matched yet'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Missing Keywords from JD ({result.missingKeywords.length})
                </h4>
                <p className="mt-2 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {result.missingKeywords.length > 0 ? result.missingKeywords.join(' · ') : 'All extracted JD terms covered!'}
                </p>
              </div>
            </div>
          )}

          {/* Formatting, Readability & Suggested Improvements */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Formatting &amp; Readability Notes
              </h3>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {result.readabilityNotes.map((n, i) => <li key={`r-${i}`}>{n}</li>)}
                {result.formattingIssues.length === 0 ? (
                  <li className="text-emerald-700 dark:text-emerald-400">No major ATS formatting red flags detected.</li>
                ) : (
                  result.formattingIssues.map((issue, i) => (
                    <li key={`f-${i}`} className="text-amber-800 dark:text-amber-300">{issue}</li>
                  ))
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Suggested Improvements
              </h3>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {result.improvements.length === 0 ? (
                  <li className="text-emerald-700 dark:text-emerald-400">
                    Great structure! Tailor your top bullets to each role’s exact outcomes.
                  </li>
                ) : (
                  result.improvements.map((imp, i) => <li key={i}>{imp}</li>)
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

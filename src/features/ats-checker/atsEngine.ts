export interface AtsSectionCheck {
  name: string;
  found: boolean;
  note: string;
}

export interface AtsAnalysisResult {
  overallScore: number;
  wordCount: number;
  estimatedReadingSeconds: number;
  sectionChecks: AtsSectionCheck[];
  formattingIssues: string[];
  readabilityNotes: string[];
  improvements: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  jdMatchPercent: number | null;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'are', 'you',
  'our', 'who', 'can', 'all', 'not', 'but', 'was', 'were', 'has', 'had', 'been', 'into',
  'about', 'more', 'other', 'such', 'their', 'they', 'them', 'then', 'than', 'also', 'work',
  'team', 'role', 'years', 'experience', 'strong', 'ability', 'skills', 'working', 'using',
  'must', 'should', 'would', 'preferred', 'required', 'responsibilities', 'requirements',
  'including', 'across', 'within', 'well', 'good', 'excellent', 'great', 'new', 'high',
]);

function extractSignificantTerms(text: string): string[] {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  const freq = new Map<string, number>();
  for (const t of tokens) {
    freq.set(t, (freq.get(t) || 0) + 1);
  }
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([term]) => term);
}

export function analyzeResumeHeuristic(resumeText: string, jobDescription = ''): AtsAnalysisResult {
  const normalized = resumeText.replace(/\r\n/g, '\n').trim();
  const lower = normalized.toLowerCase();
  const words = normalized.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Contact checks
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(normalized);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(normalized);
  const hasProfileLink = /(linkedin\.com|github\.com|portfolio|https?:\/\/)/i.test(normalized);

  // Core structural sections
  const hasSummary = /\b(summary|objective|profile|about me|professional overview)\b/i.test(lower);
  const hasExperience = /\b(experience|employment|work history|career history|internship)\b/i.test(lower);
  const hasEducation = /\b(education|university|college|b\.?tech|bachelor|master|m\.?sc|b\.?sc|degree|cgpa|gpa)\b/i.test(lower);
  const hasSkills = /\b(skills|technologies|technical stack|competencies|tools|frameworks)\b/i.test(lower);
  const hasProjectsOrCerts = /\b(projects|certifications|achievements|awards)\b/i.test(lower);

  const sectionChecks: AtsSectionCheck[] = [
    {
      name: 'Contact Information',
      found: hasEmail && hasPhone,
      note:
        hasEmail && hasPhone
          ? `Detected email, phone${hasProfileLink ? ', and portfolio/LinkedIn link' : ''}.`
          : `Missing ${!hasEmail ? 'email address' : ''}${!hasEmail && !hasPhone ? ' and ' : ''}${!hasPhone ? 'phone number' : ''}.`,
    },
    {
      name: 'Professional Summary',
      found: hasSummary,
      note: hasSummary ? 'Summary or objective heading detected.' : 'Add a concise 2–3 line professional summary near the top.',
    },
    {
      name: 'Work Experience',
      found: hasExperience,
      note: hasExperience ? 'Experience / internship section found.' : 'Include a clearly labeled "Work Experience" or "Internships" heading.',
    },
    {
      name: 'Education',
      found: hasEducation,
      note: hasEducation ? 'Education credentials detected.' : 'Add an "Education" section with degree, institution, and graduation year.',
    },
    {
      name: 'Skills & Technical Keywords',
      found: hasSkills,
      note: hasSkills ? 'Dedicated skills section detected.' : 'Add a dedicated "Skills" section so ATS parsers index core tools reliably.',
    },
    {
      name: 'Projects / Certifications',
      found: hasProjectsOrCerts,
      note: hasProjectsOrCerts ? 'Projects, certifications, or achievements included.' : 'Consider adding Projects or Certifications to strengthen technical credibility.',
    },
  ];

  // Formatting & parsing diagnostics
  const formattingIssues: string[] = [];
  const nonAsciiRatio = (normalized.replace(/[\x20-\x7E\n\r\t]/g, '').length) / Math.max(1, normalized.length);
  if (wordCount < 150) {
    formattingIssues.push('Very low extracted word count (<150 words). If this was a PDF, check whether it is a scanned image or uses non-standard fonts.');
  }
  if (wordCount > 1200) {
    formattingIssues.push('Resume exceeds ~1,200 words. Most recruiters prefer concise 1–2 page resumes.');
  }
  if (nonAsciiRatio > 0.05) {
    formattingIssues.push('High number of special symbols/icons detected. Fancy glyphs, progress bars, or icon fonts can break ATS parsing.');
  }
  if (!/(\d+%|\$\d+|₹\d+|\d+\+|\d+\s*(users|ms|seconds|hours|projects|clients|teams|flows))/i.test(normalized)) {
    formattingIssues.push('Few or no quantified metrics detected (e.g., "% improvement", latency reduction, or scale numbers).');
  }
  if (/\|\s*\|/.test(normalized) || /\t{2,}/.test(normalized)) {
    formattingIssues.push('Multi-column or heavy tab alignment detected; complex table layouts can scramble reading order in older ATS parsers.');
  }

  // Readability notes
  const readabilityNotes: string[] = [];
  const sentences = normalized.split(/[.!?\n]+/).filter((s) => s.trim().length > 4);
  const avgWordsPerLine = sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0;
  readabilityNotes.push(`Extracted ${wordCount} words across ${sentences.length} lines/bullets (avg ~${avgWordsPerLine} words per line).`);
  const actionVerbs = (
    lower.match(/\b(built|designed|engineered|developed|led|improved|reduced|automated|delivered|architected|optimized|managed|implemented|launched|increased)\b/g) || []
  ).length;
  readabilityNotes.push(
    actionVerbs >= 4
      ? `Strong action-verb usage detected (${actionVerbs} impact verbs).`
      : `Low action-verb density (${actionVerbs} found). Start bullets with verbs like "Architected", "Automated", "Reduced", or "Delivered".`
  );

  // Job Description keyword comparison
  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];
  let jdMatchPercent: number | null = null;

  if (jobDescription.trim().length > 20) {
    const jdTerms = extractSignificantTerms(jobDescription).slice(0, 35);
    const resumeTokenSet = new Set(extractSignificantTerms(normalized));
    for (const term of jdTerms) {
      if (resumeTokenSet.has(term) || lower.includes(term)) {
        matchedKeywords.push(term);
      } else {
        missingKeywords.push(term);
      }
    }
    jdMatchPercent = jdTerms.length > 0 ? Math.round((matchedKeywords.length / jdTerms.length) * 100) : 0;
  }

  // Heuristic score calculation (transparent breakdown)
  let score = 0;
  const passedSections = sectionChecks.filter((s) => s.found).length;
  score += Math.round((passedSections / sectionChecks.length) * 45);
  score += wordCount >= 220 && wordCount <= 1100 ? 15 : wordCount >= 120 ? 8 : 2;
  score += actionVerbs >= 5 ? 10 : Math.min(10, actionVerbs * 2);
  score += Math.max(0, 15 - formattingIssues.length * 4);
  if (jdMatchPercent !== null) {
    score += Math.round((jdMatchPercent / 100) * 15);
  } else {
    score += hasProfileLink ? 12 : 8;
  }
  const overallScore = Math.max(0, Math.min(100, score));

  const improvements: string[] = [];
  sectionChecks.filter((s) => !s.found).forEach((s) => improvements.push(s.note));
  if (missingKeywords.length > 0) {
    improvements.push(
      `Consider naturally incorporating truthful experience matching these JD keywords: ${missingKeywords.slice(0, 8).join(', ')}.`
    );
  }
  if (formattingIssues.length > 0) {
    improvements.push(...formattingIssues.slice(0, 2));
  }

  return {
    overallScore,
    wordCount,
    estimatedReadingSeconds: Math.max(10, Math.round((wordCount / 220) * 60)),
    sectionChecks,
    formattingIssues,
    readabilityNotes,
    improvements,
    matchedKeywords,
    missingKeywords,
    jdMatchPercent,
  };
}

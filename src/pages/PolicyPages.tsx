import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ConsentPreferencesCard } from '../components/ConsentBanner';
import { TOOLS_REGISTRY } from '../config/toolsRegistry';
import { usePageSEO } from '../hooks/usePageSEO';
import { copyTextToClipboard } from '../utils/clipboard';

const PageContainer: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{title}</h1>
    <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">{subtitle}</p>
    <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700 sm:mt-8 sm:space-y-6 dark:text-slate-300">
      {children}
    </div>
  </article>
);

export const AboutPage: React.FC = () => {
  usePageSEO({
    title: 'About ToolCabin — Free Privacy-First Online Utilities',
    description: 'Learn how ToolCabin delivers free browser-local document, media, financial, land measurement, career, and developer tools.',
    canonicalPath: '/about',
  });
  return (
    <PageContainer
      title="About ToolCabin"
      subtitle="Everything you need. One simple toolbox."
    >
      <p>
        ToolCabin brings {TOOLS_REGISTRY.length} practical digital utilities together in one clean, fast web application—so students, engineers, job seekers, freelancers, and everyday internet users can convert files, calculate Indian salaries and taxes, measure regional land units, build resumes, and format code without installing desktop software or creating accounts.
      </p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900 dark:text-white">Local-First Architecture</h2>
      <p>
        Wherever browsers support local APIs (PDF-Lib, PDF.js, Canvas, Web Audio, MediaRecorder, Mammoth, and Web Crypto), your files stay strictly on your own device. We do not store uploaded documents, resumes, or media files on remote servers.
      </p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900 dark:text-white">Installable PWA &amp; Native Android App</h2>
      <p>
        ToolCabin is built as an installable Progressive Web App (PWA) and a Capacitor-packaged Android application designed for smartphones, tablets, and desktops. You can install it directly from Chrome, Edge, Android, or Safari (&ldquo;Add to Home Screen&rdquo;), or run it natively on Android with hardware back-button support, scoped-storage file saving, native Android Share integration, offline app shell caching, and adaptive light/dark system bars.
      </p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900 dark:text-white">Free to Use &amp; Transparent</h2>
      <p>
        All tools on ToolCabin are free for visitors. Advertising integrations are disabled by default (<code>ADS_ENABLED=false</code>). When enabled by the publisher after review and consent setup, Website placements use Google AdSense while the Android app uses a separate Google AdMob integration—never overlaying upload buttons, conversion controls, progress indicators, or download actions.
      </p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Creator &amp; Developer
        </p>
        <p className="mt-1.5 font-display text-lg font-bold text-slate-950 dark:text-white">
          Developed by Kireeti Ziggler❤️
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Crafted with care to keep everyday digital utilities fast, private, and free for everyone.
        </p>
      </div>
    </PageContainer>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  usePageSEO({
    title: 'Privacy Policy — ToolCabin',
    description: 'Accurate summary of how ToolCabin processes files locally and handles minimal external API lookups.',
    canonicalPath: '/privacy',
  });
  return (
    <PageContainer
      title="Privacy Policy"
      subtitle="Transparent data flows reflecting how ToolCabin actually works."
    >
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">1. Local File &amp; Document Processing (Web &amp; Android)</h2>
      <p>
        All PDF, Image, Video, Audio, Resume Builder, ATS Resume Checker, Financial Calculator, Unit Converter, Text, and Developer tools execute locally on your device inside your browser or the Android WebView. Your documents, photos, videos, audio clips, and resumes are never uploaded to, collected by, or permanently stored on ToolCabin servers.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">2. Android Permissions &amp; Scoped Storage</h2>
      <p>
        The ToolCabin Android app follows Android 16 (API 36) scoped-storage privacy principles and does not request broad <code>MANAGE_EXTERNAL_STORAGE</code> or legacy full-storage permissions. Files you pick are accessed strictly through Android’s system file picker, and exported outputs are written via scoped storage (<code>Documents/ToolCabin</code> or temporary app cache) and can be shared directly using Android’s native Share Sheet.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">3. External Network Requests (Strictly Limited)</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Live Currency Converter:</strong> Sends only the selected 3-letter base currency code (e.g., USD or INR) to fetch cached indicative reference rates from public free-tier providers (ExchangeRate-API Open Access and Frankfurter ECB).
        </li>
        <li>
          <strong>YouTube Link Assistant:</strong> Sends only the validated 11-character YouTube Video ID to retrieve public oEmbed title/channel metadata, and loads the official YouTube embedded player directly from YouTube.
        </li>
      </ul>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">4. On-Device Storage &amp; Offline App Shell</h2>
      <p>
        ToolCabin uses on-device <code>localStorage</code> and standard browser/PWA cache storage solely on your device for your theme preference (light/dark), recently used tools, favourites, consent preference, and offline application shell assets. In the Resume Builder, local draft storage is strictly opt-in via a checkbox.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">5. Advertising, Google AdSense (Web) &amp; Google AdMob (Android)</h2>
      <p>
        Advertising is disabled by default (<code>ADS_ENABLED=false</code>), so no ad network requests are made unless explicitly enabled by the publisher. When activated:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Website (Google AdSense):</strong> Uses separate website AdSense configuration and publisher IDs. Google and its partners may use cookies or local identifiers to serve personalized or non-personalized ads according to your consent choice.
        </li>
        <li>
          <strong>Android App (Google AdMob):</strong> Uses a separate native Google Mobile Ads SDK (AdMob) configuration. Where required by law (EEA/UK/Switzerland and applicable US states), consent is collected via Google’s User Messaging Platform (UMP) / in-app privacy controls before personalized ads are requested. You may opt for non-personalized ads at any time below.
        </li>
      </ul>
      <ConsentPreferencesCard />
    </PageContainer>
  );
};

export const TermsPage: React.FC = () => {
  usePageSEO({
    title: 'Terms of Service — ToolCabin',
    description: 'Terms governing free usage of ToolCabin online utilities.',
    canonicalPath: '/terms',
  });
  return (
    <PageContainer
      title="Terms of Service"
      subtitle="Clear, straightforward terms for using ToolCabin."
    >
      <p>
        ToolCabin provides online utilities free of charge on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis. By using these tools, you agree to use them lawfully and only on files, media, and links you own or have explicit authorization to process.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Authorized Use Only</h2>
      <p>
        Tools such as PDF Password Protection and PDF Unlocking must only be used on documents you own or are legally authorized to modify. ToolCabin does not provide DRM circumvention or unauthorized video downloading.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">No Professional Advice</h2>
      <p>
        Financial calculators, tax estimators, land area conversions, and ATS resume checks provide informational estimates only. Always verify important legal, tax, financial, and property measurements with qualified professionals or official authorities.
      </p>
    </PageContainer>
  );
};

export const CookiePolicyPage: React.FC = () => {
  usePageSEO({
    title: 'Cookie Policy — ToolCabin',
    description: 'Information about cookies and browser storage used by ToolCabin.',
    canonicalPath: '/cookies',
  });
  return (
    <PageContainer
      title="Cookie Policy"
      subtitle="Minimal browser storage with zero invasive tracking."
    >
      <p>
        ToolCabin does not set login session cookies. We rely on standard on-device <code>localStorage</code> and PWA Cache Storage to remember your light/dark theme preference, starred favourites, recently used utilities, advertising consent choice, and offline app shell assets. If Website Google AdSense or Android Google AdMob is enabled by the publisher, Google may use advertising cookies or mobile advertising identifiers strictly according to your consent selection.
      </p>
      <p>
        When you preview a video inside the YouTube Link Assistant, we default to YouTube’s privacy-enhanced embed domain (<code>youtube-nocookie.com</code>), though interacting with the embedded YouTube player is subject to YouTube’s own cookie policies.
      </p>
      <ConsentPreferencesCard />
    </PageContainer>
  );
};

export const DisclaimerPage: React.FC = () => {
  usePageSEO({
    title: 'Disclaimer & Affiliate Disclosure — ToolCabin',
    description: 'Important financial, land measurement, ATS heuristic, and affiliate disclosures for ToolCabin.',
    canonicalPath: '/disclaimer',
  });
  return (
    <PageContainer
      title="Disclaimer & Affiliate Disclosure"
      subtitle="Clear disclosures regarding calculations, conversions, and monetization."
    >
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Financial &amp; Tax Estimates</h2>
      <p>
        Indian salary, income tax, HRA, PF, Gratuity, GST, and loan calculators are provided strictly for estimation and educational planning. Tax legislation and statutory limits change periodically; consult the Income Tax Department of India or a Chartered Accountant before filing.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Regional Land Measurements</h2>
      <p>
        Traditional Indian land units such as Ankanam (e.g., 36 sq ft vs 72 sq ft in Andhra Pradesh/Tirupati), Bigha, and Katha vary locally. Always verify exact measurements against official revenue surveys, FMB sketches, and registered title deeds prior to any transaction.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Currency &amp; ATS Heuristics</h2>
      <p>
        Exchange rates shown are indicative mid-market/ECB reference rates and differ from bank or card FX spreads. ATS Resume Checker scores are transparent local heuristic assessments and do not represent any specific employer’s proprietary ATS algorithm.
      </p>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Affiliate &amp; Advertising Disclosure</h2>
      <p>
        ToolCabin keeps advertising disabled initially (<code>ADS_ENABLED=false</code>). When enabled by the publisher, Website placements use Google AdSense while the Android app uses a separate Google AdMob configuration (with Google official test ads restricted exclusively to development builds). All ad containers are strictly separated from file upload controls, conversion buttons, progress indicators, and download actions, and any optional affiliate links will always be clearly labeled as affiliate referrals.
      </p>
    </PageContainer>
  );
};

export const ContactFeedbackPage: React.FC = () => {
  const [topic, setTopic] = useState('Tool Request');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  usePageSEO({
    title: 'Contact & Feedback — ToolCabin',
    description: 'Share tool suggestions, bug reports, or accessibility feedback for ToolCabin.',
    canonicalPath: '/contact',
  });

  return (
    <PageContainer
      title="Contact & Feedback"
      subtitle="Suggest a new utility, report a calculation discrepancy, or flag a browser compatibility issue."
    >
      <p>
        ToolCabin does not require user accounts and does not store personal contact forms on third-party servers. You can prepare a structured feedback report below to copy and share with the site administrator.
      </p>

      {submitted ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Feedback summary copied to your clipboard</span>
          </div>
          <p className="mt-1.5 text-xs">
            Thank you for helping improve ToolCabin. You can paste this summary directly into your preferred channel or issue tracker.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
            }}
            className="mt-3 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-900 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
          >
            Write another note
          </button>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!message.trim()) return;
            const summary = `[ToolCabin Feedback — ${topic}]\n${message.trim()}`;
            await copyTextToClipboard(summary);
            setSubmitted(true);
          }}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
            Feedback Type
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"
            >
              <option>Tool Request</option>
              <option>Bug / Browser Issue</option>
              <option>Calculation / Tax Rate Feedback</option>
              <option>Accessibility Improvement</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
            Details
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the tool, browser, or suggestion..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Prepare &amp; Copy Feedback
          </button>
        </form>
      )}
    </PageContainer>
  );
};

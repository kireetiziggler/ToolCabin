import React, { Suspense, lazy } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { getToolBySlug } from '../config/toolsRegistry';
import { ToolPageShell } from '../components/ToolPageShell';
import type { StandardUnitCategoryId } from '../features/land-converter/unitEngine';
import { useGlobalProgressSync } from '../utils/globalProgress';

// Lazy-load every heavy utility engine on demand so the homepage stays ultra-fast
const PdfToolWorkspace = lazy(() =>
  import('../features/pdf/PdfToolWorkspace').then((m) => ({ default: m.PdfToolWorkspace }))
);
const ImageToolWorkspace = lazy(() =>
  import('../features/image/ImageToolWorkspace').then((m) => ({ default: m.ImageToolWorkspace }))
);
const VideoToolWorkspace = lazy(() =>
  import('../features/video/VideoToolWorkspace').then((m) => ({ default: m.VideoToolWorkspace }))
);
const YouTubeAssistantWorkspace = lazy(() =>
  import('../features/youtube/YouTubeAssistantWorkspace').then((m) => ({
    default: m.YouTubeAssistantWorkspace,
  }))
);
const AudioToolWorkspace = lazy(() =>
  import('../features/audio/AudioToolWorkspace').then((m) => ({ default: m.AudioToolWorkspace }))
);
const FinancialCalculatorWorkspace = lazy(() =>
  import('../features/calculators/FinancialCalculatorWorkspace').then((m) => ({
    default: m.FinancialCalculatorWorkspace,
  }))
);
const LandConverterWorkspace = lazy(() =>
  import('../features/land-converter/LandConverterWorkspace').then((m) => ({
    default: m.LandConverterWorkspace,
  }))
);
const UnitConverterWorkspace = lazy(() =>
  import('../features/land-converter/UnitConverterWorkspace').then((m) => ({
    default: m.UnitConverterWorkspace,
  }))
);
const CurrencyConverterWorkspace = lazy(() =>
  import('../features/currency/CurrencyConverterWorkspace').then((m) => ({
    default: m.CurrencyConverterWorkspace,
  }))
);
const ResumeBuilderWorkspace = lazy(() =>
  import('../features/resume/ResumeBuilderWorkspace').then((m) => ({
    default: m.ResumeBuilderWorkspace,
  }))
);
const AtsCheckerWorkspace = lazy(() =>
  import('../features/ats-checker/AtsCheckerWorkspace').then((m) => ({
    default: m.AtsCheckerWorkspace,
  }))
);
const DeveloperToolWorkspace = lazy(() =>
  import('../features/developer-tools/DeveloperToolWorkspace').then((m) => ({
    default: m.DeveloperToolWorkspace,
  }))
);
const TextToolWorkspace = lazy(() =>
  import('../features/text-tools/TextToolWorkspace').then((m) => ({ default: m.TextToolWorkspace }))
);
const QrBarcodeWorkspace = lazy(() =>
  import('../features/developer-tools/QrBarcodeWorkspace').then((m) => ({
    default: m.QrBarcodeWorkspace,
  }))
);

interface ToolPageProps {
  favoriteSlugs: string[];
  onToggleFavorite: (slug: string) => void;
  onRecordVisit: (slug: string) => void;
}

const EngineLoadingFallback: React.FC<{ toolName: string }> = ({ toolName }) => {
  useGlobalProgressSync(true, null, `Loading ${toolName} engine`);
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
      <span>Loading {toolName} engine locally...</span>
    </div>
  );
};

export const ToolPage: React.FC<ToolPageProps> = ({
  favoriteSlugs,
  onToggleFavorite,
  onRecordVisit,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;

  if (!tool) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tool Not Found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          We couldn’t find a tool matching that link. Browse our full directory below.
        </p>
        <Link
          to="/directory"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Explore All Tools
        </Link>
      </div>
    );
  }

  const renderWorkspace = () => {
    switch (tool.engine) {
      case 'pdf':
        return <PdfToolWorkspace key={tool.slug} mode={tool.mode} toolName={tool.name} />;
      case 'image':
        return <ImageToolWorkspace key={tool.slug} mode={tool.mode} toolName={tool.name} />;
      case 'video':
        return <VideoToolWorkspace key={tool.slug} mode={tool.mode} toolName={tool.name} />;
      case 'youtube':
        return <YouTubeAssistantWorkspace key={tool.slug} />;
      case 'audio':
        return <AudioToolWorkspace key={tool.slug} mode={tool.mode} toolName={tool.name} />;
      case 'calculator':
        return <FinancialCalculatorWorkspace key={tool.slug} mode={tool.mode} />;
      case 'land-converter':
        return <LandConverterWorkspace key={tool.slug} />;
      case 'unit-converter':
        return (
          <UnitConverterWorkspace
            key={tool.slug}
            category={tool.mode as StandardUnitCategoryId}
          />
        );
      case 'currency':
        return <CurrencyConverterWorkspace key={tool.slug} />;
      case 'resume':
        return <ResumeBuilderWorkspace key={tool.slug} />;
      case 'ats':
        return <AtsCheckerWorkspace key={tool.slug} />;
      case 'developer':
        return <DeveloperToolWorkspace key={tool.slug} mode={tool.mode} />;
      case 'text':
        return <TextToolWorkspace key={tool.slug} mode={tool.mode} />;
      case 'qr-barcode':
        return <QrBarcodeWorkspace key={tool.slug} mode={tool.mode as 'qr' | 'barcode'} />;
      default:
        return null;
    }
  };

  return (
    <ToolPageShell
      tool={tool}
      isFavorite={favoriteSlugs.includes(tool.slug)}
      onToggleFavorite={onToggleFavorite}
      onRecordVisit={onRecordVisit}
    >
      <Suspense fallback={<EngineLoadingFallback toolName={tool.name} />}>
        {renderWorkspace()}
      </Suspense>
    </ToolPageShell>
  );
};

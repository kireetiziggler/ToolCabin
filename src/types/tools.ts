export type CategoryId =
  | 'pdf-tools'
  | 'image-tools'
  | 'video-tools'
  | 'audio-tools'
  | 'calculators'
  | 'unit-converters'
  | 'currency-tools'
  | 'resume-career'
  | 'developer-tools'
  | 'text-tools'
  | 'productivity-tools'
  | 'other-utilities';

export type ToolEngineType =
  | 'pdf'
  | 'image'
  | 'video'
  | 'youtube'
  | 'audio'
  | 'financial'
  | 'land-converter'
  | 'unit-converter'
  | 'currency'
  | 'resume-builder'
  | 'ats-checker'
  | 'text'
  | 'developer'
  | 'barcode-qr';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  category: CategoryId;
  engine: ToolEngineType;
  mode: string;
  iconName: string;
  keywords: string[];
  popular?: boolean;
  featured?: boolean;
  localProcessing: boolean;
  supportedFormats: string[];
  limitations: string[];
  howToSteps: string[];
  faqs: ToolFaq[];
}

export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  description: string;
  iconName: string;
}

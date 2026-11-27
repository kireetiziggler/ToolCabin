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
  | 'calculator'
  | 'land-converter'
  | 'unit-converter'
  | 'currency'
  | 'resume'
  | 'ats'
  | 'developer'
  | 'text'
  | 'qr-barcode';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolCategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  category: CategoryId;
  iconName: string;
  keywords: string[];
  popular?: boolean;
  localProcessing: boolean;
  externalApiDisclosure?: string;
  engine: ToolEngineType;
  mode: string;
  supportedFormats: string[];
  limitations: string[];
  howToSteps: string[];
  faqs: ToolFaq[];
}

import { useEffect } from 'react';
import {
  applyMetadata,
  generateMetadata,
  type GenerateMetadataInput,
} from '../utils/generateMetadata';

export type PageSeoOptions = GenerateMetadataInput & {
  jsonLd?: Record<string, unknown>;
};

export function usePageSEO(options: PageSeoOptions) {
  const meta = generateMetadata(options);
  const mergedMeta = options.jsonLd ? { ...meta, jsonLd: options.jsonLd } : meta;
  const serializedJsonLd = mergedMeta.jsonLd ? JSON.stringify(mergedMeta.jsonLd) : '';
  const keywordsKey = mergedMeta.keywords.join(',');

  useEffect(() => {
    return applyMetadata(mergedMeta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mergedMeta.title,
    mergedMeta.description,
    mergedMeta.canonicalPath,
    mergedMeta.imagePath,
    keywordsKey,
    serializedJsonLd,
  ]);
}

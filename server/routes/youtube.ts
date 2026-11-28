import { Router } from 'express';

export const youtubeRouter = Router();

const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const ALLOWED_THUMBNAIL_QUALITIES = new Set([
  'maxresdefault',
  'sddefault',
  'hqdefault',
  'mqdefault',
]);

async function fetchJsonWithTimeout(url: string, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ToolCabin-YouTubeAssistant/1.0',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as {
      title?: string;
      author_name?: string;
      author_url?: string;
      thumbnail_url?: string;
      provider_name?: string;
      width?: number;
      height?: number;
      error?: string;
    };
  } finally {
    clearTimeout(timer);
  }
}

youtubeRouter.get('/oembed', async (req, res) => {
  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!VIDEO_ID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid YouTube video ID.' });
    return;
  }

  const watchUrl = `https://www.youtube.com/watch?v=${id}`;
  try {
    let data: Awaited<ReturnType<typeof fetchJsonWithTimeout>>;
    try {
      data = await fetchJsonWithTimeout(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`
      );
    } catch {
      data = await fetchJsonWithTimeout(
        `https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`
      );
      if (data.error) {
        throw new Error(data.error);
      }
    }

    res.setHeader('Cache-Control', 'public, max-age=600');
    res.json({
      videoId: id,
      title: data.title || '',
      authorName: data.author_name || '',
      authorUrl: data.author_url || '',
      thumbnailUrl: data.thumbnail_url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      providerName: data.provider_name || 'YouTube',
      width: data.width || 560,
      height: data.height || 315,
    });
  } catch {
    res.status(502).json({
      error:
        'Public metadata is currently unavailable for this video (it may be private, restricted, or unlisted).',
    });
  }
});

youtubeRouter.get('/thumbnail', async (req, res) => {
  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  const requestedQuality =
    typeof req.query.quality === 'string' ? req.query.quality.trim() : 'maxresdefault';

  if (!VIDEO_ID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid YouTube video ID.' });
    return;
  }

  const quality = ALLOWED_THUMBNAIL_QUALITIES.has(requestedQuality)
    ? requestedQuality
    : 'hqdefault';

  const fallbackOrder = [quality, 'sddefault', 'hqdefault'].filter(
    (q, idx, arr) => arr.indexOf(q) === idx
  );

  for (const q of fallbackOrder) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const targetUrl = `https://i.ytimg.com/vi/${id}/${q}.jpg`;
      const upstream = await fetch(targetUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'ToolCabin-YouTubeAssistant/1.0' },
      });
      if (upstream.ok) {
        const buffer = Buffer.from(await upstream.arrayBuffer());
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="youtube-${id}-${q}.jpg"`
        );
        res.send(buffer);
        return;
      }
    } catch {
      // Try next lower thumbnail quality
    } finally {
      clearTimeout(timer);
    }
  }

  res.status(404).json({ error: 'Public thumbnail could not be fetched for this video.' });
});

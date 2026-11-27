import { Router } from 'express';

export const youtubeRouter = Router();

const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

youtubeRouter.get('/oembed', async (req, res) => {
  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!VIDEO_ID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid YouTube video ID.' });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${id}`
    )}&format=json`;
    const response = await fetch(oembedUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      res.status(response.status === 404 ? 404 : 502).json({
        error: 'Public metadata is unavailable for this video (it may be private, unlisted, or removed).',
      });
      return;
    }
    const data = (await response.json()) as {
      title?: string;
      author_name?: string;
      author_url?: string;
      thumbnail_url?: string;
      provider_name?: string;
      width?: number;
      height?: number;
    };
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.json({
      videoId: id,
      title: data.title || '',
      authorName: data.author_name || '',
      authorUrl: data.author_url || '',
      thumbnailUrl: data.thumbnail_url || '',
      providerName: data.provider_name || 'YouTube',
      width: data.width || 560,
      height: data.height || 315,
    });
  } catch {
    res.status(503).json({
      error: 'Could not retrieve public YouTube oEmbed metadata right now.',
    });
  } finally {
    clearTimeout(timer);
  }
});

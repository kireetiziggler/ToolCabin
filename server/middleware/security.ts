import type { NextFunction, Request, Response } from 'express';

const WINDOW_MS = 60_000;
const parsedRateLimit = Number(process.env.RATE_LIMIT_MAX_PER_MIN);
const MAX_REQUESTS_PER_WINDOW =
  Number.isFinite(parsedRateLimit) && parsedRateLimit >= 10 && parsedRateLimit <= 600
    ? Math.floor(parsedRateLimit)
    : 60;

interface RateEntry {
  count: number;
  resetAt: number;
}

const ipStore = new Map<string, RateEntry>();

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep2.adtrafficquality.google",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https://i.ytimg.com https://img.youtube.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
      "media-src 'self' blob: data: https://googleads.g.doubleclick.net",
      "connect-src 'self' blob: data: https://open.er-api.com https://api.frankfurter.app https://cdn.jsdelivr.net https://noembed.com https://i.ytimg.com https://img.youtube.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google",
      "worker-src 'self' blob:",
      "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep2.adtrafficquality.google https://www.google.com",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ')
  );
  next();
}

export function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.ip) || 'unknown';

  const current = ipStore.get(ip);
  if (!current || current.resetAt <= now) {
    ipStore.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    res.setHeader('X-RateLimit-Limit', String(MAX_REQUESTS_PER_WINDOW));
    res.setHeader('X-RateLimit-Remaining', String(MAX_REQUESTS_PER_WINDOW - 1));
    next();
    return;
  }

  if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    const retrySeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retrySeconds));
    res.status(429).json({
      error: 'Too many requests. Please wait a moment before trying again.',
      retryAfterSeconds: retrySeconds,
    });
    return;
  }

  current.count += 1;
  res.setHeader('X-RateLimit-Limit', String(MAX_REQUESTS_PER_WINDOW));
  res.setHeader('X-RateLimit-Remaining', String(MAX_REQUESTS_PER_WINDOW - current.count));

  if (ipStore.size > 5000) {
    for (const [key, entry] of ipStore.entries()) {
      if (entry.resetAt <= now) ipStore.delete(key);
    }
  }

  next();
}

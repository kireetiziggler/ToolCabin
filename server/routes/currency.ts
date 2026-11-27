import { Router } from 'express';
import { getExchangeRates, isValidCurrencyCode } from '../services/currencyService.ts';

export const currencyRouter = Router();

currencyRouter.get('/rates', async (req, res) => {
  const rawBase = typeof req.query.base === 'string' ? req.query.base.trim().toUpperCase() : 'USD';
  if (!isValidCurrencyCode(rawBase)) {
    res.status(400).json({
      error: 'Invalid base currency code. Expected a 3-letter ISO 4217 code such as USD or INR.',
    });
    return;
  }

  try {
    const data = await getExchangeRates(rawBase);
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to fetch exchange rates';
    res.status(503).json({
      error:
        'Live exchange rate providers are temporarily unreachable. No sample rates are shown to avoid misleading figures.',
      details: message,
    });
  }
});

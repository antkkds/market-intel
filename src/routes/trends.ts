import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';

export function trendsRouter(db: Database.Database): Router {
  const router = Router();

  // GET /api/trends — Market trends/summary
  router.get('/', (req: Request, res: Response) => {
    try {
      const allPrices = db.prepare('SELECT * FROM prices').all() as any[];

      // Sort by change_24h descending for gainers, ascending for losers
      const byChange = [...allPrices].sort((a, b) => b.change_24h - a.change_24h);
      const topGainers = byChange.slice(0, 5).map(p => ({
        symbol: p.symbol,
        price: p.price,
        change_24h: p.change_24h,
      }));
      const topLosers = byChange.reverse().slice(0, 5).map(p => ({
        symbol: p.symbol,
        price: p.price,
        change_24h: p.change_24h,
      }));

      // Calculate sentiment based on average change
      const avgChange = allPrices.reduce((sum, p) => sum + p.change_24h, 0) / allPrices.length;
      const marketSentiment: 'bullish' | 'bearish' | 'neutral' =
        avgChange > 1 ? 'bullish' : avgChange < -1 ? 'bearish' : 'neutral';

      const totalVolume = allPrices.reduce((sum, p) => sum + p.volume, 0);

      res.json({
        top_gainers: topGainers,
        top_losers: topLosers,
        market_sentiment: marketSentiment,
        total_volume: totalVolume,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching trends:', error);
      res.status(500).json({ error: 'Failed to fetch trends' });
    }
  });

  return router;
}

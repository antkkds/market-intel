import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';

export function pricesRouter(db: Database.Database): Router {
  const router = Router();

  // GET /api/prices — Current market prices
  router.get('/', (req: Request, res: Response) => {
    try {
      const symbols = req.query.symbols as string | undefined;
      let rows;

      if (symbols) {
        const symbolList = symbols.split(',').map(s => s.trim().toUpperCase());
        const placeholders = symbolList.map(() => '?').join(',');
        rows = db.prepare(`SELECT * FROM prices WHERE symbol IN (${placeholders})`).all(...symbolList);
      } else {
        rows = db.prepare('SELECT * FROM prices').all();
      }

      const result = (rows as any[]).map(row => ({
        symbol: row.symbol,
        price: row.price,
        change_24h: row.change_24h,
        volume: row.volume,
        timestamp: row.timestamp,
      }));

      res.json({ symbols: result });
    } catch (error) {
      console.error('Error fetching prices:', error);
      res.status(500).json({ error: 'Failed to fetch prices' });
    }
  });

  // GET /api/prices/:symbol — Single price with history
  router.get('/:symbol', (req: Request, res: Response) => {
    try {
      const symbol = String(req.params.symbol).toUpperCase();
      const priceRow = db.prepare('SELECT * FROM prices WHERE symbol = ?').get(symbol) as any;

      if (!priceRow) {
        res.status(404).json({ error: `Symbol '${symbol}' not found` });
        return;
      }

      const historyRows = db.prepare(
        'SELECT price, timestamp FROM price_history WHERE symbol = ? ORDER BY timestamp DESC LIMIT 30'
      ).all(symbol) as any[];

      res.json({
        symbol: priceRow.symbol,
        current_price: priceRow.price,
        change_24h: priceRow.change_24h,
        high_24h: priceRow.high_24h,
        low_24h: priceRow.low_24h,
        volume: priceRow.volume,
        history: historyRows.map(h => ({ price: h.price, timestamp: h.timestamp })),
      });
    } catch (error) {
      console.error('Error fetching price:', error);
      res.status(500).json({ error: 'Failed to fetch price data' });
    }
  });

  return router;
}

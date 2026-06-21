import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';

export function alertsRouter(db: Database.Database): Router {
  const router = Router();

  // POST /api/alerts — Create price alert
  router.post('/', (req: Request, res: Response) => {
    try {
      const { symbol, type, value, webhook_url, user_id } = req.body;

      if (!symbol || !type || value === undefined) {
        res.status(400).json({ error: 'Missing required fields: symbol, type, value' });
        return;
      }

      if (!['above', 'below', 'change_percent'].includes(type)) {
        res.status(400).json({ error: 'Invalid type. Must be: above, below, or change_percent' });
        return;
      }

      const userId = user_id || 'default';
      const createdAt = new Date().toISOString();

      const result = db.prepare(`
        INSERT INTO alerts (symbol, type, value, user_id, webhook_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(symbol.toUpperCase(), type, value, userId, webhook_url || null, createdAt);

      res.status(201).json({
        id: result.lastInsertRowid,
        symbol: symbol.toUpperCase(),
        type,
        value,
        user_id: userId,
        webhook_url: webhook_url || null,
        created_at: createdAt,
      });
    } catch (error) {
      console.error('Error creating alert:', error);
      res.status(500).json({ error: 'Failed to create alert' });
    }
  });

  // GET /api/alerts — List user's alerts
  router.get('/', (req: Request, res: Response) => {
    try {
      const userId = (req.query.user_id as string) || 'default';
      const rows = db.prepare(
        'SELECT * FROM alerts WHERE user_id = ? ORDER BY created_at DESC'
      ).all(userId) as any[];

      const alerts = rows.map(row => ({
        id: row.id,
        symbol: row.symbol,
        type: row.type,
        value: row.value,
        user_id: row.user_id,
        webhook_url: row.webhook_url,
        triggered: row.triggered === 1,
        created_at: row.created_at,
      }));

      res.json({ alerts });
    } catch (error) {
      console.error('Error fetching alerts:', error);
      res.status(500).json({ error: 'Failed to fetch alerts' });
    }
  });

  // DELETE /api/alerts/:id — Delete alert
  router.delete('/:id', (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id));
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid alert ID' });
        return;
      }

      const result = db.prepare('DELETE FROM alerts WHERE id = ?').run(id);

      if (result.changes === 0) {
        res.status(404).json({ error: 'Alert not found' });
        return;
      }

      res.json({ message: 'Alert deleted', id });
    } catch (error) {
      console.error('Error deleting alert:', error);
      res.status(500).json({ error: 'Failed to delete alert' });
    }
  });

  return router;
}

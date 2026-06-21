import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';
import { generateFreshNews } from '../seed.js';

export function newsRouter(db: Database.Database): Router {
  const router = Router();

  // GET /api/news — Latest market news
  router.get('/', (req: Request, res: Response) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const category = req.query.category as string | undefined;

      let rows;
      if (category && ['crypto', 'stocks', 'forex'].includes(category)) {
        rows = db.prepare(
          'SELECT * FROM news_articles WHERE category = ? ORDER BY published_at DESC LIMIT ?'
        ).all(category, limit);
      } else {
        rows = db.prepare(
          'SELECT * FROM news_articles ORDER BY published_at DESC LIMIT ?'
        ).all(limit);
      }

      const articles = (rows as any[]).map(row => ({
        id: row.id,
        title: row.title,
        source: row.source,
        url: row.url,
        summary: row.summary,
        category: row.category,
        published_at: row.published_at,
      }));

      res.json({ articles });
    } catch (error) {
      console.error('Error fetching news:', error);
      res.status(500).json({ error: 'Failed to fetch news' });
    }
  });

  // POST /api/news/refresh — Simulate fetching latest news
  router.post('/refresh', (req: Request, res: Response) => {
    try {
      const count = generateFreshNews(db);
      res.json({ message: `Generated ${count} new articles`, articles_created: count });
    } catch (error) {
      console.error('Error refreshing news:', error);
      res.status(500).json({ error: 'Failed to refresh news' });
    }
  });

  return router;
}

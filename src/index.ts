import express from 'express';
import dotenv from 'dotenv';
import { getDb, initializeDb } from './db.js';
import { seedData } from './seed.js';
import { pricesRouter } from './routes/prices.js';
import { newsRouter } from './routes/news.js';
import { trendsRouter } from './routes/trends.js';
import { alertsRouter } from './routes/alerts.js';

dotenv.config();

const PORT = parseInt(process.env.PORT || '3004', 10);

// Initialize database
const db = getDb();
initializeDb(db);
seedData(db);

const app = express();
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'market-intel',
    version: '1.0.0',
  });
});

// Monitor endpoint
app.get('/api/monitor', (_req, res) => {
  try {
    const priceCount = (db.prepare('SELECT COUNT(*) as count FROM prices').get() as any).count;
    const articleCount = (db.prepare('SELECT COUNT(*) as count FROM news_articles').get() as any).count;
    const alertsToday = (db.prepare(
      "SELECT COUNT(*) as count FROM alerts WHERE date(created_at) = date('now')"
    ).get() as any).count;

    const lastPrice = db.prepare(
      'SELECT timestamp FROM prices ORDER BY timestamp DESC LIMIT 1'
    ).get() as any;

    res.json({
      last_update: lastPrice?.timestamp || null,
      data_points: {
        prices: priceCount,
        articles: articleCount,
        history: (db.prepare('SELECT COUNT(*) as count FROM price_history').get() as any).count,
      },
      sources_active: priceCount,
      alerts_fired_today: alertsToday,
    });
  } catch (error) {
    console.error('Error fetching monitor data:', error);
    res.status(500).json({ error: 'Failed to fetch monitor data' });
  }
});

// Routes
app.use('/api/prices', pricesRouter(db));
app.use('/api/news', newsRouter(db));
app.use('/api/trends', trendsRouter(db));
app.use('/api/alerts', alertsRouter(db));

// Start server
const server = app.listen(PORT, () => {
  console.log(`🌐 Market Intel service running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Prices: http://localhost:${PORT}/api/prices`);
  console.log(`   News:   http://localhost:${PORT}/api/news`);
  console.log(`   Trends: http://localhost:${PORT}/api/trends`);
  console.log(`   Alerts: http://localhost:${PORT}/api/alerts`);
  console.log(`   Monitor: http://localhost:${PORT}/api/monitor`);
});

export { app, server };

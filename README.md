# Market Intel

A standalone microservice for market news, price feeds, and monitoring alerts.

## Features

- **Price Feeds** — Real-time (mock) prices for crypto, stocks, and forex with 30-day history
- **Market News** — Curated financial news articles with category filtering
- **Market Trends** — Top gainers/losers and sentiment analysis
- **Price Alerts** — Create, list, and delete price threshold alerts
- **System Monitoring** — Health check and data overview endpoint

## Tech Stack

- **Runtime:** Node.js + TypeScript (ESM)
- **Framework:** Express v5
- **Database:** SQLite via better-sqlite3
- **Dev Runner:** tsx

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment
cp .env.example .env

# Start dev server
npm run dev
```

Server runs on **http://localhost:3004** by default.

## API Endpoints

### Health
```
GET /health
```
Returns `{ status: "ok", service: "market-intel", version: "1.0.0" }`

### Prices
```
GET /api/prices
GET /api/prices?symbols=BTC,ETH,AAPL
GET /api/prices/:symbol
```

### News
```
GET /api/news
GET /api/news?limit=20&category=crypto
POST /api/news/refresh
```

### Trends
```
GET /api/trends
```

### Alerts
```
POST /api/alerts    # Body: { symbol, type, value, webhook_url?, user_id? }
GET /api/alerts     # ?user_id=default
DELETE /api/alerts/:id
```

### Monitor
```
GET /api/monitor
```

## Database

SQLite database stored at `./data/market-intel.db`. Automatically seeded with sample data (10 assets, 30-day price history, 12 news articles) on first startup.

## Production

```bash
npm run build    # Compile to dist/
node dist/index.js
```

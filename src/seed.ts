import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

interface SeedSymbol {
  symbol: string;
  name: string;
  price: number;
  change_24h: number;
  volume: number;
  high_24h: number;
  low_24h: number;
  category: string;
}

const seedSymbols: SeedSymbol[] = [
  { symbol: 'BTC', name: 'Bitcoin', price: 67543.21, change_24h: 2.34, volume: 28_500_000_000, high_24h: 68200.00, low_24h: 66100.50, category: 'crypto' },
  { symbol: 'ETH', name: 'Ethereum', price: 3456.78, change_24h: -1.23, volume: 15_200_000_000, high_24h: 3520.00, low_24h: 3400.10, category: 'crypto' },
  { symbol: 'SOL', name: 'Solana', price: 145.32, change_24h: 5.67, volume: 4_800_000_000, high_24h: 148.90, low_24h: 137.50, category: 'crypto' },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 198.45, change_24h: 0.89, volume: 62_000_000, high_24h: 199.80, low_24h: 196.50, category: 'stocks' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 175.23, change_24h: -0.45, volume: 28_000_000, high_24h: 177.00, low_24h: 174.20, category: 'stocks' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 420.56, change_24h: 1.12, volume: 22_000_000, high_24h: 423.00, low_24h: 417.80, category: 'stocks' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 198.34, change_24h: 1.56, volume: 35_000_000, high_24h: 200.10, low_24h: 196.00, category: 'stocks' },
  { symbol: 'EUR-USD', name: 'Euro / US Dollar', price: 1.0854, change_24h: -0.08, volume: 120_000_000_000, high_24h: 1.0872, low_24h: 1.0841, category: 'forex' },
  { symbol: 'GBP-USD', name: 'British Pound / US Dollar', price: 1.2703, change_24h: 0.15, volume: 85_000_000_000, high_24h: 1.2720, low_24h: 1.2685, category: 'forex' },
  { symbol: 'XAU-USD', name: 'Gold / US Dollar', price: 2356.40, change_24h: 0.42, volume: 95_000_000_000, high_24h: 2368.00, low_24h: 2349.50, category: 'forex' },
];

const newsTemplates = [
  { title: 'Bitcoin Surges Past $68,000 as Institutional Adoption Accelerates', source: 'CryptoDaily', summary: 'Bitcoin reached new highs this week as several major financial institutions announced increased exposure to digital assets, signaling growing mainstream acceptance.', category: 'crypto' },
  { title: 'Federal Reserve Holds Interest Rates Steady, Signals Potential Cut', source: 'Financial Times', summary: 'The Federal Reserve maintained its benchmark interest rate while hinting at possible rate cuts in the coming months as inflation continues to moderate.', category: 'stocks' },
  { title: 'EUR/USD Volatility Spikes on ECB Monetary Policy Announcement', source: 'Reuters', summary: 'The euro saw increased volatility against the dollar following the European Central Bank\'s latest monetary policy decision and forward guidance.', category: 'forex' },
  { title: 'Apple Reports Record Q4 Earnings, Services Revenue Hits All-Time High', source: 'Bloomberg', summary: 'Apple Inc. posted record quarterly earnings driven by strong services revenue growth, exceeding analyst expectations despite declining hardware sales.', category: 'stocks' },
  { title: 'Ethereum Layer-2 Solutions Reach New Milestone in Transaction Throughput', source: 'CoinDesk', summary: 'Ethereum layer-2 scaling solutions achieved a new record in daily transaction throughput, reducing congestion on the mainnet and lowering gas fees.', category: 'crypto' },
  { title: 'Gold Prices Steady as Geopolitical Tensions Drive Safe-Haven Demand', source: 'MarketWatch', summary: 'Gold prices remained elevated as ongoing geopolitical uncertainties drove investors toward safe-haven assets amid global market volatility.', category: 'forex' },
  { title: 'Microsoft Announces Strategic AI Partnership with Leading Research Lab', source: 'TechCrunch', summary: 'Microsoft revealed a new strategic partnership aimed at accelerating AI research and integration across its cloud and enterprise product lines.', category: 'stocks' },
  { title: 'Solana Network Activity Surges as Meme Coin Trading Frenzy Continues', source: 'The Block', summary: 'Solana blockchain activity reached new peaks as a wave of meme coin trading drove transaction volumes and pushed SOL token prices higher.', category: 'crypto' },
  { title: 'Pound Sterling Gains Ground on Strong UK Services PMI Data', source: 'Bloomberg', summary: 'The British pound strengthened against major currencies following better-than-expected UK services sector PMI data for the current quarter.', category: 'forex' },
  { title: 'Amazon Web Services Unveils Next-Generation AI Infrastructure Platform', source: 'CNBC', summary: 'AWS announced its latest cloud infrastructure optimized for AI workloads, positioning itself to capture growing enterprise demand for machine learning capabilities.', category: 'stocks' },
  { title: 'Crypto Market Cap Approaches $3 Trillion as Altcoin Season Begins', source: 'CoinTelegraph', summary: 'The total cryptocurrency market capitalization neared the $3 trillion mark as altcoins outperformed Bitcoin in a broadening rally across digital assets.', category: 'crypto' },
  { title: 'Goldman Sachs Upgrades Tech Sector Outlook, Cites AI Transformation', source: 'Financial Times', summary: 'Goldman Sachs analysts upgraded the technology sector outlook, citing transformative potential of artificial intelligence across enterprise and consumer markets.', category: 'stocks' },
];

interface NewsArticle {
  title: string;
  source: string;
  url: string;
  summary: string;
  category: string;
  published_at: string;
}

function getRandomUrl(title: string): string {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '').slice(0, 50);
  const sources = ['reuters.com', 'bloomberg.com', 'coindesk.com', 'cnbc.com', 'ft.com', 'marketwatch.com'];
  const source = sources[Math.floor(Math.random() * sources.length)];
  return `https://${source}/articles/${slug}-${uuidv4().slice(0, 8)}`;
}

function generateNewsArticles(count: number = 12): NewsArticle[] {
  const articles: NewsArticle[] = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const template = newsTemplates[i % newsTemplates.length];
    const hoursAgo = Math.floor(Math.random() * 48);
    const publishedAt = new Date(now - hoursAgo * 60 * 60 * 1000).toISOString();

    articles.push({
      title: template.title,
      source: template.source,
      url: getRandomUrl(template.title),
      summary: template.summary,
      category: template.category,
      published_at: publishedAt,
    });
  }

  return articles;
}

function generatePriceHistory(symbol: string, basePrice: number, days: number = 30): Array<{ price: number; timestamp: string }> {
  const history: Array<{ price: number; timestamp: string }> = [];
  const now = Date.now();
  let currentPrice = basePrice * (1 + (Math.random() - 0.5) * 0.1); // start near base

  for (let i = days; i >= 0; i--) {
    const timestamp = new Date(now - i * 24 * 60 * 60 * 1000).toISOString();
    // Random walk
    currentPrice = currentPrice * (1 + (Math.random() - 0.48) * 0.04);
    history.push({ price: Math.round(currentPrice * 100) / 100, timestamp });
  }

  return history;
}

export function seedData(db: Database.Database): void {
  const now = new Date().toISOString();

  // Check if data already exists
  const count = db.prepare('SELECT COUNT(*) as count FROM prices').get() as { count: number };
  if (count.count > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  console.log('Seeding database...');

  const insertPrice = db.prepare(`
    INSERT INTO prices (symbol, price, change_24h, volume, high_24h, low_24h, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertHistory = db.prepare(`
    INSERT INTO price_history (symbol, price, timestamp)
    VALUES (?, ?, ?)
  `);

  const insertNews = db.prepare(`
    INSERT INTO news_articles (title, source, url, summary, category, published_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    // Seed prices
    for (const s of seedSymbols) {
      insertPrice.run(s.symbol, s.price, s.change_24h, s.volume, s.high_24h, s.low_24h, now);

      // Seed price history
      const history = generatePriceHistory(s.symbol, s.price, 30);
      for (const h of history) {
        insertHistory.run(s.symbol, h.price, h.timestamp);
      }

      console.log(`  Seeded ${s.symbol} (${s.name}): $${s.price}`);
    }

    // Seed news
    const articles = generateNewsArticles(12);
    for (const a of articles) {
      insertNews.run(a.title, a.source, a.url, a.summary, a.category, a.published_at);
    }
    console.log(`  Seeded ${articles.length} news articles`);
  });

  transaction();
  console.log('Seed complete.');
}

export function generateFreshNews(db: Database.Database): number {
  const insertNews = db.prepare(`
    INSERT INTO news_articles (title, source, url, summary, category, published_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Generate some new articles with slight variations
  const newArticles: NewsArticle[] = [];
  for (let i = 0; i < 5; i++) {
    const base = newsTemplates[Math.floor(Math.random() * newsTemplates.length)];
    const hoursAgo = Math.floor(Math.random() * 6);
    const publishedAt = new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
    const modifiers = ['Update: ', 'Breaking: ', '', '', ''];
    const prefix = modifiers[Math.floor(Math.random() * modifiers.length)];
    newArticles.push({
      title: `${prefix}${base.title}`,
      source: base.source,
      url: getRandomUrl(base.title),
      summary: base.summary,
      category: base.category,
      published_at: publishedAt,
    });
  }

  const insertMany = db.transaction(() => {
    for (const a of newArticles) {
      insertNews.run(a.title, a.source, a.url, a.summary, a.category, a.published_at);
    }
  });
  insertMany();

  return newArticles.length;
}

const TARGET_SYMBOLS = ['BTC','ETH','SOL','XRP','DOGE','ADA','DOT','AVAX','LINK','MATIC','LTC','BNB','TRX','SHIB','USDT'];

let cachedData: any = null;
let cacheTime = 0;
const CACHE_TTL = 60000; // 1 minute

async function fetchPrices() {
  try {
    const resp = await fetch(
      'https://api.alternative.me/v2/ticker/?limit=200',
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      }
    );
    const json = await resp.json();

    if (!json.data || !json.data.forEach) {
      throw new Error('Invalid response structure');
    }

    const result: Record<string, any> = { prices: {}, usdtCnyRate: 7.28, timestamp: Date.now() };

    // Fetch USDT/CNY rate from a reliable source
    try {
      const rateResp = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=cny');
      const rateJson = await rateResp.json();
      if (rateJson.tether && rateJson.tether.cny) {
        result.usdtCnyRate = rateJson.tether.cny;
      }
    } catch {
      // Fall back to hardcoded rate
    }

    (json.data as any[]).forEach((item: any) => {
      const sym = item.symbol?.toUpperCase();
      if (!TARGET_SYMBOLS.includes(sym)) return;
      if (!item.quotes?.USD) return;

      const usd = item.quotes.USD;
      result.prices[sym] = {
        usdt: usd.price,
        cny: usd.price * result.usdtCnyRate,
        changePercent: (usd.percentage_change_24h ?? 0).toFixed(2),
      };
    });

    return result;
  } catch (err) {
    console.error('Fetch failed:', err);
    return null;
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', uptime: process.uptime() }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.pathname !== '/api/prices') {
      return new Response('Not Found', { status: 404 });
    }

    // Use cache if available
    if (cachedData && Date.now() - cacheTime < CACHE_TTL) {
      return new Response(JSON.stringify(cachedData), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=60',
        },
      });
    }

    const data = await fetchPrices();
    if (data) {
      cachedData = data;
      cacheTime = Date.now();
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=60',
        },
      });
    }

    return new Response(JSON.stringify({ error: 'Failed to fetch prices' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  },
} satisfies ExportedHandler<Env>;
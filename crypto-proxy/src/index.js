const POPULAR_INST_IDS = [
  'BTC-USDT', 'ETH-USDT', 'SOL-USDT', 'XRP-USDT', 'DOGE-USDT',
  'ADA-USDT', 'DOT-USDT', 'AVAX-USDT', 'LINK-USDT', 'MATIC-USDT',
  'LTC-USDT', 'BNB-USDT', 'TRX-USDT', 'SHIB-USDT', 'USDT-USDT',
  'USDT-CNY'
];

let cachedData = null;
let cacheTime = 0;
const CACHE_TTL = 60000;

async function fetchFromOkx(endpoint, params = {}) {
  const query = new URLSearchParams(params).toString();
  const fullUrl = `https://www.okx.com/api/v5${endpoint}${query ? '?' + query : ''}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(fullUrl, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timeout);
    return await response.json();
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

async function fetchAndCache() {
  try {
    const data = await fetchFromOkx('/market/tickers', { instType: 'SPOT' });

    if (data.code !== '0') {
      console.error('OKX API error:', data.msg);
      return;
    }

    const tickerMap = {};
    data.data.forEach(t => {
      tickerMap[t.instId] = t;
    });

    const result = { prices: {}, usdtCnyRate: 1, timestamp: Date.now() };

    const popular = POPULAR_INST_IDS.filter(id => !id.endsWith('-CNY'));
    popular.forEach(instId => {
      const ticker = tickerMap[instId];
      if (!ticker) return;

      const parts = instId.split('-');
      const symbol = parts[0];
      const last = parseFloat(ticker.last);
      const open24h = parseFloat(ticker.open24h);
      const change24h = open24h !== 0 ? ((last - open24h) / open24h * 100) : 0;

      result.prices[symbol] = {
        usdt: last,
        changePercent: change24h.toFixed(2)
      };
    });

    const usdtCny = tickerMap['USDT-CNY'];
    if (usdtCny) {
      result.usdtCnyRate = parseFloat(usdtCny.last);
    }

    cachedData = result;
    cacheTime = Date.now();
  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({ status: 'ok' });
    }

    if (url.pathname === '/api/prices') {
      const promise = fetchAndCache();
      ctx.waitUntil(promise);

      if (cachedData && Date.now() - cacheTime < CACHE_TTL) {
        return Response.json(cachedData);
      }

      await promise;

      if (cachedData && Date.now() - cacheTime < CACHE_TTL) {
        return Response.json(cachedData);
      }

      return Response.json({ error: 'Failed to fetch' }, { status: 502 });
    }

    if (url.pathname === '/api/ticker') {
      const instId = url.searchParams.get('instId');
      if (!instId) {
        return Response.json({ error: 'instId is required' }, { status: 400 });
      }
      try {
        const data = await fetchFromOkx('/market/ticker', { instId });
        if (data.code === '0' && data.data.length > 0) {
          return Response.json(data.data[0]);
        }
        return Response.json({ error: 'Not found' }, { status: 404 });
      } catch (err) {
        return Response.json({ error: err.message }, { status: 502 });
      }
    }

    return Response.json({ error: 'Not Found' }, { status: 404 });
  }
};
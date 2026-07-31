const TARGET_SYMBOLS = ['BTC','ETH','SOL','XRP','DOGE','ADA','DOT','AVAX','LINK','MATIC','LTC','BNB','TRX','SHIB','USDT'];

const FALLBACK_PRICES = {
  'BTC': 67000, 'ETH': 3500, 'SOL': 178, 'XRP': 2.45,
  'DOGE': 0.22, 'ADA': 0.75, 'DOT': 7.2, 'AVAX': 38,
  'LINK': 18, 'MATIC': 0.6, 'LTC': 105, 'BNB': 620,
  'TRX': 0.18, 'SHIB': 0.000028, 'USDT': 1
};

let cachedData = null;
let cacheTime = 0;
const CACHE_TTL = 60000;

async function fetchJson(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: controller.signal
    });
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchUsdtCnyRate() {
  try {
    const data = await fetchJson('https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=cny', 5000);
    if (data.tether && data.tether.cny) return data.tether.cny;
  } catch (err) {
    console.log('CoinGecko rate fetch failed, using default');
  }
  return 7.28;
}

async function fetchFromCoinGecko() {
  try {
    const ids = 'bitcoin,ethereum,solana,ripple,dogecoin,cardano,polkadot,avalanche-2,chainlink,polygon-ecosystem-token,litecoin,binancecoin,tron';
    const url = 'https://api.coingecko.com/api/v3/simple/price?ids=' + ids + '&vs_currencies=usd&include_24h_change=true';
    return await fetchJson(url, 10000);
  } catch (err) {
    console.error('CoinGecko fetch failed:', err.message);
    return null;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({ status: 'ok', uptime: Date.now() });
    }

    if (url.pathname === '/api/prices') {
      if (cachedData && Date.now() - cacheTime < CACHE_TTL) {
        return Response.json(cachedData);
      }

      try {
        const usdtCnyRate = await fetchUsdtCnyRate();
        const result = { prices: {}, usdtCnyRate, timestamp: Date.now() };

        try {
          const rawData = await fetchJson('https://api.alternative.me/v2/ticker/?limit=200', 10000);
          const data = rawData.data;
          let filledCount = 0;

          TARGET_SYMBOLS.forEach(sym => {
            const item = data.find(d => d.symbol === sym);
            if (item && item.quotes && item.quotes.USD) {
              const usd = item.quotes.USD;
              result.prices[sym] = {
                usdt: usd.price,
                cny: usd.price * usdtCnyRate,
                changePercent: (usd.percentage_change_24h || 0).toFixed(2)
              };
              filledCount++;
            }
          });

          if (filledCount >= 10) {
            cachedData = result;
            cacheTime = Date.now();
            return Response.json(result);
          }
        } catch (err) {
          console.log('alternative.me failed, trying CoinGecko');
        }

        const geckoData = await fetchFromCoinGecko();
        if (geckoData) {
          const geckoSymbolMap = {
            bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', ripple: 'XRP',
            dogecoin: 'DOGE', cardano: 'ADA', polkadot: 'DOT', 'avalanche-2': 'AVAX',
            chainlink: 'LINK', 'polygon-ecosystem-token': 'MATIC', litecoin: 'LTC',
            binancecoin: 'BNB', tron: 'TRX'
          };

          Object.entries(geckoData).forEach(([geckoId, data]) => {
            const sym = geckoSymbolMap[geckoId];
            if (sym && TARGET_SYMBOLS.includes(sym)) {
              const change = data.usd_24h_change || 0;
              result.prices[sym] = {
                usdt: data.usd,
                cny: data.usd * usdtCnyRate,
                changePercent: change.toFixed(2)
              };
            }
          });

          TARGET_SYMBOLS.forEach(sym => {
            if (!result.prices[sym]) {
              const fallbackUsd = FALLBACK_PRICES[sym] || 0;
              result.prices[sym] = {
                usdt: fallbackUsd,
                cny: fallbackUsd * usdtCnyRate,
                changePercent: '0.00'
              };
            }
          });
        } else {
          TARGET_SYMBOLS.forEach(sym => {
            const fallbackUsd = FALLBACK_PRICES[sym] || 0;
            result.prices[sym] = {
              usdt: fallbackUsd,
              cny: fallbackUsd * usdtCnyRate,
              changePercent: '0.00'
            };
          });
        }

        cachedData = result;
        cacheTime = Date.now();
        return Response.json(result);
      } catch (err) {
        console.error('Fetch failed:', err.message);
        return Response.json({ error: 'Failed to fetch prices', message: err.message }, { status: 500 });
      }
    }

    return Response.json({ error: 'Not found' }, { status: 404 });
  }
};

const express = require('express');

const axios = require('axios');



const app = express();

// CORS support
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});



const PORT = process.env.PORT || 3000;



// 我们需要的15个币种
const TARGET_SYMBOLS = ['BTC','ETH','SOL','XRP','DOGE','ADA','DOT','AVAX','LINK','MATIC','LTC','BNB','TRX','SHIB','USDT'];



// 中文名称映射

const NAME_MAP = {

  BTC: '比特币', ETH: '以太坊', SOL: '索拉纳', XRP: '瑞波币',

  DOGE: '狗狗币', ADA: '艾达币', DOT: '波卡', AVAX: 'Avalanche',

  LINK: '链环', MATIC: 'Polygon', LTC: '莱特币', BNB: '币安币',

  TRX: '波场', SHIB: '柴犬币', USDT: '泰达币'

};



// 备用价格表（API 完全不可用时兜底）
const FALLBACK_PRICES = {

  'BTC': 67000, 'ETH': 3500, 'SOL': 178, 'XRP': 2.45,

  'DOGE': 0.22, 'ADA': 0.75, 'DOT': 7.2, 'AVAX': 38,

  'LINK': 18, 'MATIC': 0.6, 'LTC': 105, 'BNB': 620,

  'TRX': 0.18, 'SHIB': 0.000028, 'USDT': 1

};



let cachedData = null;

let cacheTime = 0;

const CACHE_TTL = 60000;



// 获取 alternative.me 数据

async function fetchFromAlternativeMe() {

  const resp = await axios.get('https://api.alternative.me/v2/ticker/?limit=200', {

    headers: {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'},

    timeout: 10000

  });

  return resp.data.data;

}



// 获取 USDT/CNY 汇率

async function fetchUsdtCnyRate() {

  try {

    const resp = await axios.get('https://api.coingecko.com/api/v3/simple/price', {

      params: { ids: 'tether', vs_currencies: 'cny' },

      timeout: 5000

    });

    if (resp.data.tether && resp.data.tether.cny) {

      return resp.data.tether.cny;

    }

  } catch (err) {

    console.log('CoinGecko rate fetch failed, using default');

  }

  return 7.28;

}



// 从 CoinGecko 获取实时价格（备用数据源）
async function fetchFromCoinGecko(usdtCnyRate) {

  try {

    const resp = await axios.get('https://api.coingecko.com/api/v3/simple/price', {

      params: {

        ids: 'bitcoin,ethereum,solana,ripple,dogecoin,cardano,polkadot,avalanche-2,chainlink,polygon-ecosystem-token,litecoin,binancecoin,tron',

        vs_currencies: 'usd',

        include_24h_change: true,

      },

      timeout: 10000

    });

    return resp.data;

  } catch (err) {

    console.error('CoinGecko fetch failed:', err.message);

    return null;

  }

}



// 主接口
app.get('/api/prices', async (req, res) => {

  if (cachedData && Date.now() - cacheTime < CACHE_TTL) {

    return res.json(cachedData);

  }



  try {

    const usdtCnyRate = await fetchUsdtCnyRate();

    const result = { prices: {}, usdtCnyRate, timestamp: Date.now() };



    // 优先尝试 alternative.me

    try {

      const rawData = await fetchFromAlternativeMe();

      let filledCount = 0;



      TARGET_SYMBOLS.forEach(sym => {

        const item = rawData.find(d => d.symbol === sym);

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



      // 如果 alternative.me 覆盖了大部分币种，直接返回
      if (filledCount >= 10) {

        cachedData = result;

        cacheTime = Date.now();

        return res.json(result);

      }

    } catch (err) {

      console.log('alternative.me failed, trying CoinGecko');

    }



    // 回退到 CoinGecko

    const geckoData = await fetchFromCoinGecko(usdtCnyRate);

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



      // 仍未获取到的币种用备用价格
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

      // CoinGecko 也失败了，全部用备用价格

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

    res.json(result);

  } catch (err) {

    console.error('Fetch failed:', err.message);

    res.status(500).json({ error: 'Failed to fetch prices', message: err.message });

  }

});



// 健康检查
app.get('/health', (req, res) => {

  res.json({ status: 'ok', uptime: process.uptime() });

});



app.listen(PORT, () => {

  console.log('Crypto Price Proxy running on port ' + PORT);

});



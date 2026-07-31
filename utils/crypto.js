// utils/crypto.js

// 热门币种
const POPULAR_COINS = [
  { symbol: 'BTC', name: '比特币' },
  { symbol: 'ETH', name: '以太坊' },
  { symbol: 'SOL', name: '索拉纳' },
  { symbol: 'XRP', name: '瑞波币' },
  { symbol: 'DOGE', name: '狗狗币' },
  { symbol: 'ADA', name: '艾达币' },
  { symbol: 'POL', name: 'Polygon' },
  { symbol: 'AVAX', name: 'Avalanche' },
  { symbol: 'LINK', name: '链环' },
  { symbol: 'LTC', name: '莱特币' },
  { symbol: 'BNB', name: '币安币' },
  { symbol: 'TRX', name: '波场' },
  { symbol: 'SHIB', name: '柴犬币' },
  { symbol: 'USDT', name: '泰达币' },
  { symbol: 'UNI', name: 'Uniswap' },
  { symbol: 'AAVE', name: 'Aave' },
  { symbol: 'NEAR', name: 'NEAR协议' },
  { symbol: 'FIL', name: 'Filecoin' },
  { symbol: 'ETC', name: '以太坊经典' },
  { symbol: 'APT', name: 'Aptos' },
  { symbol: 'SUI', name: 'Sui' },
  { symbol: 'OP', name: 'Optimism' },
  { symbol: 'ARB', name: 'Arbitrum' },
  { symbol: 'PEPE', name: 'Pepe' },
  { symbol: 'WIF', name: 'dogwifhat' },
  { symbol: 'ATOM', name: 'Cosmos' },
  { symbol: 'XLM', name: 'Stellar' },
  { symbol: 'ALGO', name: 'Algorand' },
  { symbol: 'VET', name: 'VeChain' },
  { symbol: 'ICP', name: '互联网电脑' },
  { symbol: 'OKB', name: 'OKB' },
  { symbol: 'HYPE', name: 'Hyperliquid' }
];

// 币种旗帜颜色映射
const FLAG_COLORS = {
  'BTC': '#f7931a', 'ETH': '#627eea', 'SOL': '#00d1ff',
  'USDT': '#26a17b', 'BNB': '#f0b90b', 'XRP': '#23292f',
  'DOGE': '#c2a633', 'ADA': '#0033ad', 'DOT': '#e6007a',
  'AVAX': '#e84142', 'LINK': '#2a5ada', 'POL': '#8247e5',
  'SHIB': '#ffa409', 'UNI': '#ff007a', 'AAVE': '#b6509e',
  'NEAR': '#00c08b', 'FIL': '#0090ff', 'ETC': '#6990b3',
  'APT': '#000000', 'SUI': '#4da2ff', 'OP': '#ff0420',
  'ARB': '#28a0f0', 'PEPE': '#479f3d', 'WIF': '#ef444e',
  'ATOM': '#2d2d2d', 'XLM': '#14b6e7', 'ALGO': '#000000',
  'VET': '#00b5a4', 'ICP': '#29ABE2', 'OKB': '#307ff8',
  'HYPE': '#00c853'
};

// POL is the renamed token (formerly MATIC)
// No aliases needed - MATIC renamed to POL in POPULAR_COINS

// 存储版本号
const STORAGE_VERSION = 1;

/**
 * 检测缓存是否过期
 */
function isCacheExpired(globalData) {
  const cached = wx.getStorageSync('crypto_prices_cache');
  if (!cached || !cached.timestamp) return true;
  return (Date.now() - cached.timestamp) > CACHE_TTL;
}

/**
 * 检测缓存是否过期
 */
function migrateOldAlerts() {
  const oldAlerts = wx.getStorageSync('rate_alerts');
  if (oldAlerts && !wx.getStorageSync('_rate_alerts_v' + STORAGE_VERSION)) {
    wx.setStorageSync('_rate_alerts_v' + STORAGE_VERSION, oldAlerts);
    wx.removeStorageSync('rate_alerts');
  }
}


// 缓存有效期1分钟
const CACHE_TTL = 60000;

// 默认价格
const FALLBACK_PRICES = {
  'BTC': 67000, 'ETH': 3500, 'SOL': 178, 'XRP': 2.45,
  'DOGE': 0.22, 'ADA': 0.75, 'DOT': 7.2, 'AVAX': 38,
  'LINK': 18, 'POL': 0.6, 'LTC': 105, 'BNB': 620,
  'TRX': 0.18, 'SHIB': 0.000028, 'USDT': 1, 'OKB': 0.25, 'HYPE': 2.8,
  'SUI': 4.0, 'PEPE': 0.000008
};

// 默认目标币种列表
const DEFAULT_TARGET_COINS = ['BTC', 'ETH', 'SOL', 'OKB', 'HYPE', 'BNB', 'SUI', 'POL'];

/**
 * 从 storage 获取目标币种
 */
function getTargetCoins() {
  try {
    const saved = wx.getStorageSync('target_coins');
    if (saved && Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
  } catch (e) {}
  return [...DEFAULT_TARGET_COINS];
}

/**
 * 保存目标币种到 storage
 */
function saveTargetCoins(coins) {
  wx.setStorageSync('target_coins', coins);
}

/**
 * 多币种换算
 */
function multiConvert(globalData, amount, fromSymbol) {
  const fromPrice = globalData.prices[fromSymbol];
  if (!fromPrice || isNaN(amount) || amount <= 0) {
    return [];
  }

  const usdtValue = amount * fromPrice.usdt;
  const targetCoins = getTargetCoins();
  const results = [];

  targetCoins.forEach(toSymbol => {
    if (toSymbol === fromSymbol) return;
    const toPrice = globalData.prices[toSymbol];
    if (!toPrice || toPrice.usdt <= 0) return;

    const convertedAmount = usdtValue / toPrice.usdt;
    results.push({
      symbol: toSymbol,
      name: toPrice.name || toSymbol,
      amount: convertedAmount,
      usdtValue: usdtValue
    });
  });

  return results;
}

/**
 * 格式化金额
 */
function formatAmount(num) {
  if (num >= 1000) return num.toFixed(2);
  if (num >= 1) return num.toFixed(4);
  if (num >= 0.0001) return num.toFixed(6);
  return num.toFixed(8);
}

/**
 * 获取币种名称
 */
function getCoinName(globalData, symbol) {
  const p = globalData.prices[symbol];
  return p ? p.name : symbol;
}

/**
 * 填充本地价格
 */
function fillLocalPrices(globalData, silent) {
  const fixedPrices = {};
  POPULAR_COINS.forEach(coin => {
    const usdtPrice = FALLBACK_PRICES[coin.symbol] || 0;
    fixedPrices[coin.symbol] = {
      usdt: usdtPrice,
      cny: usdtPrice * globalData.usdtCnyRate,
      changePercent: '0.00',
      name: coin.name
    };
  });

  globalData.prices = fixedPrices;
  globalData.lastUpdated = new Date().toLocaleString('zh-CN');

  if (silent) {
    return;
  }

  wx.setStorageSync('crypto_prices_cache', {
    prices: fixedPrices,
    usdtCnyRate: globalData.usdtCnyRate,
    timestamp: Date.now(),
    lastUpdated: globalData.lastUpdated
  });

  console.log('获取最新汇率USDT/CNY =', globalData.usdtCnyRate);
  wx.showToast({ title: '加载成功', icon: 'none', duration: 1500 });
}

/**
 * 初始化价格数据
 */
function init(globalData) {
  const cached = wx.getStorageSync('crypto_prices_cache');
  if (cached && cached.timestamp && (Date.now() - cached.timestamp < CACHE_TTL)) {
    globalData.prices = cached.prices;
    globalData.usdtCnyRate = cached.usdtCnyRate;
    globalData.lastUpdated = cached.lastUpdated;
    console.log('Using cached prices');
  } else {
    fillLocalPrices(globalData);
    fetchLatestPrices(globalData);
  }
}

/**
 * 获取 USD/CNY 汇率
 */
function fetchUsdtCnyRate() {
  return new Promise((resolve, reject) => {
    wx.request({
      url: 'https://api.exchangerate-api.com/v4/latest/USD',
      method: 'GET',
      timeout: 8000,
      success(res) {
        if (res.statusCode === 200 && res.data && res.data.rates && res.data.rates.CNY) {
          resolve(parseFloat(res.data.rates.CNY));
        } else {
          reject(new Error('Exchange rate API returned unexpected data'));
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 解析 Gate.io ticker 数据
 */
function buildPrices(tickerMap, newPrices, globalData, usdtCnyRate) {
// Gate.io API uses POL_USDT trading pair
  const pairMap = {
    'BTC': 'BTC_USDT', 'ETH': 'ETH_USDT', 'SOL': 'SOL_USDT', 'XRP': 'XRP_USDT',
    'DOGE': 'DOGE_USDT', 'ADA': 'ADA_USDT', 'DOT': 'DOT_USDT', 'AVAX': 'AVAX_USDT',
    'LINK': 'LINK_USDT', 'POL': 'POL_USDT', 'LTC': 'LTC_USDT', 'BNB': 'BNB_USDT',
    'TRX': 'TRX_USDT', 'SHIB': 'SHIB_USDT', 'USDT': 'USDT_USDT', 'UNI': 'UNI_USDT',
    'AAVE': 'AAVE_USDT', 'NEAR': 'NEAR_USDT', 'FIL': 'FIL_USDT', 'ETC': 'ETC_USDT',
    'APT': 'APT_USDT', 'SUI': 'SUI_USDT', 'OP': 'OP_USDT', 'ARB': 'ARB_USDT',
    'PEPE': 'PEPE_USDT', 'WIF': 'WIF_USDT', 'ATOM': 'ATOM_USDT', 'XLM': 'XLM_USDT',
    'ALGO': 'ALGO_USDT', 'VET': 'VET_USDT', 'ICP': 'ICP_USDT', 'OKB': 'OKB_USDT', 'HYPE': 'HYPE_USDT'
  };

  POPULAR_COINS.forEach(coin => {
    const lookupSymbol = coin.symbol;
    const pair = pairMap[coin.symbol];
    const ticker = tickerMap[pair];

    if (ticker && ticker.last) {
      const usdPrice = parseFloat(ticker.last);
      const cnyPrice = parseFloat((usdPrice * usdtCnyRate).toFixed(usdPrice < 0.01 ? 10 : usdPrice < 1 ? 8 : 6));
      const change24h = parseFloat(ticker.change_percentage || 0);

      newPrices[coin.symbol] = {
        usdt: usdPrice, cny: cnyPrice, changePercent: change24h.toFixed(2), name: coin.name
      };
    } else if (FALLBACK_PRICES[lookupSymbol] !== undefined) {
      const fallbackUsd = FALLBACK_PRICES[lookupSymbol] || 0;
      newPrices[coin.symbol] = {
        usdt: fallbackUsd, cny: fallbackUsd * usdtCnyRate, changePercent: '0.00', name: coin.name
      };
    }
  });

  globalData.prices = newPrices;
  globalData.usdtCnyRate = usdtCnyRate;
  globalData.lastUpdated = new Date().toLocaleString('zh-CN');

  wx.setStorageSync('crypto_prices_cache', {
    prices: globalData.prices,
    usdtCnyRate: globalData.usdtCnyRate,
    timestamp: Date.now(),
    lastUpdated: globalData.lastUpdated
  });

  console.log('更新最新汇率USDT/CNY =', globalData.usdtCnyRate);
}

/**
 * 请求 Gate.io 现货行情接口
 */
function fetchLatestPrices(globalData) {
  if (globalData.isLoading) {
    console.log('请求中，请稍候');
    return;
  }

  globalData.isLoading = true;

  wx.request({
    url: 'https://api.gateio.ws/api/v4/spot/tickers',
    method: 'GET',
    timeout: 15000,
    success(res) {
      if (res.statusCode === 200 && Array.isArray(res.data)) {
        // 将 currency_pair 转为 tickerMap
        const tickerMap = {};
        res.data.forEach(t => { tickerMap[t.currency_pair] = t; });

        const newPrices = {};
        let usdtCnyRate = 7.28;

        buildPrices(tickerMap, newPrices, globalData, usdtCnyRate);

        fetchUsdtCnyRate().then(function(rate) {
          if (rate > 0) {
            globalData.usdtCnyRate = rate;
            buildPrices(tickerMap, newPrices, globalData, rate);
            // 通知所有页面价格已更新
            wx.setStorageSync('_price_updated_at', Date.now());
          }
        }).catch(function() {
          console.warn("USD/CNY rate fetch failed, using default 7.28");
        });

      } else {
        console.warn('Gate.io API 返回异常');
        globalData.isLoading = false;
        fillLocalPrices(globalData, false);
      }
    },
    fail(err) {
      console.error('请求失败:', err);
      console.warn('Gate.io API 请求失败，使用本地价格');
      globalData.isLoading = false;
      fillLocalPrices(globalData, false);
    },
    complete() {
      globalData.isLoading = false;
    }
  });
}

/**
 * 获取单个币种价格
 */
function getPrice(globalData, symbol) {
  return globalData.prices[symbol] || null;
}

/**
 * 换算金额
 */
function convert(globalData, amount, fromSymbol, toCurrency) {
  const price = getPrice(globalData, fromSymbol);
  if (!price || isNaN(amount) || amount <= 0) {
    return { result: 0, rate: 0 };
  }

  let result = 0, rate = 0;
  if (toCurrency === 'usdt') {
    result = amount * price.usdt;
    rate = price.usdt;
  } else if (toCurrency === 'cny') {
    result = amount * price.cny;
    rate = price.cny;
  }

  return { result, rate };
}

/**
 * 刷新价格
 */
function refresh(globalData) {
  return fetchLatestPrices(globalData);
}

module.exports = {
  init, fetchLatestPrices, getPrice, convert, refresh,
  POPULAR_COINS, multiConvert, formatAmount,
  getTargetCoins, saveTargetCoins, getCoinName, DEFAULT_TARGET_COINS,
  isCacheExpired, migrateOldAlerts, FLAG_COLORS,
  STORAGE_VERSION
};

// app.js
App({
  globalData: {
    prices: {},
    usdtCnyRate: 7.28,
    lastUpdated: null,
    currencyMode: 'usdt',
    isLoading: false,
    // API 基础地址（部署时需替换为实际的 Cloudflare Worker 域名）
    apiBaseUrl: 'https://raspy-field-a6df.13078244997.workers.dev'
  },

  onLaunch() {
    // 启动时加载实时汇率
    const crypto = require('./utils/crypto');
    crypto.init(this.globalData);
  }
});

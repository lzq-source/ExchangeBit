const crypto = require('../../utils/crypto');
Page({
  data: {
    displayCoins: [],
    searchKey: '',
    currencyMode: 'usdt',
    fromSymbol: 'SOL',
    toSymbol: 'USDT',
    coinSymbols: [],
    amount: '',
    resultDisplay: '0',
    outputAmount: '0.00',
    FLAG_COLORS: crypto.FLAG_COLORS,
    lastUpdated: '',
    fromCoinOptions: [],
    showSourcePicker: false,
    sourceSearchKey: '',
    filteredSourceCoins: []
  },
  onLoad() {
    const app = getApp();
    const gd = app.globalData;
    this._buildSourceCoins(gd);
    this._updateDisplayCoins(gd);
    const saved = crypto.getTargetCoins();
    this.setData({ selectedTargets: saved });
    const solPrice = gd.prices['SOL'];
    if (solPrice) {
      this.setData({ fromSymbol: 'SOL' });
      this._calcConvert(gd);
    } else {
      const first = gd.coinSymbols && gd.coinSymbols[0];
      if (first) {
        this.setData({ fromSymbol: first });
      }
    }
  },
  onShow() {
    const app = getApp();
    const gd = app.globalData;
    // 切回页面时检测缓存是否过期
    if (crypto.isCacheExpired(gd)) {
      crypto.refresh(gd);
      wx.showToast({ title: '正在刷新...', icon: 'loading' });
      setTimeout(() => wx.hideToast(), 1500);
    }
    this._updateDisplayCoins(gd);
    this._buildSourceCoins(gd);
    this._calcConvert(gd);
  },
  _buildSourceCoins(gd) {
    const symbols = Object.keys(gd.prices);
    const coins = symbols.map(sym => {
      const price = gd.prices[sym];
      const mode = this.data.currencyMode;
      const priceVal = mode === 'usdt' ? price.usdt : price.cny;
      return {
        symbol: sym,
        name: price.name || sym,
        usdt: price.usdt,
        cny: price.cny,
        priceDisplay: this._priceDisplay(priceVal, mode)
      };
    });
    this.setData({ coinSymbols: symbols, fromCoinOptions: coins });
  },
  _updateDisplayCoins(gd) {
    const coins = crypto.POPULAR_COINS.map(coin => {
      const price = gd.prices[coin.symbol];
      if (!price) return null;
      const mode = this.data.currencyMode;
      const priceVal = mode === 'usdt' ? price.usdt : price.cny;
      return {
        symbol: coin.symbol,
        name: price.name || coin.name,
        priceDisplay: this._priceDisplay(priceVal, mode),
        changePercent: price.changePercent || '0.00',
        changeSign: parseFloat(price.changePercent) >= 0 ? '+' : ''
      };
    }).filter(Boolean);
    const key = this.data.searchKey.trim().toUpperCase();
    const filtered = key ? coins.filter(c => c.symbol.includes(key) || c.name.includes(key)) : coins;
    this.setData({ displayCoins: filtered, lastUpdated: gd.lastUpdated || '' });
  },
  _priceDisplay(priceVal, mode) {
    const prefix = mode === 'usdt' ? '$' : '\u00a5';
    if (priceVal >= 1) {
      return prefix + priceVal.toLocaleString(mode === 'usdt' ? 'en-US' : 'zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 6
      });
    }
    // 小额币种（如 PEPE）保留足够精度
    if (priceVal >= 0.0001) {
      return prefix + priceVal.toFixed(6);
    }
    if (priceVal >= 0.000001) {
      return prefix + priceVal.toFixed(8);
    }
    return prefix + priceVal.toFixed(10);
  },
  _calcConvert(gd) {
    gd = gd || getApp().globalData;
    const { fromSymbol, amount } = this.data;
    const num = parseFloat(amount);
    if (!fromSymbol || isNaN(num) || num <= 0 || !gd.prices[fromSymbol]) {
      this.setData({ resultDisplay: '0', outputAmount: '0.00' });
      return;
    }
    const fromPrice = gd.prices[fromSymbol];
    const usdtValue = num * fromPrice.usdt;
    const toPrice = gd.prices[this.data.toSymbol];
    const outputAmount = toPrice && toPrice.usdt > 0 ? crypto.formatAmount(usdtValue / toPrice.usdt) : "0"
    this.setData({
      resultDisplay: crypto.formatAmount(usdtValue),
      outputAmount: outputAmount
    });
  },
  onRefresh() {
    const app = getApp();
    crypto.refresh(app.globalData);
    wx.showToast({ title: '刷新中...', icon: 'loading' });
    setTimeout(() => {
      this._updateDisplayCoins(app.globalData);
      this._buildSourceCoins(app.globalData);
      this._calcConvert(app.globalData);
      wx.hideToast();
    }, 1500);
  },
  onCoinTap(e) {
    const idx = e.currentTarget.dataset.index;
    const coin = this.data.displayCoins[idx];
    if (!coin) return;
    // 切换币种但不清空已输入金额
    this.setData({ fromSymbol: coin.symbol });
    this._calcConvert();
  },
  openSourcePicker() {
    this.setData({
      showSourcePicker: true,
      sourceSearchKey: '',
      filteredSourceCoins: this.data.fromCoinOptions
    });
  },
  closeSourcePicker() {
    this.setData({ showSourcePicker: false });
  },
  stopPropagation() {},
  onSourceSearch(e) {
    const key = e.detail.value.trim().toUpperCase();
    const filtered = key
      ? this.data.fromCoinOptions.filter(c => c.symbol.includes(key) || c.name.includes(key))
      : this.data.fromCoinOptions;
    this.setData({ sourceSearchKey: e.detail.value, filteredSourceCoins: filtered });
  },
  onSourceSearchConfirm() {
    this.onSourceSearch({ detail: { value: this.data.sourceSearchKey } });
  },
  selectSourceCoin(e) {
    const symbol = e.currentTarget.dataset.symbol;
    const coin = this.data.fromCoinOptions.find(c => c.symbol === symbol);
    if (!coin) return;
    this.setData({
      fromSymbol: symbol,
      amount: '',
      showSourcePicker: false
    });
    this._calcConvert();
  },
  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
    this._calcConvert();
  },
  onSwap() {
    const { fromSymbol, toSymbol, outputAmount } = this.data;
    this.setData({
      fromSymbol: toSymbol,
      toSymbol: fromSymbol,
      amount: outputAmount || '1',
      showSourcePicker: false
    });
    this._calcConvert();
  },
  switchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ currencyMode: mode });
    this._updateDisplayCoins(getApp().globalData);
    this._buildSourceCoins(getApp().globalData);
    this._calcConvert(getApp().globalData);
  },
  // --- 新增：顶部搜索输入 ---
  onSearchInput(e) {
    this.setData({ searchKey: e.detail.value });
    this._updateDisplayCoins(getApp().globalData);
  },
  onSearchConfirm() {
    // onSearchInput already called _updateDisplayCoins
  },
  clearSearch() {
    this.setData({ searchKey: '' });
    this._updateDisplayCoins(getApp().globalData);
  }
});

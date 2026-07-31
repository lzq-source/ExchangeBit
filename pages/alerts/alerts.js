const crypto = require('../../utils/crypto');

Page({
  data: {
    FLAG_COLORS: crypto.FLAG_COLORS,
    myAlerts: [],
    popularCoins: [],
    showAddAlert: false,
    showCoinPicker: false,
    selectedCoin: '',
    selectedCoinName: '',
    targetPrice: '',
    alertDirection: 'above',
    coinSearchKey: '',
    filteredCoins: [],
    allCoinOptions: []
  },

  onLoad() {
    this._loadAlerts();
  },

  onShow() {
    const app = getApp();
    const gd = app.globalData;
    // 持久化 lastTriggered
    if (crypto.isCacheExpired(gd)) {
      crypto.refresh(gd);
    }
    this._buildPopularCoins(gd);
    this._buildCoinOptions(gd);
    this._updateAlertPrices(gd);
  },

  _buildPopularCoins(gd) {
    const popular = crypto.POPULAR_COINS.slice(0, 8);
    const coins = popular.map(coin => {
      const price = gd.prices[coin.symbol];
      if (!price) return null;
      return {
        symbol: coin.symbol,
        name: price.name || coin.name,
        priceDisplay: price.usdt >= 1
          ? '$' + price.usdt.toFixed(2)
          : price.usdt >= 0.0001
            ? '$' + price.usdt.toFixed(6)
            : '$' + price.usdt.toFixed(8),
        usdt: price.usdt
      };
    }).filter(Boolean);
    this.setData({ popularCoins: coins });
  },

  _buildCoinOptions(gd) {
    const coins = Object.keys(gd.prices).map(sym => {
      const price = gd.prices[sym];
      return {
        symbol: sym,
        name: price.name || sym,
        priceDisplay: price.usdt >= 1
          ? '$' + price.usdt.toFixed(2)
          : price.usdt >= 0.0001
            ? '$' + price.usdt.toFixed(6)
            : '$' + price.usdt.toFixed(8),
        usdt: price.usdt
      };
    });
    this.setData({ allCoinOptions: coins, filteredCoins: coins });
  },

  _loadAlerts() {
    try {
      const ver = crypto.STORAGE_VERSION || 1;
      const alerts = wx.getStorageSync('rate_alerts_v' + ver) || [];
      // 兼容旧数据
      if (!alerts.length) {
        const oldAlerts = wx.getStorageSync('rate_alerts') || [];
        if (oldAlerts.length) {
          wx.setStorageSync('rate_alerts_v' + ver, oldAlerts);
          wx.removeStorageSync('rate_alerts');
          this.setData({ myAlerts: oldAlerts });
          return;
        }
      }
      this.setData({ myAlerts: alerts });
    } catch (e) {
      this.setData({ myAlerts: [] });
    }
  },

  _saveAlerts(alerts) {
    wx.setStorageSync('rate_alerts_v' + (crypto.STORAGE_VERSION || 1), alerts);
  },

  _updateAlertPrices(gd) {
    let needsNotify = null;
    const alerts = this.data.myAlerts.map(alert => {
      const price = gd.prices[alert.fromCoin];
      if (price) {
        const currentPrice = parseFloat(price.usdt);
        const targetPrice = parseFloat(alert.targetPrice);
        const triggered = alert.alertDirection === 'above'
          ? currentPrice >= targetPrice
          : currentPrice <= targetPrice;

        // 如果之前未触发，现在触发了，标记需要通知
        if (triggered && !alert.lastTriggered) {
          needsNotify = { ...alert };
        }
        const updatedAlert = {
          ...alert,
          currentPrice: currentPrice >= 1
          ? currentPrice.toFixed(2)
          : currentPrice >= 0.0001
            ? currentPrice.toFixed(6)
            : currentPrice.toFixed(8),
          triggered,
          lastTriggered: triggered ? Date.now() : (alert.lastTriggered || null)
        };
        return updatedAlert;
      }
      return { ...alert, currentPrice: '--', triggered: false };
    });
    this.setData({ myAlerts: alerts });

    // 持久化 lastTriggered
    this._saveAlerts(alerts);

    // 检查是否需要弹出通知
    if (needsNotify) {
      this._showTriggerNotification(needsNotify);
    }
  },

  _showTriggerNotification(alert) {
    const directionText = alert.alertDirection === 'above' ? '上涨超过' : '下跌低于';
    wx.showModal({
      title: '汇率提醒',
      content: alert.fromName + ' ' + directionText + ' ' + alert.targetPrice + ' USDT！当前价格: ' + alert.currentPrice,
      showCancel: true,
      cancelText: '知道了',
      confirmText: '去查看',
      success: (res) => {
        if (res.confirm) {
          wx.switchTab({ url: '/pages/index/index' });
        }
        // ?? needsNotify ??
        const alerts = this.data.myAlerts.map(a =>
          a.id === alert.id ? { ...a, needsNotify: false } : a
        );
        this.setData({ myAlerts: alerts });
        this._saveAlerts(alerts);
      }
    });
  },

  // --- 新增提醒 ---
  openAddAlert() {
    this.setData({
      showAddAlert: true,
      selectedCoin: '',
      selectedCoinName: '',
      targetPrice: '',
      alertDirection: 'above'
    });
  },

  closeAddAlert() {
    this.setData({ showAddAlert: false });
  },

  openCoinPicker() {
    this.setData({ showCoinPicker: true, coinSearchKey: '' });
  },

  closeCoinPicker() {
    this.setData({ showCoinPicker: false });
  },

  stopPropagation() {},

  onCoinSearch(e) {
    const key = e.detail.value.trim().toUpperCase();
    const filtered = key
      ? this.data.allCoinOptions.filter(c => c.symbol.includes(key) || c.name.includes(key))
      : this.data.allCoinOptions;
    this.setData({ coinSearchKey: e.detail.value, filteredCoins: filtered });
  },

  onCoinSearchConfirm() {
    this.onCoinSearch({ detail: { value: this.data.coinSearchKey } });
  },

  selectCoin(e) {
    const symbol = e.currentTarget.dataset.symbol;
    const name = e.currentTarget.dataset.name;
    this.setData({
      selectedCoin: symbol,
      selectedCoinName: name,
      showCoinPicker: false
    });
  },

  onTargetPriceInput(e) {
    this.setData({ targetPrice: e.detail.value });
  },

  setDirection(e) {
    const dir = e.currentTarget.dataset.dir;
    this.setData({ alertDirection: dir });
  },

  confirmAddAlert() {
    const { selectedCoin, selectedCoinName, targetPrice, alertDirection } = this.data;
    if (!selectedCoin) {
      wx.showToast({ title: '请选择币种', icon: 'none' });
      return;
    }
    if (!targetPrice || parseFloat(targetPrice) <= 0) {
      wx.showToast({ title: '请输入有效价格', icon: 'none' });
      return;
    }

    const alert = {
      id: Date.now().toString(),
      fromCoin: selectedCoin,
      fromName: selectedCoinName,
      targetPrice: targetPrice,
      toCurrency: 'USDT',
      alertDirection: alertDirection,
      currentPrice: '--',
      triggered: false
    };

    const alerts = [...this.data.myAlerts, alert];
    this._saveAlerts(alerts);
    this.setData({ myAlerts: alerts, showAddAlert: false });
    wx.showToast({ title: '提醒已创建', icon: 'success' });
  },

  onDeleteAlert(e) {
    const id = e.currentTarget.dataset.id;
    const alerts = this.data.myAlerts.filter(a => a.id !== id);
    this._saveAlerts(alerts);
    this.setData({ myAlerts: alerts });
    wx.showToast({ title: '已删除', icon: 'none' });
  },

  // --- 快速添加 ---
  quickAddAlert(e) {
    const symbol = e.currentTarget.dataset.coin;
    const name = e.currentTarget.dataset.name;
    this.openAddAlert();
    this.setData({
      selectedCoin: symbol,
      selectedCoinName: name
    });
  }
});
const crypto = require('../../utils/crypto');

// 所有可用币种（从 POPULAR_COINS 构建带颜色的列表）
const ALL_COINS = [
  { symbol: 'USDT', name: '泰达币', color: '#26a17b' },
  { symbol: 'BTC', name: '比特币', color: '#f7931a' },
  { symbol: 'ETH', name: '以太坊', color: '#627eea' },
  { symbol: 'SOL', name: '索拉纳', color: '#00d1ff' },
  { symbol: 'BNB', name: '币安币', color: '#f0b90b' },
  { symbol: 'XRP', name: '瑞波币', color: '#23292f' },
  { symbol: 'DOGE', name: '狗狗币', color: '#c2a633' },
  { symbol: 'ADA', name: '艾达币', color: '#0033ad' },
  { symbol: 'DOT', name: '波卡', color: '#e6007a' },
  { symbol: 'AVAX', name: 'Avalanche', color: '#e84142' },
  { symbol: 'LINK', name: '链环', color: '#2a5ada' },
  { symbol: 'POL', name: 'Polygon', color: '#8247e5' },
  { symbol: 'LTC', name: '莱特币', color: '#bfbbbb' },
  { symbol: 'TRX', name: '波场', color: '#ff0013' },
  { symbol: 'SHIB', name: '柴犬币', color: '#ffa409' },
  { symbol: 'UNI', name: 'Uniswap', color: '#ff007a' },
  { symbol: 'AAVE', name: 'Aave', color: '#b6509e' },
  { symbol: 'NEAR', name: 'NEAR协议', color: '#00c08b' },
  { symbol: 'FIL', name: 'Filecoin', color: '#0090ff' },
  { symbol: 'ETC', name: '以太坊经典', color: '#6990b3' },
  { symbol: 'APT', name: 'Aptos', color: '#000000' },
  { symbol: 'SUI', name: 'Sui', color: '#4da2ff' },
  { symbol: 'OP', name: 'Optimism', color: '#ff0420' },
  { symbol: 'ARB', name: 'Arbitrum', color: '#28a0f0' },
  { symbol: 'PEPE', name: 'Pepe', color: '#479f3d' },
  { symbol: 'WIF', name: 'dogwifhat', color: '#ef444e' },
  { symbol: 'ATOM', name: 'Cosmos', color: '#2d2d2d' },
  { symbol: 'XLM', name: 'Stellar', color: '#14b6e7' },
  { symbol: 'ALGO', name: 'Algorand', color: '#000000' },
  { symbol: 'VET', name: 'VeChain', color: '#00b5a4' },
  { symbol: 'ICP', name: '互联网电脑', color: '#29ABE2' },
  { symbol: 'OKB', name: 'OKB', color: '#307ff8' },
  { symbol: 'HYPE', name: 'Hyperliquid', color: '#00c853' }
];

const MAX_COUNT = 10;

Page({
  data: {
    allCoins: [],
    selectedCoins: [],
    unselectedCoins: [],
    searchKey: '',
    filteredAll: [],
    maxCount: MAX_COUNT,
    canSave: false
  },

  onLoad() {
    const saved = crypto.getTargetCoins();
    const allCoins = ALL_COINS.map(c => ({
      ...c,
      selected: saved.includes(c.symbol),
      default: saved.includes(c.symbol) && crypto.DEFAULT_TARGET_COINS.includes(c.symbol)
    }));

    this.setData({
      allCoins,
      filteredAll: allCoins,
      _saved: saved
    });
    this._updateLists();
  },

  onShow() {
    // Reload coin lists when navigating back to this page
    this._updateLists();
  },

  // 更新已选/未选列表
  _updateLists() {
    const { filteredAll } = this.data;
    const selected = filteredAll.filter(c => c.selected);
    const unselected = filteredAll.filter(c => !c.selected);
    this.setData({
      selectedCoins: selected,
      unselectedCoins: unselected,
      canSave: selected.length > 0 && selected.length <= MAX_COUNT
    });
  },

  // 搜索
  onSearchInput(e) {
    const key = e.detail.value.trim().toUpperCase();
    const allCoins = this.data.allCoins;
    const filtered = key ? allCoins.filter(c =>
      c.symbol.toUpperCase().includes(key) || c.name.includes(key)
    ) : allCoins;
    this.setData({ searchKey: e.detail.value, filteredAll: filtered });
    this._updateLists();
  },

  onSearchConfirm() {
    this.onSearchInput({ detail: { value: this.data.searchKey } });
  },

  clearSearch() {
    this.setData({ searchKey: '', filteredAll: this.data.allCoins });
    this._updateLists();
  },

  // 切换币种选中状态
  onToggleCoin(e) {
    const symbol = e.currentTarget.dataset.symbol;
    const { filteredAll } = this.data;
    const coin = filteredAll.find(c => c.symbol === symbol);
    if (!coin) return;

    if (coin.selected) {
      // 取消选中
      coin.selected = false;
    } else {
      // 选中：检查数量限制
      const selectedCount = filteredAll.filter(c => c.selected).length;
      if (selectedCount >= MAX_COUNT) {
        wx.showToast({ title: '最多选择' + MAX_COUNT + '个币种', icon: 'none' });
        return;
      }
      coin.selected = true;
    }

    this.setData({ filteredAll });
    this._updateLists();
  },

  // 保存
  onSave() {
    const { selectedCoins } = this.data;
    const newSelected = selectedCoins.map(c => c.symbol);
    crypto.saveTargetCoins(newSelected);

    // 用 storage 作为信号通知换算页刷新
    wx.setStorageSync('_coin_manage_changed', Date.now());

    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  // 返回
  onBack() {
    wx.navigateBack();
  }
});

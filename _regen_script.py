import os

content = """const crypto = require('../../utils/crypto');

// 币种中文名映射
const COIN_NAMES = {
  'BTC': '比特币', 'ETH': '以太坊', 'SOL': '索拉纳', 'USDT': '泰达币',
  'BNB': '币安币', 'XRP': '瑞波币', 'DOGE': '狗狗币', 'ADA': '艾达币',
  'DOT': '波卡', 'AVAX': 'Avalanche', 'LINK': '链环', 'POL': 'Polygon',
  'LTC': '莱特币', 'TRX': '波场', 'SHIB': '柴犬币', 'UNI': 'Uniswap',
  'AAVE': 'Aave', 'NEAR': 'NEAR协议', 'FIL': 'Filecoin', 'ETC': '以太坊经典',
  'APT': 'Aptos', 'SUI': 'Sui', 'OP': 'Optimism', 'ARB': 'Arbitrum',
  'PEPE': 'Pepe', 'WIF': 'dogwifhat', 'ATOM': 'Cosmos', 'XLM': 'Stellar',
  'ALGO': 'Algorand', 'VET': 'VeChain', 'ICP': '互联网电脑', 'OKB': 'OKB',
  'HYPE': 'Hyperliquid'
};

// 币种颜色
const COIN_COLORS = {
  'BTC': '#f7931a', 'ETH': '#627eea', 'SOL': '#00d1ff', 'USDT': '#26a17b',
  'BNB': '#f0b90b', 'XRP': '#23292f', 'DOGE': '#c2a633', 'ADA': '#0033ad',
  'DOT': '#e6007a', 'AVAX': '#e84142', 'LINK': '#2a5ada', 'POL': '#8247e5',
  'LTC': '#bfbbbb', 'TRX': '#ff0013', 'SHIB': '#ffa409', 'UNI': '#ff007a',
  'AAVE': '#b6509e', 'NEAR': '#00c08b', 'FIL': '#0090ff', 'ETC': '#6990b3',
  'APT': '#000000', 'SUI': '#4da2ff', 'OP': '#ff0420', 'ARB': '#28a0f0',
  'PEPE': '#479f3d', 'WIF': '#ef444e', 'ATOM': '#2d2d2d', 'XLM': '#14b6e7',
  'ALGO': '#000000', 'VET': '#00b5a4', 'ICP': '#29ABE2', 'OKB': '#307ff8',
  'HYPE': '#00c853'
};

// 默认币种顺序
const DEFAULT_SYMBOLS = ['USDT', 'BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'DOT', 'AVAX', 'LINK', 'POL', 'LTC', 'TRX', 'SHIB', 'UNI', 'AAVE', 'NEAR', 'FIL', 'ETC', 'APT', 'SUI', 'OP', 'ARB', 'PEPE', 'WIF', 'ATOM', 'XLM', 'ALGO', 'VET', 'ICP', 'OKB', 'HYPE'];

Page({
  data: {
    rows: [],
    mode: 'usdt',
    lastUpdated: '',
    keyboardVisible: false,
    keyboardValue: '',
    activeRowIndex: -1,
    tempInput: ''
  },

  _symbols: [],

  onLoad() {
    this._buildSymbols();
    this._syncAndCalc();
  },

  onShow() {
    this._syncAndCalc();
  },

  _getUnitLabel(symbol) {
    const map = {
      'USDT': '泰达币', 'BTC': '比特币', 'ETH': '以太坊', 'SOL': '索拉纳',
      'BNB': '币安币', 'XRP': '瑞波币', 'DOGE': '狗狗币', 'ADA': '艾达币',
      'DOT': '波卡', 'AVAX': 'Avalanche', 'LINK': '链环', 'POL': 'Polygon',
      'LTC': '莱特币', 'TRX': '波场', 'SHIB': '柴犬币', 'UNI': 'Uniswap',
      'AAVE': 'Aave', 'NEAR': 'NEAR协议', 'FIL': 'Filecoin', 'ETC': '以太坊经典',
      'APT': 'Aptos', 'SUI': 'Sui', 'OP': 'Optimism', 'ARB': 'Arbitrum',
      'PEPE': 'Pepe', 'WIF': 'dogwifhat', 'ATOM': 'Cosmos', 'XLM': 'Stellar',
      'ALGO': 'Algorand', 'VET': 'VeChain', 'ICP': '互联网电脑', 'OKB': 'OKB',
      'HYPE': 'Hyperliquid'
    };
    return map[symbol] || symbol;
  },

  _syncAndCalc() {
    const gd = getApp().globalData;
    if (!gd || !gd.prices || Object.keys(gd.prices).length === 0) return;

    const mode = this.data.mode;
    const symbols = this._symbols;

    const rows = symbols.map((symbol, idx) => {
      const price = gd.prices[symbol];
      if (!price) return null;
      const usdtPrice = price.usdt || 0;
      const cnyPrice = price.cny || (usdtPrice * (gd.usdtCnyRate || 7.28));
      return {
        symbol,
        name: price.name || COIN_NAMES[symbol] || symbol,
        color: COIN_COLORS[symbol] || '#888',
        usdtPrice,
        cnyPrice,
        value: idx === 0 ? '1' : '',
        isBase: idx === 0
      };
    }).filter(Boolean);

    if (this.data.rows && this.data.rows.length > 0) {
      rows.forEach((row, i) => {
        const old = this.data.rows[i];
        if (old && old.value && old.value !== '' && !row.isBase) {
          row.value = old.value;
        }
      });
    }

    this.setData({ rows, lastUpdated: gd.lastUpdated || '' });
    this._doCalc(rows, 0);
  },

  _doCalc(rows, baseIndex) {
    const base = rows[baseIndex];
    if (!base || !base.value || parseFloat(base.value) <= 0) return;

    const mode = this.data.mode;
    const basePrice = mode === 'usdt' ? base.usdtPrice : base.cnyPrice;
    if (basePrice <= 0) return;

    const totalValue = parseFloat(base.value) * basePrice;
    const newRows = rows.map((row, i) => {
      if (i === baseIndex) return row;
      const rowPrice = mode === 'usdt' ? row.usdtPrice : row.cnyPrice;
      if (rowPrice <= 0) return { ...row, value: '' };
      const converted = totalValue / rowPrice;
      return { ...row, value: this._fmt(converted) };
    });

    this.setData({ rows: newRows });
  },

  _fmt(num) {
    if (num === null || num === undefined || isNaN(num)) return '0';
    const a = Math.abs(num);
    if (a >= 10000) return num.toFixed(2);
    if (a >= 100) return num.toFixed(4);
    if (a >= 1) return num.toFixed(6);
    return num.toFixed(8);
  },

  _buildSymbols() {
    const saved = crypto.getTargetCoins();
    if (saved && saved.length > 0) {
      this._symbols = saved.filter(s => DEFAULT_SYMBOLS.includes(s));
    } else {
      this._symbols = [...DEFAULT_SYMBOLS];
    }
    const usdtIdx = this._symbols.indexOf('USDT');
    if (usdtIdx > 0) {
      this._symbols.splice(usdtIdx, 1);
      this._symbols.unshift('USDT');
    }
  },

  onRowTap(e) {
    const index = parseInt(e.currentTarget.dataset.index, 10);
    const rows = [...this.data.rows];
    const row = rows[index];
    this.setData({
      activeRowIndex: index,
      keyboardVisible: true,
      tempInput: row.value || ''
    });
  },

  onKeyboardNum(e) {
    const num = e.currentTarget.dataset.num;
    let val = this.data.tempInput;
    if (num === 'del') {
      val = val.slice(0, -1);
    } else if (num === '.') {
      if (val.includes('.')) return;
      if (val === '') val = '0';
      val += '.';
    } else {
      val += num;
    }
    this.setData({ tempInput: val });
  },

  onKeyboardConfirm() {
    const { tempInput, activeRowIndex, rows } = this.data;
    if (activeRowIndex < 0) return;

    const newRows = [...rows];
    newRows[activeRowIndex] = {
      ...newRows[activeRowIndex],
      value: tempInput || '0'
    };

    this.setData({
      rows: newRows,
      keyboardVisible: false,
      activeRowIndex: -1,
      tempInput: ''
    });

    this._doCalc(newRows, activeRowIndex);
  },

  onKeyboardCancel() {
    this.setData({
      keyboardVisible: false,
      activeRowIndex: -1,
      tempInput: ''
    });
  },

  onKeyboardDismiss() {
    // 点击箭头收起键盘，不提交输入
    this.setData({
      keyboardVisible: false,
      activeRowIndex: -1,
      tempInput: ''
    });
  },

  onClearAll() {
    // 清空所有非基础币种的输入值
    const rows = this.data.rows.map((row, i) => ({
      ...row,
      value: row.isBase ? '1' : ''
    }));
    this.setData({ rows });
    this._doCalc(rows, 0);
  },

  onModeChange(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.mode) return;
    this.setData({ mode });
    this._syncAndCalc();
  },

  onRefresh() {
    const app = getApp();
    crypto.refresh(app.globalData);
    wx.showLoading({ title: '刷新中...' });
    this._syncAndCalc(); wx.hideLoading();
  },

  onManageCoins() {
    wx.navigateTo({ url: '/pages/coin-manage/coin-manage' });
  },

  onCoinManageSaved() {
    this._buildSymbols();
    this._syncAndCalc();
  }
});
"""

path = r"E:\xiaochengxu\ExchangeBit\pages\multi-convert\multi-convert.js"
with open(path, "w", encoding="utf-8") as f:
    f.write(content)

with open(path, "r", encoding="utf-8") as f:
    verify = f.read()

ob = verify.count("{")
cb = verify.count("}")
op = verify.count("(")
cp = verify.count(")")
osq = verify.count("[")
csq = verify.count("]")
sq = verify.count("'")
dq = verify.count('"')
lines = verify.count("\n")

print(f"Lines: {lines}")
print(f"Size: {len(verify)} bytes")
print(f"Single quotes: {sq} (even: {sq % 2 == 0})")
print(f"Double quotes: {dq} (even: {dq % 2 == 0})")
print(f"Braces: {ob} / {cb} balanced: {ob == cb}")
print(f"Parens: {op} / {cp} balanced: {op == cp}")
print(f"Brackets: {osq} / {csq} balanced: {osq == csq}")
print("DONE")

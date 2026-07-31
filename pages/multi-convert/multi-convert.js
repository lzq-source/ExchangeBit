const crypto = require("../../utils/crypto");
/* ========== 币种元数据 ========== */
const COIN_NAMES = {
  "BTC": "比特币", "ETH": "以太坊", "SOL": "索拉纳", "USDT": "泰达币",
  "BNB": "币安币", "XRP": "瑞波币", "DOGE": "狗狗币", "ADA": "艾达币",
  "DOT": "波卡", "AVAX": "Avalanche", "LINK": "链环", "POL": "Polygon",
  "LTC": "莱特币", "TRX": "波场", "SHIB": "柴犬币", "UNI": "Uniswap",
  "AAVE": "Aave", "NEAR": "NEAR协议", "FIL": "Filecoin", "ETC": "以太坊经典",
  "APT": "Aptos", "SUI": "Sui", "OP": "Optimism", "ARB": "Arbitrum",
  "PEPE": "Pepe", "WIF": "dogwifhat", "ATOM": "Cosmos", "XLM": "Stellar",
  "ALGO": "Algorand", "VET": "VeChain", "ICP": "互联网电脑", "OKB": "OKB",
  "HYPE": "Hyperliquid"
};
const COIN_COLORS = crypto.FLAG_COLORS;

const DEFAULT_SYMBOLS = [
  "BTC","ETH","SOL","OKB","HYPE","BNB","SUI","POL"
];
Page({
  data: {
    rows: [],
    mode: "usdt",
    lastUpdated: "",
    keyboardVisible: false,
    activeRowIndex: -1,
    tempInput: "",
    isLoading: true
  },
  _lastSyncTime: 0,
  _pendingScrollIndex: -1,
  _lastCoinManageSync: 0,
  _symbols: [],
  onLoad() {
    this._checkCoinManageChanged();
    this._buildSymbols();
    this._initRows();
    this._syncPrices();
    this.setData({ isLoading: false });
  },
  onShow() {
    const gd = getApp().globalData;
    // 统一入口：由 _checkCoinManageChanged 决定是否重建 rows + 同步价格
    this._checkCoinManageChanged();
    // 缓存刷新放在后面，不影响已有的 UI 渲染
    if (crypto.isCacheExpired(gd)) {
      crypto.refresh(gd);
    }
  },
  _buildSymbols() {
    const saved = crypto.getTargetCoins();
    if (saved && saved.length > 0) {
      this._symbols = saved;
    } else {
      this._symbols = [...DEFAULT_SYMBOLS];
    }
    const usdtIdx = this._symbols.indexOf("USDT");
    if (usdtIdx > 0) {
      this._symbols.splice(usdtIdx, 1);
      this._symbols.unshift("USDT");
    }
  },
  _initRows() {
    const gd = getApp().globalData;
    const rows = this._symbols.map((symbol, idx) => {
      const price = gd?.prices?.[symbol] || {};
      return {
        symbol,
        name: COIN_NAMES[symbol] || symbol,
        color: COIN_COLORS[symbol] || "#888",
        usdtPrice: price.usdt || 0,
        cnyPrice: price.cny || 0,
        value: "",
        isBase: false
      };
    });
    this.setData({ rows, activeRowIndex: -1, tempInput: "" });
  },
  _syncPrices() {
    const gd = getApp().globalData;
    if (!gd || !gd.prices) {
      // 价格数据未加载，触发刷新
      if (this.data.isLoading) {
        crypto.refresh(gd);
      }
      return;
    }
    const rows = this.data.rows.map(row => {
      const price = gd.prices[row.symbol] || {};
      return {
        ...row,
        usdtPrice: price.usdt || 0,
        cnyPrice: price.cny || 0
      };
    });
    this.setData({ rows, lastUpdated: gd.lastUpdated || "" });
  },
  /* ========== 核心换算逻辑 ========== */
  _recalcFromCurrentBase(rows) {
    const baseIndex = rows.findIndex(r => r.isBase);
    if (baseIndex < 0) {
      const newRows = rows.map(r => ({ ...r, value: "" }));
      this.setData({ rows: newRows });
      return;
    }
    const base = rows[baseIndex];
    const mode = this.data.mode;
    const basePrice = mode === "usdt" ? base.usdtPrice : base.cnyPrice;
    const baseValue = parseFloat(base.value) || 0;
    if (basePrice <= 0) {
      const newRows = rows.map((r, i) => i === baseIndex ? r : { ...r, value: "" });
      this.setData({ rows: newRows });
      return;
    }
    const total = baseValue * basePrice;
    const newRows = rows.map((row, i) => {
      if (i === baseIndex) return row;
      const price = mode === "usdt" ? row.usdtPrice : row.cnyPrice;
      if (price <= 0) return { ...row, value: "" };
      return {
        ...row,
        value: this._fmt(total / price)
      };
    });
    this.setData({ rows: newRows });
  },
  _fmt(num) {
    if (num === null || num === undefined || isNaN(num)) return "";
    const a = Math.abs(num);
    if (a < 0.0000001) return "0";
    if (a >= 10000) return num.toFixed(2);
    if (a >= 100) return num.toFixed(4);
    if (a >= 1) return num.toFixed(6);
    return num.toFixed(8);
  },
  /* ========== 输入过滤 ========== */
  _normalizeNumber(val) {
    if (val === null || val === undefined || val === "") return "";
    val = String(val).trim();
    if (val.startsWith(".")) {
      val = "0" + val;
    }
    const dotCount = (val.match(/\./g) || []).length;
    if (dotCount > 1) {
      val = val.replace(/\.(?=.*\.)/g, "");
    }
    if (val.length > 1 && val[0] === "0" && val[1] !== ".") {
      val = val.replace(/^0+/, "");
      if (val === "") return "";
    }
    return val;
  },
  _applyTempInput(val) {
    val = this._normalizeNumber(val);
    const rows = [...this.data.rows];
    const idx = this.data.activeRowIndex;
    if (idx < 0) return;
    if (val === "") {
      rows[idx] = { ...rows[idx], value: "", isBase: false };
      rows.forEach((r, i) => { if (i !== idx) r.isBase = false; });
      this.setData({ rows, tempInput: "" });
      return;
    }
    rows.forEach(r => r.isBase = false);
    rows[idx] = {
      ...rows[idx],
      value: val,
      isBase: true
    };
    this.setData({ rows, tempInput: val });
    this._recalcFromCurrentBase(rows);
  },
  /* ========== 交互 ========== */
  _commitTempInput() {
    if (this.data.tempInput === '' || this.data.activeRowIndex < 0) {
      return null;
    }
    const rows = [...this.data.rows];
    const idx = this.data.activeRowIndex;
    rows[idx] = {
      ...rows[idx],
      value: this._normalizeNumber(this.data.tempInput)
    };
    // ???? setData??????? setData?????
    return rows;
  },

  onRowTap(e) {
    const index = parseInt(e.currentTarget.dataset.index, 10);
    const row = this.data.rows[index];
    if (!row) return;

    // ??????????????
    this._pendingScrollIndex = index;

    // ????? tempInput ???? value
    const committedRows = this._commitTempInput();

    this._scrollToRow(index);

    const rows = committedRows ? [...committedRows] : [...this.data.rows];
    rows.forEach(r => r.isBase = false);
    rows[index].isBase = true;
    this.setData({
      activeRowIndex: index,
      keyboardVisible: true,
      tempInput: "",
      rows: rows
    });
  },
  _scrollToRow(index) {
    const query = wx.createSelectorQuery().in(this);
    query.selectAll(".coin-row").boundingClientRect();
    query.selectViewport().scrollOffset();
    const windowInfo = wx.getWindowInfo();
    const windowHeight = windowInfo.windowHeight;
    const keyboardHeight = 340;
    query.exec((res) => {
      if (!res[0] || !res[0][index] || !res[1]) return;
      // ?? index ????????????????
      if (index !== this._pendingScrollIndex) return;

      const rowRect = res[0][index];
      const scrollTop = res[1].scrollTop;
      const rowTop = rowRect.top + scrollTop;
      const rowBottom = rowTop + rowRect.height;
      const visibleBottom = scrollTop + windowHeight - keyboardHeight;
      if (rowBottom > visibleBottom) {
        wx.pageScrollTo({
          scrollTop: rowBottom - windowHeight + keyboardHeight,
          duration: 300
        });
      } else if (rowTop < scrollTop) {
        wx.pageScrollTo({
          scrollTop: rowTop - 16,
          duration: 300
        });
      }
    });
  },
  onKeyboardNum(e) {
    const num = e.currentTarget.dataset.num;
    let val = this.data.tempInput;
    if (num === ".") {
      if (val.includes(".")) return;
      if (val === "") val = "0";
      val += ".";
    } else {
      if (val === "" || val === "0") {
        val = num;
      } else if (val === "0.") {
        val = "0." + num;
      } else {
        val += num;
      }
    }
    if (val.startsWith(".")) return;
    this._applyTempInput(val);
  },
  onKeyboardDelete() {
    let val = this.data.tempInput;
    if (val.length > 0) {
      val = val.slice(0, -1);
      this.setData({ tempInput: val });
      if (val === "" || val === "0" || val === "." || val === "0.") {
        const rows = this.data.rows.map((row, idx) =>
          idx === this.data.activeRowIndex
            ? { ...row, value: "", isBase: false }
            : row
        );
        this.setData({ rows, tempInput: "" });
        this._recalcFromCurrentBase(rows);
      } else {
        this._applyTempInput(val);
      }
      return;
    }
  },
  onKeyboardLongDelete() {
    const rows = [...this.data.rows];
    const idx = this.data.activeRowIndex;
    if (idx < 0) return;
    rows[idx] = {
      ...rows[idx],
      value: "",
      isBase: false
    };
    this.setData({
      rows,
      tempInput: ""
    });
    this._recalcFromCurrentBase(rows);
  },
  onKeyboardClear() {
    const rows = this.data.rows.map((row, idx) => ({
      ...row,
      value: "",
      isBase: idx === this.data.activeRowIndex ? true : false
    }));
    this.setData({
      rows,
      tempInput: ""
    });
    this._recalcFromCurrentBase(rows);
  },
  onKeyboardConfirm() {
    const committedRows = this._commitTempInput();
    const setDataObj = { keyboardVisible: false };
    if (committedRows) {
      setDataObj.rows = committedRows;
    }
    this.setData(setDataObj);
  },
  onKeyboardDismiss() {
    const committedRows = this._commitTempInput();
    const setDataObj = {
      keyboardVisible: false,
      activeRowIndex: -1,
      tempInput: ""
    };
    if (committedRows) {
      setDataObj.rows = committedRows;
    }
    this.setData(setDataObj);
  },
  onKeyboardCancel() {
    const committedRows = this._commitTempInput();
    const setDataObj = {
      keyboardVisible: false,
      activeRowIndex: -1,
      tempInput: ""
    };
    if (committedRows) {
      setDataObj.rows = committedRows;
    }
    this.setData(setDataObj);
  },
  /* ========== 事件阻止冒泡 ========== */
  stopPropagation() {
    // 空方法，仅用于 WXML 中 catchtap 阻止事件冒泡到 overlay
  },
  /* ========== 页面操作 ========== */
  onClearAll() {
    wx.showModal({
      title: '确认清空',
      content: '清空所有币种的输入值，确定吗？',
      success: (res) => {
        if (res.confirm) {
          const rows = this.data.rows.map(row => ({
            ...row,
            value: "",
            isBase: false
          }));
          this.setData({ rows });
          this._recalcFromCurrentBase(rows);
        }
      }
    });
  },
  onModeChange(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.mode) return;

    // 切换模式时基于当前 base 行重新计算
    const baseIndex = this.data.rows.findIndex(r => r.isBase);
    if (baseIndex >= 0 && this.data.rows[baseIndex].value) {
      const rows = this.data.rows.map(r => ({ ...r, value: "" }));
      rows[baseIndex].isBase = true;
      this.setData({ mode, rows });
      this._recalcFromCurrentBase(rows);
    } else {
      this.setData({ mode });
      this._recalcFromCurrentBase(this.data.rows);
    }
  },
  onRefresh() {
    wx.showLoading({ title: "刷新中..." });
    crypto.refresh(getApp().globalData);
    this._syncPrices();
    wx.hideLoading();
  },
  _checkCoinManageChanged() {
    const changedAt = wx.getStorageSync('_coin_manage_changed') || 0;
    if (changedAt > (this._lastCoinManageSync || 0)) {
      this._lastCoinManageSync = changedAt;
      this._buildSymbols();
      this._initRows();
      this._syncPrices();
    }
  },
  onManageCoins() {
    wx.navigateTo({ url: "/pages/coin-manage/coin-manage" });
  },
  onCoinManageSaved() {
    this._buildSymbols();
    this._initRows();
  }
});

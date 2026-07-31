import os, re

ROOT = r"E:\xiaochengxu\ExchangeBit"

def read_file(rel):
    p = os.path.join(ROOT, rel)
    with open(p, "r", encoding="utf-8") as f:
        return f.read()

def write_file(rel, content):
    p = os.path.join(ROOT, rel)
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(content)
    print(f"  WRITTEN: {rel}")

# ============================================================
# FILE 1: utils/crypto.js
# ============================================================
print("=== utils/crypto.js ===")
txt = read_file("utils/crypto.js")

# Fix fetchLatestPrices fail callback to show toast on failure
old_fetch_fail = """    fail(err) {
      console.error('请求失败:', err);
      console.warn('Gate.io API 请求失败，使用本地价格');
      globalData.isLoading = false;
      fillLocalPrices(globalData);
    },"""

new_fetch_fail = """    fail(err) {
      console.error('请求失败:', err);
      console.warn('Gate.io API 请求失败，使用本地价格');
      globalData.isLoading = false;
      fillLocalPrices(globalData, false);
    },"""

txt = txt.replace(old_fetch_fail, new_fetch_fail)

# Fix Gate.io API异常分支也传false
old_fetch_warn = """      } else {
        console.warn('Gate.io API 返回异常');
        globalData.isLoading = false;
        fillLocalPrices(globalData);
      }"""

new_fetch_warn = """      } else {
        console.warn('Gate.io API 返回异常');
        globalData.isLoading = false;
        fillLocalPrices(globalData, false);
      }"""

txt = txt.replace(old_fetch_warn, new_fetch_warn)

# Fix success handler: buildPrices second call with real rate
old_build_second = """        buildPrices(tickerMap, newPrices, globalData, usdtCnyRate);

        fetchUsdtCnyRate().then(function(rate) {
          if (rate > 0) {
            globalData.usdtCnyRate = rate;
            buildPrices(tickerMap, newPrices, globalData, rate);
          }
        }).catch(function() {
          console.warn("USD/CNY rate fetch failed, using default 7.28");
        });"""

new_build_second = """        buildPrices(tickerMap, newPrices, globalData, usdtCnyRate);

        fetchUsdtCnyRate().then(function(rate) {
          if (rate > 0) {
            globalData.usdtCnyRate = rate;
            buildPrices(tickerMap, newPrices, globalData, rate);
            // 通知所有页面价格已更新
            wx.setStorageSync('_price_updated_at', Date.now());
          }
        }).catch(function() {
          console.warn("USD/CNY rate fetch failed, using default 7.28");
        });"""

txt = txt.replace(old_build_second, new_build_second)

# Fix module.exports to include STORAGE_VERSION
old_exports = """module.exports = {
  init, fetchLatestPrices, getPrice, convert, refresh,
  POPULAR_COINS, multiConvert, formatAmount,
  getTargetCoins, saveTargetCoins, getCoinName, DEFAULT_TARGET_COINS,
  isCacheExpired, migrateOldAlerts, FLAG_COLORS, SYMBOL_ALIASES
};"""

new_exports = """module.exports = {
  init, fetchLatestPrices, getPrice, convert, refresh,
  POPULAR_COINS, multiConvert, formatAmount,
  getTargetCoins, saveTargetCoins, getCoinName, DEFAULT_TARGET_COINS,
  isCacheExpired, migrateOldAlerts, FLAG_COLORS, SYMBOL_ALIASES,
  STORAGE_VERSION
};"""

txt = txt.replace(old_exports, new_exports)

write_file("utils/crypto.js", txt)
print("  DONE: utils/crypto.js")

# ============================================================
# FILE 2: pages/index/index.js
# ============================================================
print("=== pages/index/index.js ===")
txt = read_file("pages/index/index.js")

# Remove duplicate FLAG_COLORS definition, use crypto.FLAG_COLORS
old_flag_colors = """const crypto = require('../../utils/crypto');
// 国旗颜色映射
const FLAG_COLORS = {
  'BTC': '#f7931a', 'ETH': '#627eea', 'SOL': '#00d1ff',
  'USDT': '#26a17b', 'BNB': '#f0b90b', 'XRP': '#23292f',
  'DOGE': '#c2a633', 'ADA': '#0033ad', 'DOT': '#e6007a',
  'AVAX': '#e84142', 'LINK': '#2a5ada', 'POL': '#8247e5',
  'LTC': '#bfbbbb', 'TRX': '#ff0013', 'SHIB': '#ffa409',
  'UNI': '#ff007a', 'AAVE': '#b6509e', 'NEAR': '#00c08b',
  'FIL': '#0090ff', 'ETC': '#6990b3', 'APT': '#000000',
  'SUI': '#4da2ff', 'OP': '#ff0420', 'ARB': '#28a0f0',
  'PEPE': '#479f3d', 'WIF': '#ef444e', 'ATOM': '#2d2d2d',
  'XLM': '#14b6e7', 'ALGO': '#000000', 'VET': '#00b5a4',
  'ICP': '#29ABE2', 'OKB': '#307ff8', 'HYPE': '#00c853'
};
Page({"""

new_flag_colors = """const crypto = require('../../utils/crypto');
Page({"""

txt = txt.replace(old_flag_colors, new_flag_colors)

# Replace FLAG_COLORS: FLAG_COLORS in data with crypto.FLAG_COLORS
txt = txt.replace("FLAG_COLORS: FLAG_COLORS,", "FLAG_COLORS: crypto.FLAG_COLORS,")

# Fix onCoinTap - don't clear amount
old_on_coin_tap = """  onCoinTap(e) {
    const idx = e.currentTarget.dataset.index;
    const coin = this.data.displayCoins[idx];
    if (!coin) return;
    // ??? amount?????????
    this.setData({ fromSymbol: coin.symbol });
    this._calcConvert();
  },"""

new_on_coin_tap = """  onCoinTap(e) {
    const idx = e.currentTarget.dataset.index;
    const coin = this.data.displayCoins[idx];
    if (!coin) return;
    // 切换币种但不清空已输入金额
    this.setData({ fromSymbol: coin.symbol });
    this._calcConvert();
  },"""

txt = txt.replace(old_on_coin_tap, new_on_coin_tap)

write_file("pages/index/index.js", txt)
print("  DONE: pages/index/index.js")

# ============================================================
# FILE 3: pages/index/index.wxml
# ============================================================
print("=== pages/index/index.wxml ===")
txt = read_file("pages/index/index.wxml")

if 'search-selected' in txt:
    txt = txt.replace('<text class="search-selected" wx:if="{{searchKey}}">{{fromSymbol}}</text>', '')
    print("  REMOVED: search-selected残留元素")
else:
    print("  OK: no search-selected残留 found")

write_file("pages/index/index.wxml", txt)
print("  DONE: pages/index/index.wxml")

# ============================================================
# FILE 4: pages/multi-convert/multi-convert.js
# ============================================================
print("=== pages/multi-convert/multi-convert.js ===")
txt = read_file("pages/multi-convert/multi-convert.js")

# 1. Add _commitTempInput method before onRowTap
old_on_row_tap_start = """  onRowTap(e) {
    const index = parseInt(e.currentTarget.dataset.index, 10);
    const row = this.data.rows[index];
    if (!row) return;

    // ????? tempInput ???? value
    this._commitTempInput();"""

new_on_row_tap_start = """  _commitTempInput() {
    const { tempInput, activeRowIndex, rows } = this.data;
    if (activeRowIndex < 0 || !tempInput) return;
    const normalized = this._normalizeNumber(tempInput);
    if (normalized === "" || normalized === "0" || normalized === "." || normalized === "0.") return;

    const newRows = [...rows];
    newRows[activeRowIndex] = {
      ...newRows[activeRowIndex],
      value: normalized,
      isBase: true
    };
    this.setData({ rows: newRows });
  },
  onRowTap(e) {
    const index = parseInt(e.currentTarget.dataset.index, 10);
    const row = this.data.rows[index];
    if (!row) return;

    // 先保存当前 tempInput 到旧行的 value
    this._commitTempInput();"""

txt = txt.replace(old_on_row_tap_start, new_on_row_tap_start)

# 2. Fix _scrollToRow comment
old_scroll_comment = """      // 验证 index ????????????????"""
new_scroll_comment = """      // 验证 index 没变"""
txt = txt.replace(old_scroll_comment, new_scroll_comment)

# 3. Fix onKeyboardDismiss comment
old_dismiss = """  onKeyboardDismiss() {
    // ???????
    this._commitTempInput();"""
new_dismiss = """  onKeyboardDismiss() {
    // 关闭前先保存 tempInput
    this._commitTempInput();"""
txt = txt.replace(old_dismiss, new_dismiss)

# 4. Fix onKeyboardCancel comment
old_cancel = """  onKeyboardCancel() {
    // ???????
    this._commitTempInput();"""
new_cancel = """  onKeyboardCancel() {
    // 取消前先保存 tempInput
    this._commitTempInput();"""
txt = txt.replace(old_cancel, new_cancel)

# 5. Fix onClearAll - update title and content
old_clear_all = """  onClearAll() {
    wx.showModal({
      title: '????',
      content: '???????????????'"""
new_clear_all = """  onClearAll() {
    wx.showModal({
      title: '确认清空',
      content: '清空所有币种的输入值，确定吗？'"""
txt = txt.replace(old_clear_all, new_clear_all)

# 6. Fix onModeChange comment
old_mode_change = """  onModeChange(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.mode) return;

    // ?????? base ??????????"""
new_mode_change = """  onModeChange(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.mode) return;

    // 切换模式时基于当前 base 行重新计算"""
txt = txt.replace(old_mode_change, new_mode_change)

# 7. Fix _syncPrices comment
old_sync = """    if (!gd || !gd.prices) {
      // ???????????"""
new_sync = """    if (!gd || !gd.prices) {
      // 价格数据未加载，触发刷新"""
txt = txt.replace(old_sync, new_sync)

write_file("pages/multi-convert/multi-convert.js", txt)
print("  DONE: pages/multi-convert/multi-convert.js")

# ============================================================
# FILE 5: pages/multi-convert/multi-convert.wxml
# ============================================================
print("=== pages/multi-convert/multi-convert.wxml ===")
txt = read_file("pages/multi-convert/multi-convert.wxml")

# Add loading indicator after nav-bar
old_nav_end = """  </view>

  <!-- 币种列表 -->"""
new_nav_end = """  </view>

  <!-- 加载指示条 -->
  <view class="loading-bar" wx:if="{{isLoading}}">
    <text class="loading-text">正在获取最新汇率...</text>
  </view>

  <!-- 币种列表 -->"""
txt = txt.replace(old_nav_end, new_nav_end)
print("  ADDED: loading indicator")

write_file("pages/multi-convert/multi-convert.wxml", txt)
print("  DONE: pages/multi-convert/multi-convert.wxml")

# ============================================================
# FILE 6: pages/alerts/alerts.js
# ============================================================
print("=== pages/alerts/alerts.js ===")
txt = read_file("pages/alerts/alerts.js")

# Remove duplicate FLAG_COLORS, use crypto.FLAG_COLORS
old_flag_block = """const crypto = require('../../utils/crypto');

const FLAG_COLORS = {
  'BTC': '#f7931a', 'ETH': '#627eea', 'SOL': '#00d1ff',
  'USDT': '#26a17b', 'BNB': '#f0b90b', 'XRP': '#23292f',
  'DOGE': '#c2a633', 'ADA': '#0033ad', 'DOT': '#e6007a',
  'AVAX': '#e84142', 'LINK': '#2a5ada', 'POL': '#8247e5',
  'LTC': '#bfbbbb', 'TRX': '#ff0013', 'SHIB': '#ffa409',
  'UNI': '#ff007a', 'AAVE': '#b6509e', 'NEAR': '#00c08b',
  'FIL': '#0090ff', 'ETC': '#6990b3', 'APT': '#000000',
  'SUI': '#4da2ff', 'OP': '#ff0420', 'ARB': '#28a0f0',
  'PEPE': '#479f3d', 'WIF': '#ef444e', 'ATOM': '#2d2d2d',
  'XLM': '#14b6e7', 'ALGO': '#000000', 'VET': '#00b5a4',
  'ICP': '#29ABE2', 'OKB': '#307ff8', 'HYPE': '#00c853'
};

Page({"""

new_flag_block = """const crypto = require('../../utils/crypto');

Page({"""

txt = txt.replace(old_flag_block, new_flag_block)

# Replace FLAG_COLORS in data
txt = txt.replace("FLAG_COLORS: FLAG_COLORS,", "FLAG_COLORS: crypto.FLAG_COLORS,")

# Fix _saveAlerts to use versioned key
old_save = """  _saveAlerts(alerts) {
    wx.setStorageSync('rate_alerts', alerts);
  },"""
new_save = """  _saveAlerts(alerts) {
    wx.setStorageSync('rate_alerts_v' + (crypto.STORAGE_VERSION || 1), alerts);
  },"""
txt = txt.replace(old_save, new_save)

# Fix _loadAlerts to use versioned key with migration
old_load = """  _loadAlerts() {
    try {
      const alerts = wx.getStorageSync('rate_alerts') || [];
      this.setData({ myAlerts: alerts });
    } catch (e) {
      this.setData({ myAlerts: [] });
    }
  },"""
new_load = """  _loadAlerts() {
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
  },"""
txt = txt.replace(old_load, new_load)

# Fix _showTriggerNotification text
old_notify = """  _showTriggerNotification(alert) {
    const directionText = alert.alertDirection === 'above' ? '????' : '????';
    wx.showModal({
      title: '????'"""
new_notify = """  _showTriggerNotification(alert) {
    const directionText = alert.alertDirection === 'above' ? '上涨超过' : '下跌低于';
    wx.showModal({
      title: '汇率提醒'"""
txt = txt.replace(old_notify, new_notify)

# Fix modal content
old_content = """      content: alert.fromName + ' ' + directionText + ' ' + alert.targetPrice + ' USDT?????: ' + alert.currentPrice,"""
new_content = """      content: alert.fromName + ' ' + directionText + ' ' + alert.targetPrice + ' USDT！当前价格: ' + alert.currentPrice,"""
txt = txt.replace(old_content, new_content)

# Fix cancel/confirm text
old_cancel_text = """      cancelText: '???',
      confirmText: '???'"""
new_cancel_text = """      cancelText: '知道了',
      confirmText: '去查看'"""
txt = txt.replace(old_cancel_text, new_cancel_text)

# Fix comments
old_update_comment = """        // ????????????????????"""
new_update_comment = """        // 如果之前未触发，现在触发了，标记需要通知"""
txt = txt.replace(old_update_comment, new_update_comment)

old_save_comment = """    // ?????????"""
new_save_comment = """    // 持久化 lastTriggered"""
txt = txt.replace(old_save_comment, new_save_comment)

old_notify_check = """    // ??????"""
new_notify_check = """    // 检查是否需要弹出通知"""
txt = txt.replace(old_notify_check, new_notify_check)

write_file("pages/alerts/alerts.js", txt)
print("  DONE: pages/alerts/alerts.js")

# ============================================================
# FILE 7: pages/alerts/alerts.wxml
# ============================================================
print("=== pages/alerts/alerts.wxml ===")
txt = read_file("pages/alerts/alerts.wxml")

# Fix footer text
old_footer = """  <view class="footer-info">
    <text class="footer-text">提醒功能开发中，敬请期待</text>
  </view>"""
new_footer = """  <view class="footer-info">
    <text class="footer-text">提醒仅在打开页面时检测，建议开启订阅消息以获得及时通知</text>
  </view>"""
txt = txt.replace(old_footer, new_footer)

write_file("pages/alerts/alerts.wxml", txt)
print("  DONE: pages/alerts/alerts.wxml")

# ============================================================
# FILE 8: pages/coin-manage/coin-manage.js
# ============================================================
print("=== pages/coin-manage/coin-manage.js ===")
txt = read_file("pages/coin-manage/coin-manage.js")

# Fix onSave to use storage signal instead of getCurrentPages
old_on_save = """  // 保存
  onSave() {
    const { selectedCoins, _saved } = this.data;
    const newSelected = selectedCoins.map(c => c.symbol);
    crypto.saveTargetCoins(newSelected);

    // 通知 multi-convert 页面刷新
    const pages = getCurrentPages();
    for (const page of pages) {
      if (page.route === 'pages/multi-convert/multi-convert' && page.onCoinManageSaved) {
        page.onCoinManageSaved();
        break;
      }
    }

    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },"""

new_on_save = """  // 保存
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
  },"""

txt = txt.replace(old_on_save, new_on_save)

write_file("pages/coin-manage/coin-manage.js", txt)
print("  DONE: pages/coin-manage/coin-manage.js")

print("")
print("=== ALL FILES PROCESSED ===")
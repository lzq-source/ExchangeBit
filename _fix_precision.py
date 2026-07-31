import os

ROOT = r"E:\xiaochengxu\ExchangeBit"

def read_file(rel):
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return f.read()

def write_file(rel, content):
    with open(os.path.join(ROOT, rel), "w", encoding="utf-8", newline="") as f:
        f.write(content)
    print(f"  WRITTEN: {rel}")

# ============================================================
# alerts.js — 修复 currentPrice 显示精度
# ============================================================
print("=== pages/alerts/alerts.js ===")
txt = read_file("pages/alerts/alerts.js")

# 问题：currentPrice 用 toFixed(2)，PEPE 等小额币显示为 $0.00
old_cp = "currentPrice: currentPrice.toFixed(2),"
new_cp = """currentPrice: currentPrice >= 1
          ? currentPrice.toFixed(2)
          : currentPrice >= 0.0001
            ? currentPrice.toFixed(6)
            : currentPrice.toFixed(8),"""
txt = txt.replace(old_cp, new_cp)

write_file("pages/alerts/alerts.js", txt)
print("  DONE: alerts.js")

# ============================================================
# index.js — 统一价格显示精度逻辑，提取 helper
# ============================================================
print("=== pages/index/index.js ===")
txt = read_file("pages/index/index.js")

# 添加 _priceDisplay 辅助方法到 _calcConvert 之前
old_calc = """  _calcConvert(gd) {"""
new_calc = """  _priceDisplay(priceVal, mode) {
    const prefix = mode === 'usdt' ? '$' : '\\u00a5';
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
  _calcConvert(gd) {"""
txt = txt.replace(old_calc, new_calc)

# 替换 _buildSourceCoins 中的内联逻辑
old_build_source = """      let priceDisplay = '';
      if (mode === 'usdt') {
        priceDisplay = priceVal >= 1
          ? '$' + priceVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
          : '$' + priceVal.toFixed(8);
      } else {
        priceDisplay = priceVal >= 1
          ? '\\u00a5' + priceVal.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
          : '\\u00a5' + priceVal.toFixed(8);
      }
      return {
        symbol: sym,
        name: price.name || sym,
        usdt: price.usdt,
        cny: price.cny,
        priceDisplay: priceDisplay
      };"""
new_build_source = """      return {
        symbol: sym,
        name: price.name || sym,
        usdt: price.usdt,
        cny: price.cny,
        priceDisplay: this._priceDisplay(priceVal, mode)
      };"""
txt = txt.replace(old_build_source, new_build_source)

# 替换 _updateDisplayCoins 中的内联逻辑
old_update_display = """      let priceDisplay = '';
      if (mode === 'usdt') {
        priceDisplay = priceVal >= 1
          ? '$' + priceVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
          : '$' + priceVal.toFixed(8);
      } else {
        priceDisplay = priceVal >= 1
          ? '\\u00a5' + priceVal.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
          : '\\u00a5' + priceVal.toFixed(8);
      }
      return {
        symbol: coin.symbol,
        name: price.name || coin.name,
        priceDisplay,"""
new_update_display = """      return {
        symbol: coin.symbol,
        name: price.name || coin.name,
        priceDisplay: this._priceDisplay(priceVal, mode),"""
txt = txt.replace(old_update_display, new_update_display)

write_file("pages/index/index.js", txt)
print("  DONE: index.js")

print("")
print("=== ALL DONE ===")
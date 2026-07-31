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
# utils/crypto.js — 把 OKB 和 HYPE 加入 POPULAR_COINS
# ============================================================
print("=== utils/crypto.js ===")
txt = read_file("utils/crypto.js")

# 在 POPULAR_COINS 末尾添加 OKB 和 HYPE（在 ICP 后面）
old_popular_end = """  { symbol: 'ICP', name: '互联网电脑' }
];"""

new_popular_end = """  { symbol: 'ICP', name: '互联网电脑' },
  { symbol: 'OKB', name: 'OKB' },
  { symbol: 'HYPE', name: 'Hyperliquid' }
];"""

txt = txt.replace(old_popular_end, new_popular_end)

write_file("utils/crypto.js", txt)
print("  DONE: crypto.js")

# ============================================================
# 验证 OKB/HYPE 是否在 pairMap 中
# ============================================================
print("\n=== 验证 pairMap 覆盖 ===")
txt2 = read_file("utils/crypto.js")
if "'OKB': 'OKB_USDT'" in txt2:
    print("  OK: OKB 在 pairMap 中")
else:
    print("  WARN: OKB 不在 pairMap 中")

if "'HYPE': 'HYPE_USDT'" in txt2:
    print("  OK: HYPE 在 pairMap 中")
else:
    print("  WARN: HYPE 不在 pairMap 中")

print("\n=== DONE ===")
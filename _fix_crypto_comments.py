import os

ROOT = r"E:\xiaochengxu\ExchangeBit"
p = os.path.join(ROOT, "utils", "crypto.js")

with open(p, "r", encoding="utf-8") as f:
    content = f.read()

replacements = [
    ("// ?????????????????", "// 币种旗帜颜色映射"),
    ("// MATIC ? Gate.io ????? POL", "// MATIC 在 Gate.io 上已更名为 POL"),
    ("// ?????", "// 存储版本号"),
    (" * ????????", " * 检测缓存是否过期"),
    (" * ????????", " * 迁移旧版提醒数据"),
]

changed = False
for old, new in replacements:
    count = content.count(old)
    if count > 0:
        content = content.replace(old, new)
        print(f"  Replaced ({count}x): {old[:30]}...")
        changed = True

if changed:
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(content)
    print("  WRITTEN: utils/crypto.js")
else:
    print("  No changes needed")
import os

ROOT = r"E:\xiaochengxu\ExchangeBit"

def fix_garbled(rel):
    p = os.path.join(ROOT, rel)
    with open(p, "r", encoding="utf-8") as f:
        content = f.read()
    
    # 替换所有乱码注释为正确的中文
    replacements = [
        ("// ?????????", "// 切回页面时检测缓存是否过期"),
        ("// ??????", "// 防止连续点击"),
        ("// ?? index ????????????????", "// 验证 index 没变"),
        ("// ???????????", "// 价格数据未加载，触发刷新"),
    ]
    
    changed = False
    for old, new in replacements:
        if old in content:
            content = content.replace(old, new)
            changed = True
    
    if changed:
        with open(p, "w", encoding="utf-8", newline="") as f:
            f.write(content)
        print(f"  FIXED: {rel}")
    else:
        print(f"  CLEAN: {rel}")

print("=== 修复乱码注释 ===")
fix_garbled("pages/index/index.js")
fix_garbled("pages/multi-convert/multi-convert.js")
fix_garbled("pages/alerts/alerts.js")
fix_garbled("pages/coin-manage/coin-manage.js")
print("")
print("=== 完成 ===")
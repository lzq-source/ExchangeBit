import os

ROOT = r"E:\xiaochengxu\ExchangeBit"

def fix_garbled_strings(rel, replacements):
    p = os.path.join(ROOT, rel)
    with open(p, "r", encoding="utf-8") as f:
        content = f.read()
    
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

print("=== 修复剩余乱码字符串 ===")

fix_garbled_strings("pages/index/index.js", [
    ("wx.showToast({ title: '????...', icon: 'loading' })", "wx.showToast({ title: '正在刷新...', icon: 'loading' })"),
])

fix_garbled_strings("pages/multi-convert/multi-convert.js", [
    ("title: '????'", "title: '加载中...'"),
])

fix_garbled_strings("pages/alerts/alerts.js", [
    ("wx.showToast({ title: '????', icon: 'none' })", "wx.showToast({ title: '请选择币种', icon: 'none' })"),
])

print("")
print("=== 完成 ===")
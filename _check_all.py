import os, re

base = r"E:\xiaochengxu\ExchangeBit"
pages = [
    "pages/index/index",
    "pages/multi-convert/multi-convert",
    "pages/coin-manage/coin-manage",
    "pages/alerts/alerts"
]

all_ok = True

for p in pages:
    js_path = os.path.join(base, p + ".js")
    wxml_full = os.path.join(base, p + ".wxml")
    
    print("========== " + p.split("/")[-1] + " ==========")
    
    with open(js_path, "r", encoding="utf-8") as f:
        js = f.read()
    
    ob = js.count("{")
    cb = js.count("}")
    op = js.count("(")
    cp = js.count(")")
    sq = js.count("'")
    dq = js.count('"')
    
    brace_ok = ob == cb
    paren_ok = op == cp
    sq_ok = sq % 2 == 0
    dq_ok = dq % 2 == 0
    
    print("  braces: " + str(ob) + "/" + str(cb) + (" OK" if brace_ok else " FAIL"))
    print("  parens: " + str(op) + "/" + str(cp) + (" OK" if paren_ok else " FAIL"))
    print("  single-q: " + str(sq) + (" OK" if sq_ok else " FAIL"))
    print("  double-q: " + str(dq) + (" OK" if dq_ok else " FAIL"))
    
    if "Page(" in js:
        print("  Page(): OK")
    else:
        print("  Page(): MISSING!")
        all_ok = False
    
    if re.search(r"onLoad\s*\(", js):
        print("  onLoad: OK")
    else:
        print("  onLoad: MISSING!")
        all_ok = False
    
    if re.search(r"onShow\s*\(", js):
        print("  onShow: OK")
    else:
        print("  onShow: MISSING!")
        all_ok = False
    
    if os.path.exists(wxml_full):
        with open(wxml_full, "r", encoding="utf-8") as f:
            wxml = f.read()
        
        methods = re.findall(r"(?:bindtap|catchtap)=\"(\w+)\"", wxml)
        unique_methods = list(dict.fromkeys(methods))
        
        for m in unique_methods:
            if re.search(r"\b" + m + r"\s*\(", js):
                print("  Method " + m + ": OK")
            else:
                print("  Method " + m + ": MISSING!")
                all_ok = False
    
    print()

if all_ok:
    print("ALL CHECKS PASSED")
else:
    print("SOME CHECKS FAILED - see above")

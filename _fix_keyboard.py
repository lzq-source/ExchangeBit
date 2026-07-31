import sys
sys.stdout.reconfigure(encoding='utf-8')
path = r'E:\xiaochengxu\ExchangeBit\pages\multi-convert\multi-convert.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

old = '''  onKeyboardDelete() {
    let val = this.data.tempInput;
    if (val === "." || val === "0." || val === "0") {
      const rows = this.data.rows.map((row, idx) =>
        idx === this.data.activeRowIndex
          ? { ...row, value: "", isBase: false }
          : row
      );
      this.setData({ rows, tempInput: "" });
      this._recalcFromCurrentBase(rows);
      return;
      this._recalcFromCurrentBase(rows);
    this._applyTempInput(val);
  },'''

new = '''  onKeyboardDelete() {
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
  },'''

if old in content:
    content = content.replace(old, new)
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(content)
    print('OK: replaced onKeyboardDelete')
else:
    print('ERROR: old text not found')
    idx = content.find('onKeyboardDelete')
    if idx >= 0:
        print(repr(content[idx:idx+600]))
path = r'E:\xiaochengxu\ExchangeBit\pages\multi-convert\multi-convert.js'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

out = []
i = 0
while i < len(lines):
    line = lines[i]
    
    # 1. 在 onKeyboardNum 的 setData 后插入实时换算逻辑
    if 'this.setData({ tempInput: val });' in line and i > 0 and 'onKeyboardNum' in ''.join(lines[max(0,i-10):i]):
        out.append(line)
        out.append('\n')
        out.append('    // 实时换算：每次按键后立即重新计算\n')
        out.append('    const rows = [...this.data.rows];\n')
        out.append('    rows[this.data.activeRowIndex] = {\n')
        out.append('      ...rows[this.data.activeRowIndex],\n')
        out.append("      value: val || '0'\n")
        out.append('    };\n')
        out.append('    this._doCalc(rows, this.data.activeRowIndex);\n')
        i += 1
        continue
    
    # 2. 在 onKeyboardCancel 结束后插入 onKeyboardDismiss
    if line.strip() == 'onKeyboardCancel() {' and i > 0:
        out.append(line)
        i += 1
        brace_count = 1
        while i < len(lines) and brace_count > 0:
            out.append(lines[i])
            brace_count += lines[i].count('{') - lines[i].count('}')
            i += 1
        out.append('  },\n')
        out.append('\n')
        out.append('  onKeyboardDismiss() {\n')
        out.append('    // 点击箭头收起键盘，不提交输入\n')
        out.append('    this.setData({\n')
        out.append('      keyboardVisible: false,\n')
        out.append('      activeRowIndex: -1,\n')
        out.append("      tempInput: ''\n")
        out.append('    });\n')
        out.append('  },\n')
        continue
    
    # 3. 在 onModeChange 之前插入 onClearAll
    if line.strip() == 'onModeChange(e) {' and i > 0:
        out.append('\n')
        out.append('  onClearAll() {\n')
        out.append('    // 清空所有非基础币种的输入值\n')
        out.append('    const rows = this.data.rows.map((row, i) => ({\n')
        out.append('      ...row,\n')
        out.append("      value: row.isBase ? '1' : ''\n")
        out.append('    }));\n')
        out.append('    this.setData({ rows });\n')
        out.append('    this._doCalc(rows, 0);\n')
        out.append('  },\n')
        out.append('\n')
        out.append(line)
        i += 1
        continue
    
    out.append(line)
    i += 1

with open(path, 'w', encoding='utf-8') as f:
    f.writelines(out)

print('JS edited successfully')

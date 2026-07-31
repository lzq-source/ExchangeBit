import re

path = r"E:\xiaochengxu\ExchangeBit\pages\multi-convert\multi-convert.wxss"

with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# Replace 1: .keyboard-display
text = text.replace(
    "\t.keyboard-display {\n\t  background: #ffffff;\n\t  margin: 16rpx 20rpx 10rpx;\n\t  border-radius: 12rpx;\n\t  padding: 16rpx 24rpx;\n\t  display: flex;\n\t  align-items: center;\n\t  justify-content: flex-end;\n\t}",
    "\t.keyboard-display {\n\t  background: #ffffff;\n\t  margin: 12rpx 20rpx 8rpx;\n\t  border-radius: 10rpx;\n\t  padding: 10rpx 20rpx;\n\t  display: flex;\n\t  align-items: center;\n\t  justify-content: flex-end;\n\t}"
)

# Replace 2: .display-value
text = text.replace(
    "\t.display-value {\n\t  font-size: 44rpx;\n\t  font-weight: 700;\n\t  color: #1a1a1a;\n\t  font-family: 'SF Mono', 'Menlo', monospace;\n\t  min-height: 48rpx;\n\t}",
    "\t.display-value {\n\t  font-size: 36rpx;\n\t  font-weight: 700;\n\t  color: #1a1a1a;\n\t  font-family: 'SF Mono', 'Menlo', monospace;\n\t  min-height: 40rpx;\n\t}"
)

# Replace 3: .kb-btn
text = text.replace(
    "\t.kb-btn {\n\t  background: #ffffff;\n\t  border-radius: 12rpx;\n\t  display: flex;\n\t  align-items: center;\n\t  justify-content: center;\n\t  height: 76rpx;\n\t  font-size: 34rpx;\n\t  font-weight: 600;\n\t  color: #1a1a1a;\n\t  transition: background 0.1s;\n\t}",
    "\t.kb-btn {\n\t  background: #ffffff;\n\t  border-radius: 10rpx;\n\t  display: flex;\n\t  align-items: center;\n\t  justify-content: center;\n\t  height: 64rpx;\n\t  font-size: 30rpx;\n\t  font-weight: 600;\n\t  color: #1a1a1a;\n\t  transition: background 0.1s;\n\t}"
)

# Replace 4: .keyboard-bottom-row
text = text.replace(
    "\t.keyboard-bottom-row {\n\t  display: grid;\n\t  grid-template-columns: 1fr 2fr 1fr;\n\t  gap: 8rpx;\n\t  padding: 0 20rpx 8rpx;\n\t}",
    "\t.keyboard-bottom-row {\n\t  display: grid;\n\t  grid-template-columns: 1fr 2fr 1fr;\n\t  gap: 8rpx;\n\t  padding: 0 20rpx 6rpx;\n\t}"
)

# Replace 5: .keyboard-action-row
text = text.replace(
    "\t.keyboard-action-row {\n\t  display: grid;\n\t  grid-template-columns: 1fr 1fr;\n\t  gap: 8rpx;\n\t  padding: 8rpx 20rpx 16rpx;\n\t}",
    "\t.keyboard-action-row {\n\t  display: grid;\n\t  grid-template-columns: 1fr 1fr;\n\t  gap: 8rpx;\n\t  padding: 6rpx 20rpx 12rpx;\n\t}"
)

# Replace 6: .kb-cancel
text = text.replace(
    "\t.kb-cancel {\n\t  background: #ffffff;\n\t  color: #666666;\n\t  font-size: 30rpx;\n\t  font-weight: 600;\n\t}",
    "\t.kb-cancel {\n\t  background: #ffffff;\n\t  color: #666666;\n\t  font-size: 28rpx;\n\t  font-weight: 600;\n\t}"
)

# Replace 7: .kb-confirm
text = text.replace(
    "\t.kb-confirm {\n\t  background: #1a73e8;\n\t  color: #ffffff;\n\t  font-size: 30rpx;\n\t  font-weight: 600;\n\t}",
    "\t.kb-confirm {\n\t  background: #1a73e8;\n\t  color: #ffffff;\n\t  font-size: 28rpx;\n\t  font-weight: 600;\n\t}"
)

# Replace 8: .kb-clear
text = text.replace(
    "\t.kb-clear {\n\t  background: #ffffff;\n\t  color: #e8453c;\n\t  font-size: 30rpx;\n\t  font-weight: 600;\n\t}",
    "\t.kb-clear {\n\t  background: #ffffff;\n\t  color: #e8453c;\n\t  font-size: 28rpx;\n\t  font-weight: 600;\n\t}"
)

# Replace 9: .keyboard-dismiss-area
text = text.replace(
    "\t.keyboard-dismiss-area {\n\t  display: flex;\n\t  align-items: center;\n\t  justify-content: center;\n\t  padding: 16rpx 0 8rpx;\n\t}",
    "\t.keyboard-dismiss-area {\n\t  display: flex;\n\t  align-items: center;\n\t  justify-content: center;\n\t  padding: 10rpx 0 6rpx;\n\t}"
)

# Replace 10: .dismiss-arrow
text = text.replace(
    "\t.dismiss-arrow {\n\t  font-size: 36rpx;\n\t  color: #b0b8c4;\n\t  line-height: 1;\n\t}",
    "\t.dismiss-arrow {\n\t  font-size: 30rpx;\n\t  color: #b0b8c4;\n\t  line-height: 1;\n\t}"
)

with open(path, "w", encoding="utf-8") as f:
    f.write(text)

# Verify
with open(path, "r", encoding="utf-8") as f:
    v = f.read()

checks = [
    ("margin: 12rpx 20rpx 8rpx", ".keyboard-display margin"),
    ("padding: 10rpx 20rpx", ".keyboard-display padding"),
    ("font-size: 36rpx", ".display-value font-size"),
    ("min-height: 40rpx", ".display-value min-height"),
    ("height: 64rpx", ".kb-btn height"),
    ("font-size: 30rpx", ".kb-btn font-size"),
    ("padding: 0 20rpx 6rpx", ".keyboard-bottom-row padding"),
    ("padding: 6rpx 20rpx 12rpx", ".keyboard-action-row padding"),
    ("font-size: 28rpx", ".kb-* font-size"),
    ("padding: 10rpx 0 6rpx", ".keyboard-dismiss-area padding"),
    ("font-size: 30rpx", ".dismiss-arrow font-size"),
]

ok_count = 0
for pattern, label in checks:
    found = pattern in v
    status = "OK" if found else "FAIL"
    color = "+" if found else "-"
    print(f"  [{color}] {label}: {pattern} -> {status}")
    if found: ok_count += 1

print(f"\n{ok_count}/{len(checks)} replacements verified")

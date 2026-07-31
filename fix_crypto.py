import re

filepath = r"E:\xiaochengxu\ExchangeBit\utils\crypto.js"

with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# The old block to replace - using regex to handle the exact pattern
old_pattern = r"""        // .*?USD/CNY .*?\r\n        fetchUsdtCnyRate\(\)\.then\(rate => \{\r\n          usdtCnyRate = rate;\r\n          buildPrices\(tickerMap, newPrices, globalData, usdtCnyRate\);\r\n        }\)\.catch\(\(\) => \{\r\n          // .*?7\.28\r\n          buildPrices\(tickerMap, newPrices, globalData, usdtCnyRate\);\r\n        }\);"""

new_code = """        // 先同步构建价格表（使用默认汇率），再后台异步获取真实汇率
        buildPrices(tickerMap, newPrices, globalData, usdtCnyRate);

        // 后台异步获取 USDT/CNY 汇率并更新
        fetchUsdtCnyRate().then(function(rate) {
          if (rate > 0) {
            globalData.usdtCnyRate = rate;
            buildPrices(tickerMap, newPrices, globalData, rate);
          }
        }).catch(function() {
          console.warn("USD/CNY rate fetch failed, using default 7.28");
        });"""

# Read raw bytes to understand line endings
with open(filepath, "rb") as f:
    raw = f.read()

# Find the block using byte search
# Look for "fetchUsdtCnyRate().then" inside fetchLatestPrices
idx1 = raw.find(b"fetchUsdtCnyRate")
idx2 = raw.find(b"fetchUsdtCnyRate", idx1 + 1)
print(f"Second fetchUsdtCnyRate at: {idx2}")

# Find the start - the comment line before it
# Go back to find the previous \r\n
comment_start = raw.rfind(b"\r\n", 0, idx2)
if comment_start == -1:
    comment_start = raw.rfind(b"\n", 0, idx2)
comment_start += 2  # Skip the \r\n

# Find the end - the closing ");" of the catch block
catch_close = raw.find(b"});\r\n", idx2)
if catch_close == -1:
    catch_close = raw.find(b"});\n", idx2)
# Include the ");" and the \r\n
catch_end = catch_close + 4  # ");\r\n"

print(f"Block: {comment_start} to {catch_end}")
old_block = raw[comment_start:catch_end]
print(f"Old block length: {len(old_block)}")
print(f"Old block repr: {repr(old_block[:100])}")

# New block with proper \r\n line endings
new_block = (
    b"\r\n        // First build prices synchronously with default rate\r\n"
    b"        buildPrices(tickerMap, newPrices, globalData, usdtCnyRate);\r\n"
    b"\r\n"
    b"        // Then async rate update in background\r\n"
    b"        fetchUsdtCnyRate().then(function(rate) {\r\n"
    b"          if (rate > 0) {\r\n"
    b"            globalData.usdtCnyRate = rate;\r\n"
    b"            buildPrices(tickerMap, newPrices, globalData, rate);\r\n"
    b"          }\r\n"
    b"        }).catch(function() {\r\n"
    b'          console.warn("USD/CNY rate fetch failed, using default 7.28");\r\n'
    b"        });\r\n"
)

new_raw = raw[:comment_start] + new_block + raw[catch_end:]

with open(filepath, "wb") as f:
    f.write(new_raw)

print("File patched successfully!")
print(f"Old: {len(old_block)} bytes, New: {len(new_block)} bytes")

# Verify
with open(filepath, "r", encoding="utf-8") as f:
    verified = f.read()
if "buildPrices(tickerMap, newPrices, globalData, usdtCnyRate);" in verified:
    print("Verification: Synchronous buildPrices call found - OK")

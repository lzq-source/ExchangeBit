$path = 'E:\xiaochengxu\ExchangeBit\pages\index\index.js'
$lines = Get-Content $path -Encoding UTF8

# 1. 在 data 中 fromSymbol 后面加 toSymbol
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match "fromSymbol: 'SOL'") {
        $lines[$i] = $lines[$i].Replace("fromSymbol: 'SOL',", "fromSymbol: 'SOL',`n    toSymbol: 'USDT',")
    }
}

# 2. 修复 onSwap 方法
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match 'this\.setData\(\{ fromSymbol: .USDT., amount: outputAmount') {
        $lines[$i] = $lines[$i].Replace(
            "this.setData({ fromSymbol: 'USDT', amount: outputAmount || '1' });",
            "var other = this.data.fromCoinOptions.find(c => c.symbol !== fromSymbol);`n      this.setData({ fromSymbol: 'USDT', toSymbol: other ? other.symbol : 'SOL', amount: outputAmount || '1' });"
        )
    }
}

$lines | Set-Content $path -Encoding UTF8
Write-Host "JS fixed"

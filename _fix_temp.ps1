$wxmlPath = 'E:\xiaochengxu\ExchangeBit\pages\index\index.wxml'
$lines = Get-Content $wxmlPath -Encoding UTF8
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match 'class="swap-coin-icon usdt-icon"') {
        $lines[$i] = $line -replace 'class="swap-coin-icon usdt-icon"', 'class="swap-coin-icon" style="background-color: {{FLAG_COLORS[toSymbol] || ''#888''}}"'
    }
    if ($line -match 'class="swap-coin-icon-text">T</text>') {
        $lines[$i] = $line -replace 'class="swap-coin-icon-text">T</text>', 'class="swap-coin-icon-text">{{toSymbol.charAt(0)}}</text>'
    }
    if ($line -match 'class="swap-coin-name">USDT</text>') {
        $lines[$i] = $line -replace 'class="swap-coin-name">USDT</text>', 'class="swap-coin-name">{{toSymbol}}</text>'
    }
}
$lines | Set-Content $wxmlPath -Encoding UTF8
Write-Host "WXML fixed"

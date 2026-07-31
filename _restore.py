bak = r'E:\xiaochengxu\ExchangeBit\pages\multi-convert\multi-convert.js.bak'
dst = r'E:\xiaochengxu\ExchangeBit\pages\multi-convert\multi-convert.js'
raw = open(bak, 'rb').read()
if raw.startswith(b'\xef\xbb\xbf'):
    raw = raw[3:]
raw = raw.replace(b'\r\n', b'\n')
open(dst, 'wb').write(raw)
print('Restored. First 60 bytes:', raw[:60])
print('Size:', len(raw))

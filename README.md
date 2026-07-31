\# ExchangeBit - 加密汇率小程序



一款微信小程序，提供实时加密货币行情查询、多币种换算和价格提醒功能。



\## 技术栈



\- \*\*前端\*\*: 微信小程序原生开发 (WXML / WXSS / JS)

\- \*\*后端\*\*: Node.js + Express

\- \*\*API 数据源\*\*: Alternative.me、CoinGecko、Gate.io

\- \*\*部署\*\*: Vercel / Cloudflare Workers



\## 功能特性



| 功能 | 说明 |

|------|------|

| 💱 实时汇率 | 15种主流加密货币实时价格查询 |

| 🔢 多币种换算 | 支持任意两种币种之间的快速换算 |

| 🔔 价格提醒 | 自定义目标价格，到达后推送通知 |

| 📊 币种管理 | 添加/删除关注的加密货币资产 |

| 📝 操作日志 | 记录历史换算和交易详情 |



\## 项目结构

ExchangeBit/

├── pages/                  # 小程序页面

│   ├── index/              # 首页 - 实时行情展示

│   ├── multi-convert/      # 多币种换算工具

│   ├── coin-manage/        # 我的币种资产管理

│   ├── alerts/             # 价格提醒设置

│   └── logs/               # 历史记录日志

├── components/             # 公共组件 (navigation-bar)

├── crypto-backend/         # Node.js 代理服务

│   └── server.js           # Express 服务器，聚合多数据源

├── crypto-proxy/           # Cloudflare Worker 代理

├── utils/                  # 工具函数 (crypto.js)

├── assets/                 # 静态资源 (图标等)

└── vercel.json             # Vercel 部署配置





\## 支持的加密货币



BTC · ETH · SOL · XRP · DOGE · ADA · DOT · AVAX · LINK · MATIC · LTC · BNB · TRX · SHIB · USDT



\## 快速开始



\### 1. 本地运行后端服务



```bash

cd crypto-backend

npm install

npm start

\# 服务启动于 http://localhost:3000



2\. 微信开发者工具打开项目

使用 微信开发者工具 打开项目目录 E:\\xiaochengxu\\ExchangeBit 即可预览调试。

3\. 部署到云端

项目支持 Vercel 一键部署，将代码推送到 GitHub 后在 Vercel 控制台连接仓库即可。

API 接口


| 接口 | 方法 | 说明 |

|------|------|------|

| `/api/crypto/prices` | GET | 获取全部币种价格列表 |

| `/api/crypto/convert` | POST | 货币换算计算 |

| `/api/crypto/chart` | GET | K线数据 |



许可证

MIT


\---



创建好文件后，执行以下命令提交并推送：



```powershell

cd E:\\xiaochengxu\\ExchangeBit

E:\\Claude Code\\Git -Claude Code\\Claude Code\\Git\\cmd\\git.exe add README.md

E:\\Claude Code\\Git -Claude Code\\Claude Code\\Git\\cmd\\git.exe commit -m "Add README.md"

E:\\Claude Code\\Git -Claude Code\\Claude Code\\Git\\cmd\\git.exe push


网页浏览：http://localhost:3000/



# 世界经济 · 2026 年度数据报告

用图表读懂 2026 年的世界经济：一个总览页加四个专题页——**汇率、贸易、石油、黄金**。IMF 最新预测、近 200 个经济体的排行与地图、1980 年以来的长周期，以及 21 种货币、每日油价、近两百年金价等可交互的图表，还有汇率换算器和金价计算器。

**在线体验：<https://wanglu2016.github.io/shijie-jingji/>**

| 页面 | 地址 | 看什么 |
|---|---|---|
| 总览 | [index.html](https://wanglu2016.github.io/shijie-jingji/) | IMF 预测、市场速览、长周期、世界地图、经济体排行、格局变迁、六个关键词、大事记 |
| 汇率 | [huilv.html](https://wanglu2016.github.io/shijie-jingji/huilv.html) | 21 种货币今年对美元的涨跌、美元指数、走势查看器、换算器、人民币/日元/韩元的故事 |
| 贸易 | [maoyi.html](https://wanglu2016.github.io/shijie-jingji/maoyi.html) | WTO 预测为何翻倍、主要进出口方、经常账户失衡、中国万亿顺差、美国关税起落 |
| 石油 | [shiyou.html](https://wanglu2016.github.io/shijie-jingji/shiyou.html) | 2026 年每日油价与事件、现货与期货的分裂、布伦特—WTI 价差、四十年油价、年均价 |
| 黄金 | [huangjin.html](https://wanglu2016.github.io/shijie-jingji/huangjin.html) | 三年行情（美元/盎司、人民币/克）、利率与金价、近两百年金价、央行购金、金油比、计算器 |

![首页](docs/screenshot-hero.jpg)

| 汇率 | 石油 | 黄金 |
|---|---|---|
| ![汇率](docs/screenshot-fx.jpg) | ![石油](docs/screenshot-oil.jpg) | ![黄金](docs/screenshot-gold.jpg) |

| 贸易 | 世界地图 | 手机版 |
|---|---|---|
| ![贸易](docs/screenshot-trade.jpg) | ![地图](docs/screenshot-map.jpg) | ![手机](docs/screenshot-mobile.jpg) |

## 怎么用

- 把鼠标移到图表上看具体数值和事件说明；手机上点按即可。键盘用户可以用 Tab 聚焦折线图，再用左右方向键逐点查看。
- 折线图的图例可以点，隐藏或显示某条线；大多数图可以切换时间范围。
- 每张图下面都有“查看数据表”，所有数字都能直接看到。
- 首页地图上点一个国家，或在排行表里点一行，会显示该经济体的详情卡片。
- 汇率页的换算器、黄金页的计算器使用最新一期数据，仅供参考。
- 右上角按钮切换深色／浅色。

## 下载

- 离线版（解压后双击 `index.html` 即可使用，不需要网络）：<https://github.com/wanglu2016/shijie-jingji/raw/main/download/shijie-jingji-site.zip>
- 分享图：<https://github.com/wanglu2016/shijie-jingji/raw/main/assets/img/og.png>

## 注意事项

- **2026、2027 年的经济数字是 IMF 的估计和预测**。今年快过完了，但各国全年 GDP 要到 2027 年初才陆续公布，之后还会修订；2027 年完全是预测。网站上这些数字都标了“估计”“预测”或星号。
- 汇率截至 2026 年 12 月 4 日，油价截至 12 月 8 日，金价为 11 月月均价，美债收益率为 11 月月均值。
- 油价是**现货价格**（EIA）。新闻里常说的布伦特油价多为期货价格，2026 年两者差距罕见地大，详见石油页。
- 美元指数是按 ICE 美元指数（DXY）公开公式、用美联储汇率复算的近似值。
- 名义 GDP 按市场汇率折算成美元，汇率波动会影响排名；印度等少数经济体按财政年度统计。
- 地图边界来自 Natural Earth，仅为数据示意，不代表对任何领土问题的立场。IMF 单列的中国台湾、中国香港、中国澳门按地区列示。
- 本站为非官方的数据整理与可视化，不构成投资建议。数字如与原始来源不符，以原始来源为准，欢迎提交 issue。

## 数据来源与许可

| 内容 | 来源 | 许可／条款 |
|---|---|---|
| 各经济体增速、通胀、名义 GDP、PPP GDP、经常账户 | IMF《世界经济展望》2026 年 10 月数据库，经 [IMF DataMapper](https://www.imf.org/external/datamapper/) 接口读取 | © IMF，按 IMF 版权与使用条款注明出处引用 |
| 全球公共债务 | IMF《财政监测报告》2026 年 4 月、10 月 | 同上 |
| 汇率（21 种货币） | 美联储 H.10，经 FRED 发布；[datasets/exchange-rates](https://github.com/datasets/exchange-rates) | 公有领域（PDDL），注明美联储与 FRED |
| 布伦特、WTI 原油现货价格 | 美国能源信息署（EIA）；[datasets/oil-prices](https://github.com/datasets/oil-prices) | 美国政府公开数据 |
| 金价（1833 年起） | 世界银行 Pink Sheet（1960 年起）、Timothy Green 历史金价；[datasets/gold-prices](https://github.com/datasets/gold-prices) | 注明出处引用 |
| 美国 10 年期国债收益率 | 美联储；[datasets/bond-yields-us-10y](https://github.com/datasets/bond-yields-us-10y) | 美国政府公开数据 |
| 贸易量预测、主要进出口方 | WTO《全球贸易展望与统计》2026 年 3 月版、10 月更新 | © WTO，注明出处引用 |
| 中国贸易顺差 | 中国海关总署（经美联社、路透社等报道） | 公开数据 |
| 美国关税税率 | 耶鲁大学预算实验室《美国关税状况》系列报告 | 注明出处引用 |
| 央行购金、黄金储备 | 世界黄金协会《黄金需求趋势》、国家外汇管理局 | 注明出处引用 |
| 战争、油价、汇率事件 | 布鲁金斯学会、路透社、彭博社、EIA、普氏、日本财务省等公开报道 | 本站转述 |
| 世界地图 | [Natural Earth](https://www.naturalearthdata.com/) 1:110m，经 [world-atlas](https://github.com/topojson/world-atlas) 打包 | 公有领域；world-atlas 为 ISC |
| 字体 | 思源黑体、思源宋体（[Noto Sans SC / Noto Serif SC](https://github.com/notofonts/noto-cjk)），按本站用字裁剪 | SIL OFL 1.1，见 `assets/fonts/OFL.txt` |
| 本站代码与文字 | 本仓库 | MIT，见 `LICENSE` |

## 目录结构

```
shijie-jingji/
├── index.html              总览（手工维护）
├── huilv.html              汇率 ┐
├── maoyi.html              贸易 │ 由 tools/build_pages.py
├── shiyou.html             石油 │ 根据 tools/pages/ 生成
├── huangjin.html           黄金 ┘
├── assets/
│   ├── css/                样式（style.css）与字体声明（fonts.css）
│   ├── js/core.js          公共图表库：折线图、条形图、柱状图、提示框、主题（无第三方库）
│   ├── js/home.js 等       各页面脚本：home / fx / trade / oil / gold
│   ├── data/               数据文件（.js，离线可用）：data、map、fx、oil、gold、trade、snapshot
│   ├── fonts/              裁剪后的思源字体 woff2 与 OFL 许可
│   └── img/                图标与分享图
├── tools/                  生成数据、地图、页面、字体与离线包的脚本（见 tools/README.md）
│   ├── raw/                IMF、WTO 等原始数据
│   └── pages/              四个专题页的正文
├── download/               离线版压缩包
└── docs/                   README 用的截图
```

## 本地运行

页面是纯静态文件，没有构建步骤：

```bash
git clone https://github.com/wanglu2016/shijie-jingji.git
cd shijie-jingji
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

也可以直接双击 `index.html`。更新数据或改页面后如何重新生成，见 [tools/README.md](tools/README.md)。

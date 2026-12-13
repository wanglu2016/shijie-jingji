# 世界经济 · 2026 年度数据报告

一页读懂 2026 年的世界经济：IMF 最新预测、近 200 个经济体的增速／通胀／GDP 排行、可点选的世界地图、1980 年以来的长周期曲线，以及战争、AI 投资、关税、通胀、债务、中国六个年度关键词。

**在线体验：<https://wanglu2016.github.io/shijie-jingji/>**

![封面与核心指标](docs/screenshot-hero.jpg)

| 交互式世界地图 | 四十年长曲线 | 手机版 |
|---|---|---|
| ![地图](docs/screenshot-map.jpg) | ![长周期](docs/screenshot-long.jpg) | ![手机](docs/screenshot-mobile.jpg) |

## 内容

| 章节 | 看什么 |
|---|---|
| 总览 | 2026 年全球 GDP（128.0 万亿美元）、增速 3.1%、通胀 4.7%、油价、贸易、债务、美联储利率；各地区增速对比 |
| 01 长周期 | 1980—2031 年世界、发达经济体、新兴市场的增速与通胀，标注历次危机，可切换起始年份 |
| 02 地图 | 按 2026／2027 增速、2026 通胀、GDP 规模给各国着色；点选任一经济体看详情卡片 |
| 03 排行 | 可搜索、可排序、可筛选（G20、负增长）的经济体排行表 |
| 04 格局 | 各方占全球 GDP 份额、中国相当于美国的比例、印度追赶日本和德国、名义与购买力平价对比 |
| 05 关键词 | 霍尔木兹、AI 投资潮、关税与法院、通胀回潮、债务高墙、中国：外需强内需弱 |
| 06 大事记 | 2026 年影响全球经济的十二个节点 |
| 07 数据 | 口径说明与全部来源 |

## 怎么用

- 把鼠标移到图表上看每年的数值；手机上点按即可。
- 折线图的图例可以点，隐藏或显示某条线。
- 每张图下面都有“查看数据表”，可以直接看到所有数字。
- 地图上点一个国家，或在排行表里点一行，右侧（手机在下方）会显示这个经济体的详情。
- 右上角按钮切换深色／浅色。键盘用户可以用 Tab 聚焦折线图，再用左右方向键逐年查看。

## 下载

- 离线版（解压后双击 `index.html` 即可使用，不需要网络）：<https://github.com/wanglu2016/shijie-jingji/raw/main/download/shijie-jingji-site.zip>
- 分享图：<https://github.com/wanglu2016/shijie-jingji/raw/main/assets/img/og.png>

## 注意事项

- 2026 年及以后的数字是 IMF 在 2026 年 10 月做出的估计和预测，会随下一版《世界经济展望》（通常在次年 4 月）修订。
- 名义 GDP 按市场汇率折算成美元，汇率波动会让排名变化（例如 2026 年日元走弱使日本 GDP 的美元值下降）。
- 印度等少数经济体按财政年度统计（印度的“2026 年”指 2026/27 财年）。
- 购买力平价（PPP）数据只收录了部分经济体。
- 地图边界来自 Natural Earth，仅为数据示意，不代表对任何领土问题的立场。IMF 单列的中国台湾、中国香港、中国澳门按地区列示。
- 本站为非官方的数据整理与可视化，不构成投资建议。数字如与原始来源不符，以原始来源为准，欢迎提交 issue。

## 数据来源与许可

| 内容 | 来源 | 许可／条款 |
|---|---|---|
| 各经济体增速、通胀、名义 GDP、PPP GDP（含历史与预测） | IMF《世界经济展望》2026 年 10 月数据库，经 [IMF DataMapper](https://www.imf.org/external/datamapper/) 接口读取（2026-12-12） | © IMF，按 IMF 版权与使用条款注明出处引用 |
| 全球公共债务 | IMF《财政监测报告》2026 年 4 月、10 月 | 同上 |
| 全球贸易量预测、AI 产品占比 | WTO《全球贸易展望与统计》2026 年 10 月更新 | © WTO，注明出处引用 |
| 美联储利率 | 美联储 FOMC 声明，2026-12-09 | 美国政府公开信息 |
| 关税税率估计 | 耶鲁大学预算实验室、安永等，2026 年 2 月 | 注明出处引用 |
| 战争、油价事件 | 布鲁金斯学会、路透社等公开报道 | 本站转述 |
| 世界地图 | [Natural Earth](https://www.naturalearthdata.com/) 1:110m，经 [world-atlas](https://github.com/topojson/world-atlas) 打包 | 公有领域；world-atlas 为 ISC |
| 字体 | 思源黑体、思源宋体（[Noto Sans SC / Noto Serif SC](https://github.com/notofonts/noto-cjk)），按本站用字裁剪 | SIL OFL 1.1，见 `assets/fonts/OFL.txt` |
| 本站代码与文字 | 本仓库 | MIT，见 `LICENSE` |

## 目录结构

```
shijie-jingji/
├── index.html              页面
├── assets/
│   ├── css/                样式（style.css）与字体声明（fonts.css）
│   ├── js/app.js           全部图表与交互（无第三方库）
│   ├── data/data.js        经济数据（window.WE_DATA）
│   ├── data/map.js         预先投影好的世界地图路径（window.WE_MAP）
│   ├── fonts/              裁剪后的思源字体 woff2 与 OFL 许可
│   └── img/                图标与分享图
├── tools/                  生成数据、地图、字体的脚本（见 tools/README.md）
│   └── raw/                从 IMF 读取的原始数据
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

也可以直接双击 `index.html`。改动数据或文字后如何重新生成，见 [tools/README.md](tools/README.md)。

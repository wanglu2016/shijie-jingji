# 构建脚本

页面本身不需要构建。下面的脚本只在更新数据、地图或页面文字时使用。都在**仓库根目录**运行。

## 1. 经济数据 → `assets/data/data.js`

```bash
python3 tools/build_data.py
```

输入是 `tools/raw/` 里的文本文件，每行一个经济体：`代码:2024,2025,2026,2027`。

| 文件 | IMF 指标代码 | 含义 |
|---|---|---|
| `NGDP_RPCH.txt` | NGDP_RPCH | 实际 GDP 增速，% |
| `NGDPD.txt` | NGDPD | 名义 GDP，十亿美元 |
| `PCPIPCH.txt` | PCPIPCH | 消费者价格年均涨幅，% |
| `PPPGDP_partial.txt` | PPPGDP | 购买力平价 GDP，十亿国际元（2025、2026，部分经济体） |
| `HIST.txt` | 同上 | 长序列：`G`=增速、`D`=名义 GDP、`P`=通胀，格式 `类别|代码|年:值,年:值…` |

数据来自 IMF DataMapper 接口（2026 年 10 月《世界经济展望》数据库），例如：

```
https://www.imf.org/external/datamapper/api/v1/NGDP_RPCH
https://www.imf.org/external/datamapper/api/v1/NGDPD
https://www.imf.org/external/datamapper/api/v1/PCPIPCH
https://www.imf.org/external/datamapper/api/v1/PPPGDP
```

接口返回 JSON：`values.指标.经济体代码.年份 = 数值`。更新到新一版 WEO 时，把对应年份的数值写进上面的文件，再运行脚本。脚本最后会打印“各经济体加总 vs 世界”的核对数，两者应相差不大（差额来自 IMF 未公布单独数值的经济体）。

中文名称和 G20 名单写在 `build_data.py` 里。

## 2. 世界地图 → `assets/data/map.js`

```bash
cd tools && npm install && cd ..
node tools/build_map.mjs
```

用 world-atlas 的 Natural Earth 1:110m 国界，按 Equal Earth 等面积投影预先算成 SVG 路径（去掉南极洲），并把 ISO 数字代码对应到 IMF 的三字母代码。

## 3. 字体 → `assets/fonts/*.woff2`

```bash
pip install fonttools brotli
git clone --depth 1 --filter=blob:none --sparse https://github.com/notofonts/noto-cjk.git ../fontsrc/noto-cjk
cd ../fontsrc/noto-cjk
git sparse-checkout set --no-cone \
  /Sans/SubsetOTF/SC/NotoSansSC-Regular.otf /Sans/SubsetOTF/SC/NotoSansSC-Bold.otf \
  /Serif/SubsetOTF/SC/NotoSerifSC-Bold.otf /Serif/SubsetOTF/SC/NotoSerifSC-Black.otf /Sans/LICENSE
cd -
python3 tools/build_fonts.py ../fontsrc/noto-cjk
```

脚本收集 `index.html`、`app.js`、`data.js`、`style.css` 里出现的全部字符，裁剪出只含这些字的 woff2。**改了页面文字或经济体名称后要重跑**，否则新字会退回系统字体。

## 4. 离线包 → `download/shijie-jingji-site.zip`

```bash
python3 tools/build_zip.py
```

把 `index.html`、`assets/`、`README.md` 和“使用说明.txt”打包。

## 建议的更新顺序

1. 更新 `tools/raw/` → `build_data.py`
2. 改页面文字（`index.html` 里的数字描述、关键词、大事记）
3. `build_fonts.py`
4. `build_zip.py`

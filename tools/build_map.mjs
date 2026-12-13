// 把 Natural Earth 1:110m 国界（world-atlas）预先投影成 SVG 路径，写入 assets/data/map.js。
// 页面因此不需要任何地图库，离线也能显示。
//
// 用法（在仓库根目录）：
//   cd tools && npm install && cd .. && node tools/build_map.mjs
//
// 依赖：world-atlas（地理数据：Natural Earth，公有领域）、topojson-client、d3-geo、i18n-iso-countries
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);

const topo = require("world-atlas/countries-110m.json");
const { feature } = require("topojson-client");
const { geoEqualEarth, geoPath } = require("d3-geo");
const iso = require("i18n-iso-countries");

const W = 960, H = 470;
const fc = feature(topo, topo.objects.countries);
// 去掉南极洲
fc.features = fc.features.filter((f) => f.id !== "010");

const projection = geoEqualEarth().fitExtent([[4, 4], [W - 4, H - 4]], fc);
const pathGen = geoPath(projection).digits(1);

// world-atlas 里没有 ISO 数字代码的几处，按名称对应 IMF 代码
const BY_NAME = { Kosovo: "UVK" };
// IMF 以“约旦河西岸和加沙”（WBG）列示
const ALIAS = { PSE: "WBG" };

const shapes = [];
for (const f of fc.features) {
  let code = f.id ? iso.numericToAlpha3(f.id) : null;
  if (!code && BY_NAME[f.properties.name]) code = BY_NAME[f.properties.name];
  if (ALIAS[code]) code = ALIAS[code];
  const d = pathGen(f);
  if (!d) continue;
  shapes.push({ c: code || "", n: f.properties.name, d });
}

const out =
  "/* 自动生成：node tools/build_map.mjs —— 地理数据 Natural Earth 1:110m（公有领域），经 world-atlas 打包；等面积（Equal Earth）投影 */\n" +
  "window.WE_MAP = " +
  JSON.stringify({ w: W, h: H, shapes }) +
  ";\n";
const file = path.join(root, "assets", "data", "map.js");
writeFileSync(file, out);
console.log(`wrote ${file}: ${shapes.length} shapes, ${(out.length / 1024).toFixed(0)} KB`);

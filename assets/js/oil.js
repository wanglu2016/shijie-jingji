/* 世界经济 · 石油页（依赖 core.js、data/oil.js） */
(function () {
  "use strict";
  var O = window.WE_OIL, WE = window.WE;
  if (!O || !WE) return;
  var $ = WE.$, num = WE.num, signed = WE.signed, ms = WE.ms;

  var BRENT = WE.unpack(O.brent), WTI = WE.unpack(O.wti), SPREAD = WE.unpack(O.spread);
  var bs = O.brentStats, ws = O.wtiStats;
  function md(s) { var p = s.split("-"); return +p[1] + " 月 " + +p[2] + " 日"; }
  function ymd(s) { var p = s.split("-"); return p[0] + " 年 " + +p[1] + " 月 " + +p[2] + " 日"; }
  $("#oilLast").textContent = ymd(bs.lastDate);
  var usd = function (v) { return "$" + num(v, 2); };

  /* ---------- 封面指标 ---------- */
  var y25 = O.brentYear["2025"];
  var lastSpread = SPREAD[SPREAD.length - 1][1];
  var maxSpread = SPREAD.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
  var tiles = [
    ["布伦特现货", usd(bs.last), md(bs.lastDate)],
    ["2026 年均价", usd(bs.avg26), "比 2025 年（" + usd(y25) + "）" + signed((bs.avg26 / y25 - 1) * 100, 0) + "%"],
    ["年内最高", usd(bs.hi26), md(bs.hi26Date) + "，2008 年以来最高"],
    ["年内最低", usd(bs.lo26), md(bs.lo26Date) + "，战争爆发前"],
    ["WTI 现货", usd(ws.last), "今年均价 " + usd(ws.avg26)],
    ["布伦特—WTI 价差", usd(lastSpread), "10 月一度达 " + usd(maxSpread[1])]
  ];
  $("#oilTiles").innerHTML = tiles.map(function (t) {
    return '<div class="tile"><div class="tile-label">' + t[0] + '</div><div class="tile-val">' + t[1] + '</div><div class="tile-delta">' + t[2] + "</div></div>";
  }).join("");

  /* ---------- 01 2026 走势 ---------- */
  var EV26 = [
    { x: ms("2026-03-02"), p: 1, label: "战争爆发", desc: "2 月 28 日：美国和以色列打击伊朗，霍尔木兹海峡航运几乎中断" },
    { x: ms("2026-04-07"), p: 1, label: "现货高点", desc: "4 月 7 日：布伦特现货 138.21 美元，2008 年以来最高；普氏 Dated Brent 一度超过 144 美元" },
    { x: ms("2026-04-08"), p: 3, label: "停火", desc: "4 月 8 日：交战方宣布停火，布伦特和 WTI 期货单日分别下跌 13% 和 16%" },
    { x: ms("2026-04-13"), p: 4, label: "美军封锁", desc: "4 月 13 日：美军开始封锁进出伊朗港口的船只" },
    { x: ms("2026-06-22"), p: 2, label: "和平路线图", desc: "6 月下旬：美伊同意在 60 天内达成最终和平协议的路线图，油价跌回 70 美元左右" },
    { x: ms("2026-07-14"), p: 3, label: "对等封锁", desc: "7 月中旬：伊朗和美国再次宣布封锁海峡，停火名存实亡" },
    { x: ms("2026-08-31"), p: 1, label: "战事再起", desc: "8 月 30 日：战事再起。此前一周，海峡日通过量曾回升到约 800 万—900 万桶" },
    { x: ms("2026-09-09"), p: 3, label: "袭船升级", desc: "9 月 5—9 日：海湾袭击升级，油轮运费创纪录；普氏 Dated Brent 9 月 9 日升至 114.26 美元" },
    { x: ms("2026-10-02"), p: 2, label: "第二个高点", desc: "10 月 2 日：布伦特现货 135.51 美元，年内第二高；10 月现货均价 124 美元" },
    { x: ms("2026-12-07"), p: 2, label: "期货破 90", desc: "12 月 7 日：布伦特期货跌破 90 美元，现货仍在 95 美元上方" }
  ];
  var lastMs = Math.max(BRENT[BRENT.length - 1][0], WTI[WTI.length - 1][0]);
  function draw26(r) {
    WE.lineChart($("#chart2026"), {
      series: [{ key: "B", name: "布伦特", color: "--s1", pts: BRENT }, { key: "W", name: "WTI", color: "--s2", pts: WTI }],
      x0: ms(r === "2025" ? "2025-01-01" : "2026-01-01"), x1: lastMs, time: true,
      fmt: function (v) { return "$" + num(v, 0); }, tipFmt: usd,
      events: EV26, evOn: "B", tol: 3 * WE.DAY,
      height: function (W) { return Math.round(Math.min(440, Math.max(300, W * 0.44))); },
      aria: "2026 年布伦特与 WTI 原油每日现货价格"
    });
  }
  WE.segControl("yRange", draw26);
  draw26("2026");
  // 月均价表
  function monthly(pts, from) {
    var m = {};
    pts.forEach(function (p) {
      if (p[0] < ms(from) || p[1] == null) return;
      var d = new Date(p[0]), k = d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2);
      (m[k] = m[k] || []).push(p[1]);
    });
    var out = {};
    Object.keys(m).forEach(function (k) { out[k] = m[k].reduce(function (a, b) { return a + b; }, 0) / m[k].length; });
    return out;
  }
  var mb = monthly(BRENT, "2025-01-01"), mw = monthly(WTI, "2025-01-01"), msd = monthly(SPREAD, "2025-01-01");
  var months = Object.keys(mb).sort();
  $("#tbl2026").innerHTML = WE.tableHTML(["月份", "布伦特", "WTI", "价差"],
    months.map(function (k) { var p = k.split("-"); return [p[0] + " 年 " + +p[1] + " 月", num(mb[k], 2), num(mw[k], 2), num(msd[k], 2)]; }));

  /* ---------- 02 价差 ---------- */
  var sp25 = SPREAD.filter(function (p) { return p[0] < ms("2026-01-01"); });
  var avg25 = sp25.reduce(function (a, b) { return a + b[1]; }, 0) / sp25.length;
  WE.lineChart($("#chartSpread"), {
    series: [{ key: "S", name: "布伦特 − WTI", color: "--s3", pts: SPREAD }],
    x0: SPREAD[0][0], x1: SPREAD[SPREAD.length - 1][0], time: true, zero: true,
    fmt: function (v) { return "$" + num(v, 0); }, tipFmt: usd,
    refs: [{ y: avg25, label: "2025 年平均 $" + num(avg25, 1), anchor: "start" }],
    annots: [{ key: "S", x: maxSpread[0], text: "$" + num(maxSpread[1], 1), dy: -12 }],
    height: function (W) { return Math.round(Math.min(320, Math.max(230, W * 0.55))); },
    aria: "布伦特与 WTI 现货价差，2025—2026 年"
  });
  $("#tblSpread").innerHTML = WE.tableHTML(["月份", "平均价差（美元/桶）"],
    months.map(function (k) { var p = k.split("-"); return [p[0] + " 年 " + +p[1] + " 月", num(msd[k], 2)]; }));

  /* ---------- 03 四十年 ---------- */
  var EVL = [
    { x: ms("1990-09-27"), p: 2, label: "海湾战争", desc: "1990 年：伊拉克入侵科威特，布伦特 9 月底升到 41 美元，比战前翻了一倍多" },
    { x: ms("1998-12-10"), p: 2, label: "9.1 美元", desc: "1998 年 12 月：亚洲金融危机后需求疲软，布伦特跌到 9.10 美元的低点" },
    { x: ms("2008-07-03"), p: 1, label: "历史高点", desc: "2008 年 7 月 3 日：布伦特现货 143.95 美元，至今仍是最高纪录" },
    { x: ms("2008-12-26"), p: 3, label: "金融危机", desc: "2008 年底：全球金融危机中，不到半年从 140 多美元跌到 33 美元" },
    { x: ms("2016-01-20"), p: 2, label: "价格战", desc: "2014—2016 年：美国页岩油增产、欧佩克争夺份额，2016 年 1 月跌到 26 美元" },
    { x: ms("2020-04-21"), p: 1, label: "疫情", desc: "2020 年 4 月：需求崩塌，布伦特现货 21 日跌到 9.12 美元；前一天 WTI 跌到 −36.98 美元" },
    { x: ms("2022-03-08"), p: 2, label: "俄乌冲突", desc: "2022 年 3 月 8 日：俄乌冲突后布伦特升到 133.18 美元" },
    { x: ms("2026-04-07"), p: 1, label: "霍尔木兹", desc: "2026 年 4 月 7 日：霍尔木兹危机中升到 138.21 美元" }
  ];
  function drawLong(r) {
    WE.lineChart($("#chartLong"), {
      series: [{ key: "B", name: "布伦特", color: "--s1", pts: BRENT }, { key: "W", name: "WTI", color: "--s2", pts: WTI }],
      x0: ms(r + "-01-01"), x1: lastMs, time: true, zero: true,
      fmt: function (v) { return "$" + num(v, 0); }, tipFmt: usd,
      xTip: function (x) { return x < ms("2025-01-01") ? WE.fmtDate(x) + " 当周" : WE.fmtDate(x); },
      events: EVL, evOn: "B", tol: 6 * WE.DAY,
      height: function (W) { return Math.round(Math.min(440, Math.max(300, W * 0.42))); },
      aria: "1986 年以来布伦特与 WTI 原油价格"
    });
  }
  WE.segControl("longRange", drawLong);
  drawLong("1986");

  /* ---------- 04 年均价 ---------- */
  var years = Object.keys(O.brentYear).filter(function (y) { return +y >= 2000; }).sort();
  var vals = years.map(function (y) { return O.brentYear[y]; });
  WE.colChart($("#chartAnnual"), {
    cats: years.map(function (y) { return y === "2026" ? "2026*" : (+y % 10 === 0 ? y : y.slice(2)); }),
    series: [{ name: "布伦特年均价", color: "--s1", v: vals, colors: years.map(function (y) { return y === "2026" ? "--s2" : null; }) }],
    fmt: function (v) { return num(v, 0); }, tickFmt: function (v) { return "$" + num(v, 0); }, unit: " 美元/桶",
    showVals: false, maxBar: 26, hl: [years.length - 1],
    height: function (W) { return Math.round(Math.min(320, Math.max(240, W * 0.3))); },
    aria: "2000—2026 年布伦特年均价柱状图"
  });
  $("#tblAnnual").innerHTML = WE.tableHTML(["年份", "布伦特（美元/桶）", "WTI（美元/桶）"],
    Object.keys(O.brentYear).sort().reverse().map(function (y) { return [y + (y === "2026" ? "（截至 12 月 8 日）" : ""), num(O.brentYear[y], 2), O.wtiYear[y] != null ? num(O.wtiYear[y], 2) : "—"]; }));
})();

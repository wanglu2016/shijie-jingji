/* 世界经济 · 黄金页（依赖 core.js、data/gold.js） */
(function () {
  "use strict";
  var G = window.WE_GOLD, WE = window.WE;
  if (!G || !WE) return;
  var $ = WE.$, num = WE.num, signed = WE.signed, ms = WE.ms;

  var GOLD = WE.unpack(G.gold), RMB = WE.unpack(G.rmb), Y10 = WE.unpack(G.y10), RATIO = WE.unpack(G.ratio);
  var st = G.stats;
  var lastMs = GOLD[GOLD.length - 1][0];
  function mon(t) { return WE.fmtDate(t, "month"); }
  var lm = st.lastMonth.split("-");
  $("#auLast").textContent = lm[0] + " 年 " + +lm[1] + " 月";
  var usd0 = function (v) { return "$" + Math.round(v).toLocaleString("en-US"); };

  /* ---------- 封面指标 ---------- */
  var y10Last = Y10[Y10.length - 1];
  var tiles = [
    ["历史最高（单日盘中）", "$5,594.82", "2026 年 1 月 29 日"],
    [+lm[1] + " 月均价", usd0(st.last), "比 " + +st.peakMonth.split("-")[1] + " 月高点（" + usd0(st.peakMonthly) + "）" + signed((st.last / st.peakMonthly - 1) * 100, 0) + "%"],
    ["折合人民币（元/克）", "≈" + Math.round(st.rmbLast), +lm[1] + " 月均价，按汇率 " + num(st.cnyLast, 4) + " 折算"],
    ["2025 年均价", usd0(G.annual["2025"]), "2026 年前 11 个月均价 " + usd0(G.annual["2026"])],
    ["美债 10 年期收益率", num(y10Last[1], 2) + "%", mon(y10Last[0]) + "，10 月一度 5.13%"],
    ["中国央行黄金储备", "2,455 吨", "连续 25 个月增持（截至 11 月）"]
  ];
  $("#auTiles").innerHTML = tiles.map(function (t) {
    return '<div class="tile"><div class="tile-label">' + t[0] + '</div><div class="tile-val">' + t[1] + '</div><div class="tile-delta">' + t[2] + "</div></div>";
  }).join("");

  /* ---------- 01 三年行情 ---------- */
  var EV = [
    { x: ms("2024-03-01"), p: 3, label: "突破 2,100", desc: "2024 年 3 月：金价突破前高，开启新一轮上涨" },
    { x: ms("2025-04-01"), p: 2, label: "关税冲击", desc: "2025 年 4 月：美国“对等关税”引发避险买盘，月均价升到 3,200 美元以上" },
    { x: ms("2025-10-01"), p: 2, label: "突破 4,000", desc: "2025 年 10 月：月均价首次超过 4,000 美元" },
    { x: ms("2026-01-01"), p: 1, label: "1 月 29 日新高", desc: "2026 年 1 月 29 日：盘中 5,594.82 美元的历史新高，随后两日暴跌超过 13%" },
    { x: ms("2026-03-01"), p: 1, label: "战争爆发", desc: "2 月 28 日伊朗战争爆发，但金价没有上涨：油价推高通胀、市场预期美联储加息" },
    { x: ms("2026-09-01"), p: 3, label: "美联储加息", desc: "美联储年内两次加息（第二次在 12 月 9 日），美债收益率升到 5% 上下" }
  ];
  function drawRecent(unit) {
    var pts = unit === "rmb" ? RMB : GOLD;
    var f = unit === "rmb" ? function (v) { return "¥" + num(v, 0); } : function (v) { return "$" + num(v, 0); };
    WE.lineChart($("#chartRecent"), {
      series: [{ key: "G", name: unit === "rmb" ? "金价（人民币/克）" : "金价（美元/盎司）", color: "--s4", pts: pts }],
      x0: ms("2023-12-01"), x1: lastMs, time: true,
      fmt: f, tipFmt: unit === "rmb" ? function (v) { return num(v, 1) + " 元/克"; } : function (v) { return usd0(v) + "/盎司"; },
      xTip: mon, tol: 20 * WE.DAY,
      events: EV, evOn: "G",
      height: function (W) { return Math.round(Math.min(420, Math.max(280, W * 0.42))); },
      aria: "2024—2026 年金价月均价走势"
    });
  }
  WE.segControl("auUnit", drawRecent);
  drawRecent("usd");
  var recentRows = GOLD.filter(function (p) { return p[0] >= ms("2024-01-01"); }).reverse().map(function (p) {
    var r = RMB[WE.nearest(RMB, p[0])];
    return [mon(p[0]), num(p[1], 1), Math.abs(r[0] - p[0]) < 20 * WE.DAY ? num(r[1], 1) : "—"];
  });
  $("#tblRecent").innerHTML = WE.tableHTML(["月份", "美元/盎司", "人民币/克"], recentRows);

  /* ---------- 02 利率与金价 ---------- */
  var x0m = ms("2022-01-01");
  WE.lineChart($("#chartGoldMini"), {
    series: [{ key: "G", name: "金价", color: "--s4", pts: GOLD }],
    x0: x0m, x1: lastMs, time: true, fmt: function (v) { return "$" + num(v, 0); }, tipFmt: usd0, xTip: mon, tol: 20 * WE.DAY,
    height: function (W) { return Math.round(Math.min(280, Math.max(210, W * 0.5))); },
    aria: "2022 年以来金价"
  });
  WE.lineChart($("#chartY10"), {
    series: [{ key: "Y", name: "10 年期收益率", color: "--s1", pts: Y10 }],
    x0: x0m, x1: Y10[Y10.length - 1][0], time: true, zero: true, fmt: function (v) { return num(v, 0) + "%"; }, tipFmt: function (v) { return num(v, 2) + "%"; }, xTip: mon, tol: 20 * WE.DAY,
    height: function (W) { return Math.round(Math.min(280, Math.max(210, W * 0.5))); },
    aria: "2022 年以来美国 10 年期国债收益率"
  });

  /* ---------- 03 近两百年 ---------- */
  var EVL = [
    { x: ms("1834-01-01"), p: 3, label: "金本位", desc: "19 世纪：美国实行金本位，金价长期固定在每盎司 20 美元左右" },
    { x: ms("1934-02-01"), p: 1, label: "35 美元", desc: "1934 年：美国《黄金储备法》把金价从 20.67 美元提高到 35 美元" },
    { x: ms("1971-08-01"), p: 1, label: "尼克松冲击", desc: "1971 年 8 月：美国关闭黄金兑换窗口，布雷顿森林体系瓦解" },
    { x: ms("1980-01-01"), p: 1, label: "1980 年高点", desc: "1980 年 1 月：高通胀与地缘危机，金价一度冲到 850 美元" },
    { x: ms("1999-08-01"), p: 3, label: "20 年低点", desc: "1999 年：各国央行抛售，金价跌到 250 美元附近" },
    { x: ms("2011-09-01"), p: 2, label: "欧债危机", desc: "2011 年 9 月：量化宽松与欧债危机，金价升到 1,900 美元附近" },
    { x: ms("2020-08-01"), p: 3, label: "疫情", desc: "2020 年 8 月：疫情中突破 2,000 美元" },
    { x: ms("2026-02-01"), p: 1, label: "2026 年新高", desc: "2026 年 1 月 29 日：盘中 5,594.82 美元；2 月月均价 5,020 美元" }
  ];
  var lv = { scale: "log", from: "1833" };
  function drawLong() {
    WE.lineChart($("#chartLong"), {
      series: [{ key: "G", name: "金价（美元/盎司）", color: "--s4", pts: GOLD }],
      x0: ms(lv.from === "1971" ? "1971-01-01" : "1833-01-01"), x1: lastMs, time: true, log: lv.scale === "log", zero: lv.scale !== "log",
      fmt: function (v) { return "$" + num(v, 0); }, tipFmt: function (v) { return "$" + num(v, v < 100 ? 2 : 0); }, xTip: mon, tol: 20 * WE.DAY,
      events: EVL, evOn: "G",
      height: function (W) { return Math.round(Math.min(440, Math.max(300, W * 0.42))); },
      aria: "1833 年以来金价月度走势"
    });
  }
  WE.segControl("longScale", function (v) { lv.scale = v; drawLong(); });
  WE.segControl("longFrom", function (v) { lv.from = v; drawLong(); });
  drawLong();

  /* ---------- 04 央行 ---------- */
  var cb = [["2022", 1082], ["2023", 1037], ["2024", 1092], ["2025", 863]];
  WE.colChart($("#chartCB"), {
    cats: cb.map(function (r) { return r[0]; }),
    series: [{ name: "央行净购金", color: "--s4", v: cb.map(function (r) { return r[1]; }) }],
    fmt: function (v) { return Math.round(v).toLocaleString("en-US"); }, tickFmt: function (v) { return num(v, 0); }, unit: " 吨",
    ref: { v: 473, label: "" }, maxBar: 60,
    height: function (W) { return Math.round(Math.min(300, Math.max(230, W * 0.55))); },
    aria: "2022—2025 年全球央行年度净购金量"
  });
  $("#tblCB").innerHTML = WE.tableHTML(["年份", "净购金（吨）"], cb.map(function (r) { return [r[0], num(r[1], 0)]; }).concat([["2010—2021 年平均", "473"], ["2026 年第三季度", "321"]]));
  var hold = [["美国", 8133.5], ["德国", 3349.1], ["国际货币基金组织", 2814], ["中国", 2455.3], ["意大利", 2451.8], ["法国", 2437.0], ["波兰", 700]];
  WE.barChart($("#chartHold"), {
    rows: hold.map(function (r) { return { label: r[0], v: [r[1]], strong: r[0] === "中国", color: r[0] === "国际货币基金组织" ? "--ink-3" : null }; }),
    series: [{ name: "官方黄金储备", color: "--s4" }],
    fmt: function (v) { return Math.round(v).toLocaleString("en-US"); }, unit: " 吨", labPad: 52,
    aria: "官方黄金储备最多的国家和机构"
  });
  $("#tblHold").innerHTML = WE.tableHTML(["国家/机构", "黄金储备（吨）", "数据时点"], [
    ["美国", "8,133.5", "最新公布"], ["德国", "3,349.1", "最新公布"], ["国际货币基金组织", "2,814", "最新公布"],
    ["中国", "2,455.3", "2026 年 11 月底"], ["意大利", "2,451.8", "2026 年 9 月"], ["法国", "2,437.0", "2026 年 7 月"], ["波兰", "约 700", "2026 年 11 月底达到目标"]]);

  /* ---------- 05 金油比 ---------- */
  var avg = RATIO.reduce(function (a, b) { return a + b[1]; }, 0) / RATIO.length;
  var rmax = RATIO.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
  var rmin = RATIO.reduce(function (a, b) { return b[1] < a[1] ? b : a; });
  WE.lineChart($("#chartRatio"), {
    series: [{ key: "R", name: "金油比（桶/盎司）", color: "--s3", pts: RATIO }],
    x0: RATIO[0][0], x1: RATIO[RATIO.length - 1][0], time: true, zero: true,
    fmt: function (v) { return num(v, 0); }, tipFmt: function (v) { return num(v, 1) + " 桶"; }, xTip: mon, tol: 20 * WE.DAY,
    refs: [{ y: avg, label: "长期平均 " + num(avg, 1) + " 桶", anchor: "start" }],
    annots: [{ key: "R", x: rmax[0], text: "2020 年 4 月 " + num(rmax[1], 0) + " 桶", dy: -10, anchor: "end", dx: -6 },
             { key: "R", x: rmin[0], text: "2008 年 6 月 " + num(rmin[1], 1) + " 桶", dy: 20 }],
    height: function (W) { return Math.round(Math.min(340, Math.max(240, W * 0.36))); },
    aria: "1987 年以来金油比"
  });

  /* ---------- 06 计算器 ---------- */
  var GRAM = { g: 1, oz: 31.1034768, kg: 1000, liang: 50 };
  function calc() {
    var a = parseFloat($("#auAmt").value), u = $("#auUnitSel").value;
    if (isNaN(a)) { $("#auOut").textContent = "请输入重量"; return; }
    var grams = a * GRAM[u];
    var usdV = grams / 31.1034768 * st.last;
    var rmbV = usdV * st.cnyLast;
    $("#auOut").innerHTML = "≈ ¥" + rmbV.toLocaleString("zh-CN", { maximumFractionDigits: 0 }) + " <small>人民币</small> ≈ $" + usdV.toLocaleString("en-US", { maximumFractionDigits: 0 }) + " <small>美元</small>";
    $("#auNote").textContent = "按 " + lm[0] + " 年 " + +lm[1] + " 月国际金价月均价 " + usd0(st.last) + "/盎司、人民币汇率 " + num(st.cnyLast, 4) + " 计算，合 " + num(st.rmbLast, 1) + " 元/克。不含首饰加工费、增值税和商家溢价，不是实时报价。";
  }
  ["input", "change"].forEach(function (ev) { $("#auAmt").addEventListener(ev, calc); $("#auUnitSel").addEventListener(ev, calc); });
  calc();
})();

/* 世界经济 · 汇率页（依赖 core.js、data/fx.js） */
(function () {
  "use strict";
  var F = window.WE_FX, WE = window.WE;
  if (!F || !WE) return;
  var $ = WE.$, num = WE.num, signed = WE.signed, ms = WE.ms;

  var ORDER = ["CNY", "EUR", "JPY", "GBP", "HKD", "KRW", "TWD", "SGD", "INR", "AUD", "CAD", "CHF", "THB", "MYR", "NZD", "SEK", "NOK", "DKK", "MXN", "BRL", "ZAR"];
  var SER = {};
  ORDER.forEach(function (c) { SER[c] = WE.unpack(F.series[c]); });
  var LAST = F.meta.lastDate;
  function md(s) { var p = s.split("-"); return +p[1] + " 月 " + +p[2] + " 日"; }
  function ymd(s) { var p = s.split("-"); return p[0] + " 年 " + +p[1] + " 月 " + +p[2] + " 日"; }
  document.querySelectorAll(".fx-last").forEach(function (e) { e.textContent = ymd(LAST); });
  // 不同货币合适的小数位
  function dp(code, v) {
    if (v >= 1000) return 1;
    if (v >= 100) return 2;
    if (v >= 10) return 3;
    return 4;
  }
  function fmtRate(v) { return v == null ? "—" : num(v, dp(null, Math.abs(v))); }
  function fmtAxis(v) { var a = Math.abs(v); return num(v, a >= 100 ? 0 : a >= 10 ? 1 : 2); }

  /* ---------- 封面指标 ---------- */
  var st = F.stats, dx = F.dxyStats;
  var tiles = [
    ["美元指数（复算）", num(dx.last, 1), "今年 " + signed(dx.ytd) + "%，1 月 27 日低点 " + num(dx.lo, 1), dx.ytd > 0],
    ["人民币 / 美元", num(st.CNY.last, 4), "人民币今年升值 " + num(st.CNY.ytd) + "%", false],
    ["欧元 / 美元", num(1 / st.EUR.last, 4), "欧元今年 " + signed(st.EUR.ytd) + "%", true],
    ["美元 / 日元", num(st.JPY.last, 2), "日元今年 " + signed(st.JPY.ytd) + "%，7 月曾跌破 163", true],
    ["美元 / 韩元", num(st.KRW.last, 0), "韩元今年升值 " + num(st.KRW.ytd) + "%，涨幅第一", false]
  ];
  $("#fxTiles").innerHTML = tiles.map(function (t) {
    return '<div class="tile"><div class="tile-label">' + t[0] + '</div><div class="tile-val">' + t[1] + '</div><div class="tile-delta">' + t[2] + "</div></div>";
  }).join("");

  /* ---------- 01 今年涨跌 ---------- */
  var ytd = ORDER.map(function (c) { return { c: c, n: F.series[c].n, v: st[c].ytd }; }).sort(function (a, b) { return b.v - a.v; });
  WE.barChart($("#chartYtd"), {
    rows: ytd.map(function (r) {
      return { label: r.n + " " + r.c, v: [r.v], strong: r.c === "CNY",
        tip: "年初 " + fmtRate(st[r.c].base) + " → " + md(st[r.c].lastDate) + " " + fmtRate(st[r.c].last) + "（每 1 美元）" };
    }),
    series: [{ name: "对美元涨跌", color: "--pos" }],
    sign: true, fmt: function (v) { return signed(v); }, unit: "%",
    aria: "2026 年各货币对美元升贬值幅度条形图"
  });
  $("#tblYtd").innerHTML = WE.tableHTML(["货币", "2025 年末（每 1 美元）", "最新", "对美元涨跌", "年内最弱", "年内最强"],
    ytd.map(function (r) {
      var s = st[r.c];
      return [r.n + " " + r.c, fmtRate(s.base), fmtRate(s.last), signed(s.ytd) + "%", fmtRate(s.hi) + "（" + md(s.hiDate) + "）", fmtRate(s.lo) + "（" + md(s.loDate) + "）"];
    }));

  /* ---------- 02 美元指数 ---------- */
  var DXY = WE.unpack(F.dxy);
  var lastMs = DXY[DXY.length - 1][0];
  var EV_DXY = [
    { x: ms("2001-07-05"), p: 3, label: "互联网泡沫", desc: "2001 年：美元指数接近 120，为 1999 年以来高点" },
    { x: ms("2008-03-17"), p: 2, label: "历史低位", desc: "2008 年 3 月：次贷危机与美联储降息，美元指数跌到 71 附近的历史低位" },
    { x: ms("2022-09-27"), p: 2, label: "美联储激进加息", desc: "2022 年 9 月：美联储大幅加息，美元指数一度超过 114" },
    { x: ms("2026-01-27"), p: 1, label: "年内低点", desc: "2026 年 1 月 27 日：年内低点，约 96.2" },
    { x: ms("2026-03-02"), p: 1, label: "伊朗战争", desc: "2 月 28 日战争爆发，避险资金流入美元" },
    { x: ms("2026-07-30"), p: 2, label: "日美联合干预", desc: "7 月 30—31 日日本干预汇市，美国罕见参与" },
    { x: ms("2026-12-03"), p: 1, label: "年内高点", desc: "12 月 3 日：约 105.0，美联储 12 月 9 日加息前夕" }
  ];
  function drawDxy(range) {
    var x0 = range === "2026" ? ms("2026-01-01") : range === "5" ? lastMs - 5 * 365.25 * WE.DAY : DXY[0][0];
    WE.lineChart($("#chartDxy"), {
      series: [{ key: "D", name: "美元指数", color: "--s1", pts: DXY }],
      x0: x0, x1: lastMs, time: true,
      fmt: function (v) { return num(v, 0); }, tipFmt: function (v) { return num(v, 2); },
      events: EV_DXY, evOn: "D",
      refs: range === "2026" ? [{ y: dx.base, label: "2025 年末 " + num(dx.base, 1) }] : [],
      height: function (W) { return Math.round(Math.min(400, Math.max(260, W * 0.4))); },
      aria: "美元指数走势"
    });
  }
  WE.segControl("dxyRange", drawDxy);
  drawDxy("2026");

  /* ---------- 03 走势查看器 ---------- */
  var EV = {
    CNY: [
      { x: ms("1994-01-01"), p: 1, label: "汇率并轨", desc: "1994 年 1 月：官方汇率与外汇调剂价并轨，人民币一次性贬值到 8.7 左右" },
      { x: ms("2005-07-21"), p: 1, label: "“7·21”汇改", desc: "2005 年 7 月 21 日：告别单一盯住美元，实行有管理的浮动汇率" },
      { x: ms("2015-08-11"), p: 1, label: "“8·11”汇改", desc: "2015 年 8 月 11 日：中间价报价机制改革，人民币单日贬值近 2%" },
      { x: ms("2022-10-31"), p: 2, label: "跌破 7.3", desc: "2022 年秋：美联储激进加息，人民币一度跌破 7.3" },
      { x: ms("2026-11-02"), p: 1, label: "四年来最强", desc: "2026 年 11 月初：约 6.65，2022 年年中以来最强" }
    ],
    JPY: [
      { x: ms("1985-09-23"), p: 1, label: "广场协议", desc: "1985 年 9 月：五国联合干预推动美元贬值，日元大幅升值" },
      { x: ms("1995-04-19"), p: 2, label: "日元历史高点", desc: "1995 年 4 月：一度升破 80 日元兑 1 美元" },
      { x: ms("2011-10-31"), p: 2, label: "75 日元", desc: "2011 年：日本大地震后日元升到 75 附近的历史最强" },
      { x: ms("2024-07-03"), p: 2, label: "161", desc: "2024 年 7 月：日元跌到 161 附近" },
      { x: ms("2026-07-29"), p: 1, label: "40 年低点", desc: "2026 年 7 月下旬：日元跌破 163，随后日美联合干预" }
    ],
    EUR: [
      { x: ms("2000-10-26"), p: 1, label: "欧元低点", desc: "2000 年 10 月：欧元跌到 0.83 美元附近" },
      { x: ms("2008-07-15"), p: 1, label: "欧元高点", desc: "2008 年 7 月：欧元升到约 1.60 美元" },
      { x: ms("2022-09-27"), p: 1, label: "跌破平价", desc: "2022 年：欧元跌破 1 美元平价，9 月底跌到 0.96 附近" },
      { x: ms("2026-01-27"), p: 2, label: "年内最强", desc: "2026 年 1 月下旬：欧元约 1.20 美元，随后战争爆发转跌" }
    ],
    KRW: [
      { x: ms("1997-12-23"), p: 1, label: "亚洲金融危机", desc: "1997 年底：韩元暴跌，向 IMF 申请救助" },
      { x: ms("2008-11-24"), p: 2, label: "金融危机", desc: "2008 年：韩元一度跌破 1,500" },
      { x: ms("2026-06-05"), p: 1, label: "年内最弱", desc: "2026 年 6 月：约 1,556，战争与外资卖出韩股" },
      { x: ms("2026-12-04"), p: 1, label: "芯片出口", desc: "半导体出口暴增，韩元升到 1,317" }
    ]
  };
  var sel = $("#ccySel");
  sel.innerHTML = ORDER.map(function (c) { return '<option value="' + c + '">' + F.series[c].n + "（" + c + "）</option>"; }).join("");
  var vs = { c: "CNY", mode: "usd", range: "5" };

  function transform(c, mode) {
    var pts = SER[c];
    if (mode === "usd") return pts;
    if (mode === "inv") return pts.map(function (p) { return [p[0], p[1] ? 1 / p[1] : null]; });
    // 每 100 单位兑人民币 = 100 × CNY/USD ÷ X/USD（按日期匹配）
    var cn = SER.CNY, out = [];
    pts.forEach(function (p) {
      var i = WE.nearest(cn, p[0]);
      if (i < 0 || Math.abs(cn[i][0] - p[0]) > 4 * WE.DAY || !p[1] || cn[i][1] == null) return;
      out.push([p[0], 100 * cn[i][1] / p[1]]);
    });
    return out;
  }
  function modeLabel(c, mode) {
    var n = F.series[c].n;
    if (mode === "usd") return "每 1 美元兑" + n;
    if (mode === "inv") return "每 1 " + n + "兑美元";
    return "每 100 " + n + "兑人民币";
  }
  function drawCcy() {
    var c = vs.c, mode = vs.mode;
    if (c === "CNY" && mode === "cny") mode = "usd";
    var pts = transform(c, mode);
    var last = pts[pts.length - 1];
    var x1 = last[0];
    var x0 = vs.range === "2026" ? ms("2026-01-01") : vs.range === "all" ? pts[0][0] : x1 - (+vs.range) * 365.25 * WE.DAY;
    var inRange = pts.filter(function (p) { return p[0] >= x0 && p[1] != null; });
    var hi = inRange.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, inRange[0]);
    var lo = inRange.reduce(function (a, b) { return b[1] < a[1] ? b : a; }, inRange[0]);
    var first = inRange[0];
    var chg = (last[1] / first[1] - 1) * 100;
    $("#ccyStats").innerHTML =
      '<div class="tile"><div class="tile-label">' + modeLabel(c, mode) + '</div><div class="tile-val">' + fmtRate(last[1]) + '</div><div class="tile-delta">' + WE.fmtDate(last[0]) + "</div></div>" +
      '<div class="tile"><div class="tile-label">区间变化</div><div class="tile-val">' + signed(chg) + '%</div><div class="tile-delta">自 ' + WE.fmtDate(first[0], "month") + "</div></div>" +
      '<div class="tile"><div class="tile-label">区间最高</div><div class="tile-val">' + fmtRate(hi[1]) + '</div><div class="tile-delta">' + WE.fmtDate(hi[0]) + "</div></div>" +
      '<div class="tile"><div class="tile-label">区间最低</div><div class="tile-val">' + fmtRate(lo[1]) + '</div><div class="tile-delta">' + WE.fmtDate(lo[0]) + "</div></div>";
    var evs = EV[c] || [];
    WE.lineChart($("#chartCcy"), {
      series: [{ key: "C", name: modeLabel(c, mode), color: "--s1", pts: pts }],
      x0: x0, x1: x1, time: true,
      fmt: fmtAxis, tipFmt: function (v) { return fmtRate(v); },
      events: evs, evOn: "C",
      height: function (W) { return Math.round(Math.min(400, Math.max(260, W * 0.4))); },
      aria: F.series[c].n + "汇率走势，" + modeLabel(c, mode)
    });
  }
  sel.addEventListener("change", function () {
    vs.c = sel.value;
    // 欧元、英镑等习惯“每单位兑美元”报价
    var invPref = ["EUR", "GBP", "AUD", "NZD"].indexOf(vs.c) >= 0;
    var m = invPref ? "inv" : "usd";
    if (vs.mode !== "cny") setMode(m);
    drawCcy();
  });
  function setMode(m) {
    vs.mode = m;
    document.querySelectorAll("#quoteMode button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === m ? "true" : "false"); });
  }
  WE.segControl("quoteMode", function (v) { vs.mode = v; drawCcy(); });
  WE.segControl("ccyRange", function (v) { vs.range = v; drawCcy(); });
  drawCcy();

  /* ---------- 04 换算器 ---------- */
  var CODES = ["CNY", "USD"].concat(ORDER.filter(function (c) { return c !== "CNY"; }));
  function nameOf(c) { return c === "USD" ? "美元" : F.series[c].n; }
  function perUsd(c) { return c === "USD" ? 1 : st[c].last; }
  var from = $("#cvFrom"), to = $("#cvTo"), amt = $("#cvAmt");
  var opts = CODES.map(function (c) { return '<option value="' + c + '">' + nameOf(c) + "（" + c + "）</option>"; }).join("");
  from.innerHTML = opts; to.innerHTML = opts;
  from.value = "USD"; to.value = "CNY";
  function fmtMoney(v) {
    if (!isFinite(v)) return "—";
    var d = Math.abs(v) >= 1000 ? 2 : Math.abs(v) >= 1 ? 4 : 6;
    return v.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: d });
  }
  function convert() {
    var a = parseFloat(amt.value);
    var f = from.value, t = to.value;
    var rate = perUsd(t) / perUsd(f);
    if (isNaN(a)) { $("#cvOut").textContent = "请输入金额"; return; }
    $("#cvOut").innerHTML = fmtMoney(a) + " <small>" + nameOf(f) + " =</small> " + fmtMoney(a * rate) + " <small>" + nameOf(t) + "</small>";
    $("#cvNote").textContent = "1 " + nameOf(f) + " = " + fmtMoney(rate) + " " + nameOf(t) + "；1 " + nameOf(t) + " = " + fmtMoney(1 / rate) + " " + nameOf(f) + "。汇率日期：" + ymd(LAST) + "（美联储中午买入价，经美元交叉计算）。";
  }
  [amt, from, to].forEach(function (e) { e.addEventListener("input", convert); e.addEventListener("change", convert); });
  $("#cvSwap").addEventListener("click", function () { var t = from.value; from.value = to.value; to.value = t; convert(); });
  convert();
})();

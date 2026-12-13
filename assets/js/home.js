/* 世界经济 · 首页脚本（依赖 core.js） */
(function () {
  "use strict";
  var D = window.WE_DATA, M = window.WE_MAP, WE = window.WE;
  if (!D || !M || !WE) return;
  var $ = WE.$, S = WE.S, num = WE.num, pct = WE.pct, signed = WE.signed, gdp = WE.gdp, isDark = WE.isDark;
  var showTip = WE.showTip, hideTip = WE.hideTip, tableHTML = WE.tableHTML, segControl = WE.segControl;
  var lineChart = WE.lineChart, barChart = WE.barChart, vbarPath = WE.vbarPath;
  var WORLD = D.agg.WEOWORLD;
  var W26 = WORLD.d[2];
  var BY = {};
  D.econ.forEach(function (e) { BY[e.c] = e; });
  function series(kind, code) {
    var o = D.hist[kind][code];
    return o.v.map(function (v, i) { return [o.s + i, v]; });
  }
  function valAt(pts, yr) {
    for (var i = 0; i < pts.length; i++) if (pts[i][0] === yr) return pts[i][1];
    return null;
  }

  /* ======================================================
     总览：各地区增速
     ====================================================== */
  (function () {
    var list = [
      ["新兴和发展中亚洲", D.agg.DA.g[2]],
      ["撒哈拉以南非洲", D.agg.SSA.g[2]],
      ["新兴市场和发展中经济体", D.agg.OEMDC.g[2]],
      ["美国", BY.USA.g[2]],
      ["拉丁美洲和加勒比", D.agg.WE.g[2]],
      ["发达经济体", D.agg.ADVEC.g[2]],
      ["新兴和发展中欧洲", D.agg.EDE.g[2]],
      ["欧元区", D.agg.EURO.g[2]],
      ["日本", BY.JPN.g[2]],
      ["中东和中亚", D.agg.MECA.g[2]]
    ].sort(function (a, b) { return b[1] - a[1]; });
    barChart($("#chartRegions"), {
      rows: list.map(function (r) { return { label: r[0], v: [r[1]] }; }),
      series: [{ name: "2026 年增速", color: "--pos" }],
      sign: true,
      fmt: function (v) { return num(v); },
      unit: "%",
      ref: { v: WORLD.g[2], label: "世界 " + num(WORLD.g[2]) + "%" },
      aria: "2026 年各地区实际 GDP 增速条形图"
    });
    $("#tblRegions").innerHTML = tableHTML(["地区 / 经济体", "2025", "2026", "2027"], [["世界"].concat(WORLD.g.slice(1).map(function (v) { return num(v); }))].concat(
      list.map(function (r) {
        var src = r[0] === "美国" ? BY.USA : r[0] === "日本" ? BY.JPN : null;
        if (!src) { for (var k in D.agg) if (D.agg[k].n === r[0]) src = D.agg[k]; }
        return [r[0]].concat(src.g.slice(1).map(function (v) { return num(v); }));
      })));
  })();

  /* ======================================================
     01 长周期
     ====================================================== */
  var EV_G = [
    { x: 1982, p: 5, label: "债务危机", desc: "拉美债务危机，美国高利率压制全球需求" },
    { x: 1991, p: 6, label: "苏联解体", desc: "苏联解体、海湾战争，转轨国家产出骤降" },
    { x: 1998, p: 3, label: "亚洲金融危机", desc: "亚洲金融危机，并波及俄罗斯与拉美" },
    { x: 2001, p: 7, label: "互联网泡沫", desc: "互联网泡沫破裂与“9·11”事件" },
    { x: 2009, p: 1, label: "全球金融危机", desc: "全球金融危机：世界经济数十年来首次全年负增长" },
    { x: 2020, p: 2, label: "新冠疫情", desc: "新冠疫情：全球经济萎缩 2.7%" },
    { x: 2026, p: 1, label: "伊朗战争", desc: "伊朗战争与霍尔木兹海峡航运中断，油价大涨" }
  ];
  var EV_P = [
    { x: 1980, p: 3, label: "石油危机", desc: "第二次石油危机后的高通胀" },
    { x: 1993, p: 4, label: "转轨通胀", desc: "前苏联等转轨国家的恶性通胀" },
    { x: 2008, p: 5, label: "粮油飙升", desc: "粮食与石油价格飙升" },
    { x: 2022, p: 2, label: "能源危机", desc: "疫情后供需错配与俄乌冲突引发的能源危机" },
    { x: 2026, p: 1, label: "伊朗战争", desc: "伊朗战争推高油价，全球通胀回升到 4.7%" }
  ];
  var longState = { metric: "growth", from: 1980 };
  function drawLong() {
    var k = longState.metric === "growth" ? "growth" : "infl";
    var ser = [
      { key: "W", name: "世界", color: "--ink", pts: series(k, "WEOWORLD"), width: 2.5 },
      { key: "A", name: "发达经济体", color: "--s1", pts: series(k, "ADVEC") },
      { key: "E", name: "新兴市场和发展中经济体", color: "--s2", pts: series(k, "OEMDC") }
    ];
    lineChart($("#chartLong"), {
      series: ser, x0: longState.from, x1: 2031, proj: 2026, zero: true,
      fmt: function (v) { return num(v, 0) + "%"; },
      tipFmt: function (v) { return num(v) + "%"; },
      events: k === "growth" ? EV_G : EV_P, evOn: "W",
      height: function (W) { return Math.round(Math.min(440, Math.max(300, W * 0.44))); },
      aria: (k === "growth" ? "实际 GDP 增速" : "通胀率") + "，" + longState.from + "—2031 年，世界、发达经济体、新兴市场和发展中经济体"
    });
    var rows = [];
    for (var y = longState.from; y <= 2031; y++) {
      rows.push([y + (y >= 2026 ? "（预测）" : "")].concat(ser.map(function (s) { return num(valAt(s.pts, y)); })));
    }
    $("#tblLong").innerHTML = tableHTML(["年份"].concat(ser.map(function (s) { return s.name + "（%）"; })), rows);
    $("#longNote").hidden = !(k === "infl" && longState.from === 1980);
  }
  function segControl(id, onChange) {
    var box = document.getElementById(id);
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      box.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      onChange(b.getAttribute("data-v"));
    });
  }
  segControl("longMetric", function (v) { longState.metric = v; drawLong(); });
  segControl("longRange", function (v) { longState.from = +v; drawLong(); });
  drawLong();

  /* ======================================================
     02 地图 + 详情面板
     ====================================================== */
  var RAMPS = {
    light: {
      div: ["#a51f24", "#dc3c3d", "#f4a39b", "#e2ded4", "#a9cdf5", "#4f97e6", "#1b5fb8"],
      orange: ["#fde4d4", "#fbc4a3", "#f8a170", "#f47230", "#c8551c", "#8a3510"],
      blue: ["#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#0f4a96"]
    },
    dark: {
      div: ["#f4908a", "#d14c4b", "#7a2c2c", "#3a3a3e", "#1f4f8a", "#2f7fd8", "#8ec2f7"],
      orange: ["#3d2215", "#6a3417", "#a24a1c", "#e76624", "#f59a5f", "#fbcfae"],
      blue: ["#173055", "#1d4a86", "#2366b8", "#338ced", "#6aabf1", "#b6d5f8"]
    }
  };
  var GROWTH_BINS = { cuts: [-8, -3, -1, 1, 3, 5], labels: ["< −8", "−8～−3", "−3～−1", "−1～1", "1～3", "3～5", "≥ 5"], ramp: "div" };
  var METRICS = {
    g26: { title: "2026 年实际增速（%，IMF 估计）", get: function (e) { return e.g[2]; }, show: function (v) { return pct(v); }, bins: GROWTH_BINS },
    g27: { title: "2027 年实际增速（%，IMF 预测）", get: function (e) { return e.g[3]; }, show: function (v) { return pct(v); }, bins: GROWTH_BINS },
    p26: { title: "2026 年通胀率（%，IMF 估计）", get: function (e) { return e.p[2]; }, show: function (v) { return pct(v); },
      bins: { cuts: [2, 3, 5, 10, 25], labels: ["< 2", "2～3", "3～5", "5～10", "10～25", "≥ 25"], ramp: "orange" } },
    d26: { title: "2026 年名义 GDP（美元，IMF 估计）", get: function (e) { return e.d[2]; }, show: function (v) { return gdp(v) + "美元"; },
      bins: { cuts: [20, 100, 500, 2000, 10000], labels: ["< 200亿", "200亿～1000亿", "1000亿～5000亿", "5000亿～2万亿", "2万亿～10万亿", "≥ 10万亿"], ramp: "blue" } }
  };
  var mapState = { metric: "g26", sel: "CHN" };
  function binOf(v, cuts) { var i = 0; while (i < cuts.length && v >= cuts[i]) i++; return i; }

  // 排名（按 2026 名义 GDP）
  var ranked = D.econ.filter(function (e) { return e.d[2] != null; }).sort(function (a, b) { return b.d[2] - a.d[2]; });
  var RANK = {};
  ranked.forEach(function (e, i) { RANK[e.c] = i + 1; });
  var gRanked = D.econ.filter(function (e) { return e.g[2] != null; }).sort(function (a, b) { return b.g[2] - a.g[2]; });
  var GRANK = {};
  gRanked.forEach(function (e, i) { GRANK[e.c] = i + 1; });

  var mapPaths = [];
  (function buildMap() {
    var box = $("#mapSvg");
    var svg = S("svg", { viewBox: "0 0 " + M.w + " " + M.h, role: "img", "aria-label": "世界地图，按所选指标着色。键盘用户可用下方排行表查看各经济体数据。" }, box);
    var defs = S("defs", null, svg);
    var pat = S("pattern", { id: "naHatch", width: 5, height: 5, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    S("rect", { width: 5, height: 5, style: "fill:var(--card)" }, pat);
    S("line", { x1: 0, y1: 0, x2: 0, y2: 5, style: "stroke:var(--na-line);stroke-width:1.2" }, pat);
    M.shapes.forEach(function (sh) {
      var p = S("path", { class: "cty", d: sh.d }, svg);
      p._c = sh.c;
      var e = BY[sh.c];
      p.addEventListener("pointermove", function (ev) {
        var m = METRICS[mapState.metric];
        var name = e ? e.n : sh.n;
        var html = '<div class="tt">' + name + "</div>";
        if (e) {
          html += '<div class="tr">' + m.title.replace(/（.*）/, "") + (mapState.metric === "g27" ? "（预测）" : "（估计）") + '<span class="v">' + m.show(m.get(e)) + "</span></div>";
          if (mapState.metric !== "d26") html += '<div class="tr">名义 GDP<span class="v">' + gdp(e.d[2]) + "美元</span></div>";
          else html += '<div class="tr">全球排名<span class="v">' + (RANK[e.c] ? "第 " + RANK[e.c] + " 位" : "—") + "</span></div>";
        } else html += '<div class="ev" style="border:0;margin:0;padding:0">IMF 无此经济体数据</div>';
        showTip(html, ev.clientX, ev.clientY);
      });
      p.addEventListener("pointerleave", hideTip);
      p.addEventListener("click", function () { if (e) select(e.c, false); });
      mapPaths.push(p);
    });
  })();

  function paintMap() {
    var m = METRICS[mapState.metric];
    var ramp = RAMPS[isDark() ? "dark" : "light"][m.bins.ramp];
    mapPaths.forEach(function (p) {
      var e = BY[p._c];
      var v = e ? m.get(e) : null;
      p.style.fill = v == null ? "url(#naHatch)" : ramp[binOf(v, m.bins.cuts)];
      p.classList.toggle("sel", p._c === mapState.sel);
    });
    // 选中的国家画到最上层，描边不被邻国遮住
    var selP = mapPaths.filter(function (p) { return p._c === mapState.sel; });
    selP.forEach(function (p) { p.parentNode.appendChild(p); });
    var lg = $("#mapLegend");
    var h = '<span class="lg-title">' + m.title + "</span>";
    m.bins.labels.forEach(function (lab, i) {
      h += '<span class="lg-item"><span class="lg-sw" style="background:' + ramp[i] + '"></span><span class="lg-lab">' + lab + "</span></span>";
    });
    h += '<span class="lg-na"><i></i>无数据</span>';
    lg.innerHTML = h;
  }
  segControl("mapMetric", function (v) { mapState.metric = v; paintMap(); });

  function panelChart(e) {
    var W = 260, Ht = 130, T = 18, B = 22, L = 4, R = 4;
    var vals = e.g;
    var lo = 0, hi = 0;
    vals.forEach(function (v) { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
    if (hi === lo) hi = 1;
    function Y(v) { return T + (hi - v) / (hi - lo) * (Ht - T - B); }
    var svg = S("svg", { viewBox: "0 0 " + W + " " + Ht, width: "100%", role: "img", "aria-label": e.n + " 2024—2027 年实际增速柱状图" });
    var colW = (W - L - R) / 4, bw = Math.min(24, colW - 18);
    vals.forEach(function (v, i) {
      var cx = L + colW * i + colW / 2;
      var yrT = S("text", { x: cx, y: Ht - 6, "text-anchor": "middle" }, svg);
      yrT.textContent = D.meta.years[i] + (i >= 2 ? "*" : "");
      if (v == null) { var na = S("text", { x: cx, y: Y(0) - 6, "text-anchor": "middle" }, svg); na.textContent = "—"; return; }
      S("path", { d: vbarPath(cx - bw / 2, bw, Y(0), Y(v), 4), style: "fill:var(" + (v < 0 ? "--neg" : "--pos") + ")" }, svg);
      var t = S("text", { x: cx, y: v >= 0 ? Y(v) - 5 : Y(v) + 13, "text-anchor": "middle", style: "fill:var(--ink);font-weight:700" }, svg);
      t.textContent = num(v);
    });
    S("line", { x1: L, x2: W - R, y1: Y(0), y2: Y(0), style: "stroke:var(--axis)" }, svg);
    return svg;
  }

  function renderPanel() {
    var e = BY[mapState.sel];
    var p = $("#panel");
    if (!e) { p.innerHTML = ""; return; }
    var share = e.d[2] != null ? e.d[2] / W26 * 100 : null;
    var chg = e.d[1] != null && e.d[2] != null ? (e.d[2] / e.d[1] - 1) * 100 : null;
    var h = '<div class="p-kick">经济体详情' + (e.g20 ? " · G20" : "") + "</div>";
    h += "<h3>" + e.n + "</h3>";
    h += '<div class="p-big">' + gdp(e.d[2]) + "<small>美元</small></div>";
    h += '<div class="p-sub">2026 年名义 GDP（估计）' + (RANK[e.c] ? "，全球第 " + RANK[e.c] + " 位" : "") + (share != null ? "，占全球 " + (share >= 0.1 ? share.toFixed(1) : share.toFixed(2)) + "%" : "") + "</div>";
    h += '<div class="h4" style="margin:0">实际增速（%）</div><div class="p-chart" id="pChart"></div>';
    h += "<dl>";
    h += "<dt>2026 增速排名</dt><dd>" + (GRANK[e.c] ? "第 " + GRANK[e.c] + " / " + gRanked.length : "—") + "</dd>";
    h += "<dt>通胀 2025 → 2026</dt><dd>" + pct(e.p[1]) + " → " + pct(e.p[2]) + "</dd>";
    h += "<dt>通胀 2027*</dt><dd>" + pct(e.p[3]) + "</dd>";
    h += "<dt>美元 GDP 较上年</dt><dd>" + (chg == null ? "—" : signed(chg) + "%") + "</dd>";
    if (e.ppp) h += "<dt>PPP GDP 2026</dt><dd>" + gdp(e.ppp[1]) + "国际元</dd>";
    h += "<dt>名义 GDP 2027*</dt><dd>" + gdp(e.d[3]) + "美元</dd>";
    h += "</dl>";
    h += '<div class="p-hint">* 2026、2027 年为 IMF 估计与预测。点地图或排行表中的任一经济体即可切换。</div>';
    p.innerHTML = h;
    $("#pChart").appendChild(panelChart(e));
  }

  function select(code, scroll) {
    mapState.sel = code;
    paintMap();
    renderPanel();
    if (scroll) document.getElementById("map").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  paintMap();
  renderPanel();

  /* ======================================================
     03 排行表
     ====================================================== */
  var rankState = { key: "d26", dir: -1, filter: "all", q: "", all: false };
  var rows = D.econ.filter(function (e) { return e.d.some(function (v) { return v != null; }) || e.g.some(function (v) { return v != null; }); })
    .map(function (e) {
      return { e: e, rank: RANK[e.c] || null, n: e.n, d26: e.d[2], share: e.d[2] != null ? e.d[2] / W26 * 100 : null,
        g25: e.g[1], g26: e.g[2], g27: e.g[3], p26: e.p[2] };
    });
  var maxShare = Math.max.apply(null, rows.map(function (r) { return r.share || 0; }));
  var tbody = $("#rankTable tbody");
  function gcell(v) { return '<td class="num' + (v == null ? " na" : v < 0 ? " neg" : "") + '">' + (v == null ? "—" : num(v)) + "</td>"; }
  function drawRank() {
    var list = rows.filter(function (r) {
      if (rankState.filter === "g20" && !r.e.g20) return false;
      if (rankState.filter === "neg" && !(r.g26 != null && r.g26 < 0)) return false;
      if (rankState.q) {
        var q = rankState.q.toLowerCase();
        if (r.n.toLowerCase().indexOf(q) < 0 && r.e.c.toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
    var k = rankState.key, dir = rankState.dir;
    list.sort(function (a, b) {
      var x = a[k], y = b[k];
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      if (k === "n") return dir * x.localeCompare(y, "zh-CN");
      return dir * (x - y);
    });
    var limited = !rankState.all && !rankState.q && rankState.filter === "all";
    var shown = limited ? list.slice(0, 30) : list;
    var html = "";
    shown.forEach(function (r) {
      html += '<tr data-c="' + r.e.c + '" tabindex="0">';
      html += '<td class="num rk">' + (r.rank || "—") + "</td>";
      html += '<td class="nm">' + r.n + (r.e.g20 ? '<span class="g20">G20</span>' : "") + "</td>";
      html += '<td class="num">' + (r.d26 == null ? '<span class="na">—</span>' : gdp(r.d26) + "美元") + "</td>";
      html += '<td class="num">' + (r.share == null ? '<span class="na">—</span>' :
        '<span class="sharecell">' + (r.share >= 0.1 ? r.share.toFixed(1) : r.share.toFixed(2)) + '%<span class="sharebar"><i style="width:' + Math.max(2, r.share / maxShare * 100).toFixed(1) + '%"></i></span></span>') + "</td>";
      html += gcell(r.g25) + gcell(r.g26) + gcell(r.g27);
      html += '<td class="num' + (r.p26 == null ? " na" : "") + '">' + (r.p26 == null ? "—" : num(r.p26)) + "</td>";
      html += "</tr>";
    });
    if (!shown.length) html = '<tr><td colspan="8" class="na" style="text-align:center;padding:24px">没有符合条件的经济体</td></tr>';
    tbody.innerHTML = html;
    var mb = $("#moreBtn");
    mb.hidden = !(limited && list.length > 30) && !rankState.all;
    mb.textContent = rankState.all ? "收起，只看前 30" : "展开全部 " + list.length + " 个经济体";
    document.querySelectorAll("#rankTable thead th").forEach(function (th) {
      if (th.getAttribute("data-k") === k) th.setAttribute("aria-sort", dir < 0 ? "descending" : "ascending");
      else th.removeAttribute("aria-sort");
    });
  }
  document.querySelectorAll("#rankTable thead th").forEach(function (th) {
    th.querySelector("button").addEventListener("click", function () {
      var k = th.getAttribute("data-k");
      if (rankState.key === k) rankState.dir = -rankState.dir;
      else { rankState.key = k; rankState.dir = (k === "n" || k === "rank") ? 1 : -1; }
      drawRank();
    });
  });
  tbody.addEventListener("click", function (e) {
    var tr = e.target.closest("tr[data-c]");
    if (tr) select(tr.getAttribute("data-c"), true);
  });
  tbody.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var tr = e.target.closest("tr[data-c]");
    if (tr) { e.preventDefault(); select(tr.getAttribute("data-c"), true); }
  });
  $("#q").addEventListener("input", function () { rankState.q = this.value.trim(); drawRank(); });
  segControl("rankFilter", function (v) { rankState.filter = v; drawRank(); });
  $("#moreBtn").addEventListener("click", function () { rankState.all = !rankState.all; drawRank(); });
  drawRank();

  /* ======================================================
     04 格局
     ====================================================== */
  (function share() {
    var w = D.hist.gdp.WEOWORLD;
    function sh(code) {
      var o = D.hist.gdp[code];
      return o.v.map(function (v, i) {
        var yr = o.s + i;
        var wv = w.v[yr - w.s];
        return [yr, v == null || wv == null ? null : v / wv * 100];
      });
    }
    var ser = [
      { key: "USA", name: "美国", color: "--s1", pts: sh("USA") },
      { key: "CHN", name: "中国", color: "--s2", pts: sh("CHN") },
      { key: "EU", name: "欧盟", color: "--s3", pts: sh("EU") },
      { key: "JPN", name: "日本", color: "--s4", pts: sh("JPN") },
      { key: "IND", name: "印度", color: "--s5", pts: sh("IND") }
    ];
    lineChart($("#chartShare"), {
      series: ser, x0: 1980, x1: 2031, proj: 2026, zero: true,
      fmt: function (v) { return num(v, 0) + "%"; }, tipFmt: function (v) { return num(v) + "%"; },
      height: function (W) { return Math.round(Math.min(420, Math.max(280, W * 0.4))); },
      aria: "美国、中国、欧盟、日本、印度占全球名义 GDP 份额，1980—2031 年"
    });
    var rws = [];
    for (var y = 1980; y <= 2031; y++) rws.push([y + (y >= 2026 ? "（预测）" : "")].concat(ser.map(function (s) { return num(valAt(s.pts, y)); })));
    $("#tblShare").innerHTML = tableHTML(["年份"].concat(ser.map(function (s) { return s.name + "（%）"; })), rws);
  })();

  (function ratio() {
    var c = D.hist.gdp.CHN, u = D.hist.gdp.USA;
    var pts = c.v.map(function (v, i) { var yr = c.s + i; return [yr, v / u.v[yr - u.s] * 100]; });
    var peak = pts.reduce(function (a, b) { return b[0] <= 2025 && b[1] > a[1] ? b : a; }, [0, 0]);
    lineChart($("#chartRatio"), {
      series: [{ key: "R", name: "中国 / 美国", color: "--s2", pts: pts }],
      x0: 1980, x1: 2031, proj: 2026, yFixed: [0, 100],
      refs: [{ y: 100, label: "美国 = 100" }],
      annots: [{ key: "R", x: peak[0], text: peak[0] + " 年 " + num(peak[1], 1), dy: -12 },
               { key: "R", x: 2026, text: "2026：" + num(valAt(pts, 2026), 1), dy: 22, anchor: "middle" }],
      fmt: function (v) { return num(v, 0); }, tipFmt: function (v) { return num(v); },
      height: function (W) { return Math.round(Math.min(320, Math.max(230, W * 0.55))); },
      aria: "中国名义 GDP 相当于美国的百分比，1980—2031 年"
    });
    $("#tblRatio").innerHTML = tableHTML(["年份", "中国 GDP（十亿美元）", "美国 GDP（十亿美元）", "中国 / 美国（%）"],
      pts.map(function (p) { return [p[0] + (p[0] >= 2026 ? "（预测）" : ""), num(valAt(series("gdp", "CHN"), p[0]), 0), num(valAt(series("gdp", "USA"), p[0]), 0), num(p[1])]; }));
  })();

  (function race() {
    function tr(code) { return series("gdp", code).map(function (p) { return [p[0], p[1] == null ? null : p[1] / 1000]; }); }
    var ser = [
      { key: "IND", name: "印度", color: "--s5", pts: tr("IND") },
      { key: "JPN", name: "日本", color: "--s4", pts: tr("JPN") },
      { key: "DEU", name: "德国", color: "--s7", pts: tr("DEU") }
    ];
    lineChart($("#chartRace"), {
      series: ser, x0: 2000, x1: 2031, proj: 2026, zero: true,
      fmt: function (v) { return num(v, 0); }, tipFmt: function (v) { return num(v, 2) + " 万亿美元"; },
      annots: [{ key: "IND", x: 2027, text: "2027 超日本", dy: 24, anchor: "end", dx: 4 }, { key: "IND", x: 2031, text: "2031 超德国", dy: -14, anchor: "end" }],
      height: function (W) { return Math.round(Math.min(320, Math.max(230, W * 0.55))); },
      aria: "印度、日本、德国名义 GDP，2000—2031 年，万亿美元"
    });
    var rws = [];
    for (var y = 2000; y <= 2031; y++) rws.push([y + (y >= 2026 ? "（预测）" : "")].concat(ser.map(function (s) { return num(valAt(s.pts, y), 2); })));
    $("#tblRace").innerHTML = tableHTML(["年份", "印度（万亿美元）", "日本", "德国"], rws);
  })();

  (function ppp() {
    var codes = ["CHN", "USA", "IND", "RUS", "JPN", "DEU", "IDN", "BRA", "FRA"];
    var list = codes.map(function (c) { var e = BY[c]; return { label: e.n, v: [e.d[2] / 1000, e.ppp[1] / 1000] }; });
    barChart($("#chartPPP"), {
      rows: list,
      series: [{ name: "名义 GDP（万亿美元）", color: "--s1" }, { name: "购买力平价 GDP（万亿国际元）", color: "--s2" }],
      fmt: function (v) { return num(v); },
      aria: "2026 年九个经济体的名义 GDP 与购买力平价 GDP 对比"
    });
    $("#tblPPP").innerHTML = tableHTML(["经济体", "名义（万亿美元）", "PPP（万亿国际元）", "PPP / 名义"],
      list.map(function (r) { return [r.label, num(r.v[0], 2), num(r.v[1], 2), num(r.v[1] / r.v[0], 2) + " 倍"]; }));
  })();

  /* ======================================================
     05 关键词图表
     ====================================================== */
  (function gulf() {
    var codes = ["KWT", "IRQ", "QAT", "BHR", "IRN", "ARE", "SAU"];
    var list = codes.map(function (c) { var e = BY[c]; return { label: e.n, v: [e.g[2], e.g[3]] }; });
    barChart($("#chartGulf"), {
      rows: list,
      series: [{ name: "2026 年", color: "--s2" }, { name: "2027 年（预测）", color: "--s1" }],
      fmt: function (v) { return num(v); }, unit: "%",
      aria: "海湾经济体 2026 与 2027 年实际增速"
    });
    $("#tblGulf").innerHTML = tableHTML(["经济体", "2025", "2026", "2027"],
      codes.map(function (c) { var e = BY[c]; return [e.n, num(e.g[1]), num(e.g[2]), num(e.g[3])]; }));
  })();

  (function ai() {
    var codes = ["TWN", "VNM", "MYS", "SGP", "CHN", "KOR", "JPN"];
    var list = codes.map(function (c) { var e = BY[c]; return { label: e.n, v: [e.g[2]] }; });
    barChart($("#chartAI"), {
      rows: list,
      series: [{ name: "2026 年增速", color: "--s1" }],
      fmt: function (v) { return num(v); }, unit: "%",
      ref: { v: WORLD.g[2], label: "世界 " + num(WORLD.g[2]) + "%" },
      aria: "电子与芯片供应链上的经济体 2026 年实际增速"
    });
    $("#tblAI").innerHTML = tableHTML(["经济体", "2025", "2026", "2027"],
      codes.map(function (c) { var e = BY[c]; return [e.n, num(e.g[1]), num(e.g[2]), num(e.g[3])]; }));
  })();

  /* ---------- 封面数字 ---------- */
  $("#heroGdp").textContent = (W26 / 1000).toFixed(1);
  WE.onTheme(paintMap);

  /* ---------- 市场速览 ---------- */
  var SN = window.WE_SNAP;
  var box = document.getElementById("snap");
  if (SN && box) {
    var g = SN.gold, o = SN.oil, f = SN.fx;
    function md(s) { var p = s.split("-"); return +p[1] + " 月 " + +p[2] + " 日"; }
    box.innerHTML =
      '<a class="snap-card" href="huilv.html"><span class="snap-k">美元指数（复算）</span><span class="snap-v">' + num(f.dxy.last, 1) + '</span><span class="snap-d">今年 ' + signed(f.dxy.ytd) + '% · ' + md(f.dxy.lastDate) + '</span></a>' +
      '<a class="snap-card" href="huilv.html"><span class="snap-k">人民币兑美元</span><span class="snap-v">' + num(f.cny.last, 4) + '</span><span class="snap-d">今年升值 ' + num(f.cny.ytd) + '% · ' + md(f.cny.lastDate) + '</span></a>' +
      '<a class="snap-card" href="shiyou.html"><span class="snap-k">布伦特原油（现货）</span><span class="snap-v">$' + num(o.last, 2) + '</span><span class="snap-d">今年均价 $' + num(o.avg26, 1) + ' · ' + md(o.lastDate) + '</span></a>' +
      '<a class="snap-card" href="huangjin.html"><span class="snap-k">黄金（' + +g.lastMonth.split("-")[1] + ' 月均价）</span><span class="snap-v">$' + Math.round(g.last).toLocaleString("en-US") + '</span><span class="snap-d">约 ' + Math.round(g.rmbLast) + ' 元/克 · 较 ' + +g.peakMonth.split("-")[1] + ' 月 ' + signed((g.last / g.peakMonthly - 1) * 100, 0) + '%</span></a>' +
      '<a class="snap-card" href="maoyi.html"><span class="snap-k">中国货物贸易顺差</span><span class="snap-v">$' + (SN.trade.cnSurplus / 1000).toFixed(2) + ' 万亿</span><span class="snap-d">' + SN.trade.cnSurplusLabel + '，创同期纪录</span></a>';
  }
})();

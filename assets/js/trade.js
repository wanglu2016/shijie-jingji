/* 世界经济 · 贸易页（依赖 core.js、data/trade.js） */
(function () {
  "use strict";
  var T = window.WE_TRADE, WE = window.WE;
  if (!T || !WE) return;
  var $ = WE.$, num = WE.num, signed = WE.signed, S = WE.S;
  var V = T.volume;

  /* ---------- 封面指标 ---------- */
  var tf = T.tariffs, tLast = tf[tf.length - 1];
  var tiles = [
    ["全球货物贸易量", "+" + num(V.merch.oct2026) + "%", "2026 年 WTO 预测；3 月时为 " + num(V.merch.mar2026) + "%"],
    ["全球服务贸易量", "+" + num(V.services.oct2026) + "%", "从 3 月的 " + num(V.services.mar2026) + "% 下调"],
    ["AI 产品的贡献", num(V.h1_2026.aiShare, 0) + "%", "2026 年上半年货物贸易额增长中的占比"],
    ["全球货物出口额", num(T.world2025.exports / 1000) + " 万亿", "2025 年，美元，增长 " + T.world2025.growth + "%"],
    ["中国货物贸易顺差", num(T.china.surplus2026ytd / 1000, 2) + " 万亿", T.china.surplus2026label + "，美元"],
    ["美国平均有效关税", num(tLast.v) + "%", "11 月底；2025 年初为 " + num(tf[0].v) + "%"]
  ];
  $("#trTiles").innerHTML = tiles.map(function (t) {
    return '<div class="tile"><div class="tile-label">' + t[0] + '</div><div class="tile-val">' + t[1] + '</div><div class="tile-delta">' + t[2] + "</div></div>";
  }).join("");

  /* ---------- 01 预测 ---------- */
  WE.colChart($("#chartForecast"), {
    cats: ["货物\n2026", "货物\n2027", "服务\n2026", "服务\n2027"],
    catRows: 2,
    series: [
      { name: "3 月预测", color: "--ink-3", v: [V.merch.mar2026, V.merch.mar2027, V.services.mar2026, V.services.mar2027] },
      { name: "10 月预测", color: "--s1", v: [V.merch.oct2026, V.merch.oct2027, V.services.oct2026, V.services.oct2027] }
    ],
    fmt: function (v) { return num(v); }, tickFmt: function (v) { return num(v, 0) + "%"; }, unit: "%",
    maxBar: 34,
    height: function (W) { return Math.round(Math.min(320, Math.max(240, W * 0.5))); },
    aria: "WTO 3 月与 10 月对 2026、2027 年货物和服务贸易量增速的预测"
  });
  $("#tblForecast").innerHTML = WE.tableHTML(["", "2025 实际", "2026（3 月预测）", "2026（10 月预测）", "2027（3 月预测）", "2027（10 月预测）"], [
    ["货物贸易量", num(V.merch.y2025), num(V.merch.mar2026), num(V.merch.oct2026), num(V.merch.mar2027), num(V.merch.oct2027)],
    ["服务贸易量", num(V.services.y2025) + "†", num(V.services.mar2026), num(V.services.oct2026), num(V.services.mar2027), num(V.services.oct2027)],
    ["货物和服务合计", "—", "—", num(V.total.oct2026), "—", num(V.total.oct2027)]
  ]) + '<p class="note">† 3 月版报告的数字。</p>';

  /* ---------- 02 主要贸易方 ---------- */
  function drawLeaders(mode) {
    var rows = mode === "imp" ? T.importers2025 : T.exporters2025;
    WE.barChart($("#chartLeaders"), {
      rows: rows.map(function (r) {
        return { label: r[0], v: [r[1]], strong: r[0] === "中国", tip: "占全球 " + num(r[2]) + "%，比上年 " + signed(r[3], 0) + "%" };
      }),
      series: [{ name: mode === "imp" ? "2025 年进口额" : "2025 年出口额", color: "--s1" }],
      fmt: function (v) { return Math.round(v).toLocaleString("en-US"); }, unit: " 十亿美元",
      labPad: 56,
      aria: "2025 年货物贸易" + (mode === "imp" ? "进口" : "出口") + "前 15 位"
    });
    $("#tblLeaders").innerHTML = WE.tableHTML(["排名", "经济体", "金额（十亿美元）", "占全球（%）", "比上年（%）"],
      rows.map(function (r, i) { return [i + 1, r[0], Math.round(r[1]).toLocaleString("en-US"), num(r[2]), signed(r[3], 0)]; }));
  }
  WE.segControl("leadMode", drawLeaders);
  drawLeaders("exp");

  /* ---------- 03 经常账户 ---------- */
  var NAMES = { CHN: "中国", KOR: "韩国", DEU: "德国", TWN: "中国台湾", JPN: "日本", NOR: "挪威", NLD: "荷兰", SGP: "新加坡", RUS: "俄罗斯",
    CHE: "瑞士", ESP: "西班牙", IRL: "爱尔兰", ARE: "阿联酋", ITA: "意大利", VNM: "越南", CAN: "加拿大", THA: "泰国", MEX: "墨西哥",
    IDN: "印度尼西亚", FRA: "法国", SAU: "沙特阿拉伯", TUR: "土耳其", IND: "印度", BRA: "巴西", AUS: "澳大利亚", GBR: "英国", USA: "美国" };
  var bca = Object.keys(NAMES).map(function (c) { return { c: c, n: NAMES[c], v: T.bca[c] }; }).sort(function (a, b) { return b.v[2] - a.v[2]; });
  WE.barChart($("#chartBca"), {
    rows: bca.map(function (r) { return { label: r.n, v: [r.v[2]], strong: r.c === "CHN" || r.c === "USA", tip: "2025 年 " + num(r.v[1], 0) + " → 2026 年 " + num(r.v[2], 0) + "（十亿美元）" }; }),
    series: [{ name: "2026 年经常账户差额", color: "--pos" }],
    sign: true, fmt: function (v) { return signed(v, 0); }, unit: " 十亿美元", labPad: 58,
    aria: "2026 年主要经济体经常账户差额条形图"
  });
  $("#tblBca").innerHTML = WE.tableHTML(["经济体", "2024", "2025", "2026*", "2027**"],
    bca.map(function (r) { return [r.n].concat(r.v.map(function (x) { return signed(x, 0); })); })
      .concat([["欧元区"].concat(T.bca.EURO.map(function (x) { return signed(x, 0); })), ["全球合计（统计误差）"].concat(T.bca.WEOWORLD.map(function (x) { return signed(x, 0); }))])) +
    '<p class="note">单位：十亿美元。* IMF 估计；** IMF 预测。</p>';

  /* ---------- 04 中国顺差 ---------- */
  var cs = T.china.surplus;
  WE.colChart($("#chartChina"), {
    cats: cs.map(function (r) { return r[0].replace("2026 年 1—11 月", "2026\n1—11 月"); }),
    catRows: 2,
    series: [{ name: "货物贸易顺差", color: "--s1", v: cs.map(function (r) { return r[1]; }), colors: cs.map(function (r, i) { return i === cs.length - 1 ? "--s2" : null; }) }],
    fmt: function (v) { return Math.round(v).toLocaleString("en-US"); }, tickFmt: function (v) { return num(v, 0); }, unit: " 十亿美元",
    maxBar: 46,
    height: function (W) { return Math.round(Math.min(300, Math.max(230, W * 0.5))); },
    aria: "2022—2026 年中国货物贸易顺差"
  });
  $("#tblChina").innerHTML = WE.tableHTML(["年份", "顺差（十亿美元）"], cs.map(function (r) { return [r[0], num(r[1], 1)]; }));
  var nv = T.china.nov2026;
  $("#cnNov").innerHTML = [
    ["出口", num(nv.exports * 10, 0) + " 亿美元", "同比 +" + num(nv.expGrowth) + "%"],
    ["进口", num(nv.imports * 10, 0) + " 亿美元", "同比 +" + num(nv.impGrowth) + "%"],
    ["当月顺差", num(nv.surplus * 10, 0) + " 亿美元", "10 月为 1,053 亿美元"],
    ["对美 / 对欧盟出口", "+" + num(nv.toUS) + "% / +" + num(nv.toEU) + "%", "同比"]
  ].map(function (t) { return '<div class="tile"><div class="tile-label">' + t[0] + '</div><div class="tile-val" style="font-size:22px">' + t[1] + '</div><div class="tile-delta">' + t[2] + "</div></div>"; }).join("");

  /* ---------- 05 美国关税（时点估算） ---------- */
  var tEl = $("#chartTariff");
  function drawTariff() {
    tEl.innerHTML = "";
    var W = Math.max(280, Math.round(tEl.clientWidth));
    var Ht = Math.round(Math.min(360, Math.max(260, W * 0.36)));
    var L = 40, R = 16, Tp = 30, B = 26;
    var x0 = WE.ms("2024-12-01"), x1 = WE.ms("2027-01-01");
    function X(t) { return L + (t - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return Tp + (30 - v) / 30 * (Ht - Tp - B); }
    var svg = S("svg", { viewBox: "0 0 " + W + " " + Ht, width: W, height: Ht, role: "img", "aria-label": "美国平均有效关税税率各时点估算" }, tEl);
    [0, 10, 20, 30].forEach(function (v) {
      S("line", { class: v === 0 ? "base" : "grid", x1: L, x2: W - R, y1: Math.round(Y(v)) + 0.5, y2: Math.round(Y(v)) + 0.5 }, svg);
      var t = S("text", { x: L - 8, y: Y(v), "text-anchor": "end", "dominant-baseline": "middle" }, svg); t.textContent = v + "%";
    });
    WE.timeTicks(x0, x1, W).forEach(function (t) { var e = S("text", { x: X(t.x), y: Ht - B + 17, "text-anchor": "middle" }, svg); e.textContent = t.label; });
    // 最高法院裁决
    var sx = X(WE.ms("2026-02-20"));
    S("line", { class: "ref", x1: sx, x2: sx, y1: Tp - 14, y2: Ht - B }, svg);
    var st = S("text", { x: sx + 6, y: Tp - 16, class: "t-ink halo", "font-size": 12 }, svg); st.textContent = "2 月 20 日 最高法院裁决";
    var pts = tf.map(function (p) { return { t: WE.ms(p.date), v: p.v, p: p }; });
    // 时点之间用虚线连接（只表示先后，不代表中间的走势）
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + X(p.t).toFixed(1) + "," + Y(p.v).toFixed(1); }).join("");
    S("path", { d: d, style: "fill:none;stroke:var(--axis);stroke-width:1.5;stroke-dasharray:3 4" }, svg);
    pts.forEach(function (p, i) {
      var cx = X(p.t), cy = Y(p.v);
      var prevNear = i > 0 && p.t - pts[i - 1].t < 5 * WE.DAY;
      var nextNear = i < pts.length - 1 && pts[i + 1].t - p.t < 5 * WE.DAY;
      var c = S("circle", { class: "bar", cx: cx, cy: cy, r: 6, style: "fill:var(--s1);stroke:var(--surface);stroke-width:2" }, svg);
      var lab = S("text", { x: nextNear ? cx - 9 : prevNear ? cx + 9 : cx, y: nextNear || prevNear ? cy + 4 : cy - 12,
        "text-anchor": nextNear ? "end" : prevNear ? "start" : "middle", class: "t-strong halo", "font-size": 12 }, svg);
      lab.textContent = num(p.v) + "%";
      var html = '<div class="tt">' + WE.fmtDate(p.t) + "</div>" + WE.trow("--s1", p.p.label, num(p.v) + "%") + (p.p.note ? '<div class="ev">' + p.p.note + "</div>" : "");
      c.addEventListener("pointermove", function (e) { WE.showTip(html, e.clientX, e.clientY); });
      c.addEventListener("pointerdown", function (e) { WE.showTip(html, e.clientX, e.clientY); });
      c.addEventListener("pointerleave", WE.hideTip);
    });
  }
  drawTariff();
  WE.register("chartTariff", drawTariff);
  $("#tblTariff").innerHTML = WE.tableHTML(["时点", "平均有效税率", "说明"],
    tf.map(function (p) { return [WE.fmtDate(WE.ms(p.date)), num(p.v) + "%", p.label + (p.note ? "；" + p.note : "")]; }));
})();

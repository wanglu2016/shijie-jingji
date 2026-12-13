/* 世界经济 · 公共脚本：工具函数、提示框、折线图、条形图、柱状图、主题与导航（无外部依赖） */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var WE = (window.WE = window.WE || {});

  function $(sel, root) { return (root || document).querySelector(sel); }
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function H(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  var MINUS = "−";
  function num(v, d) {
    if (v == null || isNaN(v)) return "—";
    d = d == null ? 1 : d;
    var s = Math.abs(v).toFixed(d);
    if (Math.abs(v) >= 1000) s = Number(s).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return (v < 0 && +Math.abs(v).toFixed(d) !== 0 ? MINUS : "") + s;
  }
  function pct(v, d) { return v == null ? "—" : num(v, d) + "%"; }
  function signed(v, d) { return v == null ? "—" : (v > 0 ? "+" : "") + num(v, d); }
  function gdp(bn) {
    if (bn == null) return "—";
    if (bn >= 1000) return (bn / 1000).toFixed(2) + " 万亿";
    if (bn >= 10) return Math.round(bn * 10).toLocaleString("zh-CN") + " 亿";
    return (bn * 10).toFixed(1) + " 亿";
  }
  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  }
  var measureCtx = document.createElement("canvas").getContext("2d");
  function textW(str, px, bold) {
    measureCtx.font = (bold ? "700 " : "") + px + "px " + getComputedStyle(document.body).fontFamily;
    return measureCtx.measureText(str).width;
  }
  function niceTicks(lo, hi, count) {
    if (lo === hi) { hi = lo + 1; }
    var span = hi - lo, step0 = span / (count || 5);
    var mag = Math.pow(10, Math.floor(Math.log10(step0)));
    var err = step0 / mag;
    var step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
    var a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
    var t = [];
    for (var v = a; v <= b + step / 2; v += step) t.push(+v.toFixed(10));
    return { lo: a, hi: b, ticks: t, step: step };
  }
  function logTicks(lo, hi) {
    var a = Math.floor(Math.log10(lo)), b = Math.ceil(Math.log10(hi));
    var t = [];
    var mult = b - a > 3 ? [1] : [1, 2, 5];
    for (var e = a; e <= b; e++) mult.forEach(function (m) { var v = m * Math.pow(10, e); if (v >= Math.pow(10, a) && v <= Math.pow(10, b)) t.push(+v.toPrecision(6)); });
    return { lo: Math.pow(10, a), hi: Math.pow(10, b), ticks: t };
  }
  function tableHTML(head, rows) {
    var h = '<div class="tw"><table><thead><tr>' + head.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>";
    rows.forEach(function (r) { h += "<tr>" + r.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; });
    return h + "</tbody></table></div>";
  }

  /* ---------- 日期 ---------- */
  var DAY = 86400000;
  function dayToMs(d) { return d * DAY; }
  function unpack(o) { // {d:[差分天数], v:[值]} → [[毫秒, 值], ...]
    var out = [], acc = 0;
    for (var i = 0; i < o.d.length; i++) { acc += o.d[i]; out.push([acc * DAY, o.v[i]]); }
    return out;
  }
  function ms(s) { var p = s.split("-"); return Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function fmtDate(t, mode) {
    var d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    if (mode === "month") return y + " 年 " + m + " 月";
    if (mode === "year") return y + " 年";
    return y + " 年 " + m + " 月 " + dd + " 日";
  }
  function timeTicks(x0, x1, W) {
    var span = (x1 - x0) / DAY / 365.25, out = [];
    var d0 = new Date(x0), y0 = d0.getUTCFullYear(), y1 = new Date(x1).getUTCFullYear();
    var narrow = W < 520;
    if (span > 4) {
      var step = span > 60 ? (narrow ? 40 : 20) : span > 30 ? (narrow ? 20 : 10) : span > 12 ? (narrow ? 10 : 5) : span > 6 ? (narrow ? 2 : 1) : 1;
      for (var y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
        var t = Date.UTC(y, 0, 1);
        if (t >= x0 && t <= x1) out.push({ x: t, label: String(y) });
      }
    } else {
      var mstep = span > 2 ? (narrow ? 12 : 6) : span > 1 ? (narrow ? 6 : 3) : (narrow ? 3 : (W < 800 ? 2 : 1));
      var dd = new Date(Date.UTC(y0, d0.getUTCMonth(), 1));
      for (var i = 0; i < 400; i++) {
        var tt = Date.UTC(dd.getUTCFullYear(), dd.getUTCMonth() + i, 1);
        if (tt > x1) break;
        var m = new Date(tt).getUTCMonth();
        if (tt < x0 || m % mstep !== 0) continue;
        out.push({ x: tt, label: m === 0 ? String(new Date(tt).getUTCFullYear()) : (m + 1) + "月" });
      }
    }
    return out;
  }

  /* ---------- 提示框 ---------- */
  var tip = null;
  var tipReshow = null; // 键盘触发的提示框在滚动时跟随，鼠标触发的则隐藏
  function ensureTip() {
    if (!tip) { tip = $("#tip"); if (!tip) { tip = H("div", { class: "tip", id: "tip", role: "tooltip" }); tip.hidden = true; document.body.appendChild(tip); } }
    return tip;
  }
  function showTip(html, cx, cy) {
    ensureTip();
    tipReshow = null;
    tip.innerHTML = html;
    tip.hidden = false;
    var r = tip.getBoundingClientRect();
    var L = cx + 14, T = cy + 14;
    if (L + r.width > innerWidth - 8) L = cx - r.width - 14;
    if (T + r.height > innerHeight - 8) T = cy - r.height - 14;
    tip.style.left = Math.max(8, L) + "px";
    tip.style.top = Math.max(8, T) + "px";
  }
  function hideTip() { ensureTip(); tip.hidden = true; tipReshow = null; }
  window.addEventListener("scroll", function () {
    if (!tip || tip.hidden) return;
    if (tipReshow) tipReshow(); else hideTip();
  }, { passive: true });
  function trow(color, name, val) {
    return '<div class="tr"><span class="sw" style="background:var(' + color + ')"></span>' + name + '<span class="v">' + val + "</span></div>";
  }

  /* ---------- 重绘登记 ---------- */
  var REG = {};
  function register(id, fn) { REG[id] = fn; }
  function redrawAll() { for (var k in REG) REG[k](); }
  var rT, lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastW) return; // 手机滚动时地址栏伸缩不重绘
    lastW = window.innerWidth;
    clearTimeout(rT);
    rT = setTimeout(redrawAll, 150);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redrawAll);

  function nearest(pts, x) { // pts 按 x 升序；返回下标
    var lo = 0, hi = pts.length - 1;
    if (hi < 0) return -1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (pts[mid][0] < x) lo = mid; else hi = mid; }
    return Math.abs(pts[lo][0] - x) <= Math.abs(pts[hi][0] - x) ? lo : hi;
  }

  /* ======================================================
     折线图
     o: { series:[{key,name,color,pts:[[x,y]],width}], x0, x1, time:bool, log:bool,
          fmt(v) 纵轴刻度, tipFmt(v), xTip(x) 提示框标题, proj, events:[{x,label,desc,p}], evOn,
          refs:[{y,label}], annots:[{key,x,text,dx,dy,anchor}], yFixed:[lo,hi], zero, height(W), aria,
          legend:bool, tol: 吻合容差 }
     ====================================================== */
  function lineChart(el, o) {
    el.innerHTML = "";
    var hidden = {};
    if (o.series.length > 1 && o.legend !== false) {
      var leg = H("div", { class: "legend-row", role: "group", "aria-label": "图例（点按可隐藏/显示）" });
      o.series.forEach(function (sr) {
        var b = H("button", { class: "key", type: "button", "aria-pressed": "true" },
          '<span class="sw" style="background:var(' + sr.color + ')"></span>' + sr.name);
        b.addEventListener("click", function () {
          if (hidden[sr.key]) { delete hidden[sr.key]; b.setAttribute("aria-pressed", "true"); }
          else {
            var shown = o.series.filter(function (s) { return !hidden[s.key]; }).length;
            if (shown <= 1) return;
            hidden[sr.key] = 1; b.setAttribute("aria-pressed", "false");
          }
          draw();
        });
        leg.appendChild(b);
      });
      el.appendChild(leg);
    }
    var plot = H("div", { class: "plot" });
    el.appendChild(plot);

    function valNear(s, x) {
      var i = nearest(s.pts, x);
      if (i < 0) return null;
      var tol = o.tol != null ? o.tol : (o.time ? 4 * DAY : 0.5);
      return Math.abs(s.pts[i][0] - x) <= tol ? s.pts[i] : null;
    }

    function draw() {
      plot.innerHTML = "";
      var W = Math.max(280, Math.round(el.clientWidth));
      var Ht = o.height ? o.height(W) : Math.round(Math.min(400, Math.max(230, W * 0.42)));
      var vis = o.series.filter(function (s) { return !hidden[s.key]; });
      var x0 = o.x0, x1 = o.x1;
      var lo = Infinity, hi = -Infinity;
      vis.forEach(function (s) {
        s.pts.forEach(function (p) {
          if (p[0] < x0 || p[0] > x1 || p[1] == null) return;
          if (p[1] < lo) lo = p[1];
          if (p[1] > hi) hi = p[1];
        });
      });
      if (lo === Infinity) { lo = 0; hi = 1; }
      if (o.zero && !o.log) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
      (o.refs || []).forEach(function (r) { lo = Math.min(lo, r.y); hi = Math.max(hi, r.y); });
      var nt;
      if (o.yFixed) nt = niceTicks(o.yFixed[0], o.yFixed[1], 5);
      else if (o.log) nt = logTicks(Math.max(lo, 1e-9), hi);
      else {
        var pad = o.zero ? 0 : (hi - lo) * 0.06;
        nt = niceTicks(lo - pad, hi + pad, Ht < 260 ? 4 : 5);
      }
      lo = nt.lo; hi = nt.hi;

      var small = W < 560;
      var evs = (o.events || []).filter(function (e) { return e.x >= x0 && e.x <= x1; });
      var evRows = evs.length ? (small ? 1 : 2) : 0;
      var tickLab = nt.ticks.map(function (t) { return o.fmt(t); });
      var L = Math.ceil(Math.max.apply(null, tickLab.map(function (t) { return textW(t, 12); }))) + 12;
      var R = o.rightPad || 14, T = 12 + evRows * 18, B = 26;
      function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
      var llo = Math.log10(lo), lhi = Math.log10(hi);
      function Y(v) {
        if (o.log) return T + (lhi - Math.log10(Math.max(v, 1e-9))) / (lhi - llo) * (Ht - T - B);
        return T + (hi - v) / (hi - lo) * (Ht - T - B);
      }

      var svg = S("svg", { viewBox: "0 0 " + W + " " + Ht, width: W, height: Ht, role: "img", "aria-label": o.aria || "" }, plot);

      if (o.proj != null && o.proj <= x1) {
        var px = X(Math.max(x0, o.time ? o.proj : o.proj - 0.5));
        S("rect", { class: "proj", x: px, y: T, width: W - R - px, height: Ht - T - B }, svg);
        var pl = S("text", { x: W - R - 6, y: Ht - B - 8, "text-anchor": "end", "font-size": 11.5, class: "halo" }, svg);
        pl.textContent = o.projLabel || "IMF 预测";
      }
      nt.ticks.forEach(function (t, i) {
        var yy = Math.round(Y(t)) + 0.5;
        S("line", { class: (t === 0 || (i === 0 && lo >= 0 && !o.log)) ? "base" : "grid", x1: L, x2: W - R, y1: yy, y2: yy }, svg);
        var tx = S("text", { x: L - 8, y: Y(t), "text-anchor": "end", "dominant-baseline": "middle" }, svg);
        tx.textContent = tickLab[i];
      });
      var xt;
      if (o.time) xt = timeTicks(x0, x1, W);
      else {
        var span = x1 - x0, step = span > 40 ? (W < 520 ? 10 : 5) : span > 20 ? 5 : (W < 420 ? 4 : 2);
        if (o.xStep) step = o.xStep(W);
        xt = [];
        for (var yr = Math.ceil(x0 / step) * step; yr <= x1; yr += step) xt.push({ x: yr, label: String(yr) });
      }
      xt.forEach(function (t) {
        var e = S("text", { x: X(t.x), y: Ht - B + 17, "text-anchor": "middle" }, svg);
        e.textContent = t.label;
      });
      (o.refs || []).forEach(function (r) {
        S("line", { class: "ref", x1: L, x2: W - R, y1: Y(r.y), y2: Y(r.y) }, svg);
        var t = S("text", { x: r.anchor === "start" ? L + 6 : W - R, y: Y(r.y) - 6, "text-anchor": r.anchor === "start" ? "start" : "end", class: "t-ink halo", "font-size": 12 }, svg);
        t.textContent = r.label;
      });
      vis.forEach(function (s) {
        var d = "", pen = false;
        s.pts.forEach(function (p) {
          if (p[0] < x0 || p[0] > x1 || p[1] == null) { pen = false; return; }
          d += (pen ? "L" : "M") + X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1);
          pen = true;
        });
        S("path", { class: "line", d: d, style: "stroke:var(" + s.color + ")" + (s.width ? ";stroke-width:" + s.width : "") }, svg);
      });
      if (evs.length) {
        var on = vis.filter(function (s) { return s.key === o.evOn; })[0] || vis[0];
        var placed = [[], []];
        evs.slice().sort(function (a, b) { return (a.p || 9) - (b.p || 9); }).forEach(function (e) {
          var pt = valNear(on, e.x) || on.pts[nearest(on.pts, e.x)];
          if (!pt || pt[1] == null) return;
          var ex = X(pt[0]), ey = Y(pt[1]);
          var w = textW(e.label, 11.5) + 10;
          var shift = (ex - w / 2 < L - 4) ? (L - 4) - (ex - w / 2) : (ex + w / 2 > W - 2) ? (W - 2) - (ex + w / 2) : 0;
          var l = ex - w / 2 + shift, rgt = ex + w / 2 + shift;
          var row = -1;
          for (var r = 0; r < evRows && row < 0; r++) {
            if (placed[r].every(function (iv) { return rgt < iv[0] || l > iv[1]; })) row = r;
          }
          if (row >= 0) {
            placed[row].push([l, rgt]);
            var ly = 12 + row * 18;
            S("line", { class: "ev-line", x1: ex, x2: ex, y1: ly + 5, y2: ey - 6 }, svg);
            var lt = S("text", { x: ex + shift, y: ly, "text-anchor": "middle", class: "t-ink", "font-size": 11.5 }, svg);
            lt.textContent = e.label;
          }
          S("circle", { class: "ev-dot", cx: ex, cy: ey, r: 4.5 }, svg);
        });
      }
      (o.annots || []).forEach(function (a) {
        var s = o.series.filter(function (x) { return x.key === a.key; })[0];
        if (!s || hidden[a.key]) return;
        var pt = valNear(s, a.x);
        if (!pt || pt[1] == null) return;
        S("circle", { cx: X(pt[0]), cy: Y(pt[1]), r: 4.5, style: "fill:var(" + s.color + ");stroke:var(--card);stroke-width:2" }, svg);
        var t = S("text", { x: X(pt[0]) + (a.dx || 0), y: Y(pt[1]) + (a.dy || -12), "text-anchor": a.anchor || "middle", class: "t-strong halo", "font-size": 12 }, svg);
        t.textContent = a.text;
      });

      var g = S("g", { "pointer-events": "none", style: "display:none" }, svg);
      var cl = S("line", { class: "cross", y1: T, y2: Ht - B }, g);
      var dots = vis.map(function (s) { return S("circle", { r: 4.5, style: "fill:var(" + s.color + ");stroke:var(--card);stroke-width:2" }, g); });
      var ov = S("rect", { class: "overlay", x: L, y: T, width: W - L - R, height: Ht - T - B, tabindex: 0, role: "button",
        "aria-label": (o.aria || "") + "。用左右方向键逐点查看数值" }, svg);
      var base = vis[0];
      var curI = null;
      function show(i, cx, cy) {
        var lo_i = 0, hi_i = base.pts.length - 1;
        while (lo_i < hi_i && base.pts[lo_i][0] < x0) lo_i++;
        while (hi_i > lo_i && base.pts[hi_i][0] > x1) hi_i--;
        i = Math.max(lo_i, Math.min(hi_i, i));
        curI = i;
        var x = base.pts[i][0];
        g.style.display = "";
        cl.setAttribute("x1", X(x)); cl.setAttribute("x2", X(x));
        var head = o.xTip ? o.xTip(x) : (o.time ? fmtDate(x) : x + " 年" + (o.proj != null && x >= o.proj ? "（预测）" : ""));
        var html = '<div class="tt">' + head + "</div>";
        vis.forEach(function (s, k) {
          var pt = valNear(s, x);
          if (!pt || pt[1] == null) { dots[k].style.display = "none"; }
          else { dots[k].style.display = ""; dots[k].setAttribute("cx", X(pt[0])); dots[k].setAttribute("cy", Y(pt[1])); }
          html += trow(s.color, s.name, !pt || pt[1] == null ? "—" : (o.tipFmt || o.fmt)(pt[1]));
        });
        var tolE = o.time ? 3 * DAY : 0.5;
        var ev = (o.events || []).filter(function (e) { return Math.abs(e.x - x) <= tolE; })[0];
        if (ev) html += '<div class="ev">' + ev.desc + "</div>";
        var kbd = cx == null;
        if (kbd) {
          var r = svg.getBoundingClientRect();
          cx = r.left + X(x) * (r.width / W); cy = r.top + T * (r.height / Ht) + 20;
        }
        showTip(html, cx, cy);
        tipReshow = kbd ? function () { show(curI); } : null;
      }
      function fromEvent(e) {
        var r = svg.getBoundingClientRect();
        var px = (e.clientX - r.left) * (W / r.width);
        return nearest(base.pts, x0 + (px - L) / (W - L - R) * (x1 - x0));
      }
      ov.addEventListener("pointermove", function (e) { show(fromEvent(e), e.clientX, e.clientY); });
      ov.addEventListener("pointerdown", function (e) { show(fromEvent(e), e.clientX, e.clientY); });
      ov.addEventListener("pointerleave", function () { g.style.display = "none"; hideTip(); });
      ov.addEventListener("focus", function () { show(curI == null ? nearest(base.pts, o.proj != null ? Math.min(x1, o.proj) : x1) : curI); });
      ov.addEventListener("blur", function () { g.style.display = "none"; hideTip(); });
      ov.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          var stepN = o.time ? Math.max(1, Math.round(base.pts.length / 120)) : 1;
          show((curI == null ? base.pts.length - 1 : curI) + (e.key === "ArrowLeft" ? -stepN : stepN));
        } else if (e.key === "Escape") { g.style.display = "none"; hideTip(); }
      });
    }
    draw();
    register(el.id, draw);
    return { redraw: draw };
  }

  /* ======================================================
     横向条形图
     o: { rows:[{label, v:[...], strong}], series:[{name,color}], fmt(v), unit, ref:{v,label}, sign:bool }
     ====================================================== */
  function hbarPath(x0, x1, y, h, r) {
    var w = Math.abs(x1 - x0);
    if (w < 0.5) return "";
    r = Math.min(r, w, h / 2);
    if (x1 >= x0) return "M" + x0 + "," + y + "H" + (x1 - r) + "Q" + x1 + "," + y + " " + x1 + "," + (y + r) + "V" + (y + h - r) + "Q" + x1 + "," + (y + h) + " " + (x1 - r) + "," + (y + h) + "H" + x0 + "Z";
    return "M" + x0 + "," + y + "H" + (x1 + r) + "Q" + x1 + "," + y + " " + x1 + "," + (y + r) + "V" + (y + h - r) + "Q" + x1 + "," + (y + h) + " " + (x1 + r) + "," + (y + h) + "H" + x0 + "Z";
  }
  function vbarPath(x, w, y0, y1, r) {
    var h = Math.abs(y1 - y0);
    if (h < 0.5) return "";
    r = Math.min(r, h, w / 2);
    if (y1 <= y0) return "M" + x + "," + y0 + "V" + (y1 + r) + "Q" + x + "," + y1 + " " + (x + r) + "," + y1 + "H" + (x + w - r) + "Q" + (x + w) + "," + y1 + " " + (x + w) + "," + (y1 + r) + "V" + y0 + "Z";
    return "M" + x + "," + y0 + "V" + (y1 - r) + "Q" + x + "," + y1 + " " + (x + r) + "," + y1 + "H" + (x + w - r) + "Q" + (x + w) + "," + y1 + " " + (x + w) + "," + (y1 - r) + "V" + y0 + "Z";
  }
  function legendHTML(series) {
    return series.map(function (s) { return '<span class="key"><span class="sw box" style="background:var(' + s.color + ')"></span>' + s.name + "</span>"; }).join("");
  }

  function barChart(el, o) {
    el.innerHTML = "";
    if (o.series.length > 1) el.appendChild(H("div", { class: "legend-row" }, legendHTML(o.series)));
    var plot = H("div", { class: "plot" });
    el.appendChild(plot);
    function draw() {
      plot.innerHTML = "";
      var W = Math.max(280, Math.round(el.clientWidth));
      var n = o.series.length;
      var bh = n > 1 ? 11 : 16, gap = 2;
      var groupH = n * bh + (n - 1) * gap;
      var rowH = groupH + (n > 1 ? 14 : 12);
      var labW = Math.min(W * 0.42, Math.max.apply(null, o.rows.map(function (r) { return textW(r.label, 13, r.strong); })) + 14);
      var T = o.ref ? 24 : 6, B = 4;
      var Ht = T + o.rows.length * rowH + B;
      var lo = 0, hi = 0;
      o.rows.forEach(function (r) { r.v.forEach(function (v) { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }); });
      if (o.ref) { lo = Math.min(lo, o.ref.v); hi = Math.max(hi, o.ref.v); }
      var labPad = o.labPad || 46;
      var a = labW + (lo < 0 ? labPad : 2), b = W - (hi > 0 ? labPad : 8);
      function X(v) { return a + (v - lo) / (hi - lo || 1) * (b - a); }
      var svg = S("svg", { viewBox: "0 0 " + W + " " + Ht, width: W, height: Ht, role: "img", "aria-label": o.aria || "" }, plot);
      if (o.ref) {
        var rx = X(o.ref.v);
        S("line", { class: "ref", x1: rx, x2: rx, y1: T - 6, y2: Ht - B }, svg);
        var rt = S("text", { x: rx, y: T - 11, "text-anchor": "middle", class: "t-ink halo", "font-size": 12 }, svg);
        rt.textContent = o.ref.label;
      }
      o.rows.forEach(function (row, i) {
        var y0 = T + i * rowH + (rowH - groupH) / 2;
        var lt = S("text", { x: labW - 12, y: y0 + groupH / 2, "text-anchor": "end", "dominant-baseline": "middle", class: row.strong ? "t-strong" : "t-ink", "font-size": 13 }, svg);
        lt.textContent = row.label;
        row.v.forEach(function (v, j) {
          if (v == null) return;
          var y = y0 + j * (bh + gap);
          var color = row.color || (o.sign ? (v < 0 ? "--neg" : "--pos") : o.series[j].color);
          var p = S("path", { class: "bar", d: hbarPath(X(0), X(v), y, bh, 4), style: "fill:var(" + color + ")" }, svg);
          var vt = S("text", { x: v >= 0 ? X(v) + 6 : X(v) - 6, y: y + bh / 2, "text-anchor": v >= 0 ? "start" : "end", "dominant-baseline": "middle", class: "t-ink halo", "font-size": 12 }, svg);
          vt.textContent = o.fmt(v);
          var html = '<div class="tt">' + row.label + "</div>" + trow(color, o.series[j].name, o.fmt(v) + (o.unit || "")) + (row.tip ? '<div class="ev">' + row.tip + "</div>" : "");
          p.addEventListener("pointermove", function (e) { showTip(html, e.clientX, e.clientY); });
          p.addEventListener("pointerdown", function (e) { showTip(html, e.clientX, e.clientY); });
          p.addEventListener("pointerleave", hideTip);
        });
      });
      S("line", { class: "base", x1: Math.round(X(0)) + 0.5, x2: Math.round(X(0)) + 0.5, y1: T - 4, y2: Ht - B }, svg);
    }
    draw();
    register(el.id, draw);
  }

  /* ======================================================
     竖向柱状图（类别在横轴）
     o: { cats:[...], series:[{name,color,v:[...]}], fmt(v), unit, sign, ref:{v,label}, height(W), aria, hl:[下标] }
     ====================================================== */
  function colChart(el, o) {
    el.innerHTML = "";
    if (o.series.length > 1) el.appendChild(H("div", { class: "legend-row" }, legendHTML(o.series)));
    var plot = H("div", { class: "plot" });
    el.appendChild(plot);
    function draw() {
      plot.innerHTML = "";
      var W = Math.max(280, Math.round(el.clientWidth));
      var Ht = o.height ? o.height(W) : 260;
      var lo = 0, hi = 0;
      o.series.forEach(function (s) { s.v.forEach(function (v) { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }); });
      if (o.ref) { lo = Math.min(lo, o.ref.v); hi = Math.max(hi, o.ref.v); }
      var nt = niceTicks(lo, hi * 1.08, 4);
      var tickLab = nt.ticks.map(function (t) { return (o.tickFmt || o.fmt)(t); });
      var L = Math.ceil(Math.max.apply(null, tickLab.map(function (t) { return textW(t, 12); }))) + 12;
      var R = 8, T = 18, B = o.catRows === 2 ? 40 : 26;
      var svg = S("svg", { viewBox: "0 0 " + W + " " + Ht, width: W, height: Ht, role: "img", "aria-label": o.aria || "" }, plot);
      function Y(v) { return T + (nt.hi - v) / (nt.hi - nt.lo) * (Ht - T - B); }
      nt.ticks.forEach(function (t, i) {
        var yy = Math.round(Y(t)) + 0.5;
        S("line", { class: t === 0 ? "base" : "grid", x1: L, x2: W - R, y1: yy, y2: yy }, svg);
        var tx = S("text", { x: L - 8, y: Y(t), "text-anchor": "end", "dominant-baseline": "middle" }, svg);
        tx.textContent = tickLab[i];
      });
      var n = o.cats.length, m = o.series.length;
      var band = (W - L - R) / n;
      var bw = Math.min(o.maxBar || 40, (band - 10) / m - (m > 1 ? 2 : 0));
      var showVals = o.showVals !== false && bw >= 14;
      o.cats.forEach(function (c, i) {
        var cx = L + band * i + band / 2;
        var lines = String(c).split("\n");
        lines.forEach(function (ln, k) {
          var t = S("text", { x: cx, y: Ht - B + 17 + k * 14, "text-anchor": "middle", class: (o.hl && o.hl.indexOf(i) >= 0) ? "t-strong" : null }, svg);
          t.textContent = ln;
        });
        o.series.forEach(function (s, j) {
          var v = s.v[i];
          if (v == null) return;
          var x = cx - (m * bw + (m - 1) * 2) / 2 + j * (bw + 2);
          var color = (s.colors && s.colors[i]) || (o.sign ? (v < 0 ? "--neg" : "--pos") : s.color);
          var p = S("path", { class: "bar", d: vbarPath(x, bw, Y(0), Y(v), 4), style: "fill:var(" + color + ")" }, svg);
          if (showVals) {
            var vt = S("text", { x: x + bw / 2, y: v >= 0 ? Y(v) - 6 : Y(v) + 14, "text-anchor": "middle", class: "t-ink halo", "font-size": 11.5 }, svg);
            vt.textContent = o.fmt(v);
          }
          var html = '<div class="tt">' + String(c).replace("\n", " ") + "</div>" + trow(color, s.name, o.fmt(v) + (o.unit || ""));
          p.addEventListener("pointermove", function (e) { showTip(html, e.clientX, e.clientY); });
          p.addEventListener("pointerdown", function (e) { showTip(html, e.clientX, e.clientY); });
          p.addEventListener("pointerleave", hideTip);
        });
      });
      if (o.ref) {
        S("line", { class: "ref", x1: L, x2: W - R, y1: Y(o.ref.v), y2: Y(o.ref.v) }, svg);
        var rt = S("text", { x: W - R, y: Y(o.ref.v) - 6, "text-anchor": "end", class: "t-ink halo", "font-size": 12 }, svg);
        rt.textContent = o.ref.label;
      }
    }
    draw();
    register(el.id, draw);
  }

  /* ---------- 分段按钮 ---------- */
  function segControl(id, onChange) {
    var box = document.getElementById(id);
    if (!box) return;
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      box.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      onChange(b.getAttribute("data-v"));
    });
  }

  /* ---------- 主题 ---------- */
  var themeHooks = [];
  function onTheme(fn) { themeHooks.push(fn); }
  document.addEventListener("DOMContentLoaded", function () {
    var btn = $("#themeBtn");
    if (btn) btn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("we-theme", next); } catch (e) {}
      themeHooks.forEach(function (f) { f(); });
    });
    if (window.matchMedia) {
      var mq = matchMedia("(prefers-color-scheme: dark)");
      var onMq = function () { if (!document.documentElement.getAttribute("data-theme")) themeHooks.forEach(function (f) { f(); }); };
      if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
    }
    // 本页目录高亮
    var toc = document.querySelector(".toc");
    if (toc && "IntersectionObserver" in window) {
      var links = {};
      toc.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          for (var k in links) links[k].classList.toggle("on", k === en.target.id);
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }
  });

  WE.$ = $; WE.S = S; WE.H = H; WE.num = num; WE.pct = pct; WE.signed = signed; WE.gdp = gdp;
  WE.isDark = isDark; WE.textW = textW; WE.niceTicks = niceTicks; WE.tableHTML = tableHTML;
  WE.unpack = unpack; WE.ms = ms; WE.fmtDate = fmtDate; WE.DAY = DAY; WE.dayToMs = dayToMs;
  WE.showTip = showTip; WE.hideTip = hideTip; WE.trow = trow; WE.register = register; WE.redrawAll = redrawAll;
  WE.lineChart = lineChart; WE.barChart = barChart; WE.colChart = colChart; WE.segControl = segControl;
  WE.hbarPath = hbarPath; WE.vbarPath = vbarPath; WE.nearest = nearest; WE.onTheme = onTheme; WE.timeTicks = timeTicks;
})();

#!/usr/bin/env python3
"""生成汇率、石油、黄金、贸易页面的数据文件，以及首页“市场速览”。

用法（在仓库根目录）：
    python3 tools/build_markets.py /path/to/datasets

/path/to/datasets 下应有这几个公开数据仓库的本地副本（都来自 github.com/datasets）：
    exchange-rates   美联储 H.10 汇率（经 FRED）
    oil-prices       美国能源信息署（EIA）布伦特、WTI 现货价格
    gold-prices      世界银行 Pink Sheet 金价（1960 年起），更早来自 Timothy Green
    bond-yields-us-10y  美国 10 年期国债收益率（月度）
取得方式：
    for r in exchange-rates oil-prices gold-prices bond-yields-us-10y; do
      git clone --depth 1 https://github.com/datasets/$r /path/to/datasets/$r
    done

另外读取 tools/raw/BCA.txt（IMF 经常账户）和 tools/raw/trade_wto.json（WTO 等手工整理的数据）。

输出：
    assets/data/fx.js       window.WE_FX
    assets/data/oil.js      window.WE_OIL
    assets/data/gold.js     window.WE_GOLD
    assets/data/trade.js    window.WE_TRADE
    assets/data/snapshot.js window.WE_SNAP（首页“市场速览”）
"""
import csv
import datetime as dt
import json
import os
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "..", "ds")
OUT = os.path.join(ROOT, "assets", "data")
EPOCH = dt.date(1970, 1, 1)

# 货币：数据集里的名称 → (代码, 中文名, 小数位)
CCY = {
    "China": ("CNY", "人民币", 4),
    "Euro": ("EUR", "欧元", 4),
    "Japan": ("JPY", "日元", 2),
    "United Kingdom": ("GBP", "英镑", 4),
    "Hong Kong": ("HKD", "港元", 4),
    "South Korea": ("KRW", "韩元", 1),
    "Taiwan": ("TWD", "新台币", 3),
    "Singapore": ("SGD", "新加坡元", 4),
    "India": ("INR", "印度卢比", 2),
    "Australia": ("AUD", "澳元", 4),
    "Canada": ("CAD", "加元", 4),
    "Switzerland": ("CHF", "瑞士法郎", 4),
    "Thailand": ("THB", "泰铢", 3),
    "Malaysia": ("MYR", "林吉特", 4),
    "New Zealand": ("NZD", "新西兰元", 4),
    "Sweden": ("SEK", "瑞典克朗", 4),
    "Norway": ("NOK", "挪威克朗", 4),
    "Denmark": ("DKK", "丹麦克朗", 4),
    "Mexico": ("MXN", "墨西哥比索", 4),
    "Brazil": ("BRL", "巴西雷亚尔", 4),
    "South Africa": ("ZAR", "南非兰特", 4),
}


def day(s):
    y, m, d = s[:10].split("-")
    return (dt.date(int(y), int(m), int(d)) - EPOCH).days


def ymd(n):
    return (EPOCH + dt.timedelta(days=n)).isoformat()


def sig(v, n=5):
    """保留 n 位有效数字。"""
    return None if v is None else float(f"{v:.{n}g}")


def pack(days, vals, nd=None, n=5):
    """日期做差分编码，数值保留 n 位有效数字（nd 给出时按小数位取整），减小文件体积。"""
    out_d, prev = [], 0
    for d in days:
        out_d.append(d - prev)
        prev = d
    if nd is None:
        vv = [sig(v, n) for v in vals]
    else:
        vv = [None if v is None else round(v, nd) for v in vals]
    return {"d": out_d, "v": vv}


def read_csv(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f))


def write_js(name, var, obj, note):
    js = f"/* 自动生成：python3 tools/build_markets.py —— {note} */\nwindow.{var} = " + \
        json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + ";\n"
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(js)
    print(f"wrote {name}: {len(js) // 1024} KB")


# ---------------------------------------------------------------- 汇率
def build_fx():
    daily = defaultdict(dict)
    for r in read_csv(os.path.join(SRC, "exchange-rates/data/daily.csv")):
        if r["Exchange rate"] and r["Country"] in CCY:
            daily[r["Country"]][day(r["Date"])] = float(r["Exchange rate"])
    monthly = defaultdict(dict)
    for r in read_csv(os.path.join(SRC, "exchange-rates/data/monthly.csv")):
        if r["Exchange rate"] and r["Country"] in CCY:
            monthly[r["Country"]][day(r["Date"])] = float(r["Exchange rate"])

    cut_week = day("2016-01-01")
    cut_day = day("2025-01-01")
    series = {}
    latest_day = 0
    for name, (code, zh, nd) in CCY.items():
        dd = daily[name]
        days, vals = [], []
        # 2016 年前：月均值
        for d in sorted(monthly[name]):
            if d < cut_week:
                days.append(d); vals.append(monthly[name][d])
        # 2016—2024：每周最后一个交易日
        wk = {}
        for d in sorted(dd):
            if cut_week <= d < cut_day:
                iso = (EPOCH + dt.timedelta(days=d)).isocalendar()
                wk[(iso[0], iso[1])] = d
        for k in sorted(wk):
            days.append(wk[k]); vals.append(dd[wk[k]])
        # 2025 年起：每日
        for d in sorted(dd):
            if d >= cut_day:
                days.append(d); vals.append(dd[d])
        series[code] = {"n": zh, "nd": nd, **pack(days, vals, n=5)}
        latest_day = max(latest_day, max(dd))

    # 2026 年统计（以 2025 年最后一个交易日为基期）
    base_day = max(d for d in daily["China"] if d <= day("2025-12-31"))
    stats = {}
    for name, (code, zh, nd) in CCY.items():
        dd = daily[name]
        last = max(dd)
        b = max(d for d in dd if d <= base_day)
        y26 = {d: v for d, v in dd.items() if d >= day("2026-01-01")}
        hi_d = max(y26, key=y26.get)
        lo_d = min(y26, key=y26.get)
        stats[code] = {
            "base": dd[b], "last": dd[last], "lastDate": ymd(last),
            # 货币对美元的升贬值（正数 = 升值）
            "ytd": round((dd[b] / dd[last] - 1) * 100, 2),
            "hi": dd[hi_d], "hiDate": ymd(hi_d), "lo": dd[lo_d], "loDate": ymd(lo_d),
        }

    # 美元指数：按 ICE 美元指数（DXY）的公开公式，用美联储数据复算
    need = ["Euro", "Japan", "United Kingdom", "Canada", "Sweden", "Switzerland"]
    common = sorted(set.intersection(*[set(daily[n]) for n in need]))
    dx_days, dx_vals = [], []
    wk = {}
    for d in common:
        iso = (EPOCH + dt.timedelta(days=d)).isocalendar()
        if d < cut_day:
            wk[(iso[0], iso[1])] = d
    pick = sorted(wk.values()) + [d for d in common if d >= cut_day]
    for d in pick:
        e = 1 / daily["Euro"][d]; j = daily["Japan"][d]; g = 1 / daily["United Kingdom"][d]
        c = daily["Canada"][d]; s = daily["Sweden"][d]; ch = daily["Switzerland"][d]
        v = 50.14348112 * e ** -0.576 * j ** 0.136 * g ** -0.119 * c ** 0.091 * s ** 0.042 * ch ** 0.036
        dx_days.append(d); dx_vals.append(v)
    dxy = pack(dx_days, dx_vals, 2)
    dxy_base = [v for d, v in zip(dx_days, dx_vals) if d <= base_day][-1]
    dxy_stats = {"base": round(dxy_base, 2), "last": round(dx_vals[-1], 2), "lastDate": ymd(dx_days[-1]),
                 "ytd": round((dx_vals[-1] / dxy_base - 1) * 100, 2)}
    y26 = [(d, v) for d, v in zip(dx_days, dx_vals) if d >= day("2026-01-01")]
    lo = min(y26, key=lambda x: x[1]); hi = max(y26, key=lambda x: x[1])
    dxy_stats.update({"lo": round(lo[1], 2), "loDate": ymd(lo[0]), "hi": round(hi[1], 2), "hiDate": ymd(hi[0])})

    obj = {"meta": {"source": "美联储 H.10（经 FRED，datasets/exchange-rates）", "lastDate": ymd(latest_day),
                    "baseDate": ymd(base_day), "unit": "每 1 美元可兑换的本币数量"},
           "series": series, "stats": stats, "dxy": dxy, "dxyStats": dxy_stats}
    write_js("fx.js", "WE_FX", obj, "汇率：美联储 H.10（经 FRED）；美元指数为按 DXY 公式复算的近似值")
    return obj


# ---------------------------------------------------------------- 石油
def build_oil():
    def load(fn):
        rows = read_csv(os.path.join(SRC, "oil-prices/data", fn))
        return [(day(r["Date"]), float(r["Price"])) for r in rows if r["Price"]]

    cut = day("2025-01-01")
    out = {}
    for key, wfile, dfile in [("brent", "brent-weekly.csv", "brent-daily.csv"), ("wti", "wti-weekly.csv", "wti-daily.csv")]:
        w = [x for x in load(wfile) if x[0] < cut]
        d = [x for x in load(dfile) if x[0] >= cut]
        pts = w + d
        out[key] = pack([p[0] for p in pts], [p[1] for p in pts], 2)
        dly = load(dfile)
        # 年均价（按日数据计算）
        yr = defaultdict(list)
        for dd, v in dly:
            yr[int(ymd(dd)[:4])].append(v)
        out[key + "Year"] = {y: round(sum(v) / len(v), 2) for y, v in sorted(yr.items()) if len(v) > 150 or y == 2026}
        y26 = [(dd, v) for dd, v in dly if ymd(dd) >= "2026-01-01"]
        hi = max(y26, key=lambda x: x[1]); lo = min(y26, key=lambda x: x[1])
        allhi = max(dly, key=lambda x: x[1]); alllo = min(dly, key=lambda x: x[1])
        out[key + "Stats"] = {
            "last": dly[-1][1], "lastDate": ymd(dly[-1][0]),
            "avg26": round(sum(v for _, v in y26) / len(y26), 2),
            "hi26": hi[1], "hi26Date": ymd(hi[0]), "lo26": lo[1], "lo26Date": ymd(lo[0]),
            "allHi": allhi[1], "allHiDate": ymd(allhi[0]), "allLo": alllo[1], "allLoDate": ymd(alllo[0]),
        }
    # 2026 年布伦特—WTI 价差（两者都有报价的日子）
    b = dict(load("brent-daily.csv")); w = dict(load("wti-daily.csv"))
    sd = sorted(d for d in b if d in w and ymd(d) >= "2025-01-01")
    out["spread"] = pack(sd, [b[d] - w[d] for d in sd], 2)
    out["meta"] = {"source": "美国能源信息署（EIA）现货价格（datasets/oil-prices）", "unit": "美元/桶",
                   "note": "2025 年以前为周均价，2025 年起为每日价格"}
    write_js("oil.js", "WE_OIL", out, "油价：EIA 布伦特、WTI 现货（FOB）")
    return out


# ---------------------------------------------------------------- 黄金
def build_gold(fx):
    rows = read_csv(os.path.join(SRC, "gold-prices/data/monthly.csv"))
    g = [(r["Date"], float(r["Price"])) for r in rows if r["Price"]]
    gd = [day(d + "-01") for d, _ in g]
    gold = pack(gd, [v for _, v in g], 1)

    # 人民币/克：金价（美元/盎司）× 人民币汇率（月均）÷ 31.1035
    cny = {}
    for r in read_csv(os.path.join(SRC, "exchange-rates/data/monthly.csv")):
        if r["Country"] == "China" and r["Exchange rate"]:
            cny[r["Date"][:7]] = float(r["Exchange rate"])
    rmb_d, rmb_v = [], []
    for d, v in g:
        if d in cny:
            rmb_d.append(day(d + "-01")); rmb_v.append(v * cny[d] / 31.1034768)

    # 美国 10 年期国债收益率（月度）
    y10 = [(r["Date"], float(r["Rate"])) for r in read_csv(os.path.join(SRC, "bond-yields-us-10y/data/monthly.csv")) if r["Rate"]]

    # 金油比：每盎司黄金能换几桶布伦特原油（月均）
    brent_m = {r["Date"][:7]: float(r["Price"]) for r in read_csv(os.path.join(SRC, "oil-prices/data/brent-monthly.csv")) if r["Price"]}
    ratio_d, ratio_v = [], []
    for d, v in g:
        if d in brent_m:
            ratio_d.append(day(d + "-01")); ratio_v.append(v / brent_m[d])

    # 年均价
    yr = defaultdict(list)
    for d, v in g:
        yr[int(d[:4])].append(v)
    annual = {y: round(sum(v) / len(v), 1) for y, v in yr.items()}

    last_d, last_v = g[-1]
    peak = max(g, key=lambda x: x[1])
    obj = {
        "meta": {"source": "世界银行 Pink Sheet（1960 年起）；1833—1959 年为 Timothy Green 整理的历史金价（datasets/gold-prices）",
                 "unit": "美元/金衡盎司，月均价", "lastMonth": last_d},
        "gold": gold, "rmb": pack(rmb_d, rmb_v, 1),
        "y10": pack([day(d) for d, _ in y10], [v for _, v in y10], 2),
        "ratio": pack(ratio_d, ratio_v, 2),
        "annual": annual,
        "stats": {"last": last_v, "lastMonth": last_d, "peakMonthly": peak[1], "peakMonth": peak[0],
                  "rmbLast": round(rmb_v[-1], 1), "cnyLast": cny.get(last_d)},
    }
    write_js("gold.js", "WE_GOLD", obj, "金价：世界银行 Pink Sheet 月均价等")
    return obj


# ---------------------------------------------------------------- 贸易
def build_trade():
    bca = {}
    with open(os.path.join(ROOT, "tools/raw/BCA.txt"), encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            k, v = line.split(":", 1)
            bca[k] = [None if x == "n/a" else float(x) for x in v.split(",")]
    with open(os.path.join(ROOT, "tools/raw/trade_wto.json"), encoding="utf-8") as f:
        wto = json.load(f)
    obj = {"bca": bca, **wto}
    write_js("trade.js", "WE_TRADE", obj, "贸易：WTO、IMF、中国海关、耶鲁预算实验室等，来源见 tools/raw/trade_wto.json")
    return obj


def main():
    fx = build_fx()
    oil = build_oil()
    gold = build_gold(fx)
    trade = build_trade()
    snap = {
        "fx": {"cny": fx["stats"]["CNY"], "dxy": fx["dxyStats"], "lastDate": fx["meta"]["lastDate"]},
        "oil": oil["brentStats"],
        "gold": gold["stats"],
        "trade": {"cnSurplus": trade["china"]["surplus2026ytd"], "cnSurplusLabel": trade["china"]["surplus2026label"]},
    }
    write_js("snapshot.js", "WE_SNAP", snap, "首页市场速览")


if __name__ == "__main__":
    main()

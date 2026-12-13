#!/usr/bin/env python3
"""把 tools/raw/ 里的 IMF 数据整理成 assets/data/data.js（挂在 window.WE_DATA 上）。

用法（在仓库根目录运行）：
    python3 tools/build_data.py

输入：tools/raw/*.txt（来自 IMF DataMapper API，2026年10月《世界经济展望》数据库）
输出：assets/data/data.js
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "tools", "raw")
OUT = os.path.join(ROOT, "assets", "data", "data.js")

YEARS = [2024, 2025, 2026, 2027]

# 中文名称（经济体）。以 i18n-iso-countries 的中文名为底，按大陆常用简称校订。
NAMES = {
    "SDN": "苏丹", "AFG": "阿富汗", "ALB": "阿尔巴尼亚", "DZA": "阿尔及利亚", "AND": "安道尔",
    "AGO": "安哥拉", "ATG": "安提瓜和巴布达", "ARG": "阿根廷", "ARM": "亚美尼亚", "ABW": "阿鲁巴",
    "AUS": "澳大利亚", "AUT": "奥地利", "AZE": "阿塞拜疆", "BHR": "巴林", "BGD": "孟加拉国",
    "BRB": "巴巴多斯", "BLR": "白俄罗斯", "BEL": "比利时", "BLZ": "伯利兹", "BEN": "贝宁",
    "BTN": "不丹", "BOL": "玻利维亚", "BIH": "波黑", "BWA": "博茨瓦纳", "BRA": "巴西",
    "BRN": "文莱", "BGR": "保加利亚", "BFA": "布基纳法索", "BDI": "布隆迪", "CPV": "佛得角",
    "KHM": "柬埔寨", "CMR": "喀麦隆", "CAN": "加拿大", "CAF": "中非共和国", "TCD": "乍得",
    "CHL": "智利", "CHN": "中国", "COL": "哥伦比亚", "COM": "科摩罗", "COD": "刚果（金）",
    "CRI": "哥斯达黎加", "CIV": "科特迪瓦", "HRV": "克罗地亚", "CYP": "塞浦路斯", "CZE": "捷克",
    "TLS": "东帝汶", "DNK": "丹麦", "DJI": "吉布提", "DMA": "多米尼克", "DOM": "多米尼加共和国",
    "ECU": "厄瓜多尔", "EGY": "埃及", "SLV": "萨尔瓦多", "GNQ": "赤道几内亚", "ERI": "厄立特里亚",
    "EST": "爱沙尼亚", "SWZ": "埃斯瓦蒂尼", "ETH": "埃塞俄比亚", "FJI": "斐济", "FIN": "芬兰",
    "FRA": "法国", "GAB": "加蓬", "GEO": "格鲁吉亚", "DEU": "德国", "GHA": "加纳",
    "GRC": "希腊", "GRD": "格林纳达", "GTM": "危地马拉", "GIN": "几内亚", "GNB": "几内亚比绍",
    "GUY": "圭亚那", "HTI": "海地", "HND": "洪都拉斯", "HKG": "中国香港", "HUN": "匈牙利",
    "ISL": "冰岛", "IND": "印度", "IDN": "印度尼西亚", "IRN": "伊朗", "IRQ": "伊拉克",
    "IRL": "爱尔兰", "ISR": "以色列", "ITA": "意大利", "JAM": "牙买加", "JPN": "日本",
    "JOR": "约旦", "KAZ": "哈萨克斯坦", "KEN": "肯尼亚", "KIR": "基里巴斯", "KOR": "韩国",
    "UVK": "科索沃", "KWT": "科威特", "KGZ": "吉尔吉斯斯坦", "LAO": "老挝", "LVA": "拉脱维亚",
    "LBN": "黎巴嫩", "LSO": "莱索托", "LBR": "利比里亚", "LBY": "利比亚", "LTU": "立陶宛",
    "LUX": "卢森堡", "MAC": "中国澳门", "MDG": "马达加斯加", "MWI": "马拉维", "MYS": "马来西亚",
    "MDV": "马尔代夫", "MLI": "马里", "MLT": "马耳他", "MHL": "马绍尔群岛", "MRT": "毛里塔尼亚",
    "MUS": "毛里求斯", "MEX": "墨西哥", "FSM": "密克罗尼西亚", "MDA": "摩尔多瓦", "MNG": "蒙古",
    "MNE": "黑山", "MAR": "摩洛哥", "MOZ": "莫桑比克", "MMR": "缅甸", "NAM": "纳米比亚",
    "NRU": "瑙鲁", "NPL": "尼泊尔", "NLD": "荷兰", "NZL": "新西兰", "NIC": "尼加拉瓜",
    "NER": "尼日尔", "NGA": "尼日利亚", "MKD": "北马其顿", "NOR": "挪威", "OMN": "阿曼",
    "PAK": "巴基斯坦", "PLW": "帕劳", "PAN": "巴拿马", "PNG": "巴布亚新几内亚", "PRY": "巴拉圭",
    "PER": "秘鲁", "PHL": "菲律宾", "POL": "波兰", "PRT": "葡萄牙", "PRI": "波多黎各",
    "QAT": "卡塔尔", "COG": "刚果（布）", "ROU": "罗马尼亚", "RUS": "俄罗斯", "RWA": "卢旺达",
    "WSM": "萨摩亚", "SMR": "圣马力诺", "STP": "圣多美和普林西比", "SAU": "沙特阿拉伯", "SEN": "塞内加尔",
    "SRB": "塞尔维亚", "SYC": "塞舌尔", "SLE": "塞拉利昂", "SGP": "新加坡", "SVK": "斯洛伐克",
    "SVN": "斯洛文尼亚", "SLB": "所罗门群岛", "SOM": "索马里", "ZAF": "南非", "SSD": "南苏丹",
    "ESP": "西班牙", "LKA": "斯里兰卡", "KNA": "圣基茨和尼维斯", "LCA": "圣卢西亚", "VCT": "圣文森特和格林纳丁斯",
    "SUR": "苏里南", "SWE": "瑞典", "CHE": "瑞士", "SYR": "叙利亚", "TWN": "中国台湾",
    "TJK": "塔吉克斯坦", "TZA": "坦桑尼亚", "THA": "泰国", "BHS": "巴哈马", "GMB": "冈比亚",
    "TGO": "多哥", "TON": "汤加", "TTO": "特立尼达和多巴哥", "TUN": "突尼斯", "TUR": "土耳其",
    "TKM": "土库曼斯坦", "TUV": "图瓦卢", "UGA": "乌干达", "UKR": "乌克兰", "ARE": "阿联酋",
    "GBR": "英国", "USA": "美国", "URY": "乌拉圭", "UZB": "乌兹别克斯坦", "VUT": "瓦努阿图",
    "VEN": "委内瑞拉", "VNM": "越南", "WBG": "约旦河西岸和加沙", "YEM": "也门", "ZMB": "赞比亚",
    "ZWE": "津巴布韦", "LIE": "列支敦士登",
}

# 这里只收录页面会用到、含义确定的 IMF 分组代码。
AGG_NAMES = {
    "WEOWORLD": "世界",
    "ADVEC": "发达经济体",
    "OEMDC": "新兴市场和发展中经济体",
    "EURO": "欧元区",
    "EU": "欧盟",
    "DA": "新兴和发展中亚洲",
    "EDE": "新兴和发展中欧洲",
    "WE": "拉丁美洲和加勒比",
    "MECA": "中东和中亚",
    "SSA": "撒哈拉以南非洲",
}

G20 = {"ARG", "AUS", "BRA", "CAN", "CHN", "FRA", "DEU", "IND", "IDN", "ITA", "JPN", "KOR",
       "MEX", "RUS", "SAU", "ZAF", "TUR", "GBR", "USA"}


def num(s):
    s = s.strip()
    if s in ("n/a", ""):
        return None
    return float(s)


def read_simple(name):
    out = {}
    with open(os.path.join(RAW, name), encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            code, vals = line.split(":", 1)
            out[code] = [num(v) for v in vals.split(",")]
    return out


def read_hist():
    out = {}
    with open(os.path.join(RAW, "HIST.txt"), encoding="utf-8") as f:
        for line in f:
            kind, code, series = line.strip().split("|")
            pairs = [p.split(":") for p in series.split(",")]
            start = int(pairs[0][0])
            vals = [num(v) for _, v in pairs]
            out.setdefault(kind, {})[code] = {"s": start, "v": vals}
    return out


def main():
    g = read_simple("NGDP_RPCH.txt")
    p = read_simple("PCPIPCH.txt")
    d = read_simple("NGDPD.txt")
    ppp = read_simple("PPPGDP_partial.txt")
    hist = read_hist()

    codes = [c for c in NAMES if c in g or c in d or c in p]
    econ = []
    for c in codes:
        row = {
            "c": c,
            "n": NAMES[c],
            "g": g.get(c, [None] * 4),
            "p": p.get(c, [None] * 4),
            "d": d.get(c, [None] * 4),
        }
        if c in ppp:
            row["ppp"] = ppp[c]
        if c in G20:
            row["g20"] = 1
        econ.append(row)

    agg = {}
    for c, n in AGG_NAMES.items():
        agg[c] = {"n": n, "g": g.get(c), "p": p.get(c), "d": d.get(c)}

    data = {
        "meta": {
            "edition": "IMF《世界经济展望》2026年10月",
            "retrieved": "2026-12-12",
            "years": YEARS,
            "unit_gdp": "十亿美元（现价）",
        },
        "econ": econ,
        "agg": agg,
        "hist": {
            "growth": hist["G"],
            "gdp": hist["D"],
            "infl": hist["P"],
        },
    }
    js = "/* 自动生成：python3 tools/build_data.py —— 数据来源 IMF DataMapper（WEO 2026年10月） */\n"
    js += "window.WE_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"wrote {OUT}: {len(econ)} economies, {len(js)//1024} KB")

    # 简单核对：世界名义GDP vs 各经济体加总
    tot = sum(r["d"][2] for r in econ if r["d"][2])
    print("sum of economies 2026 GDP (bn$):", round(tot), "world:", d["WEOWORLD"][2])


if __name__ == "__main__":
    main()

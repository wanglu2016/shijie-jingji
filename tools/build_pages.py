#!/usr/bin/env python3
"""把 tools/pages/*.html（只含正文）套上统一的页头、顶栏和页脚，生成根目录下的专题页。

用法（在仓库根目录）：python3 tools/build_pages.py

正文文件开头用注释写元数据：
    <!--title: 页面标题-->
    <!--desc: 页面描述-->
    <!--scripts: assets/data/fx.js assets/js/fx.js-->
首页 index.html 是手工维护的，不由本脚本生成。
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "pages")
SITE = "https://wanglu2016.github.io/shijie-jingji/"

PAGES = [("index.html", "总览"), ("huilv.html", "汇率"), ("maoyi.html", "贸易"), ("shiyou.html", "石油"), ("huangjin.html", "黄金")]

HEAD = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#f7f5f0" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141416" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{site}assets/img/og.png">
<meta property="og:url" content="{site}{file}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/fonts.css">
<link rel="stylesheet" href="assets/css/style.css">
<script>
  (function () {{
    try {{
      var t = localStorage.getItem("we-theme");
      if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    }} catch (e) {{}}
  }})();
</script>
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
"""

TOP = """<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="index.html" aria-label="世界经济 首页">
      <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="var(--accent)"/><g fill="none" stroke="#fff" stroke-width="1.8"><circle cx="16" cy="16" r="9.5"/><ellipse cx="16" cy="16" rx="4.2" ry="9.5"/><path d="M6.8 12.5h18.4M6.8 19.5h18.4"/></g></svg>
      <span class="brand-text">世界经济</span><span class="brand-year">2026</span>
    </a>
    <nav class="nav" aria-label="页面">
{links}
    </nav>
    <button class="theme-btn" id="themeBtn" type="button" aria-label="切换深色/浅色">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z" fill="currentColor"/></svg>
    </button>
  </div>
</header>
"""

FOOT = """<footer class="foot">
  <div class="wrap foot-in">
    <span>世界经济 · 2026 年度数据报告 · <a href="index.html">总览</a> · <a href="huilv.html">汇率</a> · <a href="maoyi.html">贸易</a> · <a href="shiyou.html">石油</a> · <a href="huangjin.html">黄金</a></span>
    <span><a href="https://github.com/wanglu2016/shijie-jingji">GitHub 源代码</a> · <a href="https://github.com/wanglu2016/shijie-jingji/raw/main/download/shijie-jingji-site.zip">下载离线版</a></span>
  </div>
</footer>

<div class="tip" id="tip" role="tooltip" hidden></div>
"""


def links_for(file):
    out = []
    for f, name in PAGES:
        cur = ' aria-current="page"' if f == file else ""
        out.append(f'      <a href="{f}"{cur}>{name}</a>')
    return "\n".join(out)


def main():
    for fn in sorted(os.listdir(SRC)):
        if not fn.endswith(".html"):
            continue
        body = open(os.path.join(SRC, fn), encoding="utf-8").read()
        meta = dict(re.findall(r"<!--(\w+):\s*(.*?)-->", body))
        body = re.sub(r"<!--\w+:.*?-->\n?", "", body).strip("\n")
        scripts = meta.get("scripts", "").split()
        html = HEAD.format(title=meta["title"], desc=meta["desc"], site=SITE, file=fn)
        html += TOP.format(links=links_for(fn))
        html += '\n<main id="main">\n' + body + "\n</main>\n\n" + FOOT + "\n"
        for s in scripts[:-1]:
            html += f'<script src="{s}"></script>\n'
        html += '<script src="assets/js/core.js"></script>\n'
        if scripts:
            html += f'<script src="{scripts[-1]}"></script>\n'
        html += "</body>\n</html>\n"
        with open(os.path.join(ROOT, fn), "w", encoding="utf-8") as f:
            f.write(html)
        print("wrote", fn, len(html) // 1024, "KB")


if __name__ == "__main__":
    main()

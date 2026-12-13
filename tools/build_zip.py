#!/usr/bin/env python3
"""生成离线包 download/shijie-jingji-site.zip。在仓库根目录运行：python3 tools/build_zip.py"""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = "shijie-jingji-site"
OUT = os.path.join(ROOT, "download", NAME + ".zip")

GUIDE = """世界经济 · 2026 年度数据报告（离线版）

使用方法：
1. 先把整个压缩包解压到一个文件夹（不要在压缩软件里直接打开）。
2. 双击文件夹里的 index.html，用浏览器打开即可，不需要联网。
   专题页：huilv.html（汇率）、maoyi.html（贸易）、shiyou.html（石油）、huangjin.html（黄金），也可以从页面顶部的导航进入。
3. 推荐使用 Chrome、Edge、Safari 或 Firefox 的较新版本。

说明：
- 经济数据来自 IMF《世界经济展望》2026 年 10 月数据库，2026 年起为估计和预测。
- 在线版：https://wanglu2016.github.io/shijie-jingji/
- 源代码与更新：https://github.com/wanglu2016/shijie-jingji
"""


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for fn in sorted(os.listdir(ROOT)):
            if fn.endswith(".html"):
                z.write(os.path.join(ROOT, fn), f"{NAME}/{fn}")
        z.write(os.path.join(ROOT, "README.md"), f"{NAME}/README.md")
        z.writestr(f"{NAME}/使用说明.txt", GUIDE.replace("\n", "\r\n"))
        for base, dirs, files in os.walk(os.path.join(ROOT, "assets")):
            dirs.sort()
            for f in sorted(files):
                if f.startswith("."):
                    continue
                full = os.path.join(base, f)
                rel = os.path.relpath(full, ROOT)
                z.write(full, f"{NAME}/{rel}")
    print(f"wrote {OUT}: {os.path.getsize(OUT) // 1024} KB")


if __name__ == "__main__":
    main()

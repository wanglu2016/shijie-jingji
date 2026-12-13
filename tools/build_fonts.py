#!/usr/bin/env python3
"""按页面实际用字裁剪思源字体（Noto Sans SC / Noto Serif SC），生成 woff2。

用法（在仓库根目录）：
    python3 tools/build_fonts.py /path/to/noto-cjk

/path/to/noto-cjk 是 notofonts/noto-cjk 的本地副本，只需要以下文件：
    Sans/SubsetOTF/SC/NotoSansSC-Regular.otf
    Sans/SubsetOTF/SC/NotoSansSC-Bold.otf
    Serif/SubsetOTF/SC/NotoSerifSC-Bold.otf
    Serif/SubsetOTF/SC/NotoSerifSC-Black.otf
取得方式：
    git clone --depth 1 --filter=blob:none --sparse https://github.com/notofonts/noto-cjk.git
    cd noto-cjk && git sparse-checkout set --no-cone /Sans/SubsetOTF/SC/NotoSansSC-Regular.otf ...

依赖：pip install fonttools brotli
页面文字或数据改动后要重新运行，否则新出现的字会退回系统字体。
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "..", "fontsrc", "noto-cjk")
OUT = os.path.join(ROOT, "assets", "fonts")

import glob


def text_files():
    files = glob.glob(os.path.join(ROOT, "*.html"))
    files += glob.glob(os.path.join(ROOT, "assets", "js", "*.js"))
    files += glob.glob(os.path.join(ROOT, "assets", "data", "*.js"))
    files += [os.path.join(ROOT, "assets", "css", "style.css")]
    return [os.path.relpath(f, ROOT) for f in files]


def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


def decode_js_escapes(s):
    # app.js 里有 "−" 这样的转义
    return re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), s)


def main():
    all_text = "".join(decode_js_escapes(read(p)) for p in text_files())
    ascii_ = "".join(chr(c) for c in range(0x20, 0x7F))
    extra = "−—–～≥≤≈→←↑↓▲▼·“”‘’（）《》，。：；、？！…％×＋　"
    chars = set(all_text) | set(ascii_) | set(extra)
    chars = {c for c in chars if c.isprintable() and c not in "\n\r\t"}
    full = "".join(sorted(chars))

    # 宋体粗黑（900）只用于大标题：封面标题、章节标题、章节号、关键词标题
    html = "".join(read(os.path.relpath(f, ROOT)) for f in glob.glob(os.path.join(ROOT, "*.html")))
    heads = []
    heads += re.findall(r'<h1[^>]*>(.*?)</h1>', html, re.S)
    heads += re.findall(r'<h2>(.*?)</h2>', html, re.S)
    heads += re.findall(r'class="sec-no">(.*?)<', html, re.S)
    heads += re.findall(r'<h3>(.*?)</h3>', html, re.S)
    black = "".join(sorted(set("".join(heads)) | set(ascii_) | set("：·—（）")))

    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, ".chars")
    os.makedirs(tmp, exist_ok=True)
    jobs = [
        ("Sans/SubsetOTF/SC/NotoSansSC-Regular.otf", "NotoSansSC-Regular.woff2", full),
        ("Sans/SubsetOTF/SC/NotoSansSC-Bold.otf", "NotoSansSC-Bold.woff2", full),
        ("Serif/SubsetOTF/SC/NotoSerifSC-Bold.otf", "NotoSerifSC-Bold.woff2", full),
        ("Serif/SubsetOTF/SC/NotoSerifSC-Black.otf", "NotoSerifSC-Black.woff2", black),
    ]
    for src, dst, text in jobs:
        tf = os.path.join(tmp, dst + ".txt")
        with open(tf, "w", encoding="utf-8") as f:
            f.write(text)
        cmd = ["pyftsubset", os.path.join(SRC, src), "--text-file=" + tf, "--flavor=woff2",
               "--layout-features=*", "--output-file=" + os.path.join(OUT, dst)]
        subprocess.run(cmd, check=True)
        print(f"{dst}: {len(text)} chars, {os.path.getsize(os.path.join(OUT, dst)) // 1024} KB")
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)


if __name__ == "__main__":
    main()

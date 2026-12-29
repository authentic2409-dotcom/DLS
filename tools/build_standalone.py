#!/usr/bin/env python3
"""1ファイル版HTMLを作る（図版は公開ページのURLを参照）。 python3 tools/build_standalone.py 出力先.html"""
import re, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://authentic2409-dotcom.github.io/DLS/'
h = (R / 'index.html').read_text(encoding='utf-8')
h = re.sub(r'<link rel="stylesheet" href="\./app\.css[^>]*>', lambda m: '<style>' + (R / 'app.css').read_text(encoding='utf-8') + '</style>', h)
h = re.sub(r'<link rel="manifest"[^>]*>\n', '', h)
js = []
def take(m):
    js.append((R / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script').replace("'./assets/rms/", "'" + BASE + "assets/rms/").replace("'assets/rms/", "'" + BASE + "assets/rms/").replace('./icon-192.png', BASE + 'icon-192.png'))
    return ''
h = re.sub(r'<script defer src="\./([^"?]+)[^>]*></script>\n?', take, h)
h = h.replace('</body>', ''.join('<script>' + j + '</script>\n' for j in js) + '</body>').replace('href="./', 'href="' + BASE)
pathlib.Path(sys.argv[1]).write_text(h, encoding='utf-8')
print(sys.argv[1], len(h) // 1024, 'KB')

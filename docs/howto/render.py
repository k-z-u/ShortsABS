"""docs/howto/howto.html から手順の図（docs/images/step1.png〜step8.png）を書き出す。

    python docs/howto/render.py        # 要 playwright（pip install playwright && playwright install chromium）
"""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "images"
STEPS = [int(a) for a in sys.argv[1:]] or range(1, 9)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 720}, device_scale_factor=2)
    for n in STEPS:
        pg.goto((HERE / "howto.html").as_uri() + f"?s={n}")
        pg.wait_for_function("window.__ready === true", timeout=20000)
        pg.wait_for_timeout(200)
        pg.screenshot(path=str(OUT / f"step{n}.png"))
        print("wrote", OUT / f"step{n}.png")
    b.close()

# README のダウンロードボタン
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 560, "height": 112}, device_scale_factor=2)
    pg.goto((HERE / "button.html").as_uri())
    pg.wait_for_function("window.__ready === true", timeout=20000)
    pg.screenshot(path=str(OUT / "download.png"), omit_background=True)
    print("wrote", OUT / "download.png")

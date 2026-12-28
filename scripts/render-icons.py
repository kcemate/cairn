"""Render the Cairn brand mark from public/index.html into PNG icons + OG logo.

Usage: python3 scripts/render-icons.py   (needs `pip install playwright pillow`)
"""
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
html = (PUB / "index.html").read_text()
svg = re.search(r'<span class="brand-mark"[^>]*>\s*(<svg.*?</svg>)', html, re.S).group(1)
svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
(PUB / "cairn-mark.svg").write_text(svg + "\n")

# (file, size, background or None, mark scale relative to canvas, corner radius ratio)
TARGETS = [
    ("favicon-32.png", 32, None, 1.0, 0),
    ("icon-192.png", 192, "#FFF8F0", 0.78, 0.22),
    ("icon-512.png", 512, "#FFF8F0", 0.78, 0.22),
    ("icon-maskable-512.png", 512, "#FFF8F0", 0.6, 0),
    ("apple-touch-icon.png", 180, "#FFF8F0", 0.74, 0),
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, size, bg, scale, radius in TARGETS:
        page = browser.new_page(viewport={"width": size, "height": size})
        mark = int(size * scale)
        bg_css = f"background:{bg};border-radius:{int(size * radius)}px;" if bg else ""
        page.set_content(
            f"""<html><body style="margin:0;background:transparent">
            <div style="width:{size}px;height:{size}px;display:grid;place-items:center;{bg_css}">
            <div style="width:{mark}px;height:{mark}px">{svg.replace('<svg ', '<svg width="100%" height="100%" ', 1)}</div>
            </div></body></html>"""
        )
        page.screenshot(path=str(PUB / name), omit_background=True)
        page.close()
    browser.close()
print("rendered", [t[0] for t in TARGETS])

#!/usr/bin/env python3
"""Draw the flat 'before' poster used in the demo (fictional business)."""
import asyncio, base64, os, sys
from playwright.async_api import async_playwright
plate = base64.b64encode(open(sys.argv[1], "rb").read()).decode()
html = f"""<link href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@600;800&display=block" rel="stylesheet">
<style>*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1350px;background:#14362A;position:relative;font-family:Poppins}}
div{{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap}}</style>
<div style="top:60px;color:#fff;font:600 40px Poppins;letter-spacing:6px">MAMA NJERI'S KITCHEN</div>
<div style="top:130px;color:#FFD84D;font:170px Anton;line-height:1.2">FRIDAY SPECIAL</div>
<img src="data:image/png;base64,{plate}" style="position:absolute;left:240px;top:390px;width:600px;height:600px;border-radius:50%;object-fit:cover">
<div style="top:1030px;color:#fff;font:800 70px Poppins">Chicken Pilau</div>
<div style="top:1150px;left:290px;width:500px;height:130px;background:#FFD84D;border-radius:65px;color:#14362A;font:800 72px/130px Poppins">KSh 350</div>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium" if os.path.exists("/opt/pw-browsers/chromium") else None)
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        await pg.set_content(html, wait_until="networkidle")
        await pg.evaluate("document.fonts.ready")
        await pg.screenshot(path="reference.png")
        await b.close()
asyncio.run(main())

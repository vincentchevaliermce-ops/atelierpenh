#!/usr/bin/env python3
"""Atelier Penh · the still images of the map shown behind the home until the live 3D map is ready (css/ap-site.css, html.pp-day / html.pp-night).
Needs the site served locally and Playwright with Chrome:  python3 tools/mk_still.py http://127.0.0.1:8787 .
Makes img/pp/still-{day,night}-{d,m}.webp: the first picture of the live map (the wide view it opens on), so the live map can fade in over it without a jump. Run it again when a client is added to js/ap-map.js or when the look of the map changes,
then raise ?v= on the four images in css/ap-site.css."""
import asyncio, sys, os
import cv2
from playwright.async_api import async_playwright
BASE = sys.argv[1].rstrip('/'); SITE = sys.argv[2] if len(sys.argv) > 2 else '.'
HIDE = ".pp-gl{opacity:1!important;transition:none!important}.pp-stage{background-image:none!important}.pp-stage::after{display:none!important}header,footer,.pp-hero,.ticker,.trust2,.ppmap,.pp-hud,.pp-map>*:not(canvas){visibility:hidden!important}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--no-proxy-server', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'])
        for tag, vw, vh, dpr, q in (('d', 1440, 900, 1, 74), ('m', 390, 844, 2, 72)):
            for hour, name in ((13, 'day'), (21, 'night')):
                ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=dpr, is_mobile=vw < 500, has_touch=vw < 500)
                pg = await ctx.new_page(); await pg.goto('%s/?nointro&pph=%d' % (BASE, hour), wait_until='load')
                for _ in range(600):                       # the very first picture of the live map: the wide view it opens on, before the pins drop in
                    if await pg.evaluate("()=>{const s=document.querySelector('.pp-stage');return !!s&&s.classList.contains('is-on')}"): break
                    await pg.wait_for_timeout(50)
                await pg.add_style_tag(content=HIDE); await pg.wait_for_timeout(120)
                r = await pg.evaluate("()=>{const r=document.querySelector('canvas.pp-gl').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
                tmp = '/tmp/still-%s-%s.png' % (name, tag); await pg.screenshot(path=tmp, clip={'x': r[0], 'y': r[1], 'width': r[2], 'height': r[3]})
                out = os.path.join(SITE, 'img/pp/still-%s-%s.webp' % (name, tag)); cv2.imwrite(out, cv2.imread(tmp), [cv2.IMWRITE_WEBP_QUALITY, q]); print(out, os.path.getsize(out) // 1024, 'KB')
                await ctx.close()
        await b.close()
asyncio.run(main())

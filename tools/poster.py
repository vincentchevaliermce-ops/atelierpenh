# the still picture of the city behind the first screen, before (or without) the 3D: img/city-hero.webp
import http.server,threading,sys
from playwright.sync_api import sync_playwright
from PIL import Image
R='/home/claude/work/site'
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def log_message(s,*a):pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',8794),Q);threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':960})
    def rt(r):
        f=R+r.request.url.split('8794')[1].split('?')[0];t=open(f).read()
        if 'city3d' in f: a='p.g = new THREE.Group();';assert a in t;t=t.replace(a,a+" Object.defineProperty(p.g,'visible',{get:function(){return false},set:function(){}});")
        else: a='arcs.visible = ready && HE.c > .01;';assert a in t;t=t.replace(a,'arcs.visible = false;')
        r.fulfill(body=t,content_type='text/javascript')
    g.route('**/ap-city3d.js*',rt);g.route('**/ap-stage3d.js*',rt)
    g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://127.0.0.1:8794/?nointro&czfreeze');g.wait_for_selector('.pp-stage.is-on',timeout=90000);g.wait_for_timeout(1500)
    g.add_style_tag(content='.pp-steps,.pp-hero,header.top,.pp-hud,.pp-chip,.ppl,.ppw-n,.ppw-call,footer,.cur,.lx-scrollbar,body>*:not(main){visibility:hidden!important}.pp-stage,.pp-stage canvas{visibility:visible!important}')
    g.evaluate('dispatchEvent(new Event("scroll"))');g.wait_for_timeout(1500);g.screenshot(path='/tmp/poster.png');b.close()

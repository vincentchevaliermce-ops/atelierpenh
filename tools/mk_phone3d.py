#!/usr/bin/env python3
"""The phones in real 3D (Vincent, 23 Dec 2026: "real 3D mock-ups on the whole site, parallax, the phone moves under the mouse, screens that show the bookings").
    python3 tools/mk_phone3d.py .
Run it LAST in build_all.sh: it only adds, between the <!--p3--> marks, a place for a scene in the pages made by hand or by the other tools, and the
two files that bring it to life (css/ap-phone3d.css, js/ap-phone3d.js: the scenes are written there). It can be run again at any time.
Left alone on purpose: start-a-project, legal pages, about (portrait of Vincent), 404, client space."""
import os, re, sys
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
V = 2
SOLO = {'booking1', 'lock', 'bbook', 'bday', 'bnet', 'back', 'remind', 'on', 'onbook', 'mbook', 'mhome'}
HERO = {  # page: scene at the right of the title
    'booking': 'fully-booked offre-fully-booked km/fully-booked zh/fully-booked spa-salon-booking-app',
    'back': 'fully-back offre-fully-back', 'on': 'fully-on offre-fully-on meta-google-ads-phnom-penh publicite-meta-google-phnom-penh',
    'suite': 'services prestations digital-marketing-agency-phnom-penh guides conseils',
    'owner': 'website-cost-phnom-penh prix-site-internet-phnom-penh',
    'google': 'seo-phnom-penh google-business-profile-phnom-penh free-check-example exemple-de-bilan',
    'works': 'work travaux website-app-design-phnom-penh creation-site-appli-phnom-penh',
    'site:moana': 'case-study-moana etude-de-cas-moana km/case-study-moana spa-salon-website-phnom-penh site-spa-salon-phnom-penh website-vs-facebook-page site-internet-ou-page-facebook',
    'site:hanmei': 'case-study-han-mei etude-de-cas-han-mei km/case-study-han-mei',
    'social': 'social-media-agency-phnom-penh agence-reseaux-sociaux-phnom-penh', 'brand': 'branding-agency-phnom-penh agence-branding-phnom-penh',
    'trade:food': 'restaurant-website-phnom-penh site-restaurant-phnom-penh whatsapp-booking-website reservations-whatsapp-site',
    'trade:hotel': 'hotel-website-phnom-penh site-hotel-phnom-penh', 'trade:shop': 'boutique-website-phnom-penh site-boutique-phnom-penh', 'trade:clinic': 'clinic-website-cambodia',
}
OTHER = ['barber-booking-app', 'appli-reservation-barbier']   # scenes written by their own tool (mk_barber.py)
HOMES = ['index', 'fr', 'lab', 'km', 'km/index']               # one phone on top of each of the three offers
CASES = '<!--p3h-->'


def p3(scene, extra=''):
    return '<!--p3--><div class="p3%s"%s data-p3="%s" aria-hidden="true"></div><!--/p3-->' % (' solo' if scene.split(':')[0] in SOLO else ' trio' if scene == 'suite' else '', extra, scene)


def close(s, i):
    """index just after the </div> that closes the <div> opened at i"""
    d = 0
    for m in re.compile(r'<(/?)div\b').finditer(s, i):
        d += -1 if m.group(1) else 1
        if d == 0: return s.index('>', m.start()) + 1
    raise ValueError('div not closed')


def clean(s):
    s = re.sub(r'<link rel="stylesheet" href="/css/ap-phone3d\.css[^>]*>\n?|<script src="/js/ap-phone3d\.js[^>]*></script>\n?', '', s)
    s = re.sub(r'<!--p3h--><div class="p3-row"><div>(.*?)</div><!--/p3h--><!--p3-->.*?<!--/p3--></div>', r'\1', s, flags=re.S)
    s = s.replace('class="hero p3-hero"', 'class="hero"')
    return re.sub(r'<!--p3-->.*?<!--/p3-->', '', s, flags=re.S)


def load(s):
    s = s.replace('</head>', '<link rel="stylesheet" href="/css/ap-phone3d.css?v=%d">\n</head>' % V, 1)
    return s.replace('</body>', '<script src="/js/ap-phone3d.js?v=%d" defer></script>\n</body>' % V, 1)


def page(name):
    f = os.path.join(SITE, name + '.html'); return f, open(f, encoding='utf-8', newline='').read()


def write(f, o, s, n):
    if s != o: open(f, 'w', encoding='utf-8', newline='').write(s)
    print('3D', n, '->', os.path.relpath(f, SITE))


for scene, names in HERO.items():
    for name in names.split():
        f, o = page(name); s = clean(o)
        m = re.search(r'<section class="hero">\s*<div class="wrap">', s); assert m, name
        i = m.end(); j = close(s, m.end() - len('<div class="wrap">')) - len('</div>')
        k = s.find('<div class="cs-stats"', i, j)              # the figures of a case study keep the whole width
        j = k if k > 0 else j
        s = s[:m.start()] + m.group(0).replace('class="hero"', 'class="hero p3-hero"') + '<!--p3h--><div class="p3-row"><div>' + s[i:j] + '</div><!--/p3h-->' + p3(scene) + '</div>' + s[j:]
        write(f, o, load(s), scene)

# the app page: its two flat captures of the Moana site become phones
f, o = page('spa-salon-booking-app'); s = o
i = s.find('<div class="phones">')
if i > 0:
    s = s[:i] + '<div class="p3-two">' + ''.join('<figure><div class="p3 solo" data-p3="%s" role="img" aria-label="%s"></div><figcaption>%s</figcaption></figure>' % (x, c, c) for x, c in (('mbook', 'Moana · booking'), ('mhome', 'Moana · gift cards'))) + '</div>' + s[close(s, i):]
    write(f, o, s, 'two phones')

for name in OTHER:
    f, o = page(name); write(f, o, load(clean(o)), 'barber')

for name in HOMES:
    f, o = page(name); s = clean(o); i = s.find('class="ofr3"')
    if i < 0: print('3D: no offers on', name); continue
    j = s.index('</ol>', i); part = s[i:j]; sc = iter(('booking1', 'on', 'back'))
    part = re.sub(r'<li [^>]*>', lambda m: m.group(0) + p3(next(sc)), part)
    write(f, o, load(s[:i] + part + s[j:]), 'offers')

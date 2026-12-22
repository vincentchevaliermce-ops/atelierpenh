#!/usr/bin/env python3
"""The app demo videos (phone in 3D, 30 s, silent, English only: Vincent, 19 Dec 2026): one block, written between the
<!--appdemo--> marks on the Fully Booked page (after the film) and in the offers band of the English and French homes.
    python3 tools/mk_appdemo.py .
Run it after mk_home.py (build_all.sh does). To add an app: one more line in APPS, its files in /img/app-<name>-demo.mp4 and .webp
(720 x 1280). The videos are filmed on the real apps with invented businesses: tools and settings in the project files, videos-demo/outil."""
import sys, os, re
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
V = 1
APPS = [  # file name, title, line under it (en, fr)
    ('school', 'Fully Booked School', ('For schools and learning centres', 'Pour les écoles et centres de cours')),
    ('spa', 'Fully Booked Spa', ('For spas, salons and clinics', 'Pour les spas, salons et cliniques')),
]
T = {
    'en': ('The apps · 30 seconds each', 'See the apps <em>run a real day.</em>', 'Bookings, payments by QR, your net profit every day. Filmed on the real apps, with invented businesses.', 'demo, 30 seconds, no sound'),
    'fr': ('Les apps · 30 secondes chacune', 'Regardez les apps <em>tenir une vraie journée.</em>', 'Les réservations, le paiement par QR, votre bénéfice net chaque jour. Filmé sur les vraies apps, avec des commerces inventés. Vidéos en anglais.', 'démo, 30 secondes, sans son'),
}
NEW = {  # line under the text: the newest app, not filmed yet
    'en': ('/barber-booking-app', 'New: Fully Booked Barber, try the live demo'),
    'fr': ('/appli-reservation-barbier', 'Nouveau : Fully Booked Barber, la démo est en ligne'),
}
CSS = ('<style>.apd{margin:clamp(28px,4vw,48px) 0 0;border-radius:28px;background:#081312;color:#E4EBE7;padding:clamp(24px,4vw,56px);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:clamp(24px,4vw,56px);align-items:center}'
       '.apd-l{margin:0 0 12px;font:500 12px/1 var(--f-mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:#EE8A33}'
       '.apd h2{margin:0;color:#fff;font-size:clamp(30px,3.6vw,48px);line-height:1.06}.apd h2 em{color:#EE8A33;font-style:normal}'
       '.apd-h>p:last-child{margin:14px 0 0;color:#9DB4AE;max-width:44ch}'
       '.apd-h>.apd-new{margin:20px 0 0}.apd-new a{color:#fff;font-weight:600;text-decoration:underline;text-decoration-color:#EE8A33;text-underline-offset:5px}'
       '.apd-g{display:flex;gap:clamp(14px,2vw,26px);justify-content:center}'
       '.apd-g figure{margin:0;width:min(38vw,270px)}.apd-g video{display:block;width:100%;height:auto;aspect-ratio:9/16;border-radius:20px;background:#081312}'
       '.apd-g figcaption{margin:12px 0 0;text-align:center;font:500 13px/1.4 var(--f-display,sans-serif);color:#9DB4AE}.apd-g figcaption b{display:block;color:#fff;font-weight:600;font-size:15px}'
       '@media(max-width:860px){.apd{grid-template-columns:minmax(0,1fr)}.apd-g figure{width:min(74vw,300px)}.apd-g.two figure{width:min(40vw,300px)}}</style>')
def block(lang):
    lab, h2, p, aria = T[lang]; li = 0 if lang == 'en' else 1
    apps = [a for a in APPS if os.path.exists(os.path.join(SITE, f'img/app-{a[0]}-demo.mp4'))]
    if not apps: return '<!--appdemo--><!--/appdemo-->'
    figs = ''.join(f'<figure><video data-inview muted loop playsinline preload="none" poster="/img/app-{n}-demo.webp?v={V}" width="720" height="1280" aria-label="{t}, {aria}"><source src="/img/app-{n}-demo.mp4?v={V}" type="video/mp4"></video><figcaption><b>{t}</b>{s[li]}</figcaption></figure>' for n, t, s in apps)
    return f'<!--appdemo--><div class="apd">{CSS}<div class="apd-h"><p class="apd-l">{lab}</p><h2>{h2}</h2><p>{p}</p><p class="apd-new"><a href="{NEW[lang][0]}">{NEW[lang][1]}</a></p></div><div class="apd-g{" two" if len(apps) > 1 else ""}">{figs}</div></div><!--/appdemo-->'
MARK = re.compile(r'<!--appdemo-->.*?<!--/appdemo-->', re.S)
# Fully Booked pages: a section of its own right after the film
FILM = re.compile(r'(<section id="film".*?</section>)', re.S)
for name, lang in (('fully-booked.html', 'en'), ('offre-fully-booked.html', 'fr')):
    path = os.path.join(SITE, name); s = open(path, encoding='utf-8').read(); b = block(lang)
    if MARK.search(s): s = MARK.sub(lambda m: b, s)
    else:
        m = FILM.search(s); assert m, name; s = s[:m.end()] + '<section style="padding-top:0"><div class="wrap">' + b + '</div></section>' + s[m.end():]
    open(path, 'w', encoding='utf-8').write(s); print('app demo ->', name)
# Homes: under the three offer cards
for name, lang in (('index.html', 'en'), ('fr.html', 'fr')):
    path = os.path.join(SITE, name); s = open(path, encoding='utf-8').read(); b = block(lang)
    if MARK.search(s): s = MARK.sub(lambda m: b, s)
    else:
        i = s.index('id="offers"'); j = s.index('</ol>', i) + 5; s = s[:j] + b + s[j:]
    open(path, 'w', encoding='utf-8').write(s); print('app demo ->', name)

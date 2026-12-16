#!/usr/bin/env python3
"""Atelier Penh · the Khmer pages (15 Dec 2026). Vincent, 11 h 27 and 11 h 42: Khmer goes public without a native proofreading,
for the path that sells (home with the map, contact, the two case studies), no free check on the Khmer home, all four pages at once.
Run from the site root, after tools/mk_home.py:   python3 tools/mk_km.py . Then run tools/mk_launch.py (launch counter).
  km/index.html and km.html          from index.html (the map home): the pin search, the free check and the form are kept in the page but hidden
  km/case-study-moana.html, km/case-study-han-mei.html   from the English case studies
  km/contact.html                    from its own short template below
  km/fully-booked.html               only gets the Khmer menu and footer
The Khmer sentences live in tools/km_strings.json (English sentence -> Khmer). An English sentence that changes must change there too:
the run lists every sentence left in English. Khmer written by Claude, not proofread by a native speaker."""
import sys, os, re, json, html
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
D = json.load(open(os.path.join(SITE, 'tools/km_strings.json'), encoding='utf-8'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ai_vis; D.update(ai_vis.km_pairs(D))   # the sentences that carry the AI-visibility figures of the week (tools/ai_visibility.json)
KEEP = re.compile(r'^(Atelier Penh|Han Mei|Moana|Fully On|Fully Back|.*bot ឆ្លើយតបស្វ័យប្រវត្តិ។|Fully Booked\.?|Han Mei Centre\.?|Moana Beauty Spa\.?|Phnom Penh|WhatsApp|Telegram|E-mail|Google AI Mode|ChatGPT|Vincent Chevalier|Get found\.?|Get booked\.?|Instagram|Facebook|V and B Brétigny|Reel: ASMR Stop Scroll|moanabeautyspa-phnompenh\.com|[a-z ]+ in Phnom Penh|[A-Za-z ]+ Phnom Penh( City Center)?|where to [a-z ]+|Skip|EN|FR|KM)$')
WA, TG, MAIL = 'https://wa.me/33687723145', 'https://t.me/+33687723145', 'mailto:vincent@atelierpenh.com'
URL = {'/': '/km/', '/fully-booked': '/km/fully-booked', '/start-a-project': '/km/contact', '/case-study-moana': '/km/case-study-moana', '/case-study-han-mei': '/km/case-study-han-mei'}
CSS = '''<link rel="preload" href="/fonts/noto-sans-khmer-khmer-400-normal.woff2" as="font" type="font/woff2" crossorigin><style id="km-css">@font-face{font-family:"Noto Sans Khmer";src:url(/fonts/noto-sans-khmer-khmer-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Noto Sans Khmer";src:url(/fonts/noto-sans-khmer-khmer-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:'Newsreader';font-style:normal;font-weight:400 600;font-display:swap;src:url(/fonts/noto-sans-khmer-khmer-400-normal.woff2) format('woff2');unicode-range:U+1780-17FF,U+19E0-19FF,U+200B-200D,U+25CC}
@font-face{font-family:'Newsreader';font-style:italic;font-weight:400 500;font-display:swap;src:url(/fonts/noto-sans-khmer-khmer-400-normal.woff2) format('woff2');unicode-range:U+1780-17FF,U+19E0-19FF,U+200B-200D,U+25CC}
:root{--f-display:"Bricolage Grotesque","Noto Sans Khmer",system-ui,sans-serif;--f-body:"Newsreader","Noto Sans Khmer",Georgia,serif}
html[lang=km]{font-synthesis-style:none}
html[lang=km] body *{letter-spacing:0!important}
html[lang=km] body.pp-body h1,html[lang=km] body.pp-body h1 *{letter-spacing:-.025em!important}
html[lang=km] :is(.lang,.lang *,.crumbs,.crumbs *,figcaption,.note,.cur,.wrap>span,.pp-osm,.pp-cue){font-family:var(--f-display)}
html[lang=km] body{line-height:1.8}html[lang=km] :is(h1,h2,h3){line-height:1.45}
html[lang=km] :is(.pp-deal span,.pp-kick,figcaption,.pp-links em,.pp-links strong,.pp-links span,.pp-price,.pp-incl li,.st-t,th,td,.pp-src,.label,.legal,.btn){line-height:1.6!important}
html[lang=km] .ppw-call strong,html[lang=km] .ppw-call b{line-height:1.4}
html[lang=km] .ppl-1 span,html[lang=km] .ppl-2 span{font-size:12.5px}html[lang=km] .ppl-0 span{font-size:14px}
html[lang=km] .lang a[lang],html[lang=km] .lang span{font-size:12px}
@media(max-width:820px){html[lang=km] .ppl-1 span,html[lang=km] .ppl-2 span{font-size:11.5px}html[lang=km] .ppl-0 span{font-size:13px}}
.km-off{display:none!important}.km-btns{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 4px}.km-lede{margin:10px 0 0;color:#D5DEDA;font-size:16px}
.km-next{margin:34px 0 0;max-width:640px}.km-next b{display:block;margin-bottom:10px;font:600 17px/1.5 var(--f-display)}.km-next ol{margin:0;padding-left:1.2em}.km-next li{margin:6px 0}.km-next p{margin:14px 0 0}</style>'''
def nav(cur, en, fr):
    a = lambda href, t, k: '<a class="opt" href="%s"%s>%s</a>' % (href, ' aria-current="page"' if k == cur else '', t)
    return ('<nav aria-label="ម៉ឺនុយ">' + a('/km/fully-booked', 'កញ្ចប់សេវា', 'offer') + a('/km/#map', 'ស្នាដៃ', 'work') + a('/km/contact', 'ទំនាក់ទំនង', 'contact')
            + '<span class="lang"><span aria-current="true">ខ្មែរ</span><a href="%s" hreflang="en" lang="en">EN</a><a href="%s" hreflang="fr" lang="fr">FR</a></span><a class="btn cta" href="/km/contact">ទាក់ទងខ្ញុំ</a></nav>' % (en, fr))
FOOT = ('<div class="cols"><div><h2 class="foot-h">ទំព័រ</h2><ul><li><a href="/km/">ទំព័រដើម</a></li><li><a href="/km/fully-booked">Fully Booked · $999</a></li><li><a href="/km/case-study-han-mei">Han Mei Centre</a></li><li><a href="/km/case-study-moana">Moana Beauty Spa</a></li><li><a href="/km/contact">ទំនាក់ទំនង</a></li></ul></div>'
        '<div><h2 class="foot-h">ទាក់ទង</h2><ul><li><a href="%s" target="_blank" rel="noopener">Telegram</a></li><li><a href="%s" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="%s">vincent@atelierpenh.com</a></li><li>ភ្នំពេញ កម្ពុជា</li></ul></div>'
        '<div><h2 class="foot-h">ភាសា</h2><ul><li><a href="%%s" hreflang="en" lang="en">English</a></li><li><a href="%%s" hreflang="fr" lang="fr">Français</a></li></ul></div></div>'
        '<p class="legal">© 2026 Atelier Penh · ទីភ្នាក់ងារផ្សព្វផ្សាយពាណិជ្ជកម្មនៅភ្នំពេញ ដឹកនាំដោយជនជាតិបារាំង · <a href="mailto:vincent@atelierpenh.com">vincent@atelierpenh.com</a></p>' % (TG, WA, MAIL))
def chrome(s, cur, en, fr):
    """the Khmer menu and footer, the logo to the Khmer home"""
    i = s.index('<header class="top">'); j = s.index('</header>', i); h = s[i:j]
    h = re.sub(r'<nav\b.*?</nav>', lambda m: nav(cur, en, fr), h, count=1, flags=re.S).replace('<a class="logo" href="/"', '<a class="logo" href="/km/"', 1); s = s[:i] + h + s[j:]
    i = s.index('<div class="cols">', s.index('<footer')); j = s.index('</p>', s.index('<p class="legal">', i)) + 4
    return s[:i] + FOOT % (en, fr) + s[j:]
def head(s, title, desc, url, en, fr):
    s = re.sub(r'<html[^>]*>', '<html lang="km">', s, count=1); s = re.sub(r'<meta name="robots"[^>]*>', '', s)
    s = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % html.escape(title, quote=False), s, count=1)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % html.escape(desc), s, count=1)
    s = re.sub(r'<link rel="(?:canonical|alternate)"[^>]*>', '', s)
    alt = '<link rel="canonical" href="https://atelierpenh.com%s"><link rel="alternate" hreflang="km" href="https://atelierpenh.com%s"><link rel="alternate" hreflang="en" href="https://atelierpenh.com%s"><link rel="alternate" hreflang="fr" href="https://atelierpenh.com%s"><link rel="alternate" hreflang="x-default" href="https://atelierpenh.com%s">' % (url, url, en, fr, en)
    s = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="https://atelierpenh.com%s">' % url, s)
    s = re.sub(r'(?:<link rel="preload" href="/fonts/noto-sans-khmer[^>]*>)?<style id="km-css">.*?</style>', '', s, flags=re.S)
    s = s.replace('/js/cs.js?v=20261216a', '/js/cs.js?v=20261216a').replace('/css/ap-pin.css?v=10', '/css/ap-pin.css?v=12')
    return s.replace('</head>', alt + CSS + '</head>', 1)
LEFT = []
def tr(s, page):
    """every sentence of the page that has a Khmer twin is replaced; the others are listed"""
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', s, flags=re.S)
    def attr(m):
        v = html.unescape(m.group(2)).strip()
        if v in D: return '%s="%s"' % (m.group(1), html.escape(D[v]))
        if re.search(r'[A-Za-z]{3}', v) and not KEEP.match(v): LEFT.append((page, v))
        return m.group(0)
    for i, p in enumerate(parts):
        if not p: continue
        if p.startswith('<'):
            if not p.startswith(('<script', '<style')): parts[i] = re.sub(r'\b(alt|aria-label|placeholder)="([^"]*)"', attr, p)
            continue
        t = html.unescape(p); k = t.strip()
        if k in D: parts[i] = t[:len(t) - len(t.lstrip())] + html.escape(D[k], quote=False) + t[len(t.rstrip()):]
        elif re.search(r'[A-Za-z]{3}', k) and not KEEP.match(k): LEFT.append((page, k))
    return ''.join(parts)
def links(m):
    return re.sub(r'href="(/(?:fully-booked|start-a-project|case-study-moana|case-study-han-mei)?)"', lambda x: 'href="%s"' % URL[x.group(1)], m)
def main_of(s): i = s.index('<main'); j = s.index('</main>', i) + 7; return i, j
def write(path, s):
    assert '33 6 87' not in re.sub(r'<[^>]+>', ' ', s) and '+33687723145' not in re.sub(r'<[^>]+>', ' ', s)   # the phone number never shows as text
    open(os.path.join(SITE, path), 'w', encoding='utf-8').write(s); print('written', path, len(s) // 1024, 'KB')

# ---------- the home with the map ----------
s = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
m = re.search(r'<div class="pp-then".*?</ul><a [^>]*>[^<]*</a></div>', s, re.S); assert m   # Fully On, Fully Back and the 99 or 299 choice (Vincent, 16 Dec: in Khmer without proofreading)
k = re.sub(r'<a [^>]*>[^<]*</a></div>$', '</div>', m.group(0))   # no link: the Khmer offer page has no three-step section
for a, b in (('From year two, you choose: $99 a year for the site alone, $299 with the follow-up.', 'ចាប់ពីឆ្នាំទី 2 អ្នកជ្រើសរើស៖ $99 ក្នុងមួយឆ្នាំ សម្រាប់តែគេហទំព័រ ឬ $299 រួមទាំងសេវាតាមដាន។'),
             ('Next, when you need it', 'ជំហានបន្ទាប់'), ('coming soon', 'ឆាប់ៗនេះ'), ('· later', '· ពេលក្រោយ'),
             ('Your social media put in order, ads, and a bot that answers.', 'រៀបចំបណ្តាញសង្គមរបស់អ្នក ការផ្សាយពាណិជ្ជកម្ម និង bot ឆ្លើយតបស្វ័យប្រវត្តិ។'),
             ('A loyalty card on your customers’ phones.', 'កាតសន្សំពិន្ទុនៅលើទូរសព្ទរបស់ភ្ញៀវអ្នក។')):
    assert a in k, a; k = k.replace(a, b)
s = s.replace(m.group(0), k)
s = head(s, D['Atelier Penh · Advertising agency in Phnom Penh'], D['Atelier Penh, advertising agency in Phnom Penh: brand strategy, logo and guidelines, websites and apps, social media, Meta and Google ads.'], '/km/', '/', '/fr')
i, j = main_of(s); m = s[i:j]
a = m.index('<article class="pp-step" data-ch="you"'); b = m.index('<div class="pp-card pp-you">', a) + len('<div class="pp-card pp-you">'); c = m.index('</div></article>', b)
YOU = ('<p class="label">អាជីវកម្មរបស់អ្នក</p><h3>ចង់ឱ្យភ្ញៀវរកអ្នកឃើញដែរទេ? <em>សរសេរមកខ្ញុំ។</em></h3><p class="km-lede">ប្រាប់ខ្ញុំឈ្មោះអាជីវកម្មរបស់អ្នក។ ខ្ញុំនឹងមើលថាអ្នកបង្ហាញខ្លួនយ៉ាងណាលើ Google លើ Maps និងក្នុង ChatGPT រួចផ្ញើរូបថតអេក្រង់ជូនអ្នកដោយឥតគិតថ្លៃ។</p>'
       '<div class="km-btns"><a class="btn solid" href="%s" target="_blank" rel="noopener">Telegram</a><a class="btn" href="%s" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="%s">អ៊ីមែល</a></div>'
       '<p class="pp-re">អ្នកអាចសរសេរជាភាសាខ្មែរ អង់គ្លេស ឬបារាំង។ ខ្ញុំឆ្លើយតបដោយខ្លួនឯងក្នុង 24 ម៉ោង 7 ថ្ងៃក្នុងមួយសប្តាហ៍។ ការពិនិត្យគឺឥតគិតថ្លៃ ហើយគ្មានកាតព្វកិច្ច។</p>' % (TG, WA, MAIL))
keepJS = m[b:c]                                   # the pin search, the free check and the form: the scripts of the map need them in the page
m = tr(m[:b], 'home') + YOU + '<div class="km-off" hidden aria-hidden="true">' + keepJS + '</div>' + tr(m[c:], 'home')
s = chrome(s[:i] + links(m) + s[j:], '', '/', '/fr')
write('km/index.html', s); write('km.html', s)

# ---------- the two case studies ----------
for name, fr in (('case-study-moana', '/etude-de-cas-moana'), ('case-study-han-mei', '/etude-de-cas-han-mei')):
    s = open(os.path.join(SITE, name + '.html'), encoding='utf-8').read()
    t = html.unescape(re.search(r'<title>([^<]*)</title>', s).group(1)); d = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))
    s = head(s, D[t], D[d], '/km/' + name, '/' + name, fr)
    i, j = main_of(s); s = chrome(s[:i] + links(tr(s[i:j], name)) + s[j:], 'work', '/' + name, fr)
    write('km/%s.html' % name, s)

# ---------- contact: a short page of its own ----------
s = open(os.path.join(SITE, 'km/contact.html'), encoding='utf-8').read()
s = re.sub(r'<div class="kmnote">.*?</div>', '', s, flags=re.S)
s = head(s, 'ទាក់ទង · Atelier Penh', 'ទាក់ទង Atelier Penh នៅភ្នំពេញ តាម Telegram, WhatsApp ឬអ៊ីមែល។ ឆ្លើយតបក្នុង 24 ម៉ោង 7 ថ្ងៃក្នុងមួយសប្តាហ៍។ ពិនិត្យឥតគិតថ្លៃជាមុន។', '/km/contact', '/start-a-project', '/demarrer-un-projet')
i, j = main_of(s)
MAIN = ('<main id="main">\n<section class="hero"><div class="wrap"><p class="crumbs"><a href="/km/">ទំព័រដើម</a> <span>/</span> <span>ទំនាក់ទំនង</span></p><p class="label" style="margin-top:18px">ទំនាក់ទំនង</p>'
        '<h1>ប្រាប់ខ្ញុំអំពីអាជីវកម្មរបស់អ្នក។ <em>ខ្ញុំឆ្លើយតបក្នុង 24 ម៉ោង។</em></h1><p class="lede">ផ្ញើសារមកខ្ញុំតាម Telegram ឬ WhatsApp ជាភាសាខ្មែរ អង់គ្លេស ឬបារាំង។ ខ្ញុំឈ្មោះ Vincent ហើយខ្ញុំឆ្លើយតបដោយខ្លួនឯង 7 ថ្ងៃក្នុងមួយសប្តាហ៍។</p>'
        '<div class="cta"><a class="btn solid" href="%s" target="_blank" rel="noopener">Telegram</a><a class="btn" href="%s" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="%s">អ៊ីមែល</a></div>'
        '<div class="km-next"><b>បន្ទាប់ពីអ្នកផ្ញើសារ</b><ol><li>ក្នុង 24 ម៉ោង៖ ខ្ញុំឆ្លើយតបសាររបស់អ្នក។</li><li>ក្នុង 48 ម៉ោង៖ ការពិនិត្យឥតគិតថ្លៃ ថាអ្នកបង្ហាញខ្លួនយ៉ាងណាលើ Google លើ Maps និងក្នុង ChatGPT ដោយមានរូបថតអេក្រង់។</li><li>បន្ទាប់មក៖ យើងជួបគ្នានៅកន្លែងរបស់អ្នកក្នុងភ្នំពេញ ហើយអ្នកទទួលបានតម្លៃច្បាស់លាស់ជាលាយលក្ខណ៍អក្សរ។</li></ol>'
        '<p>បង់ប្រាក់តាម ABA ឬ KHQR · Fully Booked៖ 40%% ពេលចាប់ផ្តើម 60%% ពេលប្រគល់ជូន · គម្រោងផ្សេងទៀត៖ 50%% និង 50%%</p></div></div></section>\n</main>' % (TG, WA, MAIL))
write('km/contact.html', chrome(s[:i] + MAIN + s[j:], 'contact', '/start-a-project', '/demarrer-un-projet'))

# ---------- the Khmer offer page: the same menu and footer as the others ----------
p = 'km/fully-booked.html'; s = open(os.path.join(SITE, p), encoding='utf-8').read()
s = s.replace('/js/cs.js?v=20261216a', '/js/cs.js?v=20261216a')
write(p, s if 'ម៉ឺនុយ' in s else chrome(s, 'offer', '/fully-booked', '/offre-fully-booked'))
# ---------- the English and French pages point to their Khmer twin: the language switch and the hreflang line ----------
TWINS = (('fully-booked.html', 'offre-fully-booked.html', '/km/fully-booked'), ('start-a-project.html', 'demarrer-un-projet.html', '/km/contact'),
         ('case-study-moana.html', 'etude-de-cas-moana.html', '/km/case-study-moana'), ('case-study-han-mei.html', 'etude-de-cas-han-mei.html', '/km/case-study-han-mei'))
for en, fr, km in TWINS:
    for p in (en, fr):
        s = open(os.path.join(SITE, p), encoding='utf-8').read()
        if 'hreflang="km"' in s: continue
        i = s.index('<link rel="alternate" hreflang="x-default"'); s = s[:i] + '<link rel="alternate" hreflang="km" href="https://atelierpenh.com%s">\n' % km + s[i:]
        m = re.search(r'<span class="lang">(.*?)(</span><a class="btn cta")', s, re.S); s = s[:m.start()] + '<span class="lang l3">' + m.group(1) + '<a href="%s" hreflang="km" lang="km">ខ្មែរ</a>' % km + s[m.start(2):]   # l3: on a phone the switch lists only the other two languages (css/ap-pin.css)
        s = s.replace('/css/ap-pin.css?v=10', '/css/ap-pin.css?v=12')
        open(os.path.join(SITE, p), 'w', encoding='utf-8').write(s); print('Khmer link added to', p)
assert 'hreflang="km"' in open(os.path.join(SITE, 'home-classic.html'), encoding='utf-8').read(), 'the source of the home has lost its Khmer link'
# ---------- the sitemap ----------
p = os.path.join(SITE, 'sitemap.xml'); s = open(p, encoding='utf-8').read(); add = ''
for u in ('/km/', '/km/contact', '/km/case-study-moana', '/km/case-study-han-mei'):
    if '<loc>https://atelierpenh.com%s</loc>' % u not in s: add += '<url><loc>https://atelierpenh.com%s</loc><lastmod>2026-12-15</lastmod></url>\n' % u
if add: open(p, 'w', encoding='utf-8').write(s.replace('</urlset>', add + '</urlset>')); print('sitemap: Khmer pages added')
seen = set(); LEFT = [x for x in LEFT if not (x in seen or seen.add(x))]
print(len(LEFT), 'sentences left in English:'); [print('  ', a, '|', b[:110]) for a, b in LEFT]

"""Writes the two sound buttons (menu, and under the first title) in the five homes, so that their place is kept from the first paint.
js/ap-site.js used to add them once loaded: the menu and the whole hero jumped (layout shift 0.20 on the Khmer home on a phone, 0.04 on the French one).
The script finds them, sets their state and the words; same words here as W in js/ap-site.js. Run after mk_home.py and mk_km.py: python3 tools/mk_sound.py ."""
import re, sys, os
SITE = sys.argv[1]
W = {'en': ('Turn the sound on', 'With sound', 'Sound'), 'fr': ('Mettre le son', 'Avec le son', 'Son'), 'km': ('បើកសំឡេង', 'បើកសំឡេង', 'សំឡេង')}
BARS = '<span class="sb" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
OFF = '<noscript><style>.snd,.hx-snd{display:none!important}</style></noscript>'   # without JavaScript they would do nothing
for f in ('index.html', 'fr.html', 'lab.html', 'km.html', 'km/index.html'):
    p = os.path.join(SITE, f); s = open(p, encoding='utf-8').read()
    s = re.sub(r'<button type="button" class="(?:snd|hx-snd)".*?</button>', '', s, flags=re.S).replace(OFF, '')
    on, line, sm = W[re.search(r'<html[^>]*lang="(\w+)"', s).group(1)]
    nav = '<button type="button" class="snd" aria-pressed="false" aria-label="%s" title="%s">%s</button>' % (on, on, BARS)
    hero = '<button type="button" class="hx-snd" aria-pressed="false">%s<span class="sl"><b>%s</b><i>%s</i></span></button>' % (BARS, line, sm)
    s, n = re.subn(r'(<header class="top">.*?<nav[^>]*>.*?)(<span class="lang)', lambda m: m.group(1) + nav + m.group(2), s, count=1, flags=re.S); assert n == 1, f
    s, n = re.subn(r'(<div class="cta"><a class="btn solid"[^>]*>(?:(?!</div>).)*?<a class="lx-how"(?:(?!</div>).)*?</a>)(</div>)', lambda m: m.group(1) + hero + m.group(2), s, count=1, flags=re.S); assert n == 1, f
    s = s.replace('</head>', OFF + '</head>', 1)
    open(p, 'w', encoding='utf-8').write(s); print('sound buttons ->', f)

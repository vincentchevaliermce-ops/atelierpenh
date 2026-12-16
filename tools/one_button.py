#!/usr/bin/env python3
"""One main button on the whole site (Vincent, 16 Dec 2026, "2a"): the free check, same words, same place (the map of the home, #contact).
   python3 tools/one_button.py .     can be run again at any time; run it BEFORE tools/build_all.sh (it also edits home-classic.html and fr-classic.html)
Second buttons (Telegram, WhatsApp, the offer, "Ask a question", case studies) keep their words. The Khmer pages keep their contact button: they have no live check."""
import sys, os, re, glob
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
EN = ('Get my free check', 'Free check', '/#contact'); FR = ('Recevoir mon bilan gratuit', 'Bilan gratuit', '/fr#contact')
OLD = {'Start a project', 'Lancer un projet', 'I want Fully Booked', 'Je veux Fully Booked', 'Get my free check', 'Get my free check (WhatsApp)', 'Recevoir mon bilan gratuit', 'Recevoir mon bilan gratuit (WhatsApp)',
       'Get mine, free', 'Recevoir le mien, gratuit', 'Pin your business on the map', 'Votre commerce sur la carte'}
GEN = {'index.html', 'fr.html', 'lab.html', 'km.html'}   # made by tools/build_all.sh
n = 0
for f in sorted(glob.glob(os.path.join(SITE, '*.html'))):
    b = os.path.basename(f)
    if b in GEN: continue
    o = open(f, encoding='utf-8', newline='').read(); L = FR if re.search(r'<html[^>]*lang="fr', o) else EN
    def fix(m):
        global n
        a, t = m.group(1), m.group(2); c = re.search(r'class="([^"]*)"', a)
        if not c or 'btn' not in c.group(1).split(): return m.group(0)
        plain = re.sub(r'<[^>]+>', '', t).replace('→', '').strip()
        if 'cta' in c.group(1).split(): t2 = '<span class="cta-l">%s</span><span class="cta-s">%s</span>' % L[:2]
        elif plain in OLD:
            t2 = re.sub(r'<svg class="waic".*?</svg>', '', t, flags=re.S); k = re.search(r'[^<>]*\S[^<>]*(?=<|$)', re.sub(r'<svg.*?</svg>', lambda x: ' ' * len(x.group(0)), t2, flags=re.S)); t2 = t2.replace(re.sub(r'→', '', k.group(0)).strip(), L[0], 1).replace('→', '').rstrip() if k else L[0]
        else: return m.group(0)
        a2 = re.sub(r'href="[^"]*"', 'href="%s"' % L[2], a); a2 = re.sub(r'\s(?:target|rel)="[^"]*"', '', a2); a2 = a2.replace('btn solid wa', 'btn solid')
        n += (a2 + t2) != (a + t); return '<a %s>%s</a>' % (a2, t2)
    s = re.sub(r'<a ([^>]*)>(.*?)</a>', fix, o, flags=re.S)
    if s != o: open(f, 'w', encoding='utf-8', newline='').write(s)
print('one button:', n, 'changed')

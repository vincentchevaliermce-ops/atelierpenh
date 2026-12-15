#!/usr/bin/env python3
"""Atelier Penh · publish the AI-visibility measure of tools/ai_visibility.json everywhere it shows (Vincent, 15 Dec 2026: every Monday).
   python3 -I tools/ai_weekly.py .          rewrites the block of the four case studies, then runs the factories of the home (EN, lab, FR) and of the Khmer pages
It changes no figure by itself: the measure is typed in ai_visibility.json first (date, named / rank / of for the 16 answers)."""
import sys, os, re, json, subprocess
SITE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.'); sys.path.insert(0, os.path.join(SITE, 'tools'))
import ai_vis as V
D = V.DATA
assert re.fullmatch(r'\d{4}-\d\d-\d\d', D['date']), 'date: YYYY-MM-DD'
for c in V.CL:
    Q = V.qs(c); assert len(Q) == 4, (c, 'four questions')
    for q in Q:
        for a in V.A:
            x = q[a]; assert isinstance(x.get('named'), bool), (c, q['q'], a)
            assert not x['named'] and 'rank' not in x and 'of' not in x or x['named'] and all(isinstance(x[k], int) and x[k] >= 1 for k in ('rank', 'of') if k in x), (c, q['q'], a, x)
            assert not ('of' in x and 'rank' not in x) and not ('of' in x and x['rank'] > x['of']), (c, q['q'], a, x)
H = D.setdefault('history', []); now = {'date': D['date'], **{c: V.count(c)[0] for c in V.CL}}
if H and H[-1]['date'] == D['date']: H[-1] = now
else: assert not H or H[-1]['date'] < D['date'], 'the date goes forward'; H.append(now)
json.dump(D, open(os.path.join(SITE, 'tools/ai_visibility.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for c, k in V.CL.items():
    for lang in ('en', 'fr'):
        p = os.path.join(SITE, k[lang]); s = open(p, encoding='utf-8').read(); s2, n = V.BLOCK_RE[lang].subn(lambda m: V.block(c, lang), s); assert n == 1, (k[lang], n)
        if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
        print('block', k[lang], 'changed' if s2 != s else 'same')
run = lambda *a: subprocess.run([sys.executable, '-I', *a], cwd=SITE, check=True, capture_output=True, text=True).stdout.strip().splitlines()[-1]
for mode in ('home', 'lab', 'fr'): print(run('tools/mk_home.py', '.', mode))
print(run('tools/mk_km.py', '.'))
print(run('tools/mk_launch.py', '.'))   # the launch counter, always last
# what must now be on the pages
rd = lambda f: open(os.path.join(SITE, f), encoding='utf-8').read()
for c, k in V.CL.items():
    assert V.home_line(c, 'en') in rd('index.html') and V.home_line(c, 'fr') in rd('fr.html') and V.home_line(c, 'km') in rd('km/index.html'), c
    assert V.para(c, 'en') in rd(k['en']) and V.para(c, 'fr') in rd(k['fr']) and V.para(c, 'km') in rd('km/' + k['en']), c
assert rd('index.html').count('AI answers checked on ' + V.date('en')) == 2 and rd('km/index.html').count('ចម្លើយ AI ត្រូវបានពិនិត្យនៅ' + V.date('km')) == 2
print('measure of %s published in the files: %s' % (D['date'], ', '.join('%s %d of %d' % (c, *V.count(c)) for c in V.CL)))
print('history:', ' | '.join('%s moana %d, hanmei %d' % (h['date'], h['moana'], h['hanmei']) for h in H[-6:]))

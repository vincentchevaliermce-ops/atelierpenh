#!/usr/bin/env python3
"""The launch counter: "2 of 5 places taken" (Vincent, 18 Dec 2026: $990 for the first 5 clients, then $1,490; in return a Google review, a short video and the right to publish the figures). One number to change, in tools/launch.json ("taken"), then from the site root:
    python3 tools/mk_launch.py .
Run it LAST, after mk_home.py and mk_km.py (ai_weekly.py already does). It can be run again at any time: it replaces what it wrote before,
between the <!--launch--> marks. Only count clients who really signed. When every place is taken it removes the counter and says so:
the prices on the site must then be changed by hand."""
import sys, os, re, json, glob
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
L = json.load(open(os.path.join(SITE, 'tools/launch.json'), encoding='utf-8'))
T, N = int(L['taken']), int(L['places']); LEFT = N - T; assert 0 <= T <= N
P, Y = L['then_first_year'], L['then_per_year']; usd = f'{int(P):,}'; eur = f'{int(P):,}'.replace(',', ' ')
W = lambda n, one, many: one if n == 1 else many
TEXT = {
  'en': (f'<s style="opacity:.75">${usd}</s> Launch price for the first {N} clients', f'<b>{T} of {N}</b> {W(T, "place", "places")} taken. {LEFT} left.', f'After that: ${usd} the first year, then $49 a month or ${Y} a year.',
         'Offered to these clients: a photo session at your place. In return: a Google review, a short video and your results shown as a case study.'),
  'fr': (f'<s style="opacity:.75">{eur} $</s> Prix de lancement pour les {N} premiers clients', f'<b>{T} sur {N}</b>, {W(LEFT, "il reste 1 place", f"il reste {LEFT} places")}.', f'Ensuite : {eur} $ la première année, puis 49 $ par mois ou {Y} $ par an.',
         'Offert à ces clients : une séance photo chez vous. En échange : un avis Google, une courte vidéo et vos résultats publiés en étude de cas.'),
  'km': (f'<s style="opacity:.75">${usd}</s> តម្លៃពិសេសសម្រាប់អតិថិជន {N} ដំបូង', f'បានកក់ហើយ <b>{T}</b> ក្នុងចំណោម <b>{N}</b>។ នៅសល់ {LEFT} កន្លែង។', f'បន្ទាប់មក៖ ${usd} សម្រាប់ឆ្នាំដំបូង រួច $49 ក្នុងមួយខែ ឬ ${Y} ក្នុងមួយឆ្នាំ។', ''),   # the "in return" line is not written in Khmer yet (to be reviewed by a native speaker first)
  'zh': (f'<s style="opacity:.75">${usd}</s> 前 {N} 位客户享受开业价', f'已签 <b>{T}</b> 位，共 <b>{N}</b> 个名额。还剩 {LEFT} 个。', f'之后：第一年 ${usd}，之后每月 $49 或每年 ${Y}。',
         '这几位客户另送：上门拍一次照片。作为交换：一条谷歌好评、一段短视频，并允许把你的结果作为案例公开。'),
}
def block(lang):
    a, b, c, d = TEXT[lang]
    dots = ''.join(f'<i style="width:16px;height:16px;border-radius:50%;box-sizing:border-box;border:2px solid #EE8A33;{"background:#EE8A33" if i < T else ""}"></i>' for i in range(N))
    s = 'style="display:block;color:{};font:{} var(--f-display);margin:{}"'
    return (f'<!--launch--><div class="launch" style="margin:0 0 24px;max-width:430px"><span {s.format("#fff", "600 16px/1.4", "0 0 10px")}>{a}</span>'
            f'<span aria-hidden="true" style="display:flex;flex-wrap:wrap;gap:7px;margin:0 0 10px">{dots}</span>'
            f'<span {s.format("#fff", "500 15px/1.5", "0")}>{b}</span><span {s.format("#9DB4AE", "500 14px/1.5", "2px 0 0")}>{c}</span>'
            + (f'<span {s.format("#9DB4AE", "500 14px/1.5", "8px 0 0")}>{d}</span>' if d else '') + '</div><!--/launch-->')
n = 0
for f in sorted(glob.glob(os.path.join(SITE, '*.html')) + glob.glob(os.path.join(SITE, 'km/*.html')) + glob.glob(os.path.join(SITE, 'zh/*.html'))):
    if os.path.basename(f) in ('home-classic.html', 'fr-classic.html'): continue   # sources of the home
    o = open(f, encoding='utf-8', newline='').read(); s = re.sub(r'<!--launch-->.*?<!--/launch-->', '', o, flags=re.S)
    if LEFT:
        lang = re.search(r'<html[^>]*\blang="(\w\w)', s); B = block(lang.group(1) if lang and lang.group(1) in TEXT else 'en')
        s = re.sub(r'(<p class="(?:ofr-p|pp-price)">.*?</p>)', lambda m: m.group(1) + B, s, flags=re.S)
        if os.path.basename(f) in ('fully-booked.html', 'offre-fully-booked.html'):   # and at the top of the offer page
            s = re.sub(r'(<section class="hero">.*?<p class="lede">.*?</p>)', lambda m: m.group(1) + B.replace('margin:0 0 24px', 'margin:26px 0 0'), s, count=1, flags=re.S)
    n += s.count('<!--launch-->')
    if s != o: open(f, 'w', encoding='utf-8', newline='').write(s)
print(f'launch counter {T}/{N}: {n} places on the site' if LEFT else f'launch counter {T}/{N}: FULL, removed. Change the prices.')

"""Atelier Penh · the AI-visibility figures of the two clients, from ONE file: tools/ai_visibility.json (15 Dec 2026, Vincent: "3b", measured again every Monday).
Used by tools/mk_home.py (the line 03 of each client and the date of the note), tools/mk_km.py (the Khmer of every sentence that moves)
and tools/ai_weekly.py (the block "Seen in AI answers" of the four case studies). The example check (tools/mk_check.py) is a dated example: it does not move.
To publish a new measure: edit ai_visibility.json, then   python3 -I tools/ai_weekly.py .   Nothing else is edited by hand."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(HERE, 'ai_visibility.json'), encoding='utf-8'))
M_EN = 'January February March April May June July August September October November December'.split()
M_FR = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()
M_KM = 'មករា កុម្ភៈ មីនា មេសា ឧសភា មិថុនា កក្កដា សីហា កញ្ញា តុលា វិច្ឆិកា ធ្នូ'.split()
def date(lang):
    y, m, d = (int(x) for x in DATA['date'].split('-'))
    return {'en': '%d %s %d' % (d, M_EN[m - 1], y), 'fr': '%s %s %d' % ('1er' if d == 1 else d, M_FR[m - 1], y), 'km': 'ថ្ងៃទី %d ខែ%s ឆ្នាំ %d' % (d, M_KM[m - 1], y)}[lang]
CL = {
 'moana': dict(art='pp-moana', name='Moana Beauty Spa', fem=True, en='case-study-moana.html', fr='etude-de-cas-moana.html',
               who={'en': 'a customer', 'fr': 'qu’un client pourrait poser', 'km': 'ភ្ញៀវ'}, more={'en': '', 'fr': '', 'km': ''}),
 'hanmei': dict(art='pp-han-mei', name='Han Mei Centre', fem=False, en='case-study-han-mei.html', fr='etude-de-cas-han-mei.html',
               who={'en': 'a parent or a student', 'fr': 'qu’un parent ou un élève pourrait poser', 'km': 'ឪពុកម្តាយ ឬសិស្ស'},
               # the Google Maps rank is NOT part of the weekly measure: it keeps its own date
               more={'en': ' On Google Maps on 15 December 2026, it came first or second for “Chinese calligraphy class Phnom Penh”, depending on the account.',
                     'fr': ' Sur Google Maps le 15 décembre 2026, il sort premier ou deuxième pour « Chinese calligraphy class Phnom Penh », selon le compte.',
                     'km': ' លើ Google Maps នៅថ្ងៃទី 15 ខែធ្នូ ឆ្នាំ 2026 សាលាជាប់លេខ 1 ឬ 2 សម្រាប់ “Chinese calligraphy class Phnom Penh” អាស្រ័យលើគណនី។'}),
}
A = ('google', 'chatgpt')
def qs(c): return DATA['clients'][c]['questions']
def count(c, a=None): return sum(1 for q in qs(c) for x in (A if a is None else (a,)) if q[x]['named']), len(qs(c)) * (2 if a is None else 1)
def nth(n): return '%d%s' % (n, 'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th'))
def cell(x, lang, fem):
    r, of = x.get('rank'), x.get('of'); e = 'e' if fem else ''
    if not x['named']: return {'en': 'Not named', 'fr': 'Absent' + e, 'km': 'គ្មានឈ្មោះ'}[lang]
    if r == 1: return {'en': 'Named first' + (', of %d' % of if of else ''), 'fr': 'Cité%s en premier' % e + (', sur %d' % of if of else ''), 'km': 'មានឈ្មោះលេខ 1' + (' ក្នុងចំណោម %d' % of if of else '')}[lang]
    if r: return {'en': 'Named, %s' % nth(r) + (' of %d' % of if of else ''), 'fr': 'Cité%s, %de' % (e, r) + (' sur %d' % of if of else ''), 'km': 'មានឈ្មោះ លេខ %d' % r + (' ក្នុងចំណោម %d' % of if of else '')}[lang]
    return {'en': 'Named', 'fr': 'Cité' + e, 'km': 'មានឈ្មោះ'}[lang]
def of(n, t, lang): return {'en': '%d of %d', 'fr': '%d sur %d', 'km': '%d លើ %d'}[lang] % (n, t)
def home_line(c, lang):
    n, t = count(c)
    return {'en': 'Named in %d of %d AI answers tested', 'fr': ('Citée' if CL[c]['fem'] else 'Cité') + ' dans %d réponses d’IA sur %d testées', 'km': 'មានឈ្មោះក្នុងចម្លើយ AI %d លើ %d ដែលបានសាកល្បង'}[lang] % (n, t)
def para(c, lang):
    n, t = count(c); k = CL[c]; e = 'e' if k['fem'] else ''
    if lang == 'en':
        s = 'On %s I asked two AI assistants four questions %s could ask, once each: Google AI Mode signed out, and ChatGPT with web search and no memory. ' % (date('en'), k['who']['en'])
        s += k['name'] + (' was named in all %d answers.' % t if n == t else ' was not named in any of the %d answers.' % t if n == 0 else ' was named in %d answer%s out of %d.' % (n, '' if n == 1 else 's', t))
    elif lang == 'fr':
        s = 'Le %s, j’ai posé à deux assistants IA quatre questions %s, une fois chacune : Google AI Mode sans compte, et ChatGPT avec recherche web et sans mémoire. ' % (date('fr'), k['who']['fr'])
        s += k['name'] + (' est cité%s dans les %d réponses.' % (e, t) if n == t else ' n’est cité%s dans aucune des %d réponses.' % (e, t) if n == 0 else ' est cité%s dans %d réponse%s sur %d.' % (e, n, '' if n == 1 else 's', t))
    else:
        s = 'នៅ%s ខ្ញុំបានសួរជំនួយការ AI ពីរ នូវសំណួរ 4 ដែល%sអាចសួរ ម្តងមួយសំណួរ៖ Google AI Mode ដោយមិនចូលគណនី និង ChatGPT ដែលស្វែងរកលើអ៊ីនធឺណិត ដោយគ្មានការចងចាំ។ ' % (date('km'), k['who']['km'])
        s += k['name'] + (' មានឈ្មោះក្នុងចម្លើយទាំង %d។' % t if n == t else ' គ្មានឈ្មោះក្នុងចម្លើយទាំង %d ទេ។' % t if n == 0 else ' មានឈ្មោះក្នុងចម្លើយ %d លើ %d។' % (n, t))
    return s + k['more'][lang]
HONEST = {'en': 'AI answers change with the person and the day. This is a snapshot, not a ranking. I ask again every Monday.',
          'fr': 'Les réponses d’une IA changent selon la personne et le jour. C’est une photo, pas un classement. Je repose les questions chaque lundi.',
          'km': 'ចម្លើយរបស់ AI ប្រែប្រួលទៅតាមអ្នកសួរ និងថ្ងៃ។ នេះជារូបភាពនៅពេលមួយ មិនមែនជាចំណាត់ថ្នាក់ទេ។ ខ្ញុំសួរម្តងទៀតរៀងរាល់ថ្ងៃច័ន្ទ។'}
H3 = {'en': 'Seen in AI answers', 'fr': 'Visible dans les IA'}; TH = {'en': 'Question asked', 'fr': 'Question posée'}
STYLE = '<style>.ai-t{width:100%;border-collapse:collapse;margin:14px 0 10px;font-size:15px;line-height:1.4}.ai-t th,.ai-t td{text-align:left;padding:10px 12px;border-bottom:1px solid rgba(19,42,40,.16);vertical-align:top}.ai-t th{font:600 12px/1.3 var(--f-display);letter-spacing:.08em;text-transform:uppercase}.ai-t td:first-child{font-style:italic}.ai-t tfoot td{font-weight:600;font-style:normal;border-bottom:0}</style>'
def block(c, lang):
    """the block of a case study, from its small title to the note under the table"""
    fem = CL[c]['fem']; rows = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (q['q'], cell(q['google'], lang, fem), cell(q['chatgpt'], lang, fem)) for q in qs(c))
    foot = '<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (cell({'named': True}, lang, fem), of(*count(c, 'google'), lang), of(*count(c, 'chatgpt'), lang))
    return ('<h3 style="margin:36px 0 8px">%s</h3><p>%s</p>%s<div style="overflow-x:auto"><table class="ai-t"><thead><tr><th scope="col">%s</th><th scope="col">Google AI Mode</th><th scope="col">ChatGPT</th></tr></thead><tbody>%s</tbody><tfoot>%s</tfoot></table></div><p class="honest">%s</p>'
            % (H3[lang], para(c, lang), STYLE, TH[lang], rows, foot, HONEST[lang]))
BLOCK_RE = {lang: re.compile(r'<h3 style="margin:36px 0 8px">%s</h3>.*?<p class="honest">.*?</p>' % re.escape(H3[lang]), re.S) for lang in ('en', 'fr')}
D_EN = re.compile(r'(AI answers checked on )\d{1,2} [A-Z][a-z]+ \d{4}'); D_FR = re.compile(r'(Réponses d’IA vérifiées le )\d{1,2}(?:er)? \S+ \d{4}'); D_KM = re.compile(r'(ចម្លើយ AI ត្រូវបានពិនិត្យនៅ)ថ្ងៃទី \d{1,2} ខែ\S+ ឆ្នាំ \d{4}')
L_EN = re.compile(r'Named in \d+ of \d+ AI answers tested'); L_FR = re.compile(r'Citée? dans \d+ réponses d’IA sur \d+ testées')
def apply_home(s, mode):
    """mk_home.py writes its page with the figures of 15 December; this puts today's in: line 03 of each client, the date of the two notes"""
    lang = 'fr' if mode == 'fr' else 'en'
    for c, k in CL.items():
        i = s.index('id="%s"' % k['art']); j = s.index('</article>', i)
        seg, n = (L_FR if lang == 'fr' else L_EN).subn(home_line(c, lang), s[i:j]); assert n >= 1, ('line 03 not found', c, lang); s = s[:i] + seg + s[j:]
    s, n = (D_FR if lang == 'fr' else D_EN).subn(lambda m: m.group(1) + date(lang), s); assert n == 2, ('the two notes', lang, n)
    return s
def km_pairs(D):
    """English sentence -> Khmer sentence, for every sentence that moves with the measure. D: the fixed pairs (tools/km_strings.json)"""
    P = {}
    for c, k in CL.items():
        P[home_line(c, 'en')] = home_line(c, 'km'); P[para(c, 'en')] = para(c, 'km')
        for q in qs(c):
            for a in A: P[cell(q[a], 'en', k['fem'])] = cell(q[a], 'km', k['fem'])
        for a in A: n, t = count(c, a); P[of(n, t, 'en')] = of(n, t, 'km')
    P[HONEST['en']] = HONEST['km']
    for a, b in D.items():                                   # the two notes of the home: same sentence, new date
        if D_EN.search(a): assert D_KM.search(b), a[:60]; P[D_EN.sub(lambda m: m.group(1) + date('en'), a)] = D_KM.sub(lambda m: m.group(1) + date('km'), b)
    return P

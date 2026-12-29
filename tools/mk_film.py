#!/usr/bin/env python3
"""Atelier Penh · the Fully Booked film (23 Dec 2026, Vincent: the new 75-second film replaces the old 33-second one on the site).

The old film showed "x3 revenue", "10 -> 95 reviews" and $999 / $1,000. One film now serves every page: vertical, English voice,
with subtitles in the language of the page (on by default everywhere but in English, where the visitor can turn them on).
  img/fully-booked-film-v12b.mp4 / .webp    the film without the Facebook "Comment YES" ending, and its cover
  img/fully-booked-film-v12b.<lang>.vtt     subtitles, written here from CUES
Rewrites the #film section, the "Watch the film" button and the VideoObject of the pages below. Can be run again and again.
Run from the site root, after tools/mk_zh.py:  python3 tools/mk_film.py .
v12b (23 Dec 2026, afternoon): loyalty card included, $49 a month after the first year, and the real Google listing of Moana
(4.9 stars, 103 reviews on 23 Dec 2026) in the picture. Same voice, same timing. New file name, so that no browser keeps the old one.
"3 places left" is burned into the picture and said by the voice: when tools/launch.json changes, the film has to be made again
(sources: project folder prospection/video-v12/sources, parameter site=1)."""
import json, os, re, sys, textwrap

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
V, WEB, SEC = 'fully-booked-film-v12b', 'https://atelierpenh.com/img/', 'PT1M16S'
UPLOADED = '2026-12-23T16:34:12+07:00'  # when this file went online, Phnom Penh time; Google wants the time and the time zone. Change it with V

T = {  # label, heading, text, note under the text, button, aria label, subtitles name, "Watch the film" button
    'en': ('The offer in 75 seconds', 'From a Google search to a booked slot.',
           'It is 11 pm, a client wants to book. See how she finds you, books on her own, and what you see on your phone the next morning.',
           '75 seconds, sound on. English subtitles available.', '<a class="btn solid" href="/#contact">Get my free check</a>',
           'Fully Booked, the offer in 75 seconds', 'English', 'Watch the film · 75 s'),
    'fr': ('L’offre en 75 secondes', 'D’une recherche Google à un créneau réservé.',
           'Il est 23 h, une cliente veut réserver. Regardez comment elle vous trouve, réserve seule, et ce que vous voyez sur votre téléphone le lendemain matin.',
           '75 secondes, avec le son. Voix en anglais, sous-titres en français.', '<a class="btn solid" href="/fr#contact">Recevoir mon bilan gratuit</a>',
           'Fully Booked, l’offre en 75 secondes', 'Français', 'Voir le film · 75 s'),
    'km': ('ការផ្ដល់ជូនក្នុង ៧៥ វិនាទី', 'ពីការស្វែងរកលើ Google ដល់ការកក់។',
           'ភ្ញៀវស្វែងរក រកឃើញអ្នក ហើយកក់ដោយខ្លួនឯង។ ទូរស័ព្ទរបស់អ្នកទទួលដំណឹង ហើយកាលវិភាគកាន់តែពេញ។',
           '៧៥ វិនាទី មានសំឡេង។ សំឡេងជាភាសាអង់គ្លេស អក្សររត់ជាភាសាខ្មែរ។', '<a class="btn solid" href="https://t.me/+855968085673">ខ្ញុំចង់បាន Fully Booked →</a>',
           'Fully Booked · ការផ្ដល់ជូនក្នុង ៧៥ វិនាទី', 'ខ្មែរ', None),
    'zh': ('75 秒看懂', '从谷歌搜索到预约成功。', '晚上 11 点，一位客人想预约。看她怎样找到你、自己预约，第二天早上你的手机上又会看到什么。',
           '75 秒，请打开声音。英文配音，中文字幕。', '<a class="btn solid" href="#contact">免费检测我的店</a>', 'Fully Booked，75 秒影片', '中文', None),
}
PAGES = (('fully-booked.html', 'en'), ('offre-fully-booked.html', 'fr'), ('km/fully-booked.html', 'km'), ('zh/fully-booked.html', 'zh'),
         ('home-classic.html', 'en'), ('fr-classic.html', 'fr'))

CUES = (  # start, end, English (word for word what the voice says), French, Khmer, Chinese
    (2.45, 4.0, 'A client wants to book.', 'Une cliente veut réserver.', 'ភ្ញៀវម្នាក់ចង់កក់។', '一位客人想预约。'),
    (4.05, 5.4, 'She sends a message.', 'Elle envoie un message.', 'គាត់ផ្ញើសារ។', '她发来消息。'),
    (5.42, 6.65, 'Nobody answers.', 'Personne ne répond.', 'គ្មាននរណាឆ្លើយ។', '没有人回复。'),
    (6.7, 8.45, 'So she books somewhere else.', 'Alors elle réserve ailleurs.', 'ដូច្នេះគាត់|ទៅកក់នៅកន្លែងផ្សេង។', '于是她去了别家。'),
    (8.7, 10.6, 'Fully Booked starts on Google.', 'Fully Booked commence sur Google.', 'Fully Booked ចាប់ផ្ដើមពី Google។', 'Fully Booked 从谷歌开始。'),
    (10.75, 13.8, 'Your listing, real reviews,|a fast website.', 'Votre fiche, de vrais avis,|un site rapide.', 'ទំព័រ Google របស់អ្នក|ការវាយតម្លៃពិត និងគេហទំព័រលឿន។', '商家资料、真实好评、快速的官网。'),
    (13.94, 16.3, 'Clients book alone, day and night.', 'Les clients réservent seuls, jour et nuit.', 'ភ្ញៀវកក់ដោយខ្លួនឯង ទាំងថ្ងៃទាំងយប់។', '客人自己预约，不分昼夜。'),
    (16.42, 17.25, 'No commission.', 'Sans commission.', 'គ្មានកម្រៃជើងសារ។', '零佣金。'),
    (17.45, 22.1, 'Barbershop, school, spa,|hair salon: set up for your trade.', 'Barbier, école, spa, coiffeur : réglé pour votre métier.', 'ហាងកាត់សក់ សាលារៀន ស្ប៉ា សាឡន៖|រៀបចំតាមមុខរបររបស់អ្នក។', '理发店、学校、水疗、美发店：|按你的行业设置。'),
    (22.35, 26.1, 'You see your day, your sales,|and what’s left at the end of the month.', 'Vous voyez votre journée, vos ventes et ce qu’il reste à la fin du mois.', 'អ្នកឃើញការងារប្រចាំថ្ងៃ ការលក់|និងប្រាក់ដែលនៅសល់ចុងខែ។', '当天的预约、营业额、月底剩多少，|一目了然。'),
    (26.3, 29.1, 'Your team gets its own app, and its commission.', 'Votre équipe a son appli, et ses commissions.', 'ក្រុមការងាររបស់អ្នកមានកម្មវិធីផ្ទាល់ខ្លួន|និងឃើញកម្រៃជើងសាររបស់ខ្លួន។', '员工有自己的应用，提成清清楚楚。'),
    (29.25, 31.4, 'Add Fully Back,|and they come back.', 'Ajoutez Fully Back,|et ils reviennent.', 'បន្ថែម Fully Back|ហើយភ្ញៀវត្រឡប់មកវិញ។', '加上 Fully Back，客人会再来。'),
    (31.55, 33.2, 'A loyalty card in their phone.', 'Une carte de fidélité dans leur téléphone.', 'កាតសមាជិកក្នុងទូរស័ព្ទរបស់ភ្ញៀវ។', '会员卡就在手机里。'),
    (33.34, 35.2, 'When it’s time, it reminds them.', 'Au bon moment, elle les relance.', 'ពេលដល់ពេល វារំលឹកភ្ញៀវ។', '到时间，它会提醒客人。'),
    (37.25, 38.1, 'Does it pay?', 'Est-ce rentable ?', 'តើវាចំណេញទេ?', '划算吗？'),
    (38.16, 40.8, 'Your first year is $990.', 'La première année coûte 990 $.', 'ឆ្នាំដំបូងតម្លៃ $990។', '第一年 990 美元。'),
    (40.86, 44.75, 'About $19 a week:|one massage, or a few haircuts.', 'Environ 19 $ par semaine :|un massage, ou quelques coupes.', 'ប្រហែល $19 ក្នុងមួយសប្ដាហ៍៖|ម៉ាស្សាមួយដង ឬកាត់សក់ពីរបីដង។', '每周约 19 美元：|一次按摩，或几次理发。'),
    (44.94, 47.1, 'Moana Beauty Spa, in Phnom Penh:', 'Moana Beauty Spa, à Phnom Penh :', 'Moana Beauty Spa នៅភ្នំពេញ៖', '金边的 Moana Beauty Spa：'),
    (47.23, 50.3, '240 online bookings in 8 weeks.', '240 réservations en ligne|en 8 semaines.', 'ការកក់អនឡាញ 240 ក្នុង 8 សប្ដាហ៍។', '8 周内 240 个网上预约。'),
    (50.48, 53.75, 'Fully Booked: $990 the first year.', 'Fully Booked :|990 $ la première année.', 'Fully Booked៖ $990 សម្រាប់ឆ្នាំដំបូង។', 'Fully Booked：第一年 990 美元。'),
    (53.88, 55.45, 'Three launch places left.', 'Il reste trois places|au prix de lancement.', 'នៅសល់ 3 កន្លែងសម្រាប់តម្លៃពិសេស។', '开业价只剩 3 个名额。'),
    (55.65, 57.9, 'Want more clients? Add Fully On:', 'Vous voulez plus de clients ?|Ajoutez Fully On :', 'ចង់បានភ្ញៀវច្រើនជាងនេះ?|បន្ថែម Fully On៖', '想要更多客人？加上 Fully On：'),
    (57.97, 59.9, 'your social media, your ads,', 'vos réseaux, vos pubs,', 'បណ្ដាញសង្គម ការផ្សាយពាណិជ្ជកម្ម', '社交媒体、广告，'),
    (60.0, 61.65, 'and an assistant|for your messages,', 'et un assistant pour vos messages,', 'និងជំនួយការឆ្លើយសារ', '还有消息助手，'),
    (61.7, 62.9, 'once Meta approves it.', 'dès que Meta l’approuve.', 'ពេល Meta អនុម័ត។', '等 Meta 批准后开通。'),
    (63.05, 65.0, 'Vincent is here, in Phnom Penh.', 'Vincent est ici, à Phnom Penh.', 'Vincent នៅទីនេះ នៅភ្នំពេញ។', 'Vincent 就在金边。'),
    (65.1, 67.7, 'One contact,|from Google to your app.', 'Un seul contact,|de Google à votre appli.', 'ទំនាក់ទំនងតែម្នាក់|ពី Google ដល់កម្មវិធីរបស់អ្នក។', '从谷歌到应用，只找他一个人。'),
    (67.83, 70.7, 'Live in 14 days,|or your deposit back.', 'En ligne en 14 jours,|ou votre acompte remboursé.', 'ដំណើរការក្នុង 14 ថ្ងៃ|ឬប្រគល់ប្រាក់កក់វិញ។', '14 天上线，否则退还定金。'),
    (71.3, 75.4, None, 'Je vous montre en 10 minutes,|sur votre téléphone. Gratuit.', 'ខ្ញុំបង្ហាញអ្នកក្នុង 10 នាទី|លើទូរស័ព្ទរបស់អ្នក ដោយឥតគិតថ្លៃ។', '10 分钟，|在你的手机上演示，免费。'),
)


def ts(x):
    return '%02d:%02d.%03d' % (int(x) // 60, int(x) % 60, round(x * 1000) % 1000)


def lines(x):
    # browsers do not wrap these cues on a phone, the end is cut: every line is broken here (at "|", or every 34 letters)
    x = re.sub(' (?=[?:$!])', '\u00a0', x)
    if '|' in x or re.search('[\u1780-\u17ff\u4e00-\u9fff]', x): return x.replace('|', '\n')
    n = -(-len(x) // 34); return '\n'.join(textwrap.wrap(x, max(-(-len(x) // n) + 4, 20)) if n > 1 else [x])


def film(lang):
    label, h2, text, note, btn, aria, name, _ = T[lang]
    track = '<track kind="%s" src="/img/%s.%s.vtt" srclang="%s" label="%s"%s>' % (
        'captions' if lang == 'en' else 'subtitles', V, lang, 'zh-Hans' if lang == 'zh' else lang, name, '' if lang == 'en' else ' default')
    fig = ('<figure class="ofv-f"><video controls playsinline preload="none" poster="/img/%s.webp" width="720" height="1280" aria-label="%s">'
           '<source src="/img/%s.mp4" type="video/mp4">%s</video></figure>' % (V, aria, V, track))
    css = '<style>#film video::cue{font-family:"Noto Sans Khmer",sans-serif;letter-spacing:0}</style>' if lang == 'km' else ''
    return (css + '<div class="ofv">%s<div class="ofv-t"><p class="ofv-l">%s</p><h2>%s</h2><p>%s</p><p style="font-size:.9em;opacity:.8">%s</p>%s</div></div>'
            % (fig, label, h2, text, note, btn))


for i, lang in enumerate(('en', 'fr', 'km', 'zh')):
    # line:84% keeps the subtitles above the small print at the bottom of the picture
    # except over the Google listing of Moana, where they sit on the shop front so that the reviews stay visible
    out = 'WEBVTT\n\n' + ''.join('%s --> %s line:%d%%\n%s\n\n' % (ts(c[0]), ts(c[1]), 47 if 44.9 < c[0] < 50.4 else 84, lines(c[2 + i])) for c in CUES if c[2 + i])
    open(os.path.join(ROOT, 'img/%s.%s.vtt' % (V, lang)), 'w', encoding='utf-8').write(out)

for page, lang in PAGES:
    p = os.path.join(ROOT, page); s = open(p, encoding='utf-8').read(); t = T[lang]
    if 'classic' in page:
        s, n = re.subn(r'<div class="(?:ofw hf|ofv)" id="film">.*?(?=<div class="ofr">)', lambda m: film(lang).replace('<div class="ofv">', '<div class="ofv" id="film">', 1).replace(t[4], ''), s, flags=re.S)
    else:
        s, n = re.subn(r'(<section id="film"[^>]*><div class="wrap">).*?(</div></section>)', lambda m: m.group(1) + film(lang) + m.group(2), s, flags=re.S)
        ld = {'@context': 'https://schema.org', '@type': 'VideoObject', 'name': t[5], 'description': t[2], 'thumbnailUrl': WEB + V + '.webp',
              'uploadDate': UPLOADED, 'duration': SEC, 'contentUrl': WEB + V + '.mp4', 'inLanguage': 'en'}
        s, k = re.subn(r'\{"@context": "https://schema.org", "@type": "VideoObject".*?\}(?=</script>)', lambda m: json.dumps(ld, ensure_ascii=False), s)
        assert k == 1, (page, 'VideoObject', k)
        if t[7]:
            s, k = re.subn(r'(<a class="btn" href="#film">)[^<]*', lambda m: m.group(1) + t[7], s)
            assert k == 1, (page, 'button', k)
    assert n == 1, (page, 'film', n)
    open(p, 'w', encoding='utf-8').write(s)
print('film ->', ', '.join(p for p, _ in PAGES))

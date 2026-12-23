#!/usr/bin/env python3
"""Fully Booked Barber: the page for barbershops, EN (barber-booking-app.html) and FR (appli-reservation-barbier.html).

Head, header, styles and footer come from the Fully Booked pages, as in tools/mk_offers.py. Run last in tools/build_all.sh:
    python3 tools/mk_barber.py .
Decision (Vincent, 22 Dec 2026): the beard and haircut reminder first, Fully Booked + Fully Back in one price. 23 Dec 2026: the card is included, $990 for the first 5 clients, then $1,490; year two $49 a month or $490 a year.
What the page may say about the card: the reminder is a notification of the wallet card, with NO button in it; the booking link is inside the card.
The number of places left comes from tools/launch.json. When they are all taken this script stops: the prices must be changed by hand.
"""
import json, os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
DEMO = 'https://fully-booked-barber-demo.vincent-chevalier-mce.workers.dev/book'
L = json.load(open(os.path.join(ROOT, 'tools/launch.json'), encoding='utf-8'))
LEFT, PLACES = int(L['places']) - int(L['taken']), int(L['places'])
assert LEFT > 0, 'launch price: every place is taken, change the prices of the barber pages'
URL = {'en': '/barber-booking-app', 'fr': '/appli-reservation-barbier'}
BASE = {'en': dict(src='fully-booked.html', home='/', contact='/#contact', ask='/start-a-project', crumb='Home', check='Get my free check', demo='Try the live demo', other='fr', case='/case-study-moana', offer='/fully-booked', back='/fully-back'),
        'fr': dict(src='offre-fully-booked.html', home='/fr', contact='/fr#contact', ask='/demarrer-un-projet', crumb='Accueil', check='Recevoir mon bilan gratuit', demo='Essayer la démo', other='en', case='/etude-de-cas-moana', offer='/offre-fully-booked', back='/offre-fully-back')}
ARROW = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5"/></svg>'

CSS = '''<style>
.bb-hero .wrap{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:clamp(28px,5vw,80px);align-items:center}
.bb-days{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:26px}.bb-days div{border:1px solid var(--line);border-radius:22px;padding:26px;background:var(--card)}
.bb-days b{display:block;font:700 clamp(40px,5vw,64px)/1 var(--f-display);letter-spacing:-.03em;color:#C8601C;margin-bottom:8px}.bb-days p{margin:0}
.bb-hero{overflow:hidden}.bb-hero .p3{max-width:420px;margin-block:-24px -34px}.bb-sh .p3{--w:400;max-width:440px}.bb-sh{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,1.4vw,22px);margin-top:12px}.bb-sh figure{margin:0}
.bb-sh figcaption{margin-top:16px;line-height:1.5;color:var(--muted);font-size:16px}.bb-sh figcaption b{display:block;color:var(--ink);font:600 19px/1.3 var(--f-display);margin-bottom:3px}
.bb-duo{list-style:none;margin:0 0 22px;padding:0;display:grid;gap:10px;max-width:440px}.bb-duo li{display:flex;justify-content:space-between;gap:16px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.14);color:#fff;font:600 17px/1.35 var(--f-display)}.bb-duo small{display:block;color:#9DB4AE;font-weight:500;font-size:14px}
@media(max-width:860px){.bb-hero .wrap,.bb-days{grid-template-columns:minmax(0,1fr)}.bb-sh{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(var(--gutter)*-1);padding:0 var(--gutter) 12px}.bb-sh figure{flex:0 0 84%;scroll-snap-align:center}.bb-hero .p3{max-width:320px;margin-block:4px -20px}}
</style>'''

P = {
 'en': dict(
  title='Barber booking app in Phnom Penh · live demo · Atelier Penh',
  desc='A booking app for barbershops in Phnom Penh: clients choose their barber, a day and a time, and their loyalty card reminds them when the beard (14 days) or the haircut (21 days) is due. Zero commission. Try the live demo.',
  ogt='Fully Booked Barber · the booking app that brings clients back', svc='Booking app and loyalty card for barbershops',
  label='New · for barbershops in Phnom Penh', h1='Fully Booked Barber. <em>The beard grows back. So do your bookings.</em>',
  lede='Your clients book their barber in a few taps. Then the loyalty card in their phone reminds them when it is time to come back: 14 days for a beard, 21 days for a haircut.',
  micro='The demo is the real app, set up for an invented barbershop. Nothing to install, no account.',
  day='Friday 25 December', name='Monsoon Barbershop', now='now', msg='Visal, time for your next beard trim! It has been 2 weeks since your last visit.', card='Loyalty card', st='3 of 5',
  mock='Example of a reminder on a phone: Visal, time for your next beard trim. It has been 2 weeks since your last visit.',
  h_rem='The right reminder, <em>on the right day.</em>', p_rem='A regular does not leave you. He forgets. The card counts the days for each service, so you do not have to.',
  days=[('14 days', 'after a <strong>beard trim</strong>, the card tells your client it is time.'), ('21 days', 'after a <strong>haircut</strong>. You can set other days, service by service.'), ('5 visits', 'and the haircut is on you, or any gift you choose. Stamps add themselves.')],
  rem_note='The reminder shows as a notification from the card in his phone, if he keeps notifications on. He opens the card and taps the booking link inside. No message for your team to send.',
  h_sh='Real screens, <em>an invented shop.</em>', shots=[('book', 'Choose your barber', 'Faces, days off, free times. Or “Any barber” for the first free chair.', 'Booking page: the client chooses Visal, a day and a time'), ('day', 'One column per barber', 'The whole day at a glance. Move a booking, or give it to someone else.', 'Calendar of the day with one column for each barber'), ('profit', 'What is left at the end', 'Sales, costs and net result of the month, and where the month is heading.', 'Net result of the month in the owner’s app')],
  h_inc='What is included', per='first year, all included', duo=[('Fully Booked', f'launch price for the first {PLACES} clients · {LEFT} left, then $1,490', '$990'), ('Fully Back', 'the loyalty card and its reminders', 'included')],
  inc=[('Your booking page', 'Services, prices, faces and hours of your team. Clients book day or night. No commission.'), ('The owner’s app and the team’s app', 'Calendar, sales, costs, and each barber’s work and commission.'), ('The card with reminders', 'In Apple Wallet or Google Wallet, in your colours, with the QR to print for the counter.'), ('Your Google listing and reviews', 'Listing redone, QR stands for reviews, replies written for 12 months.'), ('A website in your image', 'Fast on a phone, easy to read for Google and ChatGPT.'), ('A year of follow-up', 'Domain, hosting, 3 changes, and a one-page report at day 30 and day 90.')],
  steps=[('Free check', 'I look you up on Google, Maps and ChatGPT and send you the screenshots. No commitment.'), ('$400 deposit', 'By ABA or KHQR. Send your photos and prices: the 14 days start. Not live 14 days later? Your deposit is refunded.'), ('Live in 14 days', '$590 once your site is live.'), ('The card, included', 'Colours, stamps, gift, reminder days. I show your team in 20 minutes.'), ('From year two', '$49 a month, or $490 a year (2 months free), everything included, card too. You can stop whenever you like.')],
  lim='One address. Standard app and showcase site; specific development on a quote. At most 4 new clients a month.', btn2='Ask a question',
  h_math='Does it pay for itself?', math=[('7', 'more visits a year from a client who comes every 3 weeks instead of every 5. At $6 a haircut, 31 clients like him cover the first year. An example to redo with your own prices, not a promise.'), ('240', 'online bookings in 8 weeks at Moana Beauty Spa, a real client in Phnom Penh, and Google reviews from 33 to 97. Same booking engine, set up for a spa. <a href="/case-study-moana">See the case</a>')],
  faq=[('Do my clients need an app?', 'No. They book from a link, on Google, Facebook or your site. For the card, they scan a QR at the counter, type a first name and a number, and add it to their phone’s wallet.'),
       ('Does the reminder have a “Book” button?', 'Not in the notification itself: phones do not allow it for wallet cards. The client opens the card and the booking link is inside, already on the right service.'),
       ('What if a client does not want a particular barber?', 'He picks “Any barber” and gets the first free chair. You choose who takes him.'),
       ('Walk-ins too?', 'Yes. Your team adds the visit in a few taps. It counts in the sales, on the card, and for the next reminder.'),
       ('Which languages?', 'English from day one. Chinese and Khmer are built in, and switched on once a native speaker has proofread your texts.'),
       ('Is a barbershop already using it?', 'Not yet: it is new. The booking engine and the card run every day at Moana Beauty Spa in Phnom Penh. Your shop can be the first.'),
       ('Do you promise more clients?', 'No. I promise a tool that works, live in 14 days, and the figures to see what it does.')],
  band='Try it as a client. Then talk to me.', band_p='Book a haircut in the demo. If you like it, I look you up on Google, Maps and ChatGPT and send you the screenshots, free.'),
 'fr': dict(
  title='Appli de réservation pour barbier à Phnom Penh · démo · Atelier Penh',
  desc='Une appli de réservation pour les barbiers de Phnom Penh : le client choisit son barbier, son jour et son heure, et sa carte de fidélité le relance quand la barbe (14 jours) ou la coupe (21 jours) est à refaire. Zéro commission. Démo en ligne.',
  ogt='Fully Booked Barber · l’appli de réservation qui fait revenir', svc='Appli de réservation et carte de fidélité pour barbiers',
  label='Nouveau · pour les barbiers de Phnom Penh', h1='Fully Booked Barber. <em>La barbe repousse. Vos réservations aussi.</em>',
  lede='Vos clients réservent leur barbier en quelques gestes. Ensuite, la carte de fidélité dans leur téléphone leur dit quand revenir : 14 jours pour une barbe, 21 jours pour une coupe.',
  micro='La démo est la vraie appli, réglée pour un barbier inventé. Rien à installer, pas de compte. Écrans en anglais.',
  day='Vendredi 25 décembre', name='Monsoon Barbershop', now='maintenant', msg='Visal, time for your next beard trim! It has been 2 weeks since your last visit.', card='Carte de fidélité', st='3 sur 5',
  mock='Exemple de rappel sur un téléphone, en anglais : Visal, il est temps de refaire la barbe, deux semaines depuis la dernière visite.',
  h_rem='Le bon rappel, <em>le bon jour.</em>', p_rem='Un habitué ne vous quitte pas. Il oublie. La carte compte les jours pour chaque prestation, à votre place.',
  days=[('14 jours', 'après une <strong>barbe</strong>, la carte dit à votre client qu’il est temps.'), ('21 jours', 'après une <strong>coupe</strong>. Vous pouvez régler d’autres délais, prestation par prestation.'), ('5 visites', 'et la coupe est offerte, ou le cadeau de votre choix. Les tampons s’ajoutent tout seuls.')],
  rem_note='Le rappel s’affiche comme une notification de la carte, si le client garde les notifications allumées. Il ouvre la carte et touche le lien de réservation. Votre équipe n’a aucun message à envoyer.',
  h_sh='De vrais écrans, <em>un salon inventé.</em>', shots=[('book', 'Choisir son barbier', 'Les visages, les jours de repos, les heures libres. Ou « Any barber » pour le premier fauteuil libre.', 'Page de réservation : le client choisit Visal, un jour et une heure'), ('day', 'Une colonne par barbier', 'Toute la journée d’un coup d’œil. On déplace un rendez-vous, on le confie à un autre.', 'Agenda du jour avec une colonne par barbier'), ('profit', 'Ce qu’il reste à la fin', 'Ventes, dépenses et résultat net du mois, et où le mois va finir.', 'Résultat net du mois dans l’appli du patron')],
  h_inc='Ce qui est compris', per='la 1re année, tout compris', duo=[('Fully Booked', f'prix de lancement des {PLACES} premiers clients · reste {LEFT}, puis 1 490 $', '990 $'), ('Fully Back', 'la carte de fidélité et ses rappels', 'compris')],
  inc=[('Votre page de réservation', 'Prestations, prix, visages et horaires de votre équipe. On réserve jour et nuit. Zéro commission.'), ('L’appli du patron et celle de l’équipe', 'Agenda, ventes, dépenses, travail et commission de chaque barbier.'), ('La carte avec les rappels', 'Dans Apple Wallet ou Google Wallet, à vos couleurs, avec le QR à imprimer pour le comptoir.'), ('Votre fiche Google et vos avis', 'Fiche refaite, présentoirs QR pour les avis, réponses rédigées pendant 12 mois.'), ('Un site à votre image', 'Rapide sur téléphone, facile à lire pour Google et ChatGPT.'), ('Une année de suivi', 'Domaine, hébergement, 3 modifications et un rapport d’une page à J+30 et à J+90.')],
  steps=[('Bilan gratuit', 'Je vous cherche sur Google, Maps et ChatGPT et je vous envoie les captures. Sans engagement.'), ('400 $ d’acompte', 'Par ABA ou KHQR. Envoyez vos photos et vos prix : les 14 jours démarrent. Pas en ligne 14 jours plus tard ? Acompte remboursé.'), ('En ligne en 14 jours', '590 $ une fois votre site en ligne.'), ('La carte, comprise', 'Couleurs, tampons, cadeau, délais des rappels. Je montre tout à votre équipe en 20 minutes.'), ('Dès la 2e année', '49 $ par mois, ou 490 $ par an (2 mois offerts), tout compris, carte aussi. Vous arrêtez quand vous voulez.')],
  lim='Une adresse. Appli standard et site vitrine ; développements spécifiques sur devis. Au plus 4 nouveaux clients par mois.', btn2='Poser une question',
  h_math='Est-ce que ça se rembourse ?', math=[('7', 'visites de plus par an pour un client qui vient toutes les 3 semaines au lieu de 5. À 6 $ la coupe, 31 clients comme lui paient la première année. Un exemple à refaire avec vos prix, pas une promesse.'), ('240', 'réservations en ligne en 8 semaines chez Moana Beauty Spa, un vrai client à Phnom Penh, et des avis Google passés de 33 à 97. Même moteur de réservation, réglé pour un spa. <a href="/etude-de-cas-moana">Voir le cas</a>')],
  faq=[('Mes clients doivent-ils télécharger une appli ?', 'Non. Ils réservent depuis un lien, sur Google, Facebook ou votre site. Pour la carte, ils scannent un QR au comptoir, tapent un prénom et un numéro, et la rangent dans le Wallet du téléphone.'),
       ('Le rappel a-t-il un bouton « Réserver » ?', 'Pas dans la notification : les téléphones ne le permettent pas pour les cartes Wallet. Le client ouvre la carte, et le lien de réservation est dedans, déjà sur la bonne prestation.'),
       ('Et si le client n’a pas de préférence ?', 'Il choisit « Any barber » et prend le premier fauteuil libre. Vous décidez qui s’en occupe.'),
       ('Et les clients sans rendez-vous ?', 'Oui. Votre équipe ajoute la visite en quelques gestes. Elle compte dans les ventes, sur la carte et pour le prochain rappel.'),
       ('Quelles langues ?', 'L’anglais dès le premier jour. Le chinois et le khmer sont déjà dans l’appli ; on les allume une fois vos textes relus par un natif.'),
       ('Un barbier l’utilise déjà ?', 'Pas encore : c’est nouveau. Le moteur de réservation et la carte tournent tous les jours chez Moana Beauty Spa, à Phnom Penh. Votre salon peut être le premier.'),
       ('Promettez-vous plus de clients ?', 'Non. Je promets un outil qui marche, en ligne en 14 jours, et les chiffres pour voir ce qu’il fait.')],
  band='Essayez comme un client. Parlez-moi ensuite.', band_p='Réservez une coupe dans la démo. Si elle vous plaît, je vous cherche sur Google, Maps et ChatGPT et je vous envoie les captures, gratuitement.'),
}
esc = lambda s: s.replace('&', '&amp;').replace('"', '&quot;')
strip = lambda s: re.sub(r'<[^>]+>', '', s)


def build(lang):
    t, b, url = P[lang], BASE[lang], 'https://atelierpenh.com' + URL[lang]
    head, rest = open(os.path.join(ROOT, b['src']), encoding='utf-8').read().split('<main id="main">', 1)
    foot = rest.split('</main>', 1)[1]
    def sub(pat, new, count=0):
        nonlocal head
        head, n = re.subn(pat, lambda m: new, head, count=count, flags=re.S)
        assert n, pat
    sub(r'<title>.*?</title>', '<title>' + t['title'] + '</title>')
    sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + esc(t['desc']) + '">')
    sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + url + '">')
    sub(r'(<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?)+', ''.join('<link rel="alternate" hreflang="%s" href="https://atelierpenh.com%s">\n' % x for x in (('en', URL['en']), ('fr', URL['fr']), ('x-default', URL['en']))), 1)
    sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + esc(t['ogt']) + '">')
    sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + esc(t['desc']) + '">')
    sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="' + url + '">')
    org = {"@type": "ProfessionalService", "@id": "https://atelierpenh.com/#business", "name": "Atelier Penh", "url": "https://atelierpenh.com/"}
    svc = {"@context": "https://schema.org", "@type": "Service", "name": "Fully Booked Barber", "serviceType": t['svc'], "provider": org, "url": url, "inLanguage": lang,
           "audience": {"@type": "BusinessAudience", "audienceType": "Barbershops"}, "areaServed": {"@type": "City", "name": "Phnom Penh"}, "description": t['desc'],
           "offers": {"@type": "Offer", "price": "990", "priceCurrency": "USD", "url": url, "availability": "https://schema.org/InStock"}}
    faq = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t['faq']]}
    ld = ''.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>' for x in (svc, faq))
    sub(r'(<script type="application/ld\+json">.*?</script>\s*)+', ld, 1)
    head = head.replace('</head>', CSS + '\n</head>', 1)
    head = head.replace('<a href="/zh/fully-booked" hreflang="zh-Hans" lang="zh-Hans">中文</a>', '')
    head = re.sub(r'<a href="/km[^"]*"[^>]*>ខ្មែរ</a>', '', head)   # no Khmer page for barbers
    o = b['other']
    head = re.sub(r'href="/(?:offre-)?fully-booked" hreflang="' + o + '"', 'href="' + URL[o] + '" hreflang="' + o + '"', head)
    foot = re.sub(r'href="/fr" hreflang="fr"|href="/offre-fully-booked" hreflang="fr"', 'href="' + URL['fr'] + '" hreflang="fr"', foot) if lang == 'en' else re.sub(r'href="/(?:fully-booked)?" hreflang="en"', 'href="' + URL['en'] + '" hreflang="en"', foot)

    demo = '<a class="btn%s" href="' + DEMO + '" target="_blank" rel="noopener">' + b['demo'] + '%s</a>'
    check = '<a class="btn%s" href="' + b['contact'] + '">' + b['check'] + '</a>'
    lock = '<div class="p3 solo" data-p3="lock" role="img" aria-label="' + esc(t['mock']) + '"></div>'   # phones in 3D: scenes in js/ap-phone3d.js, files linked by tools/mk_phone3d.py
    sec = lambda body, more='': '<section style="padding-top:0"' + more + '><div class="wrap">' + body + '</div></section>'
    h2 = lambda s: '<h2 style="margin-top:0">' + s + '</h2>'
    body = (
        '<section class="hero bb-hero"><div class="wrap"><div><p class="crumbs"><a href="' + b['home'] + '">' + b['crumb'] + '</a> <span>/</span> <span>Fully Booked Barber</span></p>'
        '<p class="label" style="margin-top:18px">' + t['label'] + '</p><h1>' + t['h1'] + '</h1><p class="lede">' + t['lede'] + '</p>'
        '<div class="cta">' + demo % (' solid', ARROW) + check % '' + '</div><p class="micro">' + t['micro'] + '</p></div>' + lock + '</div></section>'
        '<section id="reminder"><div class="wrap">' + h2(t['h_rem']) + '<p class="lede" style="max-width:60ch">' + t['p_rem'] + '</p>'
        '<div class="bb-days">' + ''.join('<div><b>' + x + '</b><p>' + y + '</p></div>' for x, y in t['days']) + '</div><p style="max-width:70ch;margin-top:22px;color:var(--muted)">' + t['rem_note'] + '</p></div></section>'
        + sec(h2(t['h_sh']) + '<div class="bb-sh">' + ''.join('<figure><div class="p3 solo" data-p3="' + {'book': 'bbook', 'day': 'bday', 'profit': 'bnet'}[n] + '" role="img" aria-label="' + esc(alt) + '"></div><figcaption><b>' + x + '</b>' + y + '</figcaption></figure>' for n, x, y, alt in t['shots']) + '</div>'
              '<div style="margin-top:26px">' + demo % (' solid', ARROW) + '</div>', ' id="demo"')
        + sec(h2(t['h_inc']) + '<div class="ofr"><div class="ofr-l"><p class="ofr-n">Fully Booked + Fully Back</p><p class="ofr-p" id="price"><b>' + ('$990' if lang == 'en' else '990 $') + '</b><span>' + t['per'] + '</span></p>'
              '<ul class="bb-duo">' + ''.join('<li><span>' + n + '<small>' + d + '</small></span>' + p + '</li>' for n, d, p in t['duo']) + '</ul>'
              '<ul class="ofr-i">' + ''.join('<li><b>' + x + '</b><span>' + y + '</span></li>' for x, y in t['inc']) + '</ul></div>'
              '<div class="ofr-r"><ol class="ofr-s">' + ''.join('<li><b>' + x + '</b>' + y + '</li>' for x, y in t['steps']) + '</ol><div class="ofr-c">' + check % ' solid' + '<a class="btn" href="' + b['ask'] + '">' + t['btn2'] + '</a></div><p class="ofr-lim">' + t['lim'] + '</p></div></div>', ' id="offer"')
        + sec(h2(t['h_math']) + '<div class="ofr-math">' + ''.join('<div><b class="big">' + x + '</b><p>' + y + '</p></div>' for x, y in t['math']) + '</div>')
        + '<section class="faq" id="faq"><div class="wrap"><h2>FAQ</h2>' + ''.join('<details><summary>' + q + '</summary><p>' + a + '</p></details>' for q, a in t['faq']) + '</div></section>'
        '<div class="wrap"><div class="band">' + h2(t['band']) + '<p>' + t['band_p'] + '</p><div class="cta" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:18px">' + demo % (' solid', '') + check % '' + '</div></div></div>')
    out = URL[lang].strip('/') + '.html'
    page = head + '<main id="main">\n' + body + '\n</main>' + foot
    open(os.path.join(ROOT, out), 'w', encoding='utf-8').write(page)
    print('wrote', out, len(page))


for l in ('en', 'fr'):
    build(l)

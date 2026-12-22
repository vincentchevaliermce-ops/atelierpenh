#!/usr/bin/env python3
"""Build the Fully On and Fully Back offer pages (EN + FR) from the Fully Booked offer pages.

Head, header, styles and footer come from fully-booked.html / offre-fully-booked.html.
Run from the site root, last in tools/build_all.sh:  python3 tools/mk_offers.py .
Decisions (Vincent, 17 Dec 2026): Fully On $990 for 3 months (18 Dec: renewable by quarter at the same price, never automatic), ad budget extra, AI assistant
included and honest about Meta's approval delay. Fully Back $290 to set up, then included in
the yearly fee (18 Dec: one yearly fee of $490, everything included, in place of the $99 and $299 plans), for Fully Booked clients only. No Fully Back film until Wallet works.
Price paragraphs carry id="price" so tools/mk_launch.py does not add the launch counter.
"""
import json, re, sys, os

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
ARROW = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5"/></svg>'
URL = {('on', 'en'): '/fully-on', ('on', 'fr'): '/offre-fully-on', ('back', 'en'): '/fully-back', ('back', 'fr'): '/offre-fully-back',
       ('booked', 'en'): '/fully-booked', ('booked', 'fr'): '/offre-fully-booked'}
BASE = {'en': dict(src='fully-booked.html', home='/', contact='/#contact', ask='/start-a-project', crumb='Home'),
        'fr': dict(src='offre-fully-booked.html', home='/fr', contact='/fr#contact', ask='/demarrer-un-projet', crumb='Accueil')}

CSS = '''<style>
.ov{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(28px,5vw,80px);align-items:center}
.ov-ph{justify-self:center;width:min(330px,100%);border-radius:38px;background:#0B1A19;padding:14px;box-shadow:0 30px 80px -30px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08) inset}
.ov-sc{border-radius:28px;background:#F4EEE6;color:#132A28;padding:18px 16px 20px;min-height:520px;display:flex;flex-direction:column;gap:10px;font-family:var(--f-display)}
.ov-top{display:flex;align-items:center;gap:10px;padding:0 0 10px;border-bottom:1px solid rgba(19,42,40,.12);font:600 14px/1.2 var(--f-display)}
.ov-top i{width:30px;height:30px;border-radius:50%;background:#EE8A33;display:inline-block;flex:none}.ov-top small{display:block;font-weight:500;color:#5A706B;font-size:12px}
.b{max-width:84%;padding:10px 13px;border-radius:18px;font:500 14px/1.4 var(--f-display)}
.b.in{background:#fff;align-self:flex-start;border-bottom-left-radius:6px}.b.out{background:#132A28;color:#fff;align-self:flex-end;border-bottom-right-radius:6px}
.b.ad{background:#fff;align-self:stretch;max-width:none;border-radius:16px;padding:0;overflow:hidden}.b.ad div{height:92px;background:linear-gradient(135deg,#EE8A33,#C8601C)}.b.ad p{margin:0;padding:9px 12px;font-size:13px}.b.ad b{display:block}
.b.bt{align-self:flex-end;background:#EE8A33;color:#132A28;font-weight:600}
.ov-tag{font:600 11px/1 var(--f-display);color:#5A706B;text-align:center;letter-spacing:.04em;margin:2px 0}
.cd{border-radius:22px;background:linear-gradient(150deg,#132A28,#0B1A19);color:#fff;padding:20px;margin-top:6px}
.cd-h{display:flex;justify-content:space-between;align-items:center;font:600 15px/1.2 var(--f-display)}.cd-h em{font-style:normal;color:#EE8A33;font-size:12px}
.cd-n{font:700 22px/1.1 var(--f-display);margin:16px 0 4px}.cd-s{display:flex;gap:9px;margin:16px 0}
.cd-s i{width:34px;height:34px;border-radius:50%;border:2px solid #EE8A33;display:inline-block}.cd-s i.on{background:#EE8A33}
.cd-g{font:500 13px/1.4 var(--f-display);color:#C9D4D0}.cd-q{width:76px;height:76px;margin:16px auto 0;background:repeating-conic-gradient(#132A28 0 25%,#fff 0 50%) 0 0/19px 19px;border:6px solid #fff;border-radius:8px}
.ov-nx{background:#fff;border-radius:16px;padding:12px 14px;font:500 13px/1.4 var(--f-display)}.ov-nx b{display:block;font-size:14px}
.ov-who{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:22px}.ov-who>div{border:1px solid var(--line);border-radius:22px;padding:26px;background:var(--card)}
.ov-who h3{margin-top:0}.ov-who ul{margin:0;padding-left:18px}.ov-who li{margin:6px 0}
.ov-st{list-style:none;margin:24px 0 0;padding:0}.ov-st li{display:flex;gap:16px;padding:16px 0;border-top:1px solid var(--line);font-size:18px;line-height:1.5}.ov-st b{flex:none;width:34px;height:34px;border-radius:50%;background:#EE8A33;color:#132A28;display:grid;place-items:center;font:700 15px/1 var(--f-display)}
@media(max-width:860px){.ov{grid-template-columns:1fr}.ov-who{grid-template-columns:1fr}}
</style>'''

def chat(t):
    m = t['mock']
    return ('<div class="ov-ph" aria-hidden="true"><div class="ov-sc"><div class="ov-top"><i></i><span>Your Spa<small>' + m['top'] + '</small></span></div>'
            '<div class="b ad"><div></div><p><b>' + m['ad1'] + '</b>' + m['ad2'] + '</p></div><p class="ov-tag">' + m['tag1'] + '</p>'
            '<div class="b out">' + m['q'] + '</div><div class="b in">' + m['a'] + '</div><div class="b bt">' + m['btn'] + '</div>'
            '<p class="ov-tag">' + m['tag2'] + '</p></div></div>')

def card(t):
    m = t['mock']
    return ('<div class="ov-ph" aria-hidden="true"><div class="ov-sc"><div class="ov-top"><i></i><span>Your Spa<small>' + m['top'] + '</small></span></div>'
            '<div class="cd"><div class="cd-h"><span>Your Spa</span><em>' + m['tag'] + '</em></div><p class="cd-n">Sophea</p>'
            '<div class="cd-s"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></div><p class="cd-g">' + m['gift'] + '</p><div class="cd-q"></div></div>'
            '<div class="ov-nx"><b>' + m['nx1'] + '</b>' + m['nx2'] + '</div><p class="ov-tag">' + m['tag2'] + '</p></div></div>')

def ladder(lang, cur):
    S = LADDER[lang]
    out = []
    for key, step, name, slogan, line in S:
        dark = key == cur
        st = ('flex:1 1 230px;list-style:none;border-radius:22px;padding:26px;' +
              ('background:#0B1A19;color:#fff;border:1px solid #0B1A19' if dark else 'background:var(--card);border:1px solid var(--line)'))
        col = '#EE8A33' if dark else '#9A4710'
        link = '' if dark else '<p style="margin:14px 0 0"><a class="more" href="' + URL[(key, lang)] + '">' + S_SEE[lang] + ' ' + name + ' →</a></p>'
        out.append('<li style="' + st + '"><span style="display:block;font:600 14px/1.4 var(--f-display);color:' + col + '">' + step + '</span>'
                   '<h3 style="margin:10px 0 2px;font-size:27px;line-height:1.05' + (';color:#fff' if dark else '') + '">' + name + '</h3>'
                   '<p style="margin:0;font:600 16px/1.35 var(--f-display)">' + slogan + '</p><p style="margin:12px 0 0;' + ('color:#C9D4D0' if dark else 'color:var(--muted)') + '">' + line + '</p>' + link + '</li>')
    return ('<section id="steps" style="padding-top:0"><div class="wrap"><p class="label">' + S_LAB[lang][0] + '</p><h2 style="margin-top:10px">' + S_LAB[lang][1] + '</h2>'
            '<ol style="display:flex;flex-wrap:wrap;gap:16px;margin:26px 0 0;padding:0">' + ''.join(out) + '</ol></div></section>')

S_SEE = {'en': 'See', 'fr': 'Voir'}
S_LAB = {'en': ('Three offers, one step at a time', 'Found, then busy, <em>then busy again.</em>'),
         'fr': ('Trois offres, une étape à la fois', 'Trouvé, puis plein, <em>puis plein encore.</em>')}
LADDER = {
 'en': [('booked', 'Step 1 · $990 the first year', 'Fully Booked', 'Get found. Get booked.', 'Google listing, reviews, website and bookings.'),
        ('on', 'Step 2 · $990 for 3 months', 'Fully On', 'Ads on. Replies on.', 'Social media put in order, Meta ads and an AI assistant on Messenger.'),
        ('back', 'Step 3 · $290, then in the $490 yearly fee', 'Fully Back', 'Bring them back.', 'A loyalty card on your customers’ phones, for Fully Booked clients.')],
 'fr': [('booked', 'Étape 1 · 990 $ la première année', 'Fully Booked', 'Get found. Get booked.', 'Fiche Google, avis, site et réservations.'),
        ('on', 'Étape 2 · 990 $ pour 3 mois', 'Fully On', 'Vos pubs tournent. On vous répond.', 'Réseaux remis d’aplomb, pubs Meta et un assistant IA sur Messenger.'),
        ('back', 'Étape 3 · 290 $, puis compris dans le forfait annuel', 'Fully Back', 'On fait revenir vos clients.', 'Une carte de fidélité sur le téléphone de vos clients, pour les clients Fully Booked.')],
}

P = {}
P[('on', 'en')] = dict(
  title='Fully On · Social media, Meta ads and a Messenger assistant · $990',
  desc='More messages, more bookings. Your Facebook and Instagram put in order, Meta ads run for you and an AI assistant on Messenger. $990 for 3 months in Phnom Penh.',
  ogt='Fully On · Social media, Meta ads and a Messenger assistant for $990 | Atelier Penh', svc='Social media and advertising package', price_n='990',
  label='The offer · step 2 · after Fully Booked', h1='Fully On. <em>Ads on. Replies on.</em>',
  lede='More messages, more bookings. I put your Facebook and Instagram in order, run Meta ads that bring people to your Messenger, and set up an assistant that answers them. Three months, one price.',
  btn2='Ask about Fully On',
  v_lab='How it works', v_h='From an ad <em>to a booked slot.</em>',
  v_p=['Someone in Phnom Penh scrolls Facebook and sees your ad. One tap opens your Messenger.', 'Your assistant answers in seconds, with your real prices and hours, day and night. Then it sends them to your booking page.', 'You see every message, every booking, and what each one cost. Every month, on one page.'],
  mock=dict(top='Messenger · replies in seconds', ad1='Your Spa · Sponsored', ad2='60-minute massage, this week. Send us a message.', tag1='9:41 pm',
            q='Hi! How much is a massage? Free tomorrow?', a='Hello! The 60-min massage is $25. Tomorrow we have 10:00, 14:30 and 17:00. Book here:', btn='Book my slot →', tag2='Answered in 4 seconds'),
  price='$990', per='for 3 months, paid upfront. Renewable at the same price.', budget='Plus your ad budget, paid straight to Meta. I advise at least $150 a month.',
  h_inc='What is included',
  inc=[('Your pages, put in order', 'Facebook and Instagram cleaned up and set up properly: photo, cover, description, hours, buttons and links to your website and your bookings.'),
       ('A one-page brand guide', 'Your colours, your fonts and your tone, on one page. Everything I make for you follows it.'),
       ('12 of your posts, redone', 'Twelve of your existing posts redone to match the guide. A new customer sees a page that holds together.'),
       ('6 ads made for you', 'Images or short videos, designed and written for your business. One of them in Khmer.'),
       ('Ads run and improved every week', 'Facebook and Instagram ads that bring messages to your Messenger. I stop what does not work and push what does.'),
       ('An AI assistant on your Messenger, included', 'Set up with your prices, hours and services, it answers your customers day and night and sends them to your booking page. Up to 1,500 replies a month. Honest note: Meta must approve it before it can answer everyone, which can take a few weeks. Until then, instant replies and ready-made answers cover your Messenger. If it is still not answering at the end of your 3 months, I refund $300.'),
       ('A report every month', 'Messages received, cost per message, and bookings that came from the ads. One page, clear numbers.')],
  steps=[('Free check', 'I look at your pages, your ads and your Messenger, then tell you what is missing. Free, with no commitment.'), ('$990 paid', 'By ABA or KHQR. Your 3 months start.'),
         ('Week 1', 'Pages put in order, brand guide, instant replies on Messenger.'), ('Week 2', 'Posts redone, first ads live.'), ('Months 1 to 3', 'Ads tuned every week, a report every month.')],
  lim='For businesses that already have a website and a way to book: Fully Booked clients first. Your page and your ad account stay in your name. At most 4 new clients a month.',
  h_math='Does it pay for itself?',
  math=[('$2', 'Moana Beauty Spa: a Messenger ad brought 24 conversations at about $2 each. <a href="/case-study-moana">See the case →</a>'),
        ('75', 'At that cost, $150 of ads a month buys around 75 conversations. A benchmark, not a promise: I measure the real number and send it to you.'),
        ('31', 'At a spa where a visit is about $32, 31 extra visits pay for the $990. About 10 a month, fewer than 3 a week. Ad budget on top.')],
  who_h='Who it is for', who=['Spas, salons, clinics, schools, cafés and restaurants in Phnom Penh', 'That already have a website and a way to book', 'That want more messages, not just more likes', 'Ready to spend at least $150 a month on ads'],
  not_h='What it does not cover', nots=['TikTok (it has to be run from a phone)', 'Google Ads, influencers, photo or video shoots', 'Posting every day for you', 'A new website: that is Fully Booked'],
  faq=[('Is the ad budget included in the $990?', 'No. The $990 pays for my work over 3 months. Your ad budget goes straight from your card to Meta, so you see every dollar spent. I advise at least $150 a month.'),
       ('When does the assistant start answering?', 'As soon as Meta approves it, which can take a few weeks. Until then, your Messenger has instant replies and ready-made answers to the usual questions, and you still answer the rest yourself. If it is still not answering at the end of your 3 months, I refund $300, the assistant’s share of the price.'),
       ('Do you promise a number of bookings?', 'No. Nobody can honestly promise that. I promise the work, the dates and the measurement. Every month you see messages, cost per message and bookings from the ads.'),
       ('Whose page and ad account is it?', 'Yours. I work on them with partner access. If you stop, everything stays with you: pages, posts, ads and brand guide.'),
       ('What happens after 3 months?', 'You stop, or you renew for another 3 months at the same price: $990. Nothing renews by itself.'),
       ('I don’t have a website yet.', 'Then start with Fully Booked: ads work best when people can find you and book you. Fully On comes after.')],
  band='Fully On · $990 for 3 months', band_p='Your social media put in order, Meta ads run for you and an assistant on Messenger. Ad budget paid to Meta, on top.')

P[('on', 'fr')] = dict(
  title='Fully On · Réseaux, pubs Meta et assistant Messenger · 990 $',
  desc='Plus de messages, plus de réservations. Vos Facebook et Instagram remis d’aplomb, des pubs Meta gérées pour vous et un assistant IA sur Messenger. 990 $ pour 3 mois à Phnom Penh.',
  ogt='Fully On · Réseaux, pubs Meta et assistant Messenger pour 990 $ | Atelier Penh', svc='Réseaux sociaux et publicité', price_n='990',
  label='L’offre · étape 2 · après Fully Booked', h1='Fully On. <em>Vos pubs tournent. On vous répond.</em>',
  lede='Plus de messages, plus de réservations. Je remets vos Facebook et Instagram d’aplomb, je lance des pubs Meta qui amènent du monde sur votre Messenger, et j’installe un assistant qui leur répond. Trois mois, un seul prix.',
  btn2='Me parler de Fully On',
  v_lab='Comment ça marche', v_h='D’une pub <em>à un créneau réservé.</em>',
  v_p=['Quelqu’un à Phnom Penh fait défiler Facebook et voit votre pub. Un geste ouvre votre Messenger.', 'Votre assistant répond en quelques secondes, avec vos vrais prix et vos horaires, jour et nuit. Puis il l’envoie vers votre page de réservation.', 'Vous voyez chaque message, chaque réservation, et ce que chacun a coûté. Chaque mois, sur une page.'],
  mock=dict(top='Messenger · répond en quelques secondes', ad1='Your Spa · Sponsorisé', ad2='Massage de 60 minutes, cette semaine. Écrivez-nous.', tag1='21 h 41',
            q='Bonjour ! C’est combien un massage ? Libre demain ?', a='Bonjour ! Le massage de 60 min est à 25 $. Demain : 10 h, 14 h 30 et 17 h. Réservez ici :', btn='Réserver mon créneau →', tag2='Réponse en 4 secondes'),
  price='990 $', per='pour 3 mois, payés d’avance. Renouvelable au même prix.', budget='Plus votre budget pub, payé directement à Meta. Je conseille au moins 150 $ par mois.',
  h_inc='Ce qui est compris',
  inc=[('Vos réseaux remis à plat', 'Facebook et Instagram nettoyés et bien réglés : photo, couverture, description, horaires, boutons et liens vers votre site et vos réservations.'),
       ('Une charte d’une page', 'Vos couleurs, vos polices et votre ton, sur une page. Tout ce que je fais pour vous la suit.'),
       ('12 de vos posts refaits', 'Douze de vos posts existants refaits à la charte. Un nouveau client voit une page qui se tient.'),
       ('6 pubs créées pour vous', 'Images ou courtes vidéos, dessinées et écrites pour votre commerce. Dont une en khmer.'),
       ('Des pubs suivies chaque semaine', 'Des pubs Facebook et Instagram qui amènent des messages sur votre Messenger. J’arrête ce qui ne marche pas, je pousse ce qui marche.'),
       ('Un assistant IA sur votre Messenger, compris', 'Réglé avec vos prix, vos horaires et vos services, il répond à vos clients jour et nuit et les envoie vers votre page de réservation. Jusqu’à 1 500 réponses par mois. En toute franchise : Meta doit le valider avant qu’il puisse répondre à tout le monde, ce qui peut prendre quelques semaines. En attendant, des réponses instantanées et des réponses toutes prêtes couvrent votre Messenger. S’il ne répond toujours pas à la fin de vos 3 mois, je vous rembourse 300 $.'),
       ('Un bilan chaque mois', 'Messages reçus, coût par message, et réservations venues des pubs. Une page, des chiffres clairs.')],
  steps=[('Bilan gratuit', 'Je regarde vos pages, vos pubs et votre Messenger, puis je vous dis ce qui manque. Gratuit et sans engagement.'), ('990 $ payés', 'Par ABA ou KHQR. Vos 3 mois commencent.'),
         ('Semaine 1', 'Réseaux remis d’aplomb, charte, réponses instantanées sur Messenger.'), ('Semaine 2', 'Posts refaits, premières pubs en ligne.'), ('Mois 1 à 3', 'Pubs ajustées chaque semaine, un bilan chaque mois.')],
  lim='Pour les commerces qui ont déjà un site et un moyen de réserver : les clients Fully Booked d’abord. Votre page et votre compte pub restent à votre nom. 4 nouveaux clients par mois au plus.',
  h_math='Est-ce que ça se rembourse ?',
  math=[('2 $', 'Moana Beauty Spa : une pub Messenger a amené 24 conversations à environ 2 $ l’une. <a href="/etude-de-cas-moana">Voir l’étude de cas →</a>'),
        ('75', 'À ce prix, 150 $ de pub par mois amènent environ 75 conversations. Un repère, pas une promesse : je mesure le vrai chiffre et je vous l’envoie.'),
        ('31', 'Dans un spa où une visite rapporte environ 32 $, 31 visites en plus paient les 990 $. Environ 10 par mois, moins de 3 par semaine. Budget pub en plus.')],
  who_h='Pour qui', who=['Spas, salons, cliniques, écoles, cafés et restaurants de Phnom Penh', 'Qui ont déjà un site et un moyen de réserver', 'Qui veulent plus de messages, pas seulement plus de j’aime', 'Prêts à mettre au moins 150 $ par mois en pub'],
  not_h='Ce que l’offre ne couvre pas', nots=['TikTok (il se gère depuis un téléphone)', 'Google Ads, influenceurs, séances photo ou vidéo', 'Publier tous les jours à votre place', 'Un nouveau site : c’est Fully Booked'],
  faq=[('Le budget pub est-il compris dans les 990 $ ?', 'Non. Les 990 $ paient mon travail pendant 3 mois. Votre budget pub part directement de votre carte chez Meta : vous voyez chaque dollar dépensé. Je conseille au moins 150 $ par mois.'),
       ('Quand l’assistant commence-t-il à répondre ?', 'Dès que Meta l’a validé, ce qui peut prendre quelques semaines. En attendant, votre Messenger a des réponses instantanées et des réponses toutes prêtes aux questions courantes, et vous répondez vous-même au reste. S’il ne répond toujours pas à la fin de vos 3 mois, je vous rembourse 300 $, la part de l’assistant dans le prix.'),
       ('Promettez-vous un nombre de réservations ?', 'Non. Personne ne peut le promettre honnêtement. Je m’engage sur le travail, les dates et la mesure. Chaque mois, vous voyez les messages, le coût par message et les réservations venues des pubs.'),
       ('À qui sont la page et le compte pub ?', 'À vous. J’y travaille avec un accès partenaire. Si vous arrêtez, tout vous reste : pages, posts, pubs et charte.'),
       ('Et après les 3 mois ?', 'Vous arrêtez, ou vous renouvelez pour 3 mois au même prix : 990 $. Rien ne se renouvelle tout seul.'),
       ('Je n’ai pas encore de site.', 'Commencez par Fully Booked : les pubs marchent mieux quand on peut vous trouver et vous réserver. Fully On vient après.')],
  band='Fully On · 990 $ pour 3 mois', band_p='Vos réseaux remis d’aplomb, des pubs Meta gérées pour vous et un assistant sur Messenger. Budget pub payé à Meta, en plus.')

P[('back', 'en')] = dict(
  title='Fully Back · A loyalty card built into your booking app · $290',
  desc='Most customers come once. Fully Back is a loyalty card your customers take at the counter, stamped by itself at every visit. $290 to set up, for Fully Booked clients in Phnom Penh.',
  ogt='Fully Back · A loyalty card built into your booking app | Atelier Penh', svc='Customer loyalty card', price_n='290',
  label='The offer · step 3 · for Fully Booked clients', h1='Fully Back. <em>Bring them back.</em>',
  lede='Most customers come once. Fully Back turns the first visit into the second: a loyalty card your customers take at the counter, stamped by itself at every visit, with a gift when it is full.',
  btn2='Ask about Fully Back',
  v_lab='How it works', v_h='One scan at the counter. <em>Then it runs by itself.</em>',
  v_p=['Your customer scans the QR at the counter and types her first name and number. No app to download, no account.', 'Every visit recorded in your booking app adds a stamp. Your team sees “Stamp 3 of 5” right after Arrived.', 'When the card is full, the gift is ready. She comes back for it, and the card starts again.'],
  mock=dict(top='Loyalty card', tag='3 of 5', gift='Card full: a free hair wash and blow dry.', nx1='Stamp 3 of 5 added', nx2='After your visit today. Two more to your gift.', tag2='No app. No paper. No account.'),
  price='$290', per='to set up, then included in the $490 yearly fee', budget='For Fully Booked clients: the card lives in your booking app, on the same customer file.',
  h_inc='What is included',
  inc=[('A card in your colours', 'Your logo, your colours, your gift. Customers scan a QR at the counter, type a first name and a number, and the card opens. No app, no account.'),
       ('Stamped by itself', 'Every visit recorded in your booking app adds a stamp, one a day. Nothing for your team to remember, no paper card to lose.'),
       ('A gift when it is full', 'You choose: 2 to 20 stamps, the gift, how long it stays valid, welcome stamps. Change it whenever you like.'),
       ('Your team in control', 'From a customer’s file: add a stamp, use a gift, correct a mistake, send the card by WhatsApp. A message right after Arrived: “Stamp 3 of 5”, “Card full”, or “No card yet: offer it”.'),
       ('A reminder when it is time', 'The card in the wallet tells the customer when to come back, with your own days for each service: 14 for a beard, 21 for a haircut, for example. The booking link is inside the card. <a href="/barber-booking-app">See it for barbers</a>'),
       ('Your counter QR', 'Ready to print, for the desk and the mirror.'),
       ('Set up and shown to your team', 'I set the card up with you, then show your team how it works in 20 minutes.'),
       ('In the phone’s wallet', 'One tap puts the card in Apple Wallet, next to the bank cards, with the stamps and the gift on it. Live at Moana Beauty Spa since 21 December 2026. Google Wallet works too. Included, at no extra cost.')],
  steps=[('Free check', 'I look at how your customers come back today. Free, with no commitment.'), ('$290 paid', 'By ABA or KHQR.'), ('Day 1', 'Card set up: colours, stamps, gift.'),
         ('Day 2', 'QR on the counter, your team shown.'), ('Every visit', 'Stamped by itself. You follow returns in your app.')],
  lim='Only with the Fully Booked booking app, one address. From the second year, the card is included in the $490 yearly fee.',
  h_math='Does it pay for itself?',
  math=[('10', 'At a spa where a visit is about $32, 10 customers coming back one more time pay for the $290.'),
        ('Live', 'Running at Moana Beauty Spa since 14 December 2026, inside the same booking app as yours.'),
        ('$0', 'No commission on visits and no fee per card. The $290 is paid once.')],
  who_h='Who it is for', who=['Spas, salons, barbers, clinics and cafés with regular customers', 'That already use the Fully Booked booking app', 'That want customers to come back more often', 'With a team that records visits in the app'],
  not_h='What it does not cover', nots=['Businesses without the Fully Booked app', 'A prize wheel', 'Several addresses (on a quote)', 'Printed plastic cards'],
  faq=[('Do my customers need an app?', 'No. They scan a QR at the counter, type a first name and a number, and the card opens in their phone’s browser. One more tap puts it in Apple Wallet. Or in Google Wallet.'),
       ('What if a customer changes phone?', 'She reopens her card from her booking message, or your team sends it again by WhatsApp from her file.'),
       ('Can I change the gift or the number of stamps?', 'Yes, at any time, in your app’s settings.'),
       ('What does the card cost after the first year?', 'Nothing more. It is included in the $490 yearly fee of Fully Booked.'),
       ('Do you sell Fully Back without Fully Booked?', 'No. The card counts the visits recorded in the Fully Booked app, so it needs it.'),
       ('Do you promise more returning customers?', 'No. I promise a card that works and the numbers to see what it does: cards taken, stamps, gifts used.')],
  band='Fully Back · $290', band_p='A loyalty card your customers take at the counter, stamped by itself at every visit. Then included in the $490 yearly fee.')

P[('back', 'fr')] = dict(
  title='Fully Back · Une carte de fidélité dans votre appli de réservation · 290 $',
  desc='La plupart des clients viennent une fois. Fully Back est une carte de fidélité prise au comptoir, tamponnée toute seule à chaque visite. 290 $ d’installation, pour les clients Fully Booked à Phnom Penh.',
  ogt='Fully Back · Une carte de fidélité dans votre appli de réservation | Atelier Penh', svc='Carte de fidélité', price_n='290',
  label='L’offre · étape 3 · pour les clients Fully Booked', h1='Fully Back. <em>On fait revenir vos clients.</em>',
  lede='La plupart des clients viennent une fois. Fully Back transforme la première visite en deuxième : une carte de fidélité prise au comptoir, tamponnée toute seule à chaque visite, avec un cadeau quand elle est pleine.',
  btn2='Me parler de Fully Back',
  v_lab='Comment ça marche', v_h='Un scan au comptoir. <em>Ensuite, tout tourne seul.</em>',
  v_p=['Votre cliente scanne le QR au comptoir et tape son prénom et son numéro. Pas d’appli à télécharger, pas de compte.', 'Chaque visite enregistrée dans votre appli de réservation ajoute un tampon. Votre équipe voit « Tampon 3 sur 5 » juste après Arrived.', 'Quand la carte est pleine, le cadeau est prêt. Elle revient le chercher, et la carte recommence.'],
  mock=dict(top='Carte de fidélité', tag='3 sur 5', gift='Carte pleine : un shampoing brushing offert.', nx1='Tampon 3 sur 5 ajouté', nx2='Après votre visite d’aujourd’hui. Encore deux avant le cadeau.', tag2='Pas d’appli. Pas de papier. Pas de compte.'),
  price='290 $', per='d’installation, puis compris dans le forfait annuel à 490 $', budget='Pour les clients Fully Booked : la carte vit dans votre appli de réservation, sur la même fiche client.',
  h_inc='Ce qui est compris',
  inc=[('Une carte à vos couleurs', 'Votre logo, vos couleurs, votre cadeau. Les clients scannent un QR au comptoir, tapent un prénom et un numéro, et la carte s’ouvre. Pas d’appli, pas de compte.'),
       ('Tamponnée toute seule', 'Chaque visite enregistrée dans votre appli ajoute un tampon, un par jour. Rien à retenir pour l’équipe, pas de carte papier à perdre.'),
       ('Un cadeau quand elle est pleine', 'Vous choisissez : 2 à 20 tampons, le cadeau, sa durée de validité, des tampons de bienvenue. Modifiable quand vous voulez.'),
       ('Votre équipe aux commandes', 'Depuis la fiche d’un client : ajouter un tampon, utiliser un cadeau, corriger une erreur, envoyer la carte par WhatsApp. Un message juste après Arrived : « Tampon 3 sur 5 », « Carte pleine » ou « Pas encore de carte : proposez-la ».'),
       ('Un rappel quand c’est l’heure', 'La carte dans le Wallet dit au client quand revenir, avec vos délais pour chaque prestation : 14 jours pour une barbe, 21 pour une coupe, par exemple. Le lien de réservation est dans la carte. <a href="/appli-reservation-barbier">Voir pour les barbiers</a>'),
       ('Votre QR du comptoir', 'Prêt à imprimer, pour l’accueil et le miroir.'),
       ('Installée et montrée à votre équipe', 'Je règle la carte avec vous, puis je montre à votre équipe comment ça marche, en 20 minutes.'),
       ('Dans le Wallet du téléphone', 'Un geste, et la carte se range dans Apple Wallet, à côté des cartes bancaires, avec les tampons et le cadeau dessus. En service chez Moana Beauty Spa depuis le 21 décembre 2026. Google Wallet marche aussi. Compris, sans supplément.')],
  steps=[('Bilan gratuit', 'Je regarde comment vos clients reviennent aujourd’hui. Gratuit et sans engagement.'), ('290 $ payés', 'Par ABA ou KHQR.'), ('Jour 1', 'Carte réglée : couleurs, tampons, cadeau.'),
         ('Jour 2', 'QR au comptoir, équipe formée.'), ('À chaque visite', 'Tamponnée toute seule. Vous suivez les retours dans votre appli.')],
  lim='Seulement avec l’appli de réservation Fully Booked, une adresse. Dès la 2e année, la carte est comprise dans le forfait annuel à 490 $.',
  h_math='Est-ce que ça se rembourse ?',
  math=[('10', 'Dans un spa où une visite rapporte environ 32 $, 10 clients qui reviennent une fois de plus paient les 290 $.'),
        ('En service', 'En service chez Moana Beauty Spa depuis le 14 décembre 2026, dans la même appli de réservation que la vôtre.'),
        ('0 $', 'Aucune commission sur les visites, aucun frais par carte. Les 290 $ se paient une fois.')],
  who_h='Pour qui', who=['Spas, salons, barbiers, cliniques et cafés avec des habitués', 'Qui utilisent déjà l’appli de réservation Fully Booked', 'Qui veulent que leurs clients reviennent plus souvent', 'Avec une équipe qui enregistre les visites dans l’appli'],
  not_h='Ce que l’offre ne couvre pas', nots=['Les commerces sans l’appli Fully Booked', 'Une roue à gagner', 'Plusieurs adresses (sur devis)', 'Des cartes plastique imprimées'],
  faq=[('Mes clients doivent-ils télécharger une appli ?', 'Non. Ils scannent un QR au comptoir, tapent un prénom et un numéro, et la carte s’ouvre dans le navigateur du téléphone. Un geste de plus la range dans Apple Wallet. Ou dans Google Wallet.'),
       ('Et si une cliente change de téléphone ?', 'Elle rouvre sa carte depuis son message de réservation, ou votre équipe la lui renvoie par WhatsApp depuis sa fiche.'),
       ('Puis-je changer le cadeau ou le nombre de tampons ?', 'Oui, quand vous voulez, dans les réglages de votre appli.'),
       ('Combien coûte la carte après la 1re année ?', 'Rien de plus. Elle est comprise dans le forfait annuel Fully Booked à 490 $.'),
       ('Vendez-vous Fully Back sans Fully Booked ?', 'Non. La carte compte les visites enregistrées dans l’appli Fully Booked : elle en a besoin.'),
       ('Promettez-vous plus de clients qui reviennent ?', 'Non. Je m’engage sur une carte qui marche et sur les chiffres pour voir ce qu’elle fait : cartes prises, tampons, cadeaux utilisés.')],
  band='Fully Back · 290 $', band_p='Une carte de fidélité prise au comptoir, tamponnée toute seule à chaque visite. Ensuite comprise dans le forfait annuel à 490 $.')


def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;')


def build(key, lang):
    t, b = P[(key, lang)], BASE[lang]
    src = open(os.path.join(ROOT, b['src']), encoding='utf-8').read()
    head, rest = src.split('<main id="main">', 1)
    _, foot = rest.split('</main>', 1)
    en_url, fr_url = 'https://atelierpenh.com' + URL[(key, 'en')], 'https://atelierpenh.com' + URL[(key, 'fr')]
    url = en_url if lang == 'en' else fr_url
    head = re.sub(r'<title>.*?</title>', lambda m: '<title>' + t['title'] + '</title>', head)
    head = re.sub(r'<meta name="description" content="[^"]*">', lambda m: '<meta name="description" content="' + esc(t['desc']) + '">', head)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', lambda m: '<link rel="canonical" href="' + url + '">', head)
    head = re.sub(r'(<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?)+', lambda m:
                  '<link rel="alternate" hreflang="en" href="' + en_url + '">\n<link rel="alternate" hreflang="fr" href="' + fr_url + '">\n<link rel="alternate" hreflang="x-default" href="' + en_url + '">\n', head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', lambda m: '<meta property="og:title" content="' + esc(t['ogt']) + '">', head)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', lambda m: '<meta property="og:description" content="' + esc(t['desc']) + '">', head)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', lambda m: '<meta property="og:url" content="' + url + '">', head)
    name = 'Fully On' if key == 'on' else 'Fully Back'
    svc = {"@context": "https://schema.org", "@type": "Service", "name": name, "serviceType": t['svc'],
           "provider": {"@type": "ProfessionalService", "@id": "https://atelierpenh.com/#business", "name": "Atelier Penh", "url": "https://atelierpenh.com/"},
           "areaServed": {"@type": "City", "name": "Phnom Penh"}, "description": t['desc'],
           "offers": {"@type": "Offer", "price": t['price_n'], "priceCurrency": "USD", "url": url, "availability": "https://schema.org/InStock"}}
    faq = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t['faq']]}
    ld = ('<script type="application/ld+json">' + json.dumps(svc, ensure_ascii=False) + '</script><script type="application/ld+json">' +
          json.dumps(faq, ensure_ascii=False) + '</script>')
    head = re.sub(r'(<script type="application/ld\+json">.*?</script>)+', lambda m: ld, head, count=1, flags=re.S)
    head = head.replace('</head>', CSS + '\n</head>', 1)
    head = head.replace('<a href="/zh/fully-booked" hreflang="zh-Hans" lang="zh-Hans">中文</a>', '')   # the Chinese page exists for Fully Booked only
    if lang == 'en':
        head = head.replace('href="/offre-fully-booked" hreflang="fr"', 'href="' + URL[(key, 'fr')] + '" hreflang="fr"')
    else:
        head = head.replace('href="/fully-booked" hreflang="en"', 'href="' + URL[(key, 'en')] + '" hreflang="en"')

    c, a = b['contact'], b['ask']
    btn1 = 'Get my free check' if lang == 'en' else 'Recevoir mon bilan gratuit'
    cta = '<a class="btn solid" href="' + c + '">' + btn1 + '</a><a class="btn" href="' + a + '">' + t['btn2'] + '</a>'
    inc = ''.join('<li><b>' + x + '</b><span>' + y + '</span></li>' for x, y in t['inc'])
    steps = ''.join('<li><b>' + x + '</b>' + y + '</li>' for x, y in t['steps'])
    math = ''.join('<div><b class="big">' + x + '</b><p>' + y + '</p></div>' for x, y in t['math'])
    faqh = ''.join('<details><summary>' + q + '</summary><p>' + r + '</p></details>' for q, r in t['faq'])
    vis = chat(t) if key == 'on' else card(t)
    body = (
        '<section class="hero"><div class="wrap"><p class="crumbs"><a href="' + b['home'] + '">' + b['crumb'] + '</a> <span>/</span> <span>' + name + '</span></p>'
        '<p class="label" style="margin-top:18px">' + t['label'] + '</p><h1>' + t['h1'] + '</h1><p class="lede">' + t['lede'] + '</p>'
        '<p style="margin:22px 0 0;font:600 18px/1.4 var(--f-display);color:#fff"><b style="color:#EE8A33;font-size:30px">' + t['price'] + '</b> ' + t['per'] + '</p>'
        '<div class="cta"><a class="btn solid" href="' + c + '">' + btn1 + ARROW + '</a><a class="btn" href="#how">' + t['v_lab'] + '</a></div></div></section>'
        '<section id="how"><div class="wrap ov"><div><p class="label">' + t['v_lab'] + '</p><h2 style="margin-top:10px">' + t['v_h'] + '</h2>'
        '<ol class="ov-st">' + ''.join('<li><b>' + str(i + 1) + '</b><span>' + p + '</span></li>' for i, p in enumerate(t['v_p'])) + '</ol></div>' + vis + '</div></section>'
        '<section style="padding-top:0"><div class="wrap"><h2 style="margin-top:0">' + t['h_inc'] + '</h2><div class="ofr"><div class="ofr-l"><p class="ofr-n">' + name + '</p>'
        '<p class="ofr-p" id="price"><b>' + t['price'] + '</b><span>' + t['per'] + '</span></p><p style="margin:0 0 22px;max-width:46ch">' + t['budget'] + '</p>'
        '<ul class="ofr-i">' + inc + '</ul></div><div class="ofr-r"><ol class="ofr-s">' + steps + '</ol><div class="ofr-c">' + cta + '</div>'
        '<p class="ofr-lim">' + t['lim'] + '</p></div></div></div></section>'
        '<section style="padding-top:0"><div class="wrap"><h2 style="margin-top:0">' + t['h_math'] + '</h2><div class="ofr-math">' + math + '</div></div></section>'
        '<section style="padding-top:0"><div class="wrap ov-who"><div><h3>' + t['who_h'] + '</h3><ul>' + ''.join('<li>' + w + '</li>' for w in t['who']) + '</ul></div>'
        '<div><h3>' + t['not_h'] + '</h3><ul>' + ''.join('<li>' + w + '</li>' for w in t['nots']) + '</ul></div></div></section>'
        + ladder(lang, key) +
        '<section class="faq" id="faq"><div class="wrap"><h2>FAQ</h2>' + faqh + '</div></section>'
        '<div class="wrap"><div class="band"><h2 style="margin-top:0">' + t['band'] + '</h2><p>' + t['band_p'] + '</p>'
        '<div class="cta" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:18px">' + cta + '</div></div></div>')
    out = URL[(key, lang)].strip('/') + '.html'
    page = head + '<main id="main">\n' + body + '\n</main>' + foot
    open(os.path.join(ROOT, out), 'w', encoding='utf-8').write(page)
    print('wrote', out, len(page))


for k in ('on', 'back'):
    for l in ('en', 'fr'):
        build(k, l)

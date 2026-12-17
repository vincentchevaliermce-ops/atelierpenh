#!/usr/bin/env python3
"""Build /fully-on (EN) and /offre-fully-on (FR) from the Fully Booked offer pages.

The head, header, styles and footer come from fully-booked.html / offre-fully-booked.html,
so the new pages follow every change made to the offer pages. Run from the site root:
    python3 tools/mk_fully_on.py .
Decisions (Vincent, 17 Dec 2026): $990 for 3 months shown on the site, ad budget extra,
AI assistant included in the offer, honest about Meta's approval delay.
"""
import json, re, sys, os

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
ARROW = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5"/></svg>'

T = {
 'en': dict(
  src='fully-booked.html', out='fully-on.html', url='https://atelierpenh.com/fully-on', home='/', contact='/#contact', ask='/start-a-project',
  locale='en_US',
  title='Fully On · Social media, Meta ads and a Messenger assistant · $990',
  desc='More messages, more bookings. Your Facebook and Instagram put in order, Meta ads run for you and an AI assistant on Messenger. $990 for 3 months in Phnom Penh.',
  ogt='Fully On · Social media, Meta ads and a Messenger assistant for $990 | Atelier Penh',
  crumb='Home', label='The offer · step 2 · after Fully Booked',
  h1='Fully On. <em>Ads on. Replies on.</em>',
  lede='More messages, more bookings. I put your Facebook and Instagram in order, run Meta ads that bring people to your Messenger, and set up an assistant that answers them. Three months, one price.',
  price='$990', per='for 3 months, paid upfront', budget='Plus your ad budget, paid straight to Meta. I advise at least $150 a month.',
  btn1='Get my free check', btn2='Ask about Fully On',
  h_inc='What is included',
  inc=[
   ('Your pages, put in order', 'Facebook and Instagram cleaned up and set up properly: photo, cover, description, hours, buttons and links to your website and your bookings.'),
   ('A one-page brand guide', 'Your colours, your fonts and your tone, on one page. Everything I make for you follows it.'),
   ('12 of your posts, redone', 'Twelve of your existing posts redone to match the guide. A new customer sees a page that holds together.'),
   ('6 ads made for you', 'Images or short videos, designed and written for your business. One of them in Khmer.'),
   ('Ads run and improved every week', 'Facebook and Instagram ads that bring messages to your Messenger. I stop what does not work and push what does.'),
   ('An AI assistant on your Messenger, included', 'Set up with your prices, hours and services, it answers your customers day and night and sends them to your booking page. Up to 1,500 replies a month. Honest note: Meta must approve it before it can answer everyone, which can take a few weeks. Until then, instant replies and ready-made answers cover your Messenger.'),
   ('A report every month', 'Messages received, cost per message, and bookings that came from the ads. One page, clear numbers.'),
  ],
  steps=[
   ('Free check', 'I look at your pages, your ads and your Messenger, then tell you what is missing. Free, with no commitment.'),
   ('$990 paid', 'By ABA or KHQR. Your 3 months start.'),
   ('Week 1', 'Pages put in order, brand guide, instant replies on Messenger.'),
   ('Week 2', 'Posts redone, first ads live.'),
   ('Months 1 to 3', 'Ads tuned every week, a report every month.'),
  ],
  lim='For businesses that already have a website and a way to book: Fully Booked clients first. Your page and your ad account stay in your name. At most 4 new clients a month.',
  h_math='What to expect',
  m1=('$2', 'Moana Beauty Spa: a Messenger ad brought 24 conversations at about $2 each. <a href="/case-study-moana">See the case →</a>'),
  m2=('75', 'At that cost, $150 of ads a month buys around 75 conversations. A benchmark, not a promise: I measure the real number and send it to you.'),
  faq=[
   ('Is the ad budget included in the $990?', 'No. The $990 pays for my work over 3 months. Your ad budget goes straight from your card to Meta, so you see every dollar spent. I advise at least $150 a month.'),
   ('When does the assistant start answering?', 'As soon as Meta approves it, which can take a few weeks. Until then, your Messenger has instant replies and ready-made answers to the usual questions, and you still answer the rest yourself.'),
   ('Do you promise a number of bookings?', 'No. Nobody can honestly promise that. I promise the work, the dates and the measurement. Every month you see messages, cost per message and bookings from the ads.'),
   ('Whose page and ad account is it?', 'Yours. I work on them with partner access. If you stop, everything stays with you: pages, posts, ads and brand guide.'),
   ('What happens after 3 months?', 'You stop, or we continue on a written quote. No automatic renewal.'),
   ('I don’t have a website yet.', 'Then start with Fully Booked: ads work best when people can find you and book you. Fully On comes after.'),
  ],
  band='Fully On · $990 for 3 months',
  band_p='Your social media put in order, Meta ads run for you and an assistant on Messenger. Ad budget paid to Meta, on top.',
  svc='Social media and advertising package',
 ),
 'fr': dict(
  src='offre-fully-booked.html', out='offre-fully-on.html', url='https://atelierpenh.com/offre-fully-on', home='/fr', contact='/fr#contact', ask='/demarrer-un-projet',
  locale='fr_FR',
  title='Fully On · Réseaux, pubs Meta et assistant Messenger · 990 $',
  desc='Plus de messages, plus de réservations. Vos Facebook et Instagram remis d’aplomb, des pubs Meta gérées pour vous et un assistant IA sur Messenger. 990 $ pour 3 mois à Phnom Penh.',
  ogt='Fully On · Réseaux, pubs Meta et assistant Messenger pour 990 $ | Atelier Penh',
  crumb='Accueil', label='L’offre · étape 2 · après Fully Booked',
  h1='Fully On. <em>Vos pubs tournent. On vous répond.</em>',
  lede='Plus de messages, plus de réservations. Je remets vos Facebook et Instagram d’aplomb, je lance des pubs Meta qui amènent du monde sur votre Messenger, et j’installe un assistant qui leur répond. Trois mois, un seul prix.',
  price='990 $', per='pour 3 mois, payés d’avance', budget='Plus votre budget pub, payé directement à Meta. Je conseille au moins 150 $ par mois.',
  btn1='Recevoir mon bilan gratuit', btn2='Me parler de Fully On',
  h_inc='Ce qui est compris',
  inc=[
   ('Vos réseaux remis à plat', 'Facebook et Instagram nettoyés et bien réglés : photo, couverture, description, horaires, boutons et liens vers votre site et vos réservations.'),
   ('Une charte d’une page', 'Vos couleurs, vos polices et votre ton, sur une page. Tout ce que je fais pour vous la suit.'),
   ('12 de vos posts refaits', 'Douze de vos posts existants refaits à la charte. Un nouveau client voit une page qui se tient.'),
   ('6 pubs créées pour vous', 'Images ou courtes vidéos, dessinées et écrites pour votre commerce. Dont une en khmer.'),
   ('Des pubs suivies chaque semaine', 'Des pubs Facebook et Instagram qui amènent des messages sur votre Messenger. J’arrête ce qui ne marche pas, je pousse ce qui marche.'),
   ('Un assistant IA sur votre Messenger, compris', 'Réglé avec vos prix, vos horaires et vos services, il répond à vos clients jour et nuit et les envoie vers votre page de réservation. Jusqu’à 1 500 réponses par mois. En toute franchise : Meta doit le valider avant qu’il puisse répondre à tout le monde, ce qui peut prendre quelques semaines. En attendant, des réponses instantanées et des réponses toutes prêtes couvrent votre Messenger.'),
   ('Un bilan chaque mois', 'Messages reçus, coût par message, et réservations venues des pubs. Une page, des chiffres clairs.'),
  ],
  steps=[
   ('Bilan gratuit', 'Je regarde vos pages, vos pubs et votre Messenger, puis je vous dis ce qui manque. Gratuit et sans engagement.'),
   ('990 $ payés', 'Par ABA ou KHQR. Vos 3 mois commencent.'),
   ('Semaine 1', 'Réseaux remis d’aplomb, charte, réponses instantanées sur Messenger.'),
   ('Semaine 2', 'Posts refaits, premières pubs en ligne.'),
   ('Mois 1 à 3', 'Pubs ajustées chaque semaine, un bilan chaque mois.'),
  ],
  lim='Pour les commerces qui ont déjà un site et un moyen de réserver : les clients Fully Booked d’abord. Votre page et votre compte pub restent à votre nom. 4 nouveaux clients par mois au plus.',
  h_math='À quoi s’attendre',
  m1=('2 $', 'Moana Beauty Spa : une pub Messenger a amené 24 conversations à environ 2 $ l’une. <a href="/etude-de-cas-moana">Voir l’étude de cas →</a>'),
  m2=('75', 'À ce prix, 150 $ de pub par mois amènent environ 75 conversations. Un repère, pas une promesse : je mesure le vrai chiffre et je vous l’envoie.'),
  faq=[
   ('Le budget pub est-il compris dans les 990 $ ?', 'Non. Les 990 $ paient mon travail pendant 3 mois. Votre budget pub part directement de votre carte chez Meta : vous voyez chaque dollar dépensé. Je conseille au moins 150 $ par mois.'),
   ('Quand l’assistant commence-t-il à répondre ?', 'Dès que Meta l’a validé, ce qui peut prendre quelques semaines. En attendant, votre Messenger a des réponses instantanées et des réponses toutes prêtes aux questions courantes, et vous répondez vous-même au reste.'),
   ('Promettez-vous un nombre de réservations ?', 'Non. Personne ne peut le promettre honnêtement. Je m’engage sur le travail, les dates et la mesure. Chaque mois, vous voyez les messages, le coût par message et les réservations venues des pubs.'),
   ('À qui sont la page et le compte pub ?', 'À vous. J’y travaille avec un accès partenaire. Si vous arrêtez, tout vous reste : pages, posts, pubs et charte.'),
   ('Et après les 3 mois ?', 'Vous arrêtez, ou on continue sur devis écrit. Aucun renouvellement automatique.'),
   ('Je n’ai pas encore de site.', 'Commencez par Fully Booked : les pubs marchent mieux quand on peut vous trouver et vous réserver. Fully On vient après.'),
  ],
  band='Fully On · 990 $ pour 3 mois',
  band_p='Vos réseaux remis d’aplomb, des pubs Meta gérées pour vous et un assistant sur Messenger. Budget pub payé à Meta, en plus.',
  svc='Réseaux sociaux et publicité',
 ),
}


def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;')


def build(lang):
    t = T[lang]
    src = open(os.path.join(ROOT, t['src']), encoding='utf-8').read()
    head, rest = src.split('<main id="main">', 1)
    _, foot = rest.split('</main>', 1)
    fr_url, en_url = 'https://atelierpenh.com/offre-fully-on', 'https://atelierpenh.com/fully-on'

    # head: title, description, canonical, hreflang, og, json-ld
    head = re.sub(r'<title>.*?</title>', '<title>%s</title>' % t['title'], head)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % esc(t['desc']), head)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % t['url'], head)
    head = re.sub(r'(<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?)+',
                  '<link rel="alternate" hreflang="en" href="%s">\n<link rel="alternate" hreflang="fr" href="%s">\n<link rel="alternate" hreflang="x-default" href="%s">\n' % (en_url, fr_url, en_url), head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % esc(t['ogt']), head)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % esc(t['desc']), head)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % t['url'], head)
    svc = {"@context": "https://schema.org", "@type": "Service", "name": "Fully On", "serviceType": t['svc'],
           "provider": {"@type": "ProfessionalService", "@id": "https://atelierpenh.com/#business", "name": "Atelier Penh", "url": "https://atelierpenh.com/"},
           "areaServed": {"@type": "City", "name": "Phnom Penh"}, "description": t['desc'],
           "offers": {"@type": "Offer", "price": "990", "priceCurrency": "USD", "url": t['url'], "availability": "https://schema.org/InStock"}}
    faq = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t['faq']]}
    ld = '<script type="application/ld+json">%s</script><script type="application/ld+json">%s</script>' % (
        json.dumps(svc, ensure_ascii=False), json.dumps(faq, ensure_ascii=False))
    head = re.sub(r'(<script type="application/ld\+json">.*?</script>)+', lambda m: ld, head, count=1, flags=re.S)
    # language switch in the header
    if lang == 'en':
        head = head.replace('href="/offre-fully-booked" hreflang="fr"', 'href="/offre-fully-on" hreflang="fr"')
    else:
        head = head.replace('href="/fully-booked" hreflang="en"', 'href="/fully-on" hreflang="en"')

    inc = ''.join('<li><b>%s</b><span>%s</span></li>' % x for x in t['inc'])
    steps = ''.join('<li><b>%s</b>%s</li>' % x for x in t['steps'])
    faqh = ''.join('<details><summary>%s</summary><p>%s</p></details>' % x for x in t['faq'])
    body = (
        '<section class="hero"><div class="wrap"><p class="crumbs"><a href="%(home)s">%(crumb)s</a> <span>/</span> <span>Fully On</span></p>'
        '<p class="label" style="margin-top:18px">%(label)s</p><h1>%(h1)s</h1><p class="lede">%(lede)s</p>'
        '<div class="cta"><a class="btn solid" href="%(contact)s">%(btn1)s' + ARROW + '</a><a class="btn" href="%(ask)s">%(btn2)s</a></div></div></section>'
        '<section><div class="wrap"><h2 style="margin-top:0">%(h_inc)s</h2><div class="ofr"><div class="ofr-l"><p class="ofr-n">Fully On</p>'
        '<p class="ofr-p" id="price"><b>%(price)s</b><span>%(per)s</span></p><p style="margin:0 0 22px;max-width:46ch">%(budget)s</p>'
        '<ul class="ofr-i">' + inc + '</ul></div><div class="ofr-r"><ol class="ofr-s">' + steps + '</ol>'
        '<div class="ofr-c"><a class="btn solid" href="%(contact)s">%(btn1)s</a><a class="btn" href="%(ask)s">%(btn2)s</a></div>'
        '<p class="ofr-lim">%(lim)s</p></div></div></div></section>'
        '<section style="padding-top:0"><div class="wrap"><h2 style="margin-top:0">%(h_math)s</h2><div class="ofr-math">'
        '<div><b class="big">' + t['m1'][0] + '</b><p>' + t['m1'][1] + '</p></div><div><b class="big">' + t['m2'][0] + '</b><p>' + t['m2'][1] + '</p></div></div></div></section>'
        '<section class="faq" id="faq"><div class="wrap"><h2>FAQ</h2>' + faqh + '</div></section>'
        '<div class="wrap"><div class="band"><h2 style="margin-top:0">%(band)s</h2><p>%(band_p)s</p>'
        '<div class="cta" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:18px"><a class="btn solid" href="%(contact)s">%(btn1)s</a><a class="btn" href="%(ask)s">%(btn2)s</a></div></div></div>'
    ) % t
    page = head + '<main id="main">\n' + body + '\n</main>' + foot
    open(os.path.join(ROOT, t['out']), 'w', encoding='utf-8').write(page)
    print('wrote', t['out'], len(page))


for l in ('en', 'fr'):
    build(l)

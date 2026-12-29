#!/usr/bin/env python3
"""Atelier Penh · the page "what my free check looks like" (15 Dec 2026). Vincent, 11 h 27: no before and after, a real check and its result.
Run from the site root:   python3 tools/mk_check.py .
  free-check-example.html (EN)   from the shell of start-a-project.html
  exemple-de-bilan.html   (FR)   from the shell of demarrer-un-projet.html
The example is Moana Beauty Spa, checked BY HAND on 15 December 2026, signed out, from Phnom Penh (the live check cannot read Google Maps).
Every figure below was read that day; the five pictures in img/check/ are crops of the screens seen (photos of the Maps listing blurred).
The scale is the one of the live check (ap-audit, function points): profile 10, reviews 25, search 15, AI 15, website 20, booking 10, social 5.
If the check is redone: change the facts HERE, in both languages, and the pictures. Never a promise of rank or of a number of reviews."""
import sys, os, re, html
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
WA, TG, MAIL = 'https://wa.me/855968085673', 'https://t.me/+855968085673', 'mailto:vincent@atelierpenh.com'
PTS = [(10, 10), (22, 25), (15, 15), (9, 15), (20, 20), (10, 10), (5, 5)]; TOTAL = sum(a for a, b in PTS); assert TOTAL == 91 and sum(b for a, b in PTS) == 100
Q = ['best spa in Phnom Penh', 'best beauty spa in Tonle Bassac Phnom Penh', 'spa near Bassac Lane Phnom Penh', 'where to get a hair wash and blow dry in Phnom Penh']

CSS = '''<style id="xb-css">
.xb-score{display:flex;flex-wrap:wrap;gap:26px 52px;align-items:flex-end;margin-top:36px}
.xb-n{font:800 clamp(84px,15vw,140px)/.86 var(--f-display);font-variation-settings:"wdth" 80;color:var(--sun);margin:0;letter-spacing:-.03em}
.xb-n small{font:600 .26em/1 var(--f-display);color:var(--on-night-mute);margin-left:.2em;letter-spacing:0}
.xb-who{font:500 .86rem/1.5 var(--f-display);color:var(--on-night-mute);margin:14px 0 0;max-width:30ch}
.xb-bars{flex:1 1 380px;list-style:none;margin:0;padding:0;display:grid;gap:10px;max-width:620px}
.xb-bars li{display:grid;grid-template-columns:minmax(0,12.5em) 1fr 4.4em;gap:12px;align-items:center;font:500 .86rem/1.25 var(--f-display);color:var(--on-night)}
.xb-bars i{display:block;height:8px;border-radius:99px;background:rgba(233,239,234,.14);overflow:hidden}
.xb-bars i b{display:block;height:100%;border-radius:99px;background:var(--sun)}
.xb-bars li>span:last-child{text-align:right;color:var(--on-night-mute);font-variant-numeric:tabular-nums}
.xb-bars li.lo>span:first-child{color:#F4C79A}
.hero .xb-cta{margin-top:34px;display:flex;flex-wrap:wrap;gap:12px}
.hero .xb-cta .btn,.xb-end .btn{padding:.75em 1.3em;font-size:1rem;color:#E9EFEA;border-color:rgba(233,239,234,.4)}
.hero .xb-cta .btn.solid,.xb-end .btn.solid{background:var(--sun);border-color:var(--sun);color:#1A0E04}
.hero .lede a{color:inherit}
.xb h2{max-width:22ch}.xb .xb-in{max-width:60ch;color:var(--muted);margin:0}
.xb-list{display:grid;gap:18px;margin-top:36px}
.xb-c{display:grid;grid-template-columns:minmax(0,270px) minmax(0,1fr);gap:18px 48px;padding:clamp(22px,3vw,36px);background:var(--card);border:1px solid var(--line);border-radius:22px;scroll-margin-top:90px}
.xb-h .num{font:700 .8rem/1 var(--f-display);color:var(--saffron);letter-spacing:.08em;margin:0}
.xb-h h3{margin:10px 0 14px;font:700 1.5rem/1.15 var(--f-display);font-variation-settings:"wdth" 86}
.xb-pts{font:800 2.5rem/1 var(--f-display);font-variation-settings:"wdth" 80;margin:0}.xb-pts small{font:600 .4em/1 var(--f-display);color:var(--muted);margin-left:.25em}
.xb-scale{font:500 .78rem/1.5 var(--f-display);color:var(--muted);margin:12px 0 0}
.xb-b>p{margin:0 0 14px;max-width:64ch}.xb-b>p:last-child{margin-bottom:0}
.xb-b .xb-v{font:700 1.2rem/1.3 var(--f-display);margin:0 0 10px}
.xb-figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px;margin:18px 0;align-items:start;max-width:760px}
.xb-figs.one{max-width:380px}.xb-figs.mid{max-width:560px}.xb-figs figure{margin:0}
.xb-figs img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--line);background:#fff}
.xb-figs figcaption{font:500 .76rem/1.45 var(--f-display);color:var(--muted);margin-top:8px}
.xb-b .xb-hole{border-left:3px solid var(--saffron);padding:2px 0 2px 14px;margin:18px 0}
.xb-b .xb-do{background:var(--night);color:var(--on-night);border-radius:14px;padding:16px 18px;margin:18px 0 0}
.xb-do b{display:block;font:700 .72rem/1 var(--f-display);letter-spacing:.09em;text-transform:uppercase;color:var(--sun);margin-bottom:8px}
.xb-t{width:100%;max-width:760px;border-collapse:collapse;margin:6px 0 14px;font-size:15px;line-height:1.4}
.xb-t th,.xb-t td{text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid var(--line);vertical-align:top}
.xb-t th{font:600 12px/1.3 var(--f-display);letter-spacing:.08em;text-transform:uppercase}.xb-t td:first-child{font-style:italic}
.xb-t td.no{color:var(--saffron);font-weight:600}.xb-t tfoot td{font-weight:600;font-style:normal;border-bottom:0}
.xb-fix{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin:30px 0 0;padding:0;list-style:none;counter-reset:f}
.xb-fix li{counter-increment:f;background:var(--night);color:var(--on-night);border-radius:20px;padding:26px 24px 24px}
.xb-fix li::before{content:counter(f);display:block;font:800 2.6rem/1 var(--f-display);font-variation-settings:"wdth" 80;color:var(--sun);margin-bottom:14px}
.xb-fix b{display:block;font:700 1.16rem/1.3 var(--f-display);margin-bottom:8px}.xb-fix span{color:var(--on-night-mute)}
.xb-how{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 48px;margin:26px 0 0;padding:0;list-style:none;max-width:900px}
.xb-how li{border-top:1px solid var(--line);padding-top:14px}.xb-how b{display:block;font:700 1rem/1.3 var(--f-display);margin-bottom:4px}
.xb-end{background:var(--night);color:var(--on-night);border-radius:26px;padding:clamp(30px,5vw,60px)}
.xb-end h2{color:var(--on-night);margin:0 0 14px;max-width:18ch}.xb-end p{max-width:54ch;margin:0;color:#D5DEDA}
.xb-end .xb-cta{margin-top:26px;display:flex;flex-wrap:wrap;gap:12px}
.xb-sm{font:500 .82rem/1.5 var(--f-display);color:var(--muted);margin:22px 0 0;max-width:70ch}
#fixes,#yours{scroll-margin-top:84px}
.xb-b,.xb-h{min-width:0}.xb-t td{overflow-wrap:anywhere}
@media(max-width:860px){.xb-c{grid-template-columns:minmax(0,1fr);gap:16px}.xb-h{display:grid;grid-template-columns:1fr auto;column-gap:16px;align-items:end}.xb-h .num,.xb-h h3{grid-column:1}.xb-h h3{margin-bottom:0}.xb-pts{grid-column:2;grid-row:1 / span 2;align-self:end}.xb-scale{grid-column:1 / -1}
 .xb-how{grid-template-columns:minmax(0,1fr)}.xb-bars li{grid-template-columns:minmax(0,9.6em) 1fr 3.9em;font-size:.8rem}.xb-t{font-size:14px}.xb-t th{font-size:11px}}
</style>'''

L = {
 'en': dict(shell='start-a-project.html', out='free-check-example.html', url='/free-check-example', other='/exemple-de-bilan', home='/', start='/start-a-project', case='/case-study-moana',
  title='What my free check looks like · Atelier Penh',
  desc='A real free check, done by hand on 15 December 2026: Moana Beauty Spa in Phnom Penh. Seven checks, 91 out of 100, and the three things I would fix first.',
  ogt='What my free check looks like: a real one, 91 out of 100 | Atelier Penh, Phnom Penh',
  crumb_home='Home', crumb='Free check example', label='The free check · a real example',
  h1='What my free check looks like. <em>This one is Moana Beauty Spa.</em>',
  lede='Seven checks of how a business shows up online, done by hand the way a customer searches: signed out, from Phnom Penh, on 15 December 2026. Moana is a client, so the score is high. It still has holes, and I show them.',
  who='Moana Beauty Spa · Street 312, Tonle Bassac. Checked by hand on 15 December 2026.', of='/100',
  names=['Google profile', 'Google reviews', 'Found in search', 'Named by AI', 'Website: speed and phone', 'Booking and contact', 'Social media'],
  cta1='Get mine, free', cta2='See the three fixes',
  h2a='The seven checks, one by one.', in_a='For each: what I typed, what I saw, and what it is worth on the scale.',
  do='What I would do', hole='The hole.',
  c=[
   dict(v='Found, complete, alive.', p=['The listing comes up under its name, with its opening hours (open until 9 PM), category, address, phone, website and a booking link. It has 64 photos, a post from the owner three hours before I looked, and the owner answers reviews.'],
        scale='Found: 7 points. Opening hours shown: 3.', figs=[('check-profile.webp', 636, 788, 'The Google listing of Moana Beauty Spa: 4.9 stars, 97 reviews, hours, booking link, website, phone', 'Google Maps, signed out, 15 Dec 2026, 12:26.')]),
   dict(v='4.9 from 97 reviews.', p=['A rating of 4.6 or more earns the full 12 points. 97 reviews earn 10 of 13: the last step of my scale starts at 100.'],
        scale='Rating: up to 12 points. Number of reviews: up to 13.', do='Three reviews to go. Keep the QR card on the counter and ask every customer on the way out. No gift in exchange: Google forbids it.'),
   dict(v='First in its own neighbourhood.', p=['I typed what a customer types: the trade and the district. On Google, “best beauty spa in Tonle Bassac Phnom Penh” brings an AI Overview that names Moana first, and its own website in the results below. On Google Maps, “beauty spa Tonle Bassac Phnom Penh” puts it first, on one of my two tries under a sponsored listing.'],
        scale='In the first results for its trade and its district: 15 points, or 0.',
        figs=[('check-google-ai.webp', 518, 302, 'Google AI Overview: Moana Beauty Spa stands out as a top-rated beauty spa directly in Tonle Bassac', 'Google Search, signed out, 15 Dec 2026, 12:27.'), ('check-maps.webp', 646, 514, 'Google Maps results for beauty spa Tonle Bassac Phnom Penh: Moana Beauty Spa first', 'Google Maps, signed out, 12:27. Photos blurred by me.')],
        hole='Outside its district, Moana disappears. On Google Maps, “spa Phnom Penh” returned 40 names. Moana was not one of them.',
        do='A neighbourhood spa does not outrank the hotel spas on the word “spa”, and I never promise a rank. I would go after the searches it can win across the city: head spa, hair wash, nails.'),
   dict(v='Named in 5 answers of 8.', p=['Four questions a customer could ask, each asked once to two assistants on the morning of 15 December: Google AI Mode signed out, and ChatGPT with web search and no memory.'],
        scale='The 20-second check asks one question: 15 points or 0. By hand I asked eight: 5 of 8 makes 9 points.',
        table=True,
        p2=['One detail from the morning: for the Bassac Lane question, Google named Moana but showed the card of a namesake in Honolulu.',
            'At 12:28 I asked Google that same question again. This time Moana was not in the answer, and Google quoted Tripadvisor. Same question, same day, another answer: this is why I give every answer with its time, and why I never promise a place in them.'],
        figs=[('check-chatgpt.webp', 685, 366, 'ChatGPT answer: top 6 beauty spas in Tonle Bassac, Moana beauty spa first', 'ChatGPT, temporary chat without memory, 15 Dec 2026, morning.'), ('check-aimode.webp', 716, 312, 'Google AI Mode answer for spa near Bassac Lane Phnom Penh, quoting Tripadvisor: Moana is not named', 'Google AI Mode, signed out, 12:28 the same day: Moana is not in the answer.')],
        do='Assistants repeat the pages they read. First thing I would look at: Moana on Tripadvisor and in the Phnom Penh spa guides, since that is where the answer that left it out came from. Then the same name and address everywhere, and one page per treatment people ask about, starting with hair wash and blow dry.'),
   dict(v='Fast, secure, made for phones.', p=['moanabeautyspa-phnompenh.com answered in about 0.3 second and was fully loaded in under a second on my connection in Phnom Penh. It is secure (https), fits a phone screen, has a description for Google and the hidden data that tells Google it is a spa.'],
        scale='Has a site 6, answers 3, secure 2, fits a phone 3, fast 3, description 2, data for Google 1.'),
   dict(v='Booking on its own site.', p=['A customer books online on the spa’s own site: no platform takes a commission. WhatsApp, Telegram and the phone number are each one tap away.'],
        scale='Own online booking 6, a messaging app in one tap 3, phone 1.'),
   dict(v='Facebook, Instagram, TikTok.', p=['All three are linked from the site. This check only says the accounts exist. It does not judge what is posted there.'],
        scale='Facebook 2, Instagram 2, TikTok 1.'),
  ],
  th=['Question asked', 'Google AI Mode', 'ChatGPT'], rows=[('Not named', 'Not named'), ('Named first', 'Named first, of 6'), ('Named', 'Named first'), ('Not named', 'Named first')], foot=('Named', '2 of 4', '3 of 4'), no='Not named',
  h2b='What I would fix first.', in_b='A check that ends without an order of work is a school report. Here is the order.',
  fix=[('Reach 100 reviews.', 'Three to go. It takes the score from 91 to 94, and it is the cheapest point on this page.'),
       ('Get named on the questions it loses.', 'Tripadvisor and the local guides first, then one page per treatment.'),
       ('Win the treatment searches across the city.', 'Head spa, hair wash, nails: one page each, with the district in the title.')],
  vary='Results vary. I never promise a rank or a number of reviews.',
  h2c='How I check.',
  how=[('Like a customer.', 'Signed out, from Phnom Penh, with the words a customer types. A search made from your own account flatters you.'),
       ('Once, with the time.', 'Every question to an AI is asked once and kept with its date and hour, because the answer changes.'),
       ('One scale for everyone.', 'Google profile 10, reviews 25, search 15, AI answers 15, website 20, booking and contact 10, social media 5.'),
       ('By hand.', 'The 20-second check on the home page is a first pass. It cannot read Google Maps, so the one I send you is redone by hand.')],
  disc='Moana was my first client and is a business close to me: I say so, so you can weigh what you read. Its results are in <a href="/case-study-moana">the case study</a>.',
  h2d='Want yours? It is free.', end='Send me the name of your business. Within 48 hours you get the same seven checks, with the screenshots and the three things I would fix first. No call needed, and it commits you to nothing.',
  wa_text='Hi Vincent, I would like the free check for my business: ', start_l='Get my free check'),
 'fr': dict(shell='demarrer-un-projet.html', out='exemple-de-bilan.html', url='/exemple-de-bilan', other='/free-check-example', home='/fr', start='/demarrer-un-projet', case='/etude-de-cas-moana',
  title='À quoi ressemble mon bilan gratuit · Atelier Penh',
  desc='Un vrai bilan gratuit, fait à la main le 15 décembre 2026 : Moana Beauty Spa à Phnom Penh. Sept contrôles, 91 sur 100, et les trois choses que je corrigerais en premier.',
  ogt='À quoi ressemble mon bilan gratuit : un vrai, 91 sur 100 | Atelier Penh, Phnom Penh',
  crumb_home='Accueil', crumb='Exemple de bilan', label='Le bilan gratuit · un vrai exemple',
  h1='À quoi ressemble mon bilan gratuit. <em>Celui-ci, c’est Moana Beauty Spa.</em>',
  lede='Sept contrôles de la présence en ligne d’un commerce, faits à la main comme cherche un client : sans compte connecté, depuis Phnom Penh, le 15 décembre 2026. Moana est cliente, donc la note est haute. Il reste des trous, et je les montre.',
  who='Moana Beauty Spa · rue 312, Tonle Bassac. Vérifié à la main le 15 décembre 2026.', of='/100',
  names=['Fiche Google', 'Avis Google', 'Trouvé dans la recherche', 'Cité par les IA', 'Site : vitesse et téléphone', 'Réservation et contact', 'Réseaux sociaux'],
  cta1='Recevoir le mien, gratuit', cta2='Voir les trois corrections',
  h2a='Les sept contrôles, un par un.', in_a='Pour chacun : ce que j’ai tapé, ce que j’ai vu, et ce que ça vaut au barème.',
  do='Ce que je ferais', hole='Le trou.',
  c=[
   dict(v='Trouvée, complète, vivante.', p=['La fiche sort à son nom, avec ses horaires (ouvert jusqu’à 21 h), sa catégorie, son adresse, son téléphone, son site et un lien de réservation. Elle compte 64 photos, une publication de la gérante trois heures avant mon passage, et la gérante répond aux avis.'],
        scale='Trouvée : 7 points. Horaires affichés : 3.', figs=[('check-profile.webp', 636, 788, 'La fiche Google de Moana Beauty Spa : 4,9 étoiles, 97 avis, horaires, lien de réservation, site, téléphone', 'Google Maps, sans compte, 15 déc. 2026, 12 h 26.')]),
   dict(v='4,9 sur 97 avis.', p=['Une note de 4,6 ou plus donne les 12 points. 97 avis en donnent 10 sur 13 : le dernier palier de mon barème commence à 100.'],
        scale='Note : jusqu’à 12 points. Nombre d’avis : jusqu’à 13.', do='Encore trois avis. Garder la carte QR sur le comptoir et demander à chaque cliente en partant. Aucun cadeau en échange : Google l’interdit.'),
   dict(v='Première dans son quartier.', p=['J’ai tapé ce que tape un client : le métier et le quartier. Sur Google, « best beauty spa in Tonle Bassac Phnom Penh » affiche un résumé par IA qui cite Moana en premier, puis son propre site dans les résultats. Sur Google Maps, « beauty spa Tonle Bassac Phnom Penh » la place en tête, une fois sur mes deux essais sous une annonce payante.'],
        scale='Dans les premiers résultats pour son métier et son quartier : 15 points, ou 0.',
        figs=[('check-google-ai.webp', 518, 302, 'Résumé par IA de Google : Moana Beauty Spa, spa le mieux noté de Tonle Bassac', 'Recherche Google, sans compte, 15 déc. 2026, 12 h 27.'), ('check-maps.webp', 646, 514, 'Résultats Google Maps pour beauty spa Tonle Bassac Phnom Penh : Moana Beauty Spa en premier', 'Google Maps, sans compte, 12 h 27. Photos floutées par moi.')],
        hole='Hors de son quartier, Moana disparaît. Sur Google Maps, « spa Phnom Penh » a renvoyé 40 noms. Moana n’y était pas.',
        do='Un spa de quartier ne passe pas devant les spas d’hôtel sur le mot « spa », et je ne promets jamais un rang. Je viserais les recherches qu’il peut gagner dans toute la ville : head spa, shampoing-brushing, ongles.'),
   dict(v='Citée dans 5 réponses sur 8.', p=['Quatre questions qu’un client pourrait poser, posées une fois chacune à deux assistants le matin du 15 décembre : Google AI Mode sans compte, et ChatGPT avec recherche web et sans mémoire.'],
        scale='Le bilan en 20 secondes pose une seule question : 15 points ou 0. À la main j’en ai posé huit : 5 sur 8 font 9 points.',
        table=True,
        p2=['Un détail du matin : pour la question sur Bassac Lane, Google a cité Moana mais affiché la fiche d’un homonyme à Honolulu.',
            'À 12 h 28, j’ai reposé cette même question à Google. Cette fois Moana n’était pas dans la réponse, et Google citait Tripadvisor. Même question, même jour, autre réponse : voilà pourquoi je donne chaque réponse avec son heure, et pourquoi je ne promets jamais une place dedans.'],
        figs=[('check-chatgpt.webp', 685, 366, 'Réponse de ChatGPT : les 6 meilleurs spas beauté de Tonle Bassac, Moana beauty spa en premier', 'ChatGPT, discussion éphémère sans mémoire, 15 déc. 2026, le matin.'), ('check-aimode.webp', 716, 312, 'Réponse de Google AI Mode pour spa near Bassac Lane Phnom Penh, qui cite Tripadvisor : Moana n’est pas citée', 'Google AI Mode, sans compte, 12 h 28 le même jour : Moana n’est pas dans la réponse.')],
        do='Les assistants répètent les pages qu’ils lisent. Première chose que je regarderais : Moana sur Tripadvisor et dans les guides des spas de Phnom Penh, puisque la réponse sans elle venait de là. Ensuite le même nom et la même adresse partout, et une page par soin que les gens demandent, en commençant par le shampoing-brushing.'),
   dict(v='Rapide, sécurisé, fait pour le téléphone.', p=['moanabeautyspa-phnompenh.com a répondu en 0,3 seconde environ et s’est chargé entièrement en moins d’une seconde sur ma connexion à Phnom Penh. Il est sécurisé (https), s’adapte à un écran de téléphone, a une description pour Google et les données cachées qui disent à Google que c’est un spa.'],
        scale='A un site 6, répond 3, sécurisé 2, adapté au téléphone 3, rapide 3, description 2, données pour Google 1.'),
   dict(v='La réservation sur son propre site.', p=['La cliente réserve en ligne sur le site du spa : aucune plateforme ne prend de commission. WhatsApp, Telegram et le téléphone sont chacun à un appui.'],
        scale='Réservation en ligne à soi 6, une messagerie en un appui 3, téléphone 1.'),
   dict(v='Facebook, Instagram, TikTok.', p=['Les trois sont en lien depuis le site. Ce contrôle dit seulement que les comptes existent. Il ne juge pas ce qui y est publié.'],
        scale='Facebook 2, Instagram 2, TikTok 1.'),
  ],
  th=['Question posée', 'Google AI Mode', 'ChatGPT'], rows=[('Absente', 'Absente'), ('Citée en premier', 'Citée en premier, sur 6'), ('Citée', 'Citée en premier'), ('Absente', 'Citée en premier')], foot=('Citée', '2 sur 4', '3 sur 4'), no='Absente',
  h2b='Ce que je corrigerais en premier.', in_b='Un bilan qui finit sans ordre de travail, c’est un bulletin scolaire. Voici l’ordre.',
  fix=[('Atteindre 100 avis.', 'Encore trois. La note passe de 91 à 94, et c’est le point le moins cher de cette page.'),
       ('Être citée sur les questions qu’elle perd.', 'Tripadvisor et les guides locaux d’abord, puis une page par soin.'),
       ('Gagner les recherches par soin, dans toute la ville.', 'Head spa, shampoing-brushing, ongles : une page chacun, avec le quartier dans le titre.')],
  vary='Les résultats varient. Je ne promets jamais un rang ni un nombre d’avis.',
  h2c='Comment je vérifie.',
  how=[('Comme un client.', 'Sans compte connecté, depuis Phnom Penh, avec les mots que tape un client. Une recherche faite depuis votre propre compte vous flatte.'),
       ('Une fois, avec l’heure.', 'Chaque question à une IA est posée une fois et gardée avec sa date et son heure, parce que la réponse change.'),
       ('Un seul barème pour tous.', 'Fiche Google 10, avis 25, recherche 15, réponses des IA 15, site 20, réservation et contact 10, réseaux sociaux 5.'),
       ('À la main.', 'Le bilan en 20 secondes de la page d’accueil est un premier passage. Il ne sait pas lire Google Maps, donc celui que je vous envoie est refait à la main.')],
  disc='Moana a été ma première cliente et c’est un commerce proche de moi : je le dis, pour que vous pesiez ce que vous lisez. Ses résultats sont dans <a href="/etude-de-cas-moana">l’étude de cas</a>.',
  h2d='Vous voulez le vôtre ? Il est gratuit.', end='Envoyez-moi le nom de votre commerce. Sous 48 heures vous recevez les mêmes sept contrôles, avec les captures et les trois choses que je corrigerais en premier. Pas besoin d’appel, et ça ne vous engage à rien.',
  wa_text='Bonjour Vincent, je voudrais le bilan gratuit pour mon commerce : ', start_l='Recevoir mon bilan gratuit'),
}
from urllib.parse import quote
def fig(f, w, h, alt, cap): return '<figure><img src="/img/check/%s?v=1" width="%d" height="%d" alt="%s" loading="lazy" decoding="async"><figcaption>%s</figcaption></figure>' % (f, w, h, html.escape(alt), cap)
def check(t, i):
    c = t['c'][i]; a, b = PTS[i]; o = '<article class="xb-c" id="c%d"><div class="xb-h"><p class="num">%02d</p><h3>%s</h3><p class="xb-pts">%d<small>/ %d</small></p><p class="xb-scale">%s</p></div><div class="xb-b"><p class="xb-v">%s</p>' % (i + 1, i + 1, t['names'][i], a, b, c['scale'], c['v'])
    o += ''.join('<p>%s</p>' % p for p in c['p'])
    figs = c.get('figs', [])
    if c.get('table'):
        o += '<table class="xb-t"><thead><tr>%s</tr></thead><tbody>' % ''.join('<th>%s</th>' % x for x in t['th'])
        for q, (g, ch) in zip(Q, t['rows']): o += '<tr><td lang="en">%s</td><td%s>%s</td><td%s>%s</td></tr>' % (q, ' class="no"' if g == t['no'] else '', g, ' class="no"' if ch == t['no'] else '', ch)
        o += '</tbody><tfoot><tr>%s</tr></tfoot></table>' % ''.join('<td>%s</td>' % x for x in t['foot'])
    if figs and c.get('table'): o += '<div class="xb-figs">%s</div>' % fig(*figs[0]); figs = figs[1:]
    o += ''.join('<p>%s</p>' % p for p in c.get('p2', []))
    if figs: o += '<div class="xb-figs%s">%s</div>' % ((' mid' if c.get('table') else ' one') if len(figs) == 1 else '', ''.join(fig(*f) for f in figs))
    if c.get('hole'): o += '<p class="xb-hole"><b>%s</b> %s</p>' % (t['hole'], c['hole'])
    if c.get('do'): o += '<p class="xb-do"><b>%s</b>%s</p>' % (t['do'], c['do'])
    return o + '</div></article>'
def page(lang):
    t = L[lang]; s = open(os.path.join(SITE, t['shell']), encoding='utf-8').read()
    en, fr = L['en']['url'], L['fr']['url']
    s = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % t['title'], s, count=1)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % html.escape(t['desc']), s, count=1)
    s = re.sub(r'<link rel="(?:canonical|alternate)" (?:hreflang="[^"]*" )?href="[^"]*">\n?', '', s)
    alt = '<link rel="canonical" href="https://atelierpenh.com%s">\n<link rel="alternate" hreflang="en" href="https://atelierpenh.com%s">\n<link rel="alternate" hreflang="fr" href="https://atelierpenh.com%s">\n<link rel="alternate" hreflang="x-default" href="https://atelierpenh.com%s">\n' % (t['url'], en, fr, en)
    s = s.replace('<link rel="icon"', alt + '<link rel="icon"', 1)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % html.escape(t['ogt']), s)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % html.escape(t['desc']), s)
    s = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="https://atelierpenh.com%s">' % t['url'], s)
    s = re.sub(r'<script src="/js/brief\.js[^"]*" defer></script>', '', s)                       # the form of the contact page is not here
    s = s.replace('</head>', CSS + '\n</head>', 1)
    # the language switch: this page has no Khmer twin
    m = re.search(r'<span class="lang[^"]*">.*?</span>(?=<a class="btn cta")', s, re.S)
    sw = '<span class="lang"><span aria-current="true">%s</span><a href="%s" hreflang="%s" lang="%s">%s</a></span>' % (lang.upper(), t['other'], 'fr' if lang == 'en' else 'en', 'fr' if lang == 'en' else 'en', 'FR' if lang == 'en' else 'EN')
    s = s[:m.start()] + sw + s[m.end():]
    wa = WA + '?text=' + quote(t['wa_text'])
    bars = ''.join('<li%s><span>%s</span><i><b style="width:%d%%"></b></i><span>%d / %d</span></li>' % (' class="lo"' if a < b else '', n, round(100 * a / b), a, b) for n, (a, b) in zip(t['names'], PTS))
    main = ('<main id="main" class="xb">\n<section class="hero"><div class="wrap"><p class="crumbs"><a href="%(home)s">%(crumb_home)s</a> <span>/</span> <span>%(crumb)s</span></p><p class="label" style="margin-top:18px">%(label)s</p><h1>%(h1)s</h1><p class="lede">%(lede)s</p>' % t
            + '<div class="xb-score"><div><p class="xb-n">%d<small>%s</small></p><p class="xb-who">%s</p></div><ol class="xb-bars">%s</ol></div>' % (TOTAL, t['of'], t['who'], bars)
            + '<div class="xb-cta"><a class="btn solid" href="#yours">%s</a><a class="btn" href="#fixes">%s</a></div></div></section>\n' % (t['cta1'], t['cta2'])
            + '<section><div class="wrap"><h2>%s</h2><p class="xb-in">%s</p><div class="xb-list">%s</div></div></section>\n' % (t['h2a'], t['in_a'], '\n'.join(check(t, i) for i in range(7)))
            + '<section id="fixes" style="padding-top:0"><div class="wrap"><h2>%s</h2><p class="xb-in">%s</p><ol class="xb-fix">%s</ol><p class="xb-sm">%s</p></div></section>\n' % (t['h2b'], t['in_b'], ''.join('<li><b>%s</b><span>%s</span></li>' % f for f in t['fix']), t['vary'])
            + '<section style="padding-top:0"><div class="wrap"><h2>%s</h2><ul class="xb-how">%s</ul><p class="xb-sm">%s</p></div></section>\n' % (t['h2c'], ''.join('<li><b>%s</b>%s</li>' % h for h in t['how']), t['disc'])
            + '<section id="yours" style="padding-top:0"><div class="wrap"><div class="xb-end"><h2>%s</h2><p>%s</p><div class="xb-cta"><a class="btn solid" href="%s" target="_blank" rel="noopener">Telegram</a><a class="btn" href="%s" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="%s">%s</a></div></div></div></section>\n</main>' % (t['h2d'], t['end'], TG, html.escape(wa), t['start'], t['start_l']))
    i = s.index('<main'); j = s.index('</main>', i) + 7; s = s[:i] + main + s[j:]
    assert '855 96' not in re.sub(r'<[^>]+>', ' ', s) and '×3 ' not in s and 'before and after' not in s.lower()
    open(os.path.join(SITE, t['out']), 'w', encoding='utf-8').write(s); print('written', t['out'], len(s) // 1024, 'KB')
for lang in ('en', 'fr'): page(lang)
# the sitemap
p = os.path.join(SITE, 'sitemap.xml'); s = open(p, encoding='utf-8').read(); add = ''
for u in (L['en']['url'], L['fr']['url']):
    if '<loc>https://atelierpenh.com%s</loc>' % u not in s: add += '<url><loc>https://atelierpenh.com%s</loc><lastmod>2026-12-15</lastmod></url>\n' % u
if add: open(p, 'w', encoding='utf-8').write(s.replace('</urlset>', add + '</urlset>')); print('sitemap: the two pages added')

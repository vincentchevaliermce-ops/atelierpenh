#!/usr/bin/env python3
"""What the app does, one card per function with a real screen of it: written between the <!--features--> marks of the Fully Booked
pages (EN, FR), just before "What is included" (Vincent, 22 Dec 2026: on the offer page, not on the home).
    python3 tools/mk_features.py .
Run it after mk_appdemo.py (build_all.sh does). Screens: /img/feat-<name>.webp, 780 x 1000, taken on the spa app with an invented
business. Only list here what the spa and barber apps really do: the school app is different."""
import sys, os, re
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
V = 1
T = {
    'en': dict(
        lab='For spas, salons and barbers', h2='The whole shop <em>in one phone.</em>',
        p='Eleven things you can do with the app. These are its real screens, with an invented spa.',
        more='Also inside: deposit by KHQR, evening till check, reminders, Google review requests, a message to clients who stopped coming.',
        cards=[
            ('book', 'Booking, day and night', 'The client picks a treatment and a time. In English, Chinese or Khmer.', ''),
            ('agenda', 'The day at a glance', 'Every booking in its place. One tap on an empty time adds a new one.', ''),
            ('biz', 'Your real profit', 'Sales minus costs, every day. And where the month is heading.', ''),
            ('payroll', 'Payroll, already counted', 'Salary, commission, tips, advances: the exact amount to hand to each person.', ''),
            ('team', 'An app for your team', 'They clock in, see the day and tap what they did. You say OK.', ''),
            ('stock', 'Stock under watch', 'A product runs low, the app warns you before the shelf is empty.', ''),
            ('client', 'Prepaid packages', 'Ten massages paid at once. Each visit takes one off, on the client’s card.', ''),
            ('plan', 'Monthly plans', 'Four massages a month, one price. The client gets a reminder, then pays by KHQR.', ''),
            ('gift', 'Gift cards online', 'Paid by KHQR, sent by message. You check the money, the code appears.', ''),
            ('photos', 'Photos in the client’s file', 'Before, after, the model they like. Only if the client agrees.', ''),
            ('card', 'The loyalty card', 'One stamp per visit, a gift at the end. No paper to lose.', '<a href="/fully-back">With Fully Back</a>'),
        ],
        end=('Try it yourself', 'Book in an invented spa, or buy a gift card there. Nothing is charged: do not send real money.', 'Open the demo')),
    'fr': dict(
        lab='Pour les spas, salons et barbiers', h2='Tout le commerce <em>dans un téléphone.</em>',
        p='Onze choses que vous faites avec l’app. Ce sont ses vrais écrans, avec un spa inventé. L’app est en anglais, chinois et khmer.',
        more='Et aussi : l’acompte par KHQR, le contrôle de caisse du soir, les rappels, la demande d’avis Google, un message aux clients qui ne viennent plus.',
        cards=[
            ('book', 'La réservation, jour et nuit', 'Le client choisit son soin et son heure. En anglais, en chinois ou en khmer.', ''),
            ('agenda', 'La journée d’un coup d’œil', 'Chaque rendez-vous à sa place. Un toucher sur une heure vide en ajoute un.', ''),
            ('biz', 'Votre vrai bénéfice', 'Les ventes moins les dépenses, chaque jour. Et où va finir le mois.', ''),
            ('payroll', 'La paie, déjà comptée', 'Salaire, commissions, pourboires, avances : le montant exact à remettre à chacun.', ''),
            ('team', 'Une app pour l’équipe', 'Chacun pointe, voit la journée et note ses soins. Vous dites OK.', ''),
            ('stock', 'Le stock surveillé', 'Un produit baisse ? L’app vous prévient avant que l’étagère soit vide.', ''),
            ('client', 'Les forfaits payés d’avance', 'Dix massages réglés d’un coup. Chaque visite en retire un, sur la fiche du client.', ''),
            ('plan', 'L’abonnement du mois', 'Quatre massages par mois, un seul prix. Le client reçoit un rappel, puis paie par KHQR.', ''),
            ('gift', 'La carte cadeau en ligne', 'Payée par KHQR, envoyée par message. Vous vérifiez l’argent, le code apparaît.', ''),
            ('photos', 'Les photos du client', 'Avant, après, le modèle qu’il aime. Seulement s’il est d’accord.', ''),
            ('card', 'La carte de fidélité', 'Un tampon par visite, un cadeau au bout. Pas de carton à perdre.', '<a href="/offre-fully-back">Avec Fully Back</a>'),
        ],
        end=('Essayez vous-même', 'Réservez dans un spa inventé, ou prenez une carte cadeau. C’est une démo : n’envoyez pas de vrai argent.', 'Ouvrir la démo')),
}
CSS = ('<style>.ft-l{margin:0 0 12px;font:500 12px/1.3 var(--f-mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:#C8601C}'
       '.ft h2{margin:0}.ft-p{margin:14px 0 0;max-width:58ch;color:var(--muted)}'
       '.ft-g{list-style:none;margin:32px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(16px,1.8vw,26px)}'
       '.ft-g li{margin:0;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:24px;overflow:hidden;background:var(--card)}'
       '.ft-t{padding:22px 22px 20px;flex:1}.ft-t h3{margin:0 0 6px;font:600 19px/1.25 var(--f-display);color:var(--ink)}.ft-t p{margin:0;font-size:16px;line-height:1.5;color:var(--muted)}'
       '.ft-t p+p{margin-top:8px}.ft-t a{color:#C8601C;font-weight:600;text-underline-offset:4px}'
       '.ft-s{margin:0 18px;border-radius:20px 20px 0 0;overflow:hidden;border:5px solid #0B1A19;border-bottom:0;background:#FBF6EE}.ft-s img{display:block;width:100%;height:auto}'
       '.ft-g .ft-e{background:#0B1A19;justify-content:flex-end}.ft-e .ft-t{flex:none}.ft-e .ft-t h3{color:#FFF8EC;font-size:26px}.ft-e .ft-t p{color:#D5DDD9}.ft-e .ft-t a{color:#FFB27A}'
       '.ft-m{margin:24px 0 0;max-width:80ch;color:var(--muted)}'
       '@media(max-width:1100px){.ft-g{grid-template-columns:repeat(2,minmax(0,1fr))}}'
       '@media(max-width:860px){.ft-g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(var(--gutter)*-1);padding:0 var(--gutter) 12px;scroll-padding:0 var(--gutter)}.ft-g li{flex:0 0 min(78%,340px);scroll-snap-align:start}}</style>')
DEMO = 'https://fully-booked-spa-demo.vincent-chevalier-mce.workers.dev/book'
def block(lang):
    t = T[lang]
    li = ''.join(f'<li><div class="ft-t"><h3>{h}</h3><p>{p}</p>{f"<p>{x}</p>" if x else ""}</div><div class="ft-s"><img src="/img/feat-{n}.webp?v={V}" alt="" width="780" height="1000" loading="lazy" decoding="async"></div></li>' for n, h, p, x in t['cards'])
    e = t['end']; li += f'<li class="ft-e"><div class="ft-t"><h3>{e[0]}</h3><p>{e[1]}</p><p><a href="{DEMO}" target="_blank" rel="noopener">{e[2]}</a></p></div></li>'
    return (f'<!--features--><section id="app"><div class="wrap ft">{CSS}<p class="ft-l">{t["lab"]}</p><h2>{t["h2"]}</h2><p class="ft-p">{t["p"]}</p>'
            f'<ul class="ft-g" tabindex="0" aria-label="{re.sub("<.*?>", "", t["h2"])}">{li}</ul><p class="ft-m">{t["more"]}</p></div></section><!--/features-->')
MARK = re.compile(r'<!--features-->.*?<!--/features-->', re.S)
for name, lang, h in (('fully-booked.html', 'en', 'What is included'), ('offre-fully-booked.html', 'fr', 'Ce qui est compris')):
    path = os.path.join(SITE, name); s = open(path, encoding='utf-8').read(); b = block(lang)
    if MARK.search(s): s = MARK.sub(lambda m: b, s)
    else:
        at = f'<section><div class="wrap"><h2 style="margin-top:0">{h}</h2>'; assert s.count(at) == 1, name
        s = s.replace(at, b + at)
    open(path, 'w', encoding='utf-8').write(s); print('features ->', name)

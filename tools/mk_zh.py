#!/usr/bin/env python3
"""Atelier Penh · the Chinese (simplified) Fully Booked page, /zh/fully-booked (17 Dec 2026).
Vincent, 17 Dec 2026: the Chinese community of Phnom Penh passes the word (Han Mei Centre, Jiu Hu Weng, a new prospect),
so the offer gets a page in Chinese, with the two Chinese-run clients up front.
Run from the site root, after tools/mk_km.py and before tools/mk_launch.py (the launch counter adds itself, in Chinese):
    python3 tools/mk_zh.py .
  zh/fully-booked.html      head, header and footer from fully-booked.html; the body is written below, in Chinese
  fully-booked.html, offre-fully-booked.html, km/fully-booked.html   get the hreflang line and 中文 in the language switch
  sitemap.xml               gets the page, with its four languages
Chinese written by Claude, not proofread by a native speaker. Every CTA stays in the page (#contact): WhatsApp, Telegram, e-mail."""
import sys, os, re, json, html
from urllib.parse import quote
SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
U = 'https://atelierpenh.com'
WA = 'https://wa.me/33687723145?text=' + quote('你好 Vincent，我想了解一下 Fully Booked。我的店名是：')
TG, MAIL = 'https://t.me/+33687723145', 'mailto:vincent@atelierpenh.com'
ALT = (('en', '/fully-booked'), ('fr', '/offre-fully-booked'), ('km', '/km/fully-booked'), ('zh-Hans', '/zh/fully-booked'), ('x-default', '/fully-booked'))
ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

TITLE = 'Fully Booked · 谷歌商家、好评、官网、预约 · $999 | 金边 Atelier Penh'
DESC = '金边本地商家一站式套餐：谷歌商家资料、真实好评、展示型官网和直接预约。第一年 $999，14 天上线。汉美学堂和九壶翁都在用。'
CSS = '''<style id="zh-css">
html[lang^=zh]{--f-display:"Bricolage Grotesque","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","WenQuanYi Zen Hei",system-ui,sans-serif;--f-body:"Newsreader","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","WenQuanYi Zen Hei",sans-serif;font-synthesis:none}
html[lang^=zh] body *{letter-spacing:0!important}
html[lang^=zh] body{line-height:1.8}html[lang^=zh] :is(h1,h2,h3){line-height:1.35}
html[lang^=zh] :is(h1 em,h2 em){font-style:normal;font-weight:700;font-family:var(--f-display)}
.zh-refs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:26px}
.zh-ref{border:1px solid var(--line);border-radius:22px;padding:26px;background:var(--card)}
.zh-ref header{display:flex;align-items:center;gap:16px;margin:0 0 14px}
.zh-ref img{width:68px;height:68px;border-radius:16px;background:#fff;object-fit:contain;flex:none}
.zh-ref h3{margin:0;font-size:22px}.zh-ref header p{margin:2px 0 0;color:var(--muted);font-size:15px}
.zh-ref ul{margin:0;padding-left:1.1em}.zh-ref li{margin:7px 0}.zh-ref li b{color:#C8601C}
.zh-ref .zh-wip{display:inline-block;margin:0 0 10px;padding:3px 12px;border-radius:99px;background:#EE8A33;color:#1B120C;font:600 14px/1.6 var(--f-display)}
.zh-note{margin:16px 0 0;color:var(--muted);font-size:15px}
.zh-btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}
@media(max-width:760px){.zh-refs{grid-template-columns:1fr}}
</style>'''

def nav():
    return ('<nav aria-label="主菜单"><a class="opt" href="/zh/fully-booked" aria-current="page">套餐</a><a class="opt" href="#refs">案例</a><a class="opt" href="#contact">联系</a>'
            '<span class="lang l3"><span aria-current="true">中文</span><a href="/fully-booked" hreflang="en" lang="en">EN</a><a href="/offre-fully-booked" hreflang="fr" lang="fr">FR</a>'
            '<a href="/km/fully-booked" hreflang="km" lang="km">ខ្មែរ</a></span>'
            '<a class="btn cta" href="#contact"><span class="cta-l">免费检测我的店</span><span class="cta-s">免费检测</span></a></nav>')

FOOT = ('<div class="cols"><div><h2 class="foot-h">页面</h2><ul><li><a href="/zh/fully-booked">Fully Booked · $999</a></li><li><a href="/case-study-han-mei" hreflang="en">汉美学堂案例（英文）</a></li>'
        '<li><a href="/case-study-moana" hreflang="en">Moana Beauty Spa 案例（英文）</a></li><li><a href="/work" hreflang="en">全部作品（英文）</a></li></ul></div>'
        '<div><h2 class="foot-h">联系</h2><ul><li><a href="%s" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="%s" target="_blank" rel="noopener">Telegram</a></li>'
        '<li><a href="%s">vincent@atelierpenh.com</a></li><li>柬埔寨 金边</li></ul></div>'
        '<div><h2 class="foot-h">语言</h2><ul><li><a href="/fully-booked" hreflang="en" lang="en">English</a></li><li><a href="/offre-fully-booked" hreflang="fr" lang="fr">Français</a></li>'
        '<li><a href="/km/fully-booked" hreflang="km" lang="km">ខ្មែរ</a></li></ul></div></div>'
        '<p class="legal">© 2026 Atelier Penh · 法国人在金边经营的广告公司 · <a href="mailto:vincent@atelierpenh.com">vincent@atelierpenh.com</a></p>') % (WA, TG, MAIL)

CTA1 = '<a class="btn solid" href="#contact">免费检测我的店</a>'
CTA2 = CTA1 + '<a class="btn" href="#contact">问个问题</a>'
INC = (('重做你的谷歌商家资料', '类别、服务、精修照片、营业时间和第一批动态。客人在别的地方看到你之前，先看到的就是它。'),
       ('一台“好评机器”', '柜台 QR 立牌、QR 卡片、一条可以直接发给老客人的邀评消息，外加 12 个月的好评回复代写。绝不刷假评论。'),
       ('一个像你的展示型官网', '英文版和法文版，也可以加中文版。手机上打开快，Google 和 ChatGPT 都容易读懂。按你的品牌和照片设计。'),
       ('客人直接预约', '水疗、美容美发、诊所和学校：用我的标准预约系统，设置好你的服务和价格。所有商家：客人通过 WhatsApp 或 Telegram 直接约到你手机上。零佣金。'),
       ('一整年有人照顾，效果看得见', '域名在你名下，含主机和 3 次修改。价格、营业时间和照片你自己就能改。第 30 天和第 90 天各一页报告：电话、导航、预约、好评和 AI 回答。'))
STEPS = (('免费检测', '我在 Google、谷歌地图和 ChatGPT 上搜你的店，把截图发给你。免费，不用承诺。'),
         ('定金 $400（40%）', '用 ABA 或 KHQR 付款。照片和文字发给我，14 天开始计时。'),
         ('14 天上线', '网站上线后付尾款 $599（60%）。'),
         ('第 30 天', '第一份报告。第二年起：只要网站 $99/年，含后续服务 $299/年。'))
FAQ = (('你能保证谷歌排名或者好评数量吗？', '不能。谁都没法老实地保证这个。我保证的是工作内容、交付日期和效果测量。Moana 和汉美学堂的结果是真实数据，但不是保证。'),
       ('第一年之后怎么办？', '你来选：只要网站 $99/年（主机、域名、安全和修复），含后续服务 $299/年（另加好评回复、3 次修改和一份报告），或者带走网站不再续。无论哪种，域名都归你。'),
       ('我已经有网站了。', '没问题。Fully Booked 可以换一个更快的新网站，也可以保留你的域名，把后面的内容重做。'),
       ('网站可以做中文版吗？', '可以。汉美学堂的网站就有中文、英文和高棉文三个版本，每个语言都有自己的网址。中文内容由你这边懂中文的人做最后校对。'),
       ('用的是哪个预约系统？', '和 Moana Beauty Spa 同一个预约系统，设置好你的服务、价格和员工。超出的部分（特殊功能、会员区、对接你的软件）另外报价。'),
       ('可以用中文跟你沟通吗？', '可以用中文给我发消息。我是 Vincent，法国人，在金边经营 Atelier Penh，每条消息都亲自回复，24 小时内。我借助翻译读中文，也可以用英文沟通。'))

def li(t, b): return '<li><b>%s</b><span>%s</span></li>' % (t, b)
HAN = ('<article class="zh-ref"><header><img src="/img/pp/logo-han-mei.webp" alt="汉美学堂标志" width="68" height="68" loading="lazy"><div><h3>汉美学堂 Han Mei Centre</h3><p>中文、艺术与音乐学堂 · 曹老师创办 · One Park</p></div></header>'
       '<ul><li>谷歌好评两周从 <b>15 条到 38 条</b>，评分从 3.8 升到 <b>4.4</b>（2026 年 12 月 1 日至 14 日）。</li>'
       '<li>中文、英文、高棉文三语官网，手机速度 <b>93/100</b>（旧网站 73）。</li>'
       '<li>用 Google AI 和 ChatGPT 问了家长常问的 4 个问题，<b>8 次回答都提到汉美学堂</b>（2026 年 12 月 15 日）。</li></ul>'
       '<p style="margin:16px 0 0"><a class="more" href="/case-study-han-mei" hreflang="en">查看完整案例（英文）→</a></p></article>')
JIU = ('<article class="zh-ref"><header><img src="/img/pp/logo-jiu-hu-weng.webp" alt="九壶翁标志" width="68" height="68" loading="lazy"><div><h3>九壶翁 Jiu Hu Weng</h3><p>中草药养生 · One Park</p></div></header>'
       '<span class="zh-wip">制作中</span><p style="margin:0">已签约，正在制作：谷歌商家资料、好评、官网和预约。上线后，结果会和汉美学堂一样公布在这里。</p></article>')

MAIN = ('<main id="main">\n'
  '<section class="hero"><div class="wrap"><p class="crumbs"><a href="/">首页</a> <span>/</span> <span>Fully Booked</span></p><p class="label" style="margin-top:18px">套餐 · 一口价</p>'
  '<h1>Fully Booked。<em>谷歌上找得到，客人直接约。</em></h1><p class="lede">专为金边本地商家打造的一站式套餐：谷歌商家资料、真实好评、展示型官网、直接预约。14 天上线，一口价。</p>'
  '<div class="cta"><a class="btn solid" href="#contact">免费检测我的店' + ARROW + '</a><a class="btn" href="#refs">看看谁在用</a></div></div></section>'
  '<section id="refs" style="padding-top:clamp(40px,6vw,72px)"><div class="wrap"><p class="label">金边华人商家的选择</p><h2 style="margin-top:10px">同在 One Park，<em>口口相传。</em></h2>'
  '<p class="lede" style="max-width:62ch">汉美学堂是第一家。九壶翁听说后也来了。两家都在 One Park，都是华人老板。</p>'
  '<div class="zh-refs">' + HAN + JIU + '</div><p class="zh-note">结果是真实数据，不是保证。</p></div></section>'
  '<section id="film" style="padding-top:clamp(40px,6vw,72px)"><div class="wrap"><div class="ofw"><div class="ofw-h"><div><p class="ofv-l">33 秒看懂</p><h2>从谷歌搜索到预约成功。</h2></div>'
  '<p>客人搜索、找到你、自己预约。你的手机响了，日程排满了。影片为英文。</p></div>'
  '<figure class="ofw-f"><video class="ofw-w" controls playsinline preload="none" poster="/img/fully-booked-film-en-wide.webp?v=4" width="1280" height="720" aria-label="Fully Booked，33 秒影片"><source src="/img/fully-booked-film-en-wide.mp4?v=4" type="video/mp4"></video>'
  '<video class="ofw-t" controls playsinline preload="none" poster="/img/fully-booked-film-en.webp?v=11" width="720" height="1280" aria-label="Fully Booked，33 秒影片"><source src="/img/fully-booked-film-en.mp4?v=11" type="video/mp4"></video></figure>'
  + CTA1 + '</div></div></section>'
  '<section><div class="wrap"><h2 style="margin-top:0">套餐包含</h2><div class="ofr"><div class="ofr-l"><p class="ofr-n">Fully Booked</p><p class="ofr-p"><b>$999</b><span>第一年，全部包含</span></p>'
  '<ul class="ofr-i">' + ''.join(li(*x) for x in INC) + '</ul></div><div class="ofr-r"><ol class="ofr-s">' + ''.join('<li><b>%s</b>%s</li>' % x for x in STEPS) + '</ol>'
  '<div class="ofr-c">' + CTA2 + '</div><p class="ofr-lim">只含展示型官网和标准预约系统。定制开发另外报价。每月最多接 4 个新客户。</p></div></div></div></section>'
  '<section style="padding-top:0"><div class="wrap"><h2 style="margin-top:0">值不值？</h2><div class="ofr-math">'
  '<div><b class="big">$999</b><p>一家水疗店，客人每次消费约 $32。<b>多来 32 位客人</b>，就有 $1,000 营业额，等于全年费用。一周还不到一位。</p></div>'
  '<div><b class="big">240</b><p>Moana Beauty Spa：8 周内 240 个网上预约，谷歌好评从 33 条到 97 条。<a href="/case-study-moana" hreflang="en">查看案例（英文）→</a></p></div></div></div></section>'
  '<section id="after" style="padding-top:0"><div class="wrap"><h2 style="margin-top:0">第一年之后，你来选</h2><p class="lede" style="max-width:62ch">没有月费。一年付一次，想停随时停。</p><div class="ofr-math">'
  '<div><b class="big">$99</b><p style="color:var(--muted)">每年</p><h3 style="margin:14px 0 6px">只要网站</h3><p>网站和预约系统继续在线：主机、域名、安全和修复。其他修改每次 $35。</p></div>'
  '<div style="border-color:#C8601C;border-width:2px"><b class="big">$299</b><p style="color:var(--muted)">每年</p><h3 style="margin:14px 0 6px">网站加后续服务</h3><p>包含第一项的全部内容，另加谷歌好评回复、3 次修改和年度报告。我继续帮你照看。</p></div></div>'
  '<p style="margin-top:18px">想停？域名和网站文件都归你。</p></div></section>'
  '<section style="padding-top:0"><div class="wrap"><h2 style="margin-top:0">适合谁</h2><p class="lede" style="max-width:62ch">金边的水疗、美容美发、诊所、学校、咖啡馆、餐厅和精品店，一家门店。</p>'
  '<div class="cs-two" style="margin-top:22px"><div><h3 style="margin-top:0">套餐不包括什么</h3><p>Fully Booked 是展示型官网加我的标准预约系统，按你的生意调整。定制开发（特殊功能、网店、会员区、对接你的软件）、完整品牌设计、社交媒体、广告或多家门店：都按书面固定报价。</p>'
  '<a class="more" href="/services" hreflang="en">查看定制服务（英文）→</a></div></div></div></section>'
  '<section id="steps" style="padding-top:0"><div class="wrap"><p class="label">一步一步来</p><h2 style="margin-top:10px">先被找到，再忙起来，<em>然后一直忙。</em></h2>'
  '<p class="lede" style="max-width:62ch">从 Fully Booked 开始。下一步等你需要的时候再说，不急。</p><ol style="display:flex;flex-wrap:wrap;gap:16px;margin:26px 0 0;padding:0">'
  '<li style="flex:2 1 340px;list-style:none;border-radius:22px;padding:30px;background:#0B1A19;color:#fff;border:1px solid #0B1A19"><span style="display:block;font:600 14px/1.4 var(--f-display);color:#EE8A33">第 1 步 · 现在开售</span>'
  '<h3 style="margin:10px 0 2px;font-size:clamp(34px,4vw,50px);line-height:1.05;color:#fff">Fully Booked</h3><p style="margin:0;font:600 19px/1.35 var(--f-display);color:#fff">被找到，被预约。</p>'
  '<p style="margin:16px 0 0;color:#C9D4D0">适合你，如果：“客人找不到我们。”</p><p style="margin:4px 0 0;color:#C9D4D0">谷歌商家、好评、官网和预约。</p><p style="margin:20px 0 0">' + CTA1 + '</p></li>'
  '<li style="flex:1 1 230px;list-style:none;border-radius:22px;padding:24px;background:var(--card);border:1px solid var(--line)"><span style="display:block;font:600 14px/1.4 var(--f-display);color:#9A4710">第 2 步 · 已开放 · 3 个月 $990</span>'
  '<h3 style="margin:10px 0 2px;font-size:27px;line-height:1.05">Fully On</h3><p style="margin:0;font:600 16px/1.35 var(--f-display);color:inherit">广告开起来，回复跟上。</p>'
  '<p style="margin:16px 0 0;color:var(--muted)">适合你，如果：“我们想要更多客人。”</p><p style="margin:4px 0 0;color:var(--muted)">整理好你的社交媒体，投放 Meta 广告，再加一个在 Messenger 上自动回复的 AI 助手。</p>'
  '<p style="margin:16px 0 0"><a class="more" href="/fully-on" hreflang="en">查看 Fully On（英文）→</a></p></li>'
  '<li style="flex:1 1 230px;list-style:none;border-radius:22px;padding:24px;background:var(--card);border:1px solid var(--line)"><span style="display:block;font:600 14px/1.4 var(--f-display);color:#9A4710">第 3 步 · $290 · Fully Booked 客户专享</span>'
  '<h3 style="margin:10px 0 2px;font-size:27px;line-height:1.05">Fully Back</h3><p style="margin:0;font:600 16px/1.35 var(--f-display);color:inherit">让客人再回来。</p>'
  '<p style="margin:16px 0 0;color:var(--muted)">适合你，如果：“客人只来一次。”</p><p style="margin:4px 0 0;color:var(--muted)">放在客人手机里的会员卡。Fully Booked 客户：开通 $290，之后包含在每年 $299 的后续服务里。</p>'
  '<p style="margin:16px 0 0"><a class="more" href="/fully-back" hreflang="en">查看 Fully Back（英文）→</a></p></li></ol></div></section>'
  '<section class="faq" id="faq"><div class="wrap"><h2>常见问题</h2>' + ''.join('<details><summary>%s</summary><p>%s</p></details>' % x for x in FAQ) + '</div></section>'
  '<div class="wrap" id="contact"><div class="band"><h2 style="margin-top:0">免费检测你的店</h2>'
  '<p>告诉我你的店名。我在 Google、谷歌地图和 ChatGPT 上查一查，把截图发给你。免费，不用承诺。24 小时内回复，一周 7 天。</p>'
  '<div class="zh-btns"><a class="btn solid" href="' + html.escape(WA) + '" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="' + TG + '" target="_blank" rel="noopener">Telegram</a><a class="btn" href="' + MAIL + '">邮件</a></div>'
  '<p style="margin-top:16px">中文、英文、法文都可以。Fully Booked · $999 · ABA 或 KHQR 付款 · 定金 40%，上线后付 60%。</p></div></div>\n</main>')

LD = {"@context": "https://schema.org", "@type": "Service", "name": "Fully Booked", "serviceType": "本地商家营销套餐", "inLanguage": "zh-Hans",
      "provider": {"@type": "ProfessionalService", "@id": U + "/#business", "name": "Atelier Penh", "url": U + "/"},
      "areaServed": {"@type": "City", "name": "Phnom Penh"}, "description": DESC,
      "offers": {"@type": "Offer", "price": "999", "priceCurrency": "USD", "url": U + "/zh/fully-booked", "availability": "https://schema.org/InStock"}}
FAQLD = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": "zh-Hans", "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}

def alts(): return ''.join('<link rel="alternate" hreflang="%s" href="%s%s">\n' % (l, U, p) for l, p in ALT)

# ---------- the Chinese page ----------
s = open(os.path.join(SITE, 'fully-booked.html'), encoding='utf-8').read()
s = re.sub(r'<html[^>]*>', '<html lang="zh-Hans">', s, count=1)
s = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % html.escape(TITLE, quote=False), s, count=1)
s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % html.escape(DESC), s, count=1)
s = re.sub(r'<link rel="canonical"[^>]*>\n?(<link rel="alternate" hreflang[^>]*>\n?)+', lambda m: '<link rel="canonical" href="%s/zh/fully-booked">\n' % U + alts(), s, count=1)
s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % html.escape(TITLE), s)
s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % html.escape(DESC), s)
s = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s/zh/fully-booked">' % U, s)
s = re.sub(r'<meta property="og:locale" content="[^"]*">', '<meta property="og:locale" content="zh_CN">', s)
s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(LD, ensure_ascii=False) + '</script><script type="application/ld+json">' + json.dumps(FAQLD, ensure_ascii=False) + '</script>', s, count=1, flags=re.S)
s = re.sub(r'<style id="zh-css">.*?</style>', '', s, flags=re.S).replace('</head>', CSS + '</head>', 1)
i = s.index('<header class="top">'); j = s.index('</header>', i)
s = s[:i] + re.sub(r'<nav\b.*?</nav>', lambda m: nav(), s[i:j], count=1, flags=re.S) + s[j:]
i = s.index('<main'); j = s.index('</main>', i) + 7; s = s[:i] + MAIN + s[j:]
i = s.index('<div class="cols">', s.index('<footer')); j = s.index('</p>', s.index('<p class="legal">', i)) + 4; s = s[:i] + FOOT + s[j:]
assert '+33687723145' not in re.sub(r'<[^>]+>', ' ', s)   # the phone number never shows as text
os.makedirs(os.path.join(SITE, 'zh'), exist_ok=True)
open(os.path.join(SITE, 'zh/fully-booked.html'), 'w', encoding='utf-8').write(s); print('written zh/fully-booked.html', len(s) // 1024, 'KB')

# ---------- the English, French and Khmer offer pages point to the Chinese one ----------
for p in ('fully-booked.html', 'offre-fully-booked.html', 'km/fully-booked.html'):
    f = os.path.join(SITE, p); s = o = open(f, encoding='utf-8').read()
    if 'hreflang="x-default"' not in s:   # the Khmer page had only its canonical line: it gets the whole set
        i = s.index('>', s.index('<link rel="canonical"')) + 1; s = s[:i] + '\n' + alts().rstrip('\n') + s[i:]
    elif 'hreflang="zh-Hans"' not in s:
        i = s.index('<link rel="alternate" hreflang="x-default"'); s = s[:i] + '<link rel="alternate" hreflang="zh-Hans" href="%s/zh/fully-booked">\n' % U + s[i:]
    if 'lang="zh-Hans">中文</a>' not in s:
        m = re.search(r'(<span class="lang[^"]*">.*?)(</span><a class="btn cta")', s, re.S)
        s = s[:m.start(2)] + '<a href="/zh/fully-booked" hreflang="zh-Hans" lang="zh-Hans">中文</a>' + s[m.start(2):]
        s = s.replace('<span class="lang"><span aria-current', '<span class="lang l3"><span aria-current', 1)   # four languages: on a phone the switch hides the current one (css/ap-pin.css)
    if s != o: open(f, 'w', encoding='utf-8').write(s); print('Chinese link added to', p)

# ---------- the sitemap: the four languages of the offer ----------
f = os.path.join(SITE, 'sitemap.xml'); s = o = open(f, encoding='utf-8').read()
x = ''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s%s"/>' % (l, U, p) for l, p in ALT)
for p in ('/fully-booked', '/offre-fully-booked', '/km/fully-booked', '/zh/fully-booked'):
    m = re.search(r'<url><loc>%s%s</loc>(<lastmod>[^<]*</lastmod>)?.*?</url>\n?' % (re.escape(U), re.escape(p)), s)
    line = '<url><loc>%s%s</loc><lastmod>2026-12-17</lastmod>%s</url>\n' % (U, p, x)
    s = s[:m.start()] + line + s[m.end():] if m else s.replace('</urlset>', line + '</urlset>')
if s != o: open(f, 'w', encoding='utf-8').write(s); print('sitemap: the offer in four languages')

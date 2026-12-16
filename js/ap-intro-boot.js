/* day or night in Phnom Penh (UTC+7): picks the still image of the map shown behind the page until the live 3D map is ready */
(function(){try{var d=new Date(),t=(d.getUTCHours()+7+d.getUTCMinutes()/60)%24,m=location.search.match(/[?&]pph=([\d.]+)/);if(m)t=+m[1];document.documentElement.classList.add(t>=6.3&&t<17.7?'pp-day':'pp-night')}catch(e){}})();
(function(){try{var q=location.search,h=document.documentElement;if(/[?&]nointro/.test(q))return;var f=/[?&]intro/.test(q);if(!f&&(sessionStorage.getItem('apIntro')||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches||/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(navigator.userAgent)))return;
var c=document.createElement('canvas'),gl=null;try{gl=c.getContext('webgl2')||c.getContext('webgl')}catch(e){}
if(!gl)return;
function off(){h.classList.remove('intro','intro-out');var o=document.getElementById('apIntro'),g=document.getElementById('apIntroRing');if(o)o.remove();if(g)g.remove()}
h.classList.add('intro');
var L=['/js/three.min.js?v=1','/js/ap-intro-data.js?v=5','/js/ap-intro3d.js?v=11','/js/ap-intro-run.js?v=10'],i=0;if(window.THREE)i=1;
/* fetch the four files side by side (they still run in order): one after the other they took three seconds on a first visit from Phnom Penh */
L.forEach(function(u){try{var k=document.createElement('link');k.rel='preload';k.as='script';k.href=u;document.head.appendChild(k)}catch(e){}});
(function n(){if(i>=L.length)return;var s=document.createElement('script');s.src=L[i++];s.onload=n;s.onerror=off;document.head.appendChild(s)})();
if(/[?&]introt=/.test(q))return;
setTimeout(function(){if(!window.APIntroOn)off()},4000);
setTimeout(function(){if(h.classList.contains('intro')&&!h.classList.contains('intro-out'))off()},20000);}catch(e){}})();

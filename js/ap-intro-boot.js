(function(){try{var q=location.search,h=document.documentElement;if(/[?&]nointro/.test(q))return;var f=/[?&]intro/.test(q);if(!f&&(sessionStorage.getItem('apIntro')||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches||/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(navigator.userAgent)))return;
var c=document.createElement('canvas'),gl=null;try{gl=c.getContext('webgl2')||c.getContext('webgl')}catch(e){}
if(!gl)return;
function off(){h.classList.remove('intro','intro-out');var o=document.getElementById('apIntro'),g=document.getElementById('apIntroRing');if(o)o.remove();if(g)g.remove()}
h.classList.add('intro');
var L=['/js/three.min.js?v=1','/js/ap-intro-data.js?v=5','/js/ap-intro3d.js?v=5','/js/ap-intro-run.js?v=5'],i=0;if(window.THREE)i=1;
(function n(){if(i>=L.length)return;var s=document.createElement('script');s.src=L[i++];s.onload=n;s.onerror=off;document.head.appendChild(s)})();
setTimeout(function(){if(h.classList.contains('intro')&&!h.classList.contains('intro-out'))off()},20000);}catch(e){}})();

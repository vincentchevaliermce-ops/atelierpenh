(function(){try{var h=document.documentElement,q=location.search,p=location.pathname.replace(/\.html$/,'').replace(/\/$/,'');if(/[?&]noopen/.test(q))return;var f=/[?&]open/.test(q);
if(!f&&(sessionStorage.getItem('apCase:'+p)||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches||/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(navigator.userAgent)))return;
var c=document.createElement('canvas'),gl=null;try{gl=c.getContext('webgl2')||c.getContext('webgl')}catch(e){}if(!gl)return;
function off(){h.classList.remove('copen','copen-out');var o=document.getElementById('apCase');if(o)o.remove()}
h.classList.add('copen');var L=['/js/three.min.js?v=1','/js/ap-map.js?v=5','/js/ap-map3d.js?v=2','/js/ap-case-open.js?v=1'],i=0;
(function n(){if(i>=L.length)return;var s=document.createElement('script');s.src=L[i++];s.onload=n;s.onerror=off;document.head.appendChild(s)})();
setTimeout(function(){if(h.classList.contains('copen')&&!document.getElementById('apCase'))off()},/[?&]czfreeze/.test(q)?60000:3200);}catch(e){}})();

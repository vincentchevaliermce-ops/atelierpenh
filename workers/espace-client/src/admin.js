// Page d'admin de Vincent : /admin sur le service. Mot de passe = secret ADMIN_KEY.
export function adminPage() {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Admin · Espace client Atelier Penh</title>
<style>
:root{--paper:#EDF0EB;--card:#F8F9F6;--ink:#132A28;--muted:#56706A;--line:#D3DCD7;--sa:#C8601C;--ok:#2F7D5B}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.45 system-ui,-apple-system,sans-serif}
.w{max-width:980px;margin:0 auto;padding:16px 16px 60px}h1{font-size:26px;margin:.2em 0}h2{font-size:19px;margin:1.2em 0 .5em}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:0 0 12px}
input,select,textarea{font:inherit;width:100%;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;background:#fff;margin:4px 0 10px}
label{font-weight:600;font-size:14px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 12px}
.b{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:0 16px;border-radius:99px;border:1.5px solid var(--ink);background:#fff;color:var(--ink);font:600 14px system-ui;cursor:pointer;text-decoration:none;margin:2px 4px 2px 0}
.b.s{background:var(--ink);color:#fff}.b.ok{background:var(--ok);border-color:var(--ok);color:#fff}.b.wa{background:#1FA855;border-color:#1FA855;color:#fff}.b.d{border-color:#B3261E;color:#B3261E}
.row{display:flex;gap:12px;align-items:center;padding:12px;border-bottom:1px solid var(--line);cursor:pointer}.row:hover{background:#fff}
.row .n{flex:1;min-width:0}.row b{display:block}.row small{color:var(--muted)}
.pill{font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px;white-space:nowrap}
.p-nouveau{background:#E7ECE9}.p-en_cours{background:#FFF1D6}.p-envoye{background:#D9ECFF}.p-a_completer{background:#FCE0CC}.p-valide{background:#D7EFE2}
.late{background:#FDE2E0;color:#8A1C14}
.bar{height:8px;width:90px;background:#DCE3DF;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;background:var(--sa)}
.kv{display:grid;grid-template-columns:200px 1fr;gap:6px 14px;font-size:15px}.kv dt{color:var(--muted)}.kv dd{margin:0;white-space:pre-wrap;word-break:break-word}
.files{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.files a{display:block;background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px;font-size:12px;color:var(--ink);text-decoration:none;word-break:break-all}
.files img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;background:#E7ECE9;display:block}.files .ic{aspect-ratio:1;display:grid;place-items:center;font-size:40px;background:#E7ECE9;border-radius:8px}
.out{background:#fff;border:2px solid var(--ok);border-radius:14px;padding:14px;white-space:pre-wrap;font-size:15px}
.muted{color:var(--muted)}.hide{display:none}.top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
</style></head><body><div class="w" id="app"></div>
<script>
(function(){
var K=localStorage.getItem('ap-admin')||'',app=document.getElementById('app');
var ST={nouveau:'Accès envoyé',en_cours:'En cours',envoye:'À vérifier',a_completer:'À compléter',valide:'Validé'};
var TY={resto:'Restaurant / café',spa:'Spa / salon',ecole:'École / cours',clinique:'Clinique / pharmacie',hotel:'Hôtel / guesthouse',boutique:'Boutique',autre:'Autre'};
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function api(m,p,b){return fetch(p,{method:m,headers:Object.assign({Authorization:'Bearer '+K},b?{'Content-Type':'application/json'}:{}),body:b?JSON.stringify(b):undefined}).then(function(r){if(r.status===401){login();throw 0}return r.json()})}
function ago(d){if(!d)return'jamais';var h=(Date.now()-Date.parse(d))/36e5;return h<1?'il y a '+Math.max(1,Math.round(h*60))+' min':h<48?'il y a '+Math.round(h)+' h':'il y a '+Math.round(h/24)+' j'}
function late(c){return['nouveau','en_cours','a_completer'].indexOf(c.status)>=0&&Date.now()-Date.parse(c.last_seen||c.created_at)>2*864e5}
function login(){app.innerHTML='<h1>Espace client · admin</h1><div class="card"><form id="f"><label>Mot de passe admin<input id="k" type="password" autocomplete="current-password"></label><button class="b s">Entrer</button></form></div>';
document.getElementById('f').onsubmit=function(ev){ev.preventDefault();K=document.getElementById('k').value;localStorage.setItem('ap-admin',K);route()}}
function route(){var id=location.hash.slice(1);id?detail(id):list()}
window.onhashchange=route;
function list(){api('GET','/api/admin/clients').then(function(j){
var h='<div class="top"><h1>Espace client</h1><button class="b" id="lo">Déconnexion</button></div>'+
'<div class="card"><h2 style="margin-top:0">➕ Nouveau client après un RDV concluant</h2><form id="nf"><div class="g">'+
'<label>Nom du commerce<input name="name" required placeholder="École Tianjiao"></label>'+
'<label>Prénom du patron<input name="contact" placeholder="Mme Li"></label>'+
'<label>WhatsApp du client<input name="phone" inputmode="tel" placeholder="+855 12 345 678"></label>'+
'<label>Type<select name="biz_type">'+Object.keys(TY).map(function(k){return'<option value="'+k+'">'+TY[k]+'</option>'}).join('')+'</select></label>'+
'<label>Offre signée<select name="offer"><option>Fully Booked</option><option>Fully On</option><option>Fully Back</option><option>Site sur mesure</option><option>Autre</option></select></label>'+
'<label>Langue du client<select name="lang"><option value="en">Anglais</option><option value="fr">Français</option><option value="zh">Chinois</option></select></label>'+
'</div><button class="b s">Créer l’accès</button></form><div id="res"></div></div>';
var lateN=j.clients.filter(late).length,todo=j.clients.filter(function(c){return c.status==='envoye'}).length;
h+='<h2>Clients ('+j.clients.length+')'+(todo?' · <span class="pill p-envoye">'+todo+' à vérifier</span>':'')+(lateN?' · <span class="pill late">'+lateN+' à relancer</span>':'')+'</h2><div class="card" style="padding:0">';
if(!j.clients.length)h+='<p class="muted" style="padding:16px">Aucun client pour l’instant.</p>';
j.clients.forEach(function(c){h+='<div class="row" data-id="'+e(c.id)+'"><div class="n"><b>'+e(c.name)+'</b><small>'+e(c.id)+' · '+e(TY[c.biz_type]||c.biz_type)+' · '+e(c.offer)+' · '+c.files+' fichiers · vu '+ago(c.last_seen)+'</small></div>'+
'<div class="bar"><i style="width:'+c.progress+'%"></i></div><small>'+c.progress+' %</small>'+(late(c)?'<span class="pill late">À relancer</span>':'')+'<span class="pill p-'+c.status+'">'+ST[c.status]+'</span></div>'});
app.innerHTML=h+'</div>';
document.getElementById('lo').onclick=function(){localStorage.removeItem('ap-admin');K='';login()};
app.querySelectorAll('.row').forEach(function(r){r.onclick=function(){location.hash=r.getAttribute('data-id')}});
document.getElementById('nf').onsubmit=function(ev){ev.preventDefault();var fd=Object.fromEntries(new FormData(ev.target));
api('POST','/api/admin/clients',fd).then(function(r){showAccess(document.getElementById('res'),r);ev.target.reset()})}})}
function showAccess(el,r){el.innerHTML='<h2>Accès créé ✓</h2><p>Identifiant <b>'+e(r.id)+'</b> · mot de passe <b>'+e(r.password)+'</b> <span class="muted">(noté nulle part ailleurs : envoyez-le maintenant)</span></p><div class="out">'+e(r.message)+'</div><p>'+
(r.whatsapp?'<a class="b wa" target="_blank" rel="noopener" href="'+e(r.whatsapp)+'">Envoyer sur WhatsApp</a>':'')+'<button class="b" id="cp">Copier le message</button></p>';
document.getElementById('cp').onclick=function(){navigator.clipboard.writeText(r.message);this.textContent='Copié ✓'}}
function detail(id){api('GET','/api/admin/clients/'+id).then(function(j){var c=j.client,d=c.data||{};
var h='<div class="top"><a class="b" href="#">‹ Tous les clients</a><span class="pill p-'+c.status+'">'+ST[c.status]+'</span></div>'+
'<h1>'+e(c.name)+'</h1><p class="muted">'+e(c.id)+' · '+e(TY[c.biz_type])+' · '+e(c.offer)+' · '+e(c.lang)+' · WhatsApp '+e(c.phone||'-')+'<br>Créé '+ago(c.created_at)+' · vu '+ago(c.last_seen)+(c.submitted_at?' · envoyé '+ago(c.submitted_at):'')+(c.validated_at?' · validé '+ago(c.validated_at):'')+' · <b>'+c.progress+' % rempli</b></p>'+
'<div class="card"><a class="b s" href="/api/admin/clients/'+id+'/zip?t='+encodeURIComponent(K)+'">⬇ Tout télécharger (ZIP)</a>'+
(j.remind_link?'<a class="b wa" target="_blank" rel="noopener" id="rem" href="'+e(j.remind_link)+'">Relancer sur WhatsApp</a>':'')+
(c.status!=='valide'?'<button class="b ok" id="val">✓ Valider : lancer la création</button>':'<button class="b" id="reo">Rouvrir le dossier</button>')+
'<button class="b" id="pw">Nouveau mot de passe</button><button class="b d" id="del">Supprimer</button><div id="res"></div></div>'+
'<div class="card"><h2 style="margin-top:0">Ce qui manque (le client le voit en haut de son espace)</h2><textarea id="mi" rows="4" placeholder="Ex. le logo en meilleure qualité, 5 photos de l’intérieur, les prix des massages">'+e(c.missing)+'</textarea><button class="b s" id="ms">Enregistrer et prévenir</button><span id="mr"></span></div>'+
'<h2>Réponses</h2><div class="card"><dl class="kv">';
var ks=Object.keys(d).filter(function(k){var v=d[k];return v!==''&&v!=null&&v!==false&&!(Array.isArray(v)&&!v.length)});
if(!ks.length)h+='<dd class="muted">Rien encore.</dd>';
ks.forEach(function(k){h+='<dt>'+e(k.replace(/_/g,' '))+'</dt><dd>'+e(Array.isArray(d[k])?d[k].join(', '):d[k]===true?'oui':d[k])+'</dd>'});
h+='</dl></div><h2>Fichiers ('+j.files.length+')</h2>';
var secs={};j.files.forEach(function(f){(secs[f.section]=secs[f.section]||[]).push(f)});
Object.keys(secs).forEach(function(s){h+='<h3>'+e(s)+'</h3><div class="files">'+secs[s].map(function(f){var u='/api/admin-file/'+id+'/'+f.id+'?t='+encodeURIComponent(K);
return'<a href="'+u+'&dl=1">'+(/^image/.test(f.type)?'<img loading="lazy" src="'+u+'" alt="">':/^audio/.test(f.type)?'<audio controls preload="none" src="'+u+'" style="width:100%"></audio>':'<div class="ic">'+(/pdf/.test(f.type)?'📄':'📎')+'</div>')+e(f.name)+'<br><span class="muted">'+Math.round(f.size/1024)+' Ko</span></a>'}).join('')+'</div>'});
h+='<h2>Historique</h2><div class="card">'+j.log.map(function(l){return'<div><span class="muted">'+e(l.at.slice(0,16).replace('T',' '))+'</span> · '+e(l.who)+' · '+e(l.what)+'</div>'}).join('')+'</div>';
app.innerHTML=h;
function act(a,cb){return api('POST','/api/admin/clients/'+id+'/'+a,{}).then(cb||function(){detail(id)})}
var v=document.getElementById('val');if(v)v.onclick=function(){if(confirm('Valider le dossier ? Le client verra « création lancée ».'))act('validate')};
var ro=document.getElementById('reo');if(ro)ro.onclick=function(){act('reopen')};
document.getElementById('pw').onclick=function(){if(confirm('Créer un nouveau mot de passe ? L’ancien ne marchera plus.'))act('password',function(r){showAccess(document.getElementById('res'),r)})};
document.getElementById('del').onclick=function(){if(prompt('Tapez SUPPRIMER pour effacer ce client et tous ses fichiers')==='SUPPRIMER')act('delete',function(){location.hash=''})};
var rm=document.getElementById('rem');if(rm)rm.addEventListener('click',function(){act('reminded',function(){})});
document.getElementById('ms').onclick=function(){api('POST','/api/admin/clients/'+id+'/missing',{text:document.getElementById('mi').value}).then(function(r){
document.getElementById('mr').innerHTML=' Enregistré ✓ '+(r.whatsapp?'<a class="b wa" target="_blank" rel="noopener" href="'+e(r.whatsapp)+'">Prévenir sur WhatsApp</a>':'')})}})}
K?route():login();
})();
</script></body></html>`;
}

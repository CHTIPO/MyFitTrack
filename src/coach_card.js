/* Carte de profil coach (style profil Steam) : bannière, photo, nom, programmations, avis, boutons de réseaux. Partagée par la page d'inscription et l'application. */
(function(){
var LV={debutant:'Débutant',intermediaire:'Intermédiaire',confirme:'Confirmé',expert:'Expert'};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var MEDIA=(window.MFT_CONFIG&&window.MFT_CONFIG.url||'')+'/storage/v1/object/public/coach-media/';
function media(u){return u&&String(u).indexOf(MEDIA)===0&&/^[A-Za-z0-9:\/_.?=-]+$/.test(u)?u:''}
var HOSTS={instagram:/^https:\/\/([a-z0-9-]+\.)?instagram\.com\/[^\s<>"']+$/i,facebook:/^https:\/\/([a-z0-9-]+\.)?(facebook|fb)\.com\/[^\s<>"']+$/i,linkedin:/^https:\/\/([a-z0-9-]+\.)?linkedin\.com\/[^\s<>"']+$/i,website:/^https:\/\/[^\s<>"']+\.[^\s<>"']+$/i};
function safe(kind,u){u=String(u||'').trim();return u&&u.length<=300&&HOSTS[kind].test(u)?u:''}
var ICON={
 instagram:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/></svg>',
 facebook:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.5V11H7v4h2.5v6h4v-6H16l.5-4h-3V8.8c0-.5.3-.8.8-.8z" fill="currentColor"/></svg>',
 linkedin:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 9h4v11H4zM6 3.5A2.3 2.3 0 1 1 6 8a2.3 2.3 0 0 1 0-4.5zM10 9h3.8v1.6c.6-1 1.9-1.9 3.9-1.9 3.5 0 4.3 2.3 4.3 5.3V20h-4v-5.4c0-1.3 0-2.9-1.8-2.9s-2.2 1.4-2.2 2.8V20h-4z" fill="currentColor"/></svg>',
 website:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>'};
var NAME={instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn',website:'Lien'};
function socials(c){
  var out='';
  ['instagram','facebook','linkedin','website'].forEach(function(k){
    var u=safe(k,c[k]);if(!u)return;
    var label=NAME[k];if(k==='website'){try{label=new URL(u).hostname.replace(/^www\./,'')}catch(e){}}
    out+='<a class="cp-soc cp-'+k+'" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer nofollow">'+ICON[k]+'<span>'+esc(label)+'</span></a>';
  });
  return out?'<div class="cp-socials">'+out+'</div>':'';
}
function stars(n){n=Math.round(n||0);var s='';for(var i=1;i<=5;i++)s+='<span class="'+(i<=n?'on':'')+'" aria-hidden="true">★</span>';return '<span class="cp-stars" role="img" aria-label="'+n+' sur 5">'+s+'</span>'}
function fdate(s){try{return new Date(s).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
/* séances par semaine : 1 jour avec séance = 1 (lundi + mardi + mercredi = 3) ; moyenne sur les semaines qui ont au moins une séance */
function perWeek(list){
  var wk={};
  (list||[]).forEach(function(s){
    var ds=s&&s.date;if(!ds)return;var d=new Date(ds+'T12:00:00');if(isNaN(d))return;
    d.setDate(d.getDate()-((d.getDay()+6)%7));var k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    (wk[k]=wk[k]||{})[ds]=1
  });
  var ks=Object.keys(wk);if(!ks.length)return 0;
  var tot=ks.reduce(function(a,k){return a+Object.keys(wk[k]).length},0);
  return Math.round(tot/ks.length*10)/10
}
function perWeekLbl(n){return n?String(n).replace('.',',')+' séance'+(n>1?'s':'')+' / semaine':'Aucune séance'}
window.MFT_perWeek=perWeek;window.MFT_perWeekLbl=perWeekLbl;
function sessionsHtml(ss){
  ss=Array.isArray(ss)?ss:[];if(!ss.length)return '';
  var pw=perWeek(ss);
  return '<details class="cp-det"><summary>'+(pw?perWeekLbl(pw):ss.length+' séance'+(ss.length>1?'s':''))+'</summary><div class="cp-sess">'+ss.map(function(x){
    return '<article class="wod"><div class="wod-h"><h3>'+esc(x.title||'Séance')+'</h3>'+(x.date?'<span class="muted small">'+esc(new Date(x.date+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}))+'</span>':'')+'</div>'+(x.blocks||[]).map(function(b){
      var ex=(b.exercises||[]).filter(Boolean);if(!ex.length&&!b.name)return '';
      return '<div class="blk-view">'+(b.name?'<h4 class="blk-name">'+esc(b.name)+'</h4>':'')+(ex.length?'<ul class="ex">'+ex.map(function(e){return '<li>'+(window.MFT_resolve?window.MFT_resolve(e):esc(e))+'</li>'}).join('')+'</ul>':'')+(b.wod&&window.MFT_wodBtn?window.MFT_wodBtn(b.wod,ex.map(function(e){return window.MFT_resolve?window.MFT_resolve(e):esc(e)})):'')+'</div>'
    }).join('')+'</article>'
  }).join('')+'</div></details>'
}
var PL={vacances:'Vacances',blessure:'Blessure',indisponible:'Non disponible'};
/* Mode pause : coach (Disponible / Indisponible, visible sur son profil) ou athlète (visible de son coach) */
function pauseHtml(st,note,until,coach){
  var pill,ext=[];
  if(coach){pill=st?'<span class="pill warn">Indisponible</span>':'<span class="pill ok">Disponible</span>'}
  else{if(!st)return '';pill='<span class="pill warn">'+esc(PL[st]||'Pause')+'</span>'}
  if(st&&until){var d=fdate(until+'T12:00:00');if(d)ext.push('jusqu’au '+d)}
  if(st&&note)ext.push(esc(note));
  return '<div class="pause-b">'+pill+(ext.length?'<span class="small muted">'+ext.join(' · ')+'</span>':'')+'</div>'
}
window.MFT_pauseHtml=pauseHtml;window.MFT_pauseLabels=PL;
window.MFT_sessionsHtml=sessionsHtml;
window.MFT_coachCard=function(c,opt){
  opt=opt||{};if(!c)return '';
  var ban=media(c.banner),av=media(c.avatar),ini=((c.name||'?').trim()[0]||'?').toUpperCase();
  var h='<article class="cp">';
  h+='<div class="cp-banner">'+(ban?'<img src="'+esc(ban)+'" alt="">':'')+'</div>';
  h+='<div class="cp-head"><div class="cp-avatar">'+(av?'<img src="'+esc(av)+'" alt="">':'<span>'+esc(ini)+'</span>')+'</div>'
    +'<div class="cp-id"><h2>'+esc(c.name||'')+'</h2><div class="cp-sub">'+esc(c.programme||'')+(c.level?' · '+esc(LV[c.level]||''):'')+'</div>'
    +pauseHtml(c.pause_status,c.pause_note,c.pause_until,true)+(c.rating_count?'<div class="cp-rate">'+stars(c.rating_avg)+' <b>'+esc(c.rating_avg)+'</b> <span class="muted">('+esc(c.rating_count)+' avis)</span></div>':'<div class="cp-rate muted">Pas encore d’avis</div>')+'</div></div>';
  h+='<div class="cp-body">';
  if(c.bio)h+='<p class="cp-bio">'+esc(c.bio)+'</p>';
  h+=socials(c);
  var pr=c.programs||[];
  h+='<section class="cp-sec"><h3>Programmations <span class="muted">'+pr.length+'</span></h3>';
  h+=pr.length?'<ul class="cp-progs">'+pr.map(function(p){return '<li><div><b>'+esc(p.title)+'</b>'+(p.description?'<p>'+esc(p.description)+'</p>':'')+sessionsHtml(p.sessions)+'</div>'+(p.level?'<span class="pill">'+esc(LV[p.level]||'')+'</span>':'')+(opt.editPrograms?'<button type="button" class="btn-o cp-del" data-action="prog-del" data-id="'+esc(p.id)+'">Supprimer</button>':'')+'</li>'}).join('')+'</ul>':'<p class="muted">Aucune programmation publiée.</p>';
  h+='</section>';
  var rv=c.reviews||[];
  h+='<section class="cp-sec"><h3>Avis <span class="muted">'+(c.rating_count||0)+'</span></h3>';
  h+=rv.length?'<ul class="cp-revs">'+rv.map(function(r){return '<li><div class="cp-rh">'+stars(r.rating)+' <b>'+esc(r.author||'Athlète')+'</b> <span class="muted">'+esc(fdate(r.at))+'</span></div>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+(opt.delReviews?'<button type="button" class="link del" data-action="rev-del" data-id="'+esc(r.id)+'">Supprimer cet avis</button>':'')+'</li>'}).join('')+'</ul>':'<p class="muted">Les athlètes rattachés à ce coach pourront laisser un avis.</p>';
  h+=(opt.reviewForm||'')+'</section></div></article>';
  return h;
};
window.MFT_media=media;window.MFT_safeUrl=safe;
})();

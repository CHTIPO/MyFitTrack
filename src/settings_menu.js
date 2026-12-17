/* ---------- Réglages : roue crantée + menu latéral (profil coach / athlète) ---------- */
/* Déconnexion et thème : uniquement depuis la roue crantée (hors page /admin) */
if(!window.MFT_ADMIN)document.documentElement.classList.add('user-app');
var SETR=['modifier','mdp','options','apropos','cgu','supprimer','tickets'];
var GEAR_SVG='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
function gearBtn(){return '<button type="button" class="icon-btn gear-btn" data-action="set-open" aria-label="Réglages" aria-haspopup="dialog">'+GEAR_SVG+'</button>'}
var SET_ITEMS=[['modifier','Modifier mon profil'],['mdp','Changer mon mot de passe'],['options','Options'],['apropos','À propos de MyFitTrack'],['cgu','CGU et confidentialité'],['supprimer','Supprimer mon compte','danger'],['logout','Déconnexion']];
function setDrawer(open){
  var d=document.getElementById('set-drawer');
  if(!d){
    d=document.createElement('div');d.id='set-drawer';d.hidden=true;
    d.innerHTML='<div class="drawer-bg" data-set="close"></div><aside class="drawer-p" role="dialog" aria-modal="true" aria-label="Réglages"><div class="drawer-h"><b>Réglages</b><button type="button" class="icon-btn" data-set="close" aria-label="Fermer">×</button></div><nav class="drawer-nav">'
      +SET_ITEMS.map(function(i){return '<button type="button" class="drawer-it'+(i[2]?' '+i[2]:'')+'" data-set="'+i[0]+'">'+i[1]+'</button>'}).join('')+'</nav></aside>';
    document.body.appendChild(d)
  }
  d.hidden=!open;document.body.classList.toggle('drawer-open',open);
  if(open){var f=d.querySelector('.drawer-it');if(f)f.focus()}
}
if(!window.__setBound){window.__setBound=true;
  document.addEventListener('click',function(e){
    var o=e.target.closest&&e.target.closest('[data-action="set-open"]');
    if(o){e.stopPropagation();setDrawer(true);return}
    var lg=e.target.closest&&e.target.closest('[data-action="lang-set"]');
    if(lg){e.stopPropagation();var nl=lg.getAttribute('data-id')==='en'?'en':'fr';if(nl!==window.MFT_LANG){try{localStorage.setItem('mft-lang',nl)}catch(x){}location.reload()}return}
    var ot=e.target.closest&&e.target.closest('[data-action="opt-tab"]');
    if(ot){e.stopPropagation();OPT.tab=ot.getAttribute('data-id');render(true);return}
    var mb=e.target.closest&&e.target.closest('[data-action^="mus-"]');
    if(mb){e.stopPropagation();musAct(mb.getAttribute('data-action'),mb.getAttribute('data-id'));return}
    var ib=e.target.closest&&e.target.closest('[data-action^="int-"]');
    if(ib){e.stopPropagation();intAct(ib.getAttribute('data-action'));return}
    var tkb=e.target.closest&&e.target.closest('[data-action^="tk-"]');
    if(tkb){e.stopPropagation();tkAct(tkb.getAttribute('data-action'),tkb.getAttribute('data-id'));return}
    var b=e.target.closest&&e.target.closest('[data-set]');if(!b)return;
    var k=b.getAttribute('data-set');setDrawer(false);
    if(k==='close')return;
    if(k==='logout'){var lb=document.getElementById('logout-btn');if(lb)lb.click();return}
    location.hash='#'+k
  },true);
  document.addEventListener('change',function(e){var t=e.target;if(t&&t.id==='tk-status-f'){FB.st=['new','taken','resolved'].indexOf(t.value)>=0?t.value:'all';render(true)}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var d=document.getElementById('set-drawer');if(d&&!d.hidden)setDrawer(false)}});
  window.addEventListener('hashchange',function(){setDrawer(false)})
}
function isCoachRole(){return window.__role==='coach'}
/* profil en lecture seule */
function visNote(){return '<section class="panel vis-note"><p class="small"><b>Information :</b> les informations présentes sur cette page (nom, photo, bannière, présentation'+(isCoachRole()?', programme, liens et réseaux':'')+') seront visibles par les autres utilisateurs.</p></section>'}
function viewMyCoach(){
  var card=window.__myCard,p=window.__myProfile||{},nm=((p.first_name||'')+' '+(p.last_name||'')).trim()||(card&&card.name)||'';
  var h='<div class="ath-shell">'+heroHtml('Profil','',null,{noTheme:true,noWho:true,athlete:{name:nm}}).replace('</h1><span></span>','</h1>'+gearBtn())+'<div class="ath-grid solo"><div class="g-main">';
  h+=card?window.MFT_coachCard(card,{editPrograms:false,delReviews:false}):'<p class="muted">Chargement du profil…</p>';
  return h+'</div></div></div>'
}
function viewProfilRO(){
  if(window.__role!=='coache'&&window.__role!=='observateur')return viewProfil();
  if(!sortedAthletes().length)return noAthletes();
  var a=athlete(sel.me);
  var h='<div class="ath-shell">'+heroHtml('Profil','',null,{noTheme:true}).replace('</h1><span></span>','</h1>'+gearBtn())+'<div class="ath-grid solo"><div class="g-main">';
  h+=athleteCardHtml(a);
  var c=window.__coachCard;if(c&&window.__role==='coache')h+='<section class="panel">'+myCoachPanel()+'</section>';
  return h+'</div></div></div>'
}
/* pages de réglages */
function setBack(r){return r==='tickets'?'<div><a class="link" href="#options">← Retour aux options</a></div>':'<div><a class="link" href="#'+(isCoachRole()?'monprofil':'profil')+'">← Retour à mon profil</a></div>'}
var SET_TITLES={modifier:'Modifier mon profil',mdp:'Changer mon mot de passe',options:'Options',apropos:'À propos de MyFitTrack',cgu:'CGU et confidentialité',supprimer:'Supprimer mon compte',tickets:'Mes tickets'};
var SETST={busy:false,arm:false};
function viewSet(r){
  var body='';
  if(r==='modifier'){
    if(isCoachRole())return coachEditor(false,true);
    body=window.__role==='coache'?visNote()+athleteEditHtml():'<section class="panel"><p class="muted">Votre profil d\'observateur n\'a aucune information modifiable.</p></section>'
  }
  else if(r==='mdp')body='<section class="panel"><form data-form="set-pwd" class="au-form"><p class="small muted">10 caractères minimum, avec des lettres et des chiffres.</p>'
    +'<label>Mot de passe actuel<input type="password" name="cur" required autocomplete="current-password" maxlength="200"></label>'
    +'<label>Nouveau mot de passe<input type="password" name="next" required minlength="10" autocomplete="new-password" maxlength="200"></label>'
    +'<label>Confirmer le nouveau mot de passe<input type="password" name="again" required minlength="10" autocomplete="new-password" maxlength="200"></label>'
    +'<button class="btn" type="submit">Changer le mot de passe</button></form></section>';
  else if(r==='options')body=optionsHtml();
  else if(r==='tickets')body=myTicketsHtml();
  else if(r==='apropos')body='<section class="panel set-text"><div class="panel-h"><h2>MyFitTrack</h2></div>'
    +'<p>MyFitTrack est un carnet de coaching : les coachs programment des séances, les athlètes les suivent et enregistrent leurs records.</p>'
    +'<ul class="set-list"><li><b>Espaces</b> Coach, athlète et records.</li><li><b>Installation</b> L\'application s\'installe sur téléphone, tablette ou ordinateur (PWA).</li><li><b>Hébergement</b> Site : GitHub Pages. Données : Supabase (Europe).</li></ul>'
    +'<p class="small muted">Application gratuite, développée et maintenue à titre personnel.</p></section>';
  else if(r==='cgu')body='<section class="panel set-text"><div class="panel-h"><h2>Conditions d\'utilisation</h2></div>'
    +'<p>MyFitTrack est un outil de suivi sportif. Les séances et conseils publiés par les coachs n\'ont pas valeur d\'avis médical : consultez un professionnel de santé avant de reprendre ou d\'intensifier une activité physique. Chaque utilisateur est responsable des contenus qu\'il publie et s\'engage à ne rien publier d\'illicite, d\'offensant ou qui porte atteinte à autrui. Un compte peut être suspendu en cas d\'abus. L\'application est fournie « en l\'état », sans garantie de disponibilité continue.</p></section>'
    +'<section class="panel set-text"><div class="panel-h"><h2>Confidentialité</h2></div>'
    +'<p><b>Données collectées</b> : nom, prénom, adresse e-mail, photo et bannière, présentation, séances, records, avis laissés à un coach.</p>'
    +'<p><b>Utilisation</b> : uniquement pour faire fonctionner l\'application (vous connecter, relier athlètes et coachs, afficher votre profil et vos statistiques). Aucune publicité, aucune revente de données.</p>'
    +'<p><b>Visibilité</b> : votre nom, votre photo, votre présentation et, pour un coach, ses programmes et ses avis sont visibles par les personnes concernées. Les avis sont anonymes. Votre adresse e-mail n\'est visible que de votre coach.</p>'
    +'<p><b>Hébergement</b> : données stockées chez Supabase (région Europe, Paris) ; site servi par GitHub Pages.</p>'
    +'<p><b>Vos droits</b> : vous pouvez modifier vos informations dans « Modifier mon profil » et supprimer votre compte et vos données à tout moment dans « Supprimer mon compte ». Pour toute autre demande (accès, rectification, opposition), contactez l\'administrateur de l\'application.</p></section>';
  else if(r==='supprimer')body='<section class="panel"><div class="panel-h"><h2>Supprimer mon compte</h2></div>'
    +'<p>Cette action est <b>définitive</b>. Votre compte, votre profil'+(isCoachRole()?', vos programmations publiques et vos avis':', vos séances et vos records')+' seront supprimés'+(isCoachRole()?'. Vos athlètes seront détachés de vous (leurs records sont conservés).':'.')+'</p>'
    +'<form data-form="set-del" class="au-form"><label>Pour confirmer, tapez SUPPRIMER<input name="word" autocomplete="off" required maxlength="20" placeholder="SUPPRIMER"></label>'
    +'<button class="btn danger" type="submit">Supprimer définitivement mon compte</button></form></section>';
  else return '';
  var title=SET_TITLES[r];
  if(isCoachRole())return '<div class="col">'+setBack(r)+'<div class="hd"><div><span class="eyebrow">Réglages</span><h1>'+title+'</h1></div></div>'+body+'</div>';
  return '<div class="ath-shell">'+heroHtml(title,'',null,{noTheme:true})+'<div class="ath-grid solo"><div class="g-main">'+setBack(r)+body+'</div></div></div>'
}

/* ---------- Options : langue, mode pause, synchronisation, bug, contact ---------- */
var FB={list:null,loading:false,tab:'bug',open:{},st:'all'};
var TK={list:null,loading:false,f:'open',open:{}};
var TK_ST={new:'New',taken:'Pris en charge',resolved:'Résolu'};
function pauseSection(){
  var p=window.__myProfile||{},coach=isCoachRole(),st=p.pause_status||'';
  if(!coach&&window.__role!=='coache')return '';
  var opts=coach?[['','Disponible'],['indisponible','Indisponible']]:[['','Actif (aucune pause)'],['vacances','Vacances'],['blessure','Blessure'],['indisponible','Non disponible']];
  var h='<section class="panel"><div class="panel-h"><h2>Mode pause</h2>'+(st?'<span class="pill warn">'+(coach?'Indisponible':esc((window.MFT_pauseLabels||{})[st]||'Pause'))+'</span>':'<span class="pill ok">'+(coach?'Disponible':'Actif')+'</span>')+'</div>'
   +'<p class="small muted">'+(coach?'Votre disponibilité est affichée sur votre profil coach, visible par les athlètes.':'Prévenez votre coach quand vous êtes en vacances, blessé ou indisponible. Cette information n\'est visible que de votre coach.')+'</p>'
   +'<form data-form="set-pause" class="au-form"><label>Statut<select name="st">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(st===o[0]||(coach&&st&&o[0]==='indisponible')?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'
   +'<label>Jusqu\'au (facultatif)<input type="date" name="until" value="'+esc(p.pause_until||'')+'"></label>'
   +'<label>Précision (facultatif)<input name="note" maxlength="200" value="'+esc(p.pause_note||'')+'" placeholder="'+(coach?'Ex. : de retour le 5 janvier':'Ex. : tendinite au genou, reprise douce')+'"></label>'
   +'<button class="btn" type="submit">Enregistrer</button></form></section>';
  return h
}
var IG={list:null,acts:null,loading:false,busy:false};
function intLoad(){if(!IG.list&&!IG.loading){IG.loading=true;Promise.all([window.MFT_API.integrations(),window.MFT_API.activities(8)]).then(function(r){IG.list=r[0];IG.acts=r[1];IG.loading=false;render(true)},function(){IG.list=[];IG.acts=[];IG.loading=false;render(true)})}}
function intFmt(a){var km=a.distance_m!=null?(a.distance_m/1000).toFixed(a.distance_m>=10000?1:2).replace(/\.?0+$/,'').replace('.',window.MFT_LANG==='en'?'.':',')+' km':'';var m=a.moving_s!=null?Math.floor(a.moving_s/3600)+' h '+String(Math.floor(a.moving_s%3600/60)).padStart(2,'0'):'';return [km,m,a.avg_hr?Math.round(a.avg_hr)+' bpm':''].filter(Boolean).join(' · ')}
var MS={pl:{},open:{},busy:false};
var MUS=[['spotify','Spotify','Vos playlists pour vous entraîner.'],['youtube','YouTube Music','Vos playlists YouTube.']];
function musLabel(id){return (MUS.filter(function(m){return m[0]===id})[0]||[])[1]||id}
function musUrl(u){u=String(u||'');return /^https:\/\/(open\.spotify\.com|music\.youtube\.com)\//.test(u)?u:''}
function musList(id){
  var l=MS.pl[id];
  if(!l)return '<p class="small muted">Chargement…</p>';
  if(!l.length)return '<p class="small muted">Aucune playlist.</p>';
  return '<ul class="act-list">'+l.map(function(x){var u=musUrl(x.url);return '<li>'+(u?'<a class="link" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(x.name||'Playlist')+'</a>':'<b>'+esc(x.name||'Playlist')+'</b>')+(x.count!=null?'<span class="muted small">'+esc(x.count)+' titre'+(x.count>1?'s':'')+'</span>':'')+'</li>'}).join('')+'</ul>'
}
function syncSection(){
  if(isCoachRole()||window.__role!=='coache')return '';
  intLoad();
  var L=IG.list||[],st=L.filter(function(x){return x.provider==='strava'})[0];
  var h='<section class="panel"><div class="panel-h"><h2>Synchronisation</h2></div>'
   +'<p class="small muted">Lecture seule. Déconnexion à tout moment.</p><ul class="sync-list">';
  h+='<li class="sync-strava"><div><b>Strava</b><small class="muted">'+(st?'Connecté : '+esc(st.name||'compte Strava'):'Vos sorties course, vélo et natation.')+'</small></div>'
   +(IG.list===null?'<span class="muted small">Chargement…</span>':st?'<div class="sync-act"><button type="button" class="btn-o" data-action="int-sync"'+(IG.busy?' disabled':'')+'>Synchroniser</button><button type="button" class="btn-o" data-action="int-off"'+(IG.busy?' disabled':'')+'>Déconnecter</button></div>':'<button type="button" class="btn-o" data-action="int-connect"'+(IG.busy?' disabled':'')+'>Connecter</button>')+'</li>';
  MUS.forEach(function(m){
    var it=L.filter(function(x){return x.provider===m[0]})[0],d=MS.busy?' disabled':'';
    h+='<li class="sync-music"><div><b>'+esc(m[1])+'</b><small class="muted">'+(it?'Connecté : '+esc(it.name||'compte'):esc(m[2]))+'</small></div>'
     +(IG.list===null?'<span class="muted small">Chargement…</span>':it?'<div class="sync-act"><button type="button" class="btn-o" data-action="mus-pl" data-id="'+m[0]+'" aria-expanded="'+!!MS.open[m[0]]+'"'+d+'>Playlists</button><button type="button" class="btn-o" data-action="mus-off" data-id="'+m[0]+'"'+d+'>Déconnecter</button></div>':'<button type="button" class="btn-o" data-action="mus-connect" data-id="'+m[0]+'"'+d+'>Connecter</button>')
     +(it&&MS.open[m[0]]?'<div class="mus-pl">'+musList(m[0])+'</div>':'')+'</li>'
  });
  h+='</ul>';
  if(st&&IG.acts&&IG.acts.length)h+='<h3>Dernières activités importées</h3><ul class="act-list">'+IG.acts.map(function(a){return '<li><b>'+esc(a.name||a.type||'Activité')+'</b><span class="muted small">'+esc(a.type||'')+' · '+esc(a.start_date?tkWhen(a.start_date):'')+(intFmt(a)?' · '+esc(intFmt(a)):'')+'</span></li>'}).join('')+'</ul>';
  else if(st&&IG.acts)h+='<p class="small muted">Aucune activité pour le moment.</p>';
  return h+'</section>'
}
function musLoad(id){
  window.MFT_API.musicCall({action:'playlists',provider:id}).then(function(r){MS.pl[id]=r.playlists||[];MS.busy=false;render(true)},function(e){MS.busy=false;MS.open[id]=false;if(e&&e.reconnect){IG.list=null;IG.acts=null}toast(intErr(e));render(true)})
}
function musAct(act,id){
  if(MS.busy||!/^(spotify|youtube)$/.test(id))return;
  var lb=musLabel(id);
  if(act==='mus-connect'){MS.busy=true;render(true);window.MFT_API.musicCall({action:'start',provider:id}).then(function(r){MS.busy=false;if(r.url){location.href=r.url;return}IG.list=null;toast(lb+' connecté.');render(true)},function(e){MS.busy=false;toast(e&&e.code==='not_configured'?lb+' n\'est pas encore configuré sur le serveur.':intErr(e));render(true)})}
  else if(act==='mus-pl'){MS.open[id]=!MS.open[id];if(MS.open[id]){MS.pl[id]=null;MS.busy=true;render(true);musLoad(id)}else render(true)}
  else if(act==='mus-off'){MS.busy=true;render(true);window.MFT_API.musicCall({action:'disconnect',provider:id}).then(function(){MS.busy=false;MS.open[id]=false;MS.pl[id]=null;IG.list=null;toast(lb+' déconnecté.');render(true)},function(e){MS.busy=false;toast(intErr(e));render(true)})}
}
function intErr(e){return (e&&e.message)||'Action impossible pour le moment.'}
function intAct(act){
  if(IG.busy)return;
  if(act==='int-connect'){IG.busy=true;render(true);window.MFT_API.stravaCall({action:'start'}).then(function(r){IG.busy=false;if(r.url){location.href=r.url;return}IG.list=null;IG.acts=null;toast('Strava connecté.');render(true)},function(e){IG.busy=false;toast(e&&e.code==='not_configured'?'Strava n\'est pas encore configuré sur le serveur.':intErr(e));render(true)})}
  else if(act==='int-sync'){IG.busy=true;render(true);window.MFT_API.stravaCall({action:'sync'}).then(function(r){IG.busy=false;IG.list=null;IG.acts=null;toast(r.imported?r.imported+' activité'+(r.imported>1?'s':'')+' synchronisée'+(r.imported>1?'s':'')+'.':'Aucune nouvelle activité.');render(true)},function(e){IG.busy=false;if(e&&e.reconnect){IG.list=null;IG.acts=null}toast(intErr(e));render(true)})}
  else if(act==='int-off'){IG.busy=true;render(true);window.MFT_API.stravaCall({action:'disconnect',purge:true}).then(function(){IG.busy=false;IG.list=null;IG.acts=null;toast('Strava déconnecté. Les activités importées ont été supprimées.');render(true)},function(e){IG.busy=false;toast(intErr(e));render(true)})}
}
/* retour d'autorisation Strava (paramètres gardés par shim_supabase.js) */
(function(){var n=0,t=setInterval(function(){
  var raw=null;try{raw=sessionStorage.getItem('mft-strava-cb')}catch(e){}
  if(!raw){clearInterval(t);return}
  if(++n>40){clearInterval(t);return}
  if(window.__role!=='coache'||!window.MFT_API)return;
  clearInterval(t);try{sessionStorage.removeItem('mft-strava-cb')}catch(e){}
  var cb;try{cb=JSON.parse(raw)}catch(e){return}
  OPT.tab='sync';location.hash='#options';
  if(cb.error||!cb.code){toast('Connexion Strava annulée.');return}
  window.MFT_API.stravaCall({action:'callback',code:cb.code,state:cb.state,scope:cb.scope}).then(function(){IG.list=null;IG.acts=null;toast('Strava connecté. Touchez « Synchroniser » pour importer vos activités.');render(true)},function(e){toast(intErr(e))})
},500)})();
/* retour d'autorisation Spotify / YouTube (paramètres gardés par shim_supabase.js) */
(function(){var n=0,t=setInterval(function(){
  var raw=null;try{raw=sessionStorage.getItem('mft-music-cb')}catch(e){}
  if(!raw){clearInterval(t);return}
  if(++n>40){clearInterval(t);return}
  if(window.__role!=='coache'||!window.MFT_API)return;
  clearInterval(t);try{sessionStorage.removeItem('mft-music-cb')}catch(e){}
  var cb;try{cb=JSON.parse(raw)}catch(e){return}
  var id=String(cb.state||'').split('~')[0];if(!/^(spotify|youtube)$/.test(id))return;
  OPT.tab='sync';location.hash='#options';
  if(cb.error||!cb.code){toast('Connexion '+musLabel(id)+' annulée.');return}
  window.MFT_API.musicCall({action:'callback',provider:id,code:cb.code,state:cb.state}).then(function(){IG.list=null;toast(musLabel(id)+' connecté.');render(true)},function(e){toast(intErr(e))})
},500)})();
function helpSection(){
  return '<section class="panel"><div class="panel-h"><h2>Signaler un bug</h2></div>'
   +'<p class="small muted">Décrivez ce qui ne fonctionne pas et comment le reproduire. Un ticket Bug est ouvert et vous recevez un e-mail de confirmation.</p>'
   +'<form data-form="set-bug" class="au-form"><label>Titre<input name="subject" required maxlength="120" placeholder="Ex. : impossible d\'enregistrer un record"></label>'
   +'<label>Description<textarea name="message" required minlength="5" maxlength="3000" rows="5" placeholder="Que s\'est-il passé ? Que deviez-vous voir ?"></textarea></label>'
   +'<label class="chk"><input type="checkbox" name="tech" checked> Joindre la page et le navigateur utilisés (aide à corriger plus vite)</label>'
   +'<button class="btn" type="submit">Envoyer le signalement</button></form></section>'
   +'<section class="panel"><div class="panel-h"><h2>Contacter le développeur</h2></div>'
   +'<p class="small muted">Une question, une idée, une demande ? Un ticket Support est ouvert, le développeur est prévenu par e-mail et vous recevez un e-mail de confirmation. Votre nom et votre adresse e-mail de compte lui sont transmis pour pouvoir vous répondre.</p>'
   +'<form data-form="set-contact" class="au-form"><label>Sujet<input name="subject" required maxlength="120"></label>'
   +'<label>Message<textarea name="message" required minlength="5" maxlength="3000" rows="5"></textarea></label>'
   +'<button class="btn" type="submit">Envoyer le message</button></form></section>'
}
var OPT={tab:'affichage'};
function optionsHtml(){
  var t=getTheme(),L=window.MFT_LANG==='en'?'en':'fr',coach=isCoachRole(),ath=!coach&&window.__role==='coache';
  var items=[['affichage','Affichage']];
  if(coach||ath)items.push(['pause','Mode pause']);
  if(ath)items.push(['sync','Synchronisation']);
  items.push(['aide','Aide et support']);
  var tab=items.some(function(x){return x[0]===OPT.tab})?OPT.tab:'affichage';
  var side='<aside class="panel ut-menu"><div class="panel-h"><h2>Options</h2></div><div class="roster">'
    +items.map(function(x){return '<button type="button" class="ath" data-action="opt-tab" data-id="'+x[0]+'" aria-pressed="'+(tab===x[0])+'"><span><b>'+x[1]+'</b></span></button>'}).join('')+'</div></aside>';
  var main;
  if(tab==='pause')main=pauseSection();
  else if(tab==='sync')main=syncSection();
  else if(tab==='aide')main=ticketsEntry()+helpSection();
  else main='<section class="panel"><div class="panel-h"><h2>Apparence</h2></div><div class="seg" role="group" aria-label="Thème">'
    +[['auto','Auto'],['light','Clair'],['dark','Sombre']].map(function(o){return '<button type="button" data-action="theme-set" data-id="'+o[0]+'" aria-pressed="'+(t===o[0])+'">'+o[1]+'</button>'}).join('')
    +'</div><p class="small muted">Auto suit le réglage de votre appareil.</p></section>'
    +'<section class="panel"><div class="panel-h"><h2>Langue</h2></div><div class="seg seg2" role="group" aria-label="Langue">'
    +[['fr','Français'],['en','English']].map(function(o){return '<button type="button" data-action="lang-set" data-id="'+o[0]+'" lang="'+o[0]+'" aria-pressed="'+(L===o[0])+'">'+o[1]+'</button>'}).join('')
    +'</div><p class="small muted">La langue est enregistrée sur cet appareil. Les contenus écrits par les coachs et les athlètes (séances, descriptions, avis) ne sont pas traduits.</p></section>';
  return '<div class="split ath-skin opt-split">'+side+'<div class="col">'+main+'</div></div>'
}
function setPauseSave(fd){
  if(SETST.busy)return;
  var st=String(fd.get('st')||''),until=String(fd.get('until')||''),note=String(fd.get('note')||'').trim().slice(0,200);
  if(until&&!/^\d{4}-\d{2}-\d{2}$/.test(until)){toast('Date invalide.');return}
  SETST.busy=true;
  window.MFT_API.setPause(st,note,until).then(function(){SETST.busy=false;toast(st?'Mode pause enregistré.':'Mode pause désactivé.');render(true)},function(e){SETST.busy=false;toast((e&&e.message)||'Enregistrement impossible.')})
}
function setFeedbackSave(fd,kind){
  if(SETST.busy)return;
  var subj=String(fd.get('subject')||'').trim(),msg=String(fd.get('message')||'').trim();
  if(msg.length<5){toast('Message trop court.');return}
  var tech=kind==='bug'&&fd.get('tech');
  SETST.busy=true;
  window.MFT_API.sendFeedback(kind,subj,msg,tech?(location.hash||'#').slice(0,200):'',tech?String(navigator.userAgent||'').slice(0,300):'').then(function(r){SETST.busy=false;var lb='Ticket '+(kind==='bug'?'BUG':'SUPPORT')+' - '+r.ticket+' créé.';toast(r.mailUser===true?lb+' Un e-mail de confirmation vous a été envoyé.':r.mailUser===false?lb+' L\'e-mail de confirmation n\'a pas pu être envoyé.':lb);render(true)},function(e){SETST.busy=false;toast((e&&e.message)||'Envoi impossible.')})
}
function tkWhen(x){try{return new Date(x).toLocaleString(window.MFT_LOCALE||'fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function tkPill(st){return '<span class="pill'+(st==='resolved'?' ok':st==='taken'?' warn':'')+'">'+(TK_ST[st]||'New')+'</span>'}
function tkRef(f){return (f.kind==='bug'?'BUG':'SUPPORT')+' - '+(f.ticket||'?')+' - '+(f.subject||'(sans titre)')}
function tkThread(f,admin){
  var items=[{author:'user',kind:'msg',body:f.message,created_at:f.created_at}].concat(f.messages||[]);
  return '<ol class="tk-thread">'+items.map(function(m){
    var who=m.author==='admin'?'Support':(admin?(f.name||'Utilisateur'):'Vous');
    var tag=m.kind==='solution'?' <span class="pill ok">Solution</span>':m.kind==='reopen'?' <span class="pill warn">Ticket rouvert</span>':'';
    var mail=admin&&m.author==='admin'&&m.mail_sent===true?' · notification envoyée':admin&&m.author==='admin'&&m.mail_sent===false?' · notification non envoyée':'';
    return '<li class="tk-m tk-'+m.author+'"><div class="tk-mh"><b>'+esc(who)+'</b>'+tag+'<span class="muted small">'+esc(tkWhen(m.created_at))+mail+'</span></div><p>'+esc(m.body)+'</p></li>'
  }).join('')+'</ol>'
}
function viewFeedbackAdmin(){
  if(!FB.list&&!FB.loading){FB.loading=true;window.MFT_API.adminFeedback().then(function(l){FB.list=l;FB.loading=false;render(true)},function(){FB.list=[];FB.loading=false;render(true)})}
  var h='<section class="panel"><div class="panel-h"><h2>Tickets</h2></div><p class="small muted">Chaque bug signalé ou demande de support ouvre un ticket numéroté. Vous recevez un e-mail à la création ; l\'utilisateur reçoit une confirmation, puis une notification à chaque réponse et à la résolution.</p>';
  if(!FB.list)return h+'<p class="muted">Chargement…</p></section>';
  var cnt=function(k){return FB.list.filter(function(f){return f.kind===k&&f.status!=='resolved'}).length};
  h+='<div class="tk-bar"><div class="seg seg2" role="group" aria-label="Tickets">'+[['bug','Bug'],['contact','Support']].map(function(t){return '<button type="button" data-action="tk-tab" data-id="'+t[0]+'" aria-pressed="'+(FB.tab===t[0])+'">'+t[1]+' ('+cnt(t[0])+')</button>'}).join('')+'</div>'
    +'<select id="tk-status-f" class="tk-filter" aria-label="Filtrer par état">'+[['all','Tous les états'],['new','New'],['taken','Pris en charge'],['resolved','Résolu']].map(function(o){return '<option value="'+o[0]+'"'+(FB.st===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>';
  var rows=FB.list.filter(function(f){return f.kind===FB.tab&&(FB.st==='all'||f.status===FB.st)}).sort(function(a,b){return (a.status==='resolved')-(b.status==='resolved')||(b.ticket||0)-(a.ticket||0)});
  if(!rows.length)return h+'<p class="muted">'+(FB.st!=='all'?'Aucun ticket avec cet état.':FB.tab==='bug'?'Aucun bug signalé pour le moment.':'Aucune demande de support pour le moment.')+'</p></section>';
  h+='<ul class="fb-list">'+rows.map(function(f){
    var op=!!FB.open[f.id],mail=f.mail_admin===true?'Notification envoyée':f.mail_admin===false?'Notification non envoyée':'',mu=f.mail_user===true?'Confirmation envoyée':f.mail_user===false?'Confirmation non envoyée':'';
    var r='<li class="fb'+(f.status==='resolved'?' done':'')+'"><button type="button" class="tk-head" data-action="tk-toggle" data-id="'+esc(f.id)+'" aria-expanded="'+op+'"><span class="ut-caret">'+(op?'▾':'▸')+'</span><b>'+esc(tkRef(f))+'</b>'+tkPill(f.status)+'<span class="muted small">'+esc(tkWhen(f.created_at))+'</span></button>';
    if(op){
      r+='<p class="small muted">'+esc(f.name||'')+' · '+esc(f.email||'')+' · '+esc(f.role||'')+'</p>'+((f.page||f.ua)?'<p class="small muted">'+esc(f.page||'')+(f.ua?' · '+esc(f.ua):'')+'</p>':'')+((mail||mu)?'<p class="small muted">'+[mail,mu].filter(Boolean).join(' · ')+'</p>':'')+tkThread(f,true)
        +'<div class="tk-form"><label>Réponse à l\'utilisateur<textarea id="tk-r-'+esc(f.id)+'" maxlength="3000" rows="3" placeholder="Votre réponse…"></textarea></label><button type="button" class="btn" data-action="tk-reply" data-id="'+esc(f.id)+'">Envoyer la réponse</button><p class="small muted">L\'utilisateur est notifié par e-mail et lit la réponse dans l\'application.</p></div>';
      if(f.status!=='resolved')r+='<div class="tk-form"><div class="tk-st">'+(f.status==='new'?'<button type="button" class="btn-o" data-action="tk-taken" data-id="'+esc(f.id)+'">Prendre en charge</button>':'')+'</div>'
        +'<label>Solution<textarea id="tk-s-'+esc(f.id)+'" maxlength="3000" rows="3" placeholder="Décrivez la solution apportée (obligatoire pour résoudre)"></textarea></label><button type="button" class="btn" data-action="tk-resolve" data-id="'+esc(f.id)+'">Marquer comme résolu</button><p class="small muted">La solution est envoyée par e-mail à l\'utilisateur.</p></div>'
    }
    return r+'</li>'
  }).join('')+'</ul>';
  return h+'<div><button type="button" class="link" data-action="tk-refresh">Actualiser</button></div></section>'
}
/* ---- Mes tickets (côté utilisateur) ---- */
function tkLoad(){if(!TK.list&&!TK.loading){TK.loading=true;window.MFT_API.myTickets().then(function(l){TK.list=l;TK.loading=false;render(true)},function(){TK.list=[];TK.loading=false;render(true)})}}
function ticketsEntry(){
  tkLoad();
  var n=TK.list?TK.list.filter(function(f){return f.status!=='resolved'}).length:null;
  return '<section class="panel"><div class="panel-h"><h2>Mes tickets</h2>'+(n!==null?'<span class="pill'+(n?' warn':'')+'">'+n+' ouvert'+(n>1?'s':'')+'</span>':'')+'</div>'
   +'<p class="small muted">Consultez vos signalements de bugs et vos demandes de support, lisez les réponses et rouvrez un ticket si besoin.</p>'
   +'<a class="btn-o" href="#tickets">Ouvrir mes tickets</a></section>'
}
function myTicketsHtml(){
  tkLoad();
  if(!TK.list)return '<p class="muted">Chargement…</p>';
  var open=TK.list.filter(function(f){return f.status!=='resolved'}),closed=TK.list.filter(function(f){return f.status==='resolved'});
  var rows=TK.f==='closed'?closed:open;
  var h='<section class="panel"><div class="seg seg2" role="group" aria-label="Tickets">'+[['open','Ouverts ('+open.length+')'],['closed','Fermés ('+closed.length+')']].map(function(t){return '<button type="button" data-action="tk-filter" data-id="'+t[0]+'" aria-pressed="'+(TK.f===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>';
  if(!rows.length)return h+'<p class="muted">'+(TK.f==='closed'?'Aucun ticket fermé.':'Aucun ticket ouvert.')+'</p></section>';
  h+='<ul class="fb-list">'+rows.map(function(f){
    var op=!!TK.open[f.id];
    var r='<li class="fb'+(f.status==='resolved'?' done':'')+'"><button type="button" class="tk-head" data-action="tk-utoggle" data-id="'+esc(f.id)+'" aria-expanded="'+op+'"><span class="ut-caret">'+(op?'▾':'▸')+'</span><b>'+esc(tkRef(f))+'</b>'+tkPill(f.status)+'<span class="muted small">'+esc(tkWhen(f.created_at))+'</span></button>';
    if(op){
      r+=tkThread(f,false);
      if(f.status!=='resolved')r+='<div class="tk-form"><label>Votre réponse<textarea id="tk-u-'+esc(f.id)+'" maxlength="3000" rows="3" placeholder="Écrivez votre message…"></textarea></label><button type="button" class="btn" data-action="tk-ureply" data-id="'+esc(f.id)+'">Envoyer ma réponse</button><p class="small muted">L\'administrateur est notifié par e-mail.</p></div>';
      if(f.status==='resolved')r+='<div class="tk-form"><label>Le problème persiste ? Expliquez pourquoi vous rouvrez ce ticket<textarea id="tk-o-'+esc(f.id)+'" maxlength="3000" rows="3"></textarea></label><button type="button" class="btn" data-action="tk-reopen" data-id="'+esc(f.id)+'">Rouvrir le ticket</button><p class="small muted">L\'administrateur est notifié par e-mail.</p></div>'
    }
    return r+'</li>'
  }).join('')+'</ul>';
  return h+'</section>'
}
function tkAct(act,id){
  if(act==='tk-tab'){FB.tab=id==='contact'?'contact':'bug';render(true);return}
  if(act==='tk-toggle'){FB.open[id]=!FB.open[id];render(true);return}
  if(act==='tk-utoggle'){TK.open[id]=!TK.open[id];render(true);return}
  if(act==='tk-filter'){TK.f=id==='closed'?'closed':'open';render(true);return}
  if(act==='tk-refresh'){FB.list=null;render(true);return}
  var val=function(p){var e=document.getElementById(p+id);return e?String(e.value||'').trim():''};
  var call,msg='',ok;
  if(act==='tk-reply'){msg=val('tk-r-');if(!msg){toast('Écrivez un message.');return}call='reply';ok=function(m){return m===true?'Réponse envoyée. L\'utilisateur a été notifié par e-mail.':m===false?'Réponse enregistrée. L\'e-mail de notification n\'a pas pu être envoyé.':'Réponse enregistrée.'}}
  else if(act==='tk-ureply'){msg=val('tk-u-');if(msg.length<3){toast('Écrivez un message.');return}call='userreply';ok=function(m){return m===true?'Réponse envoyée. L\'administrateur a été notifié par e-mail.':m===false?'Réponse enregistrée. L\'e-mail de notification n\'a pas pu être envoyé.':'Réponse enregistrée.'}}
  else if(act==='tk-taken'){call='taken';ok=function(){return 'Ticket pris en charge.'}}
  else if(act==='tk-resolve'){msg=val('tk-s-');if(msg.length<3){toast('Renseignez la solution pour résoudre le ticket.');return}call='resolve';ok=function(m){return m===true?'Ticket résolu. La solution a été envoyée par e-mail à l\'utilisateur.':m===false?'Ticket résolu. L\'e-mail n\'a pas pu être envoyé.':'Ticket résolu.'}}
  else if(act==='tk-reopen'){msg=val('tk-o-');if(msg.length<3){toast('Expliquez pourquoi vous rouvrez le ticket.');return}call='reopen';ok=function(m){return m===true?'Ticket rouvert. L\'administrateur a été notifié par e-mail.':m===false?'Ticket rouvert. L\'e-mail de notification n\'a pas pu être envoyé.':'Ticket rouvert.'}}
  else return;
  if(SETST.busy)return;SETST.busy=true;
  window.MFT_API.ticketAction(call,id,msg).then(function(r){SETST.busy=false;toast(ok(r.mail));FB.list=null;TK.list=null;if(call==='reopen')TK.f='open';render(true)},function(e){SETST.busy=false;toast((e&&e.message)||'Action impossible pour le moment.')})
}
function setPwdSave(fd){
  var cur=String(fd.get('cur')||''),nx=String(fd.get('next')||''),ag=String(fd.get('again')||'');
  if(nx!==ag){toast('Les deux mots de passe ne correspondent pas.');return}
  if(nx.length<10||!/[A-Za-z]/.test(nx)||!/[0-9]/.test(nx)){toast('Mot de passe trop faible : 10 caractères minimum, avec lettres et chiffres.');return}
  if(SETST.busy)return;SETST.busy=true;
  window.MFT_API.changePassword(cur,nx).then(function(){SETST.busy=false;toast('Mot de passe modifié.');location.hash=isCoachRole()?'#monprofil':'#profil'},function(e){SETST.busy=false;toast((e&&e.message)||'Changement impossible.')})
}
function setDelSave(fd){
  var wd=String(fd.get('word')||'').trim().toUpperCase();if(wd!=='SUPPRIMER'&&wd!=='DELETE'){toast('Tapez SUPPRIMER pour confirmer.');return}
  if(SETST.busy)return;SETST.busy=true;
  window.MFT_API.deleteAccount().then(function(){toast('Compte supprimé.')},function(e){SETST.busy=false;toast((e&&e.message)||'Suppression impossible.')})
}

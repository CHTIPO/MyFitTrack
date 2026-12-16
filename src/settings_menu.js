/* ---------- Réglages : roue crantée + menu latéral (profil coach / athlète) ---------- */
/* Déconnexion et thème : uniquement depuis la roue crantée (hors page /admin) */
if(!window.MFT_ADMIN)document.documentElement.classList.add('user-app');
var SETR=['modifier','mdp','options','apropos','cgu','supprimer'];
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
    var ft=e.target.closest&&e.target.closest('[data-action="fb-tab"]');
    if(ft){e.stopPropagation();FB.tab=ft.getAttribute('data-id')==='contact'?'contact':'bug';render(true);return}
    if(e.target.closest&&e.target.closest('[data-action="fb-refresh"]')){e.stopPropagation();FB.list=null;render(true);return}
    var fd=e.target.closest&&e.target.closest('[data-action="fb-done"]');
    if(fd){e.stopPropagation();var fid=fd.getAttribute('data-id'),on=fd.getAttribute('data-done')==='1';window.MFT_API.feedbackDone(fid,on).then(function(){FB.list.forEach(function(f){if(f.id===fid)f.status=on?'done':'new'});render(true)},function(er){toast((er&&er.message)||'Modification impossible.')});return}
    var b=e.target.closest&&e.target.closest('[data-set]');if(!b)return;
    var k=b.getAttribute('data-set');setDrawer(false);
    if(k==='close')return;
    if(k==='logout'){var lb=document.getElementById('logout-btn');if(lb)lb.click();return}
    location.hash='#'+k
  },true);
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
function setBack(){return '<div><a class="link" href="#'+(isCoachRole()?'monprofil':'profil')+'">← Retour à mon profil</a></div>'}
var SET_TITLES={modifier:'Modifier mon profil',mdp:'Changer mon mot de passe',options:'Options',apropos:'À propos de MyFitTrack',cgu:'CGU et confidentialité',supprimer:'Supprimer mon compte'};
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
  if(isCoachRole())return '<div class="col">'+setBack()+'<div class="hd"><div><span class="eyebrow">Réglages</span><h1>'+title+'</h1></div></div>'+body+'</div>';
  return '<div class="ath-shell">'+heroHtml(title,'',null,{noTheme:true})+'<div class="ath-grid solo"><div class="g-main">'+setBack()+body+'</div></div></div>'
}

/* ---------- Options : langue, mode pause, synchronisation, bug, contact ---------- */
var FB={list:null,loading:false,tab:'bug'};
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
var SYNC_APPS=[['Strava','Importer vos activités de course, vélo et natation.'],['Garmin Connect','Récupérer vos entraînements et votre fréquence cardiaque.'],['Apple Santé','Synchroniser vos séances depuis l\'iPhone et l\'Apple Watch.'],['Health Connect (Android)','Synchroniser vos séances depuis Android.'],['Polar Flow','Importer vos séances Polar.']];
function syncSection(){
  if(isCoachRole()||window.__role!=='coache')return '';
  return '<section class="panel"><div class="panel-h"><h2>Synchronisation</h2><span class="pill demo">Bientôt</span></div>'
   +'<p class="small muted">Liez vos applications pour importer automatiquement vos activités. Les connexions ne sont pas encore disponibles : aucune donnée n\'est envoyée ni reçue pour le moment.</p>'
   +'<ul class="sync-list">'+SYNC_APPS.map(function(a){return '<li><div><b>'+a[0]+'</b><small class="muted">'+a[1]+'</small></div><button type="button" class="btn-o" disabled aria-disabled="true">Bientôt disponible</button></li>'}).join('')+'</ul></section>'
}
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
function optionsHtml(){
  var t=getTheme(),L=window.MFT_LANG==='en'?'en':'fr';
  return '<section class="panel"><div class="panel-h"><h2>Apparence</h2></div><div class="seg" role="group" aria-label="Thème">'
    +[['auto','Auto'],['light','Clair'],['dark','Sombre']].map(function(o){return '<button type="button" data-action="theme-set" data-id="'+o[0]+'" aria-pressed="'+(t===o[0])+'">'+o[1]+'</button>'}).join('')
    +'</div><p class="small muted">Auto suit le réglage de votre appareil.</p></section>'
    +'<section class="panel"><div class="panel-h"><h2>Langue</h2></div><div class="seg seg2" role="group" aria-label="Langue">'
    +[['fr','Français'],['en','English']].map(function(o){return '<button type="button" data-action="lang-set" data-id="'+o[0]+'" lang="'+o[0]+'" aria-pressed="'+(L===o[0])+'">'+o[1]+'</button>'}).join('')
    +'</div><p class="small muted">La langue est enregistrée sur cet appareil. Les contenus écrits par les coachs et les athlètes (séances, descriptions, avis) ne sont pas traduits.</p></section>'
    +pauseSection()+syncSection()+helpSection()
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
function viewFeedbackAdmin(){
  if(!FB.list&&!FB.loading){FB.loading=true;window.MFT_API.adminFeedback().then(function(l){FB.list=l;FB.loading=false;render(true)},function(){FB.list=[];FB.loading=false;render(true)})}
  var h='<section class="panel"><div class="panel-h"><h2>Retours</h2></div><p class="small muted">Chaque bug signalé ou demande de support ouvre un ticket numéroté. Vous recevez un e-mail à la création ; l\'utilisateur reçoit une confirmation.</p>';
  if(!FB.list)return h+'<p class="muted">Chargement…</p></section>';
  var cnt=function(k){return FB.list.filter(function(f){return f.kind===k&&f.status!=='done'}).length};
  h+='<div class="seg seg2" role="group" aria-label="Retours">'+[['bug','Bug'],['contact','Support']].map(function(t){return '<button type="button" data-action="fb-tab" data-id="'+t[0]+'" aria-pressed="'+(FB.tab===t[0])+'">'+t[1]+' ('+cnt(t[0])+')</button>'}).join('')+'</div>';
  var rows=FB.list.filter(function(f){return f.kind===FB.tab}).sort(function(a,b){return (a.status==='done')-(b.status==='done')||(b.ticket||0)-(a.ticket||0)});
  var lab=FB.tab==='bug'?'BUG':'SUPPORT';
  if(!rows.length)return h+'<p class="muted">'+(FB.tab==='bug'?'Aucun bug signalé pour le moment.':'Aucune demande de support pour le moment.')+'</p></section>';
  h+='<ul class="fb-list">'+rows.map(function(f){
    var done=f.status==='done',d='';try{d=new Date(f.created_at).toLocaleString(window.MFT_LOCALE||'fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){}
    var mail=f.mail_admin===true?'Notification envoyée':f.mail_admin===false?'Notification non envoyée':'';
    var mu=f.mail_user===true?'Confirmation envoyée':f.mail_user===false?'Confirmation non envoyée':'';
    return '<li class="fb'+(done?' done':'')+'"><div class="fb-h"><span class="pill'+(done?' ok':' warn')+'">'+(done?'Traité':'Ouvert')+'</span><b>'+lab+' - '+esc(f.ticket||'?')+' - '+esc(f.subject||'(sans titre)')+'</b><span class="muted small">'+esc(d)+'</span></div>'
      +'<p class="small muted">'+esc(f.name||'')+' · '+esc(f.email||'')+' · '+esc(f.role||'')+'</p><p class="fb-m">'+esc(f.message)+'</p>'
      +(f.page||f.ua?'<p class="small muted">'+esc(f.page||'')+(f.ua?' · '+esc(f.ua):'')+'</p>':'')
      +((mail||mu)?'<p class="small muted">'+[mail,mu].filter(Boolean).join(' · ')+'</p>':'')
      +'<button type="button" class="btn-o" data-action="fb-done" data-id="'+esc(f.id)+'" data-done="'+(done?'0':'1')+'">'+(done?'Rouvrir':'Marquer comme traité')+'</button></li>'
  }).join('')+'</ul>';
  return h+'<div><button type="button" class="link" data-action="fb-refresh">Actualiser</button></div></section>'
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

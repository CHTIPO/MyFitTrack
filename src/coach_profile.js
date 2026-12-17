function viewAdminCoachEdit(){return coachEditor(true)}
function suspPanel(p){
  var co=p.role==='coach',d=p.suspended_at?new Date(p.suspended_at).toLocaleDateString(window.MFT_LOCALE||'fr-FR'):'';
  return '<section class="panel"><div class="panel-h"><h2>Suspension du compte</h2>'+(p.suspended?'<span class="pill warn">Suspendu</span>':'')+'</div>'
    +(p.suspended?'<p class="small muted">Ce compte est suspendu : la connexion est refusée et il n\'a plus accès à ses données. Rien n\'est supprimé ; vous pouvez le réactiver à tout moment.</p>'+(d?'<p class="small muted">Suspendu depuis le '+esc(d)+'</p>':'')
      :'<p class="small muted">Suspendre un compte refuse sa connexion et coupe son accès, sans rien supprimer. Vous pouvez le réactiver à tout moment.'+(co?' Un coach suspendu n\'apparaît plus dans les listes de coachs ni dans les programmations publiques.':'')+'</p>')
    +'<div class="au-act">'+(p.suspended?'<button type="button" class="btn-o" data-action="au-unsusp" data-id="'+esc(p.id)+'"'+(AU.busy?' disabled':'')+'>Réactiver le compte</button>':auBtn('au-susp:'+p.id,'au-susp',p.id,'Suspendre le compte'))+'</div></section>'
}
function viewAdminAthEdit(){
  var p=window.__editProfile,h='<div class="col"><div><button type="button" class="link" data-action="ath-back">← Retour aux athlètes</button></div>';
  if(!p||p.id!==window.__editCoach)return h+'<p class="muted">Chargement du profil…</p></div>';
  if(!AU.loaded&&!AU.loading)loadAU();
  var pc=p.role==='coache'?'pill ok':p.role==='pending'?'pill warn':'pill demo';
  h+='<section class="panel"><div class="panel-h"><h2>'+esc(auName(p))+'</h2><span class="'+pc+'">'+esc(ROLE_LBL[p.role]||p.role)+'</span>'+(p.suspended?'<span class="pill warn">Suspendu</span>':'')+'</div><p class="small muted">'+esc(p.email||'')+'</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Photo et bannière</h2></div><div class="row">'
   +'<label>Photo de profil<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="avatar"></label>'
   +'<label>Bannière<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="banner"></label></div>'
   +'<div class="au-act">'+(p.avatar_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="avatar">Retirer la photo</button>':'')+(p.banner_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="banner">Retirer la bannière</button>':'')+'</div>'
   +'<p class="small muted">JPEG, PNG ou WebP. L\'image est recadrée et réduite automatiquement.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Informations</h2></div><form data-form="adm-ath" class="au-form"><div class="row"><label>Prénom<input name="first" required maxlength="60" value="'+esc(p.first_name||'')+'"></label><label>Nom<input name="last" required maxlength="60" value="'+esc(p.last_name||'')+'"></label></div>'
   +'<div class="row"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" value="'+esc(p.email||'')+'"></label></div>'
   +'<label>Coach rattaché<select name="coach_id"><option value="">Aucun</option>'+auCoaches().map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===p.coach_id?' selected':'')+'>'+esc(auName(c))+'</option>'}).join('')+'</select></label>'
   +'<label>Présentation<textarea name="bio" rows="3" maxlength="500" placeholder="Parcours, objectifs…">'+esc(p.bio||'')+'</textarea></label>'
   +'<button class="btn" type="submit">Enregistrer</button></form></section>'
   +suspPanel(p);
  return h+'</div>'
}
function admAthSave(fd){
  var g=function(k){return String(fd.get(k)||'').trim()},id=window.__editCoach;
  if(!g('first')||!g('last')||!g('email')){toast('Prénom, nom et e-mail sont obligatoires.');return}
  window.MFT_API.call('update',{id:id,first:g('first'),last:g('last'),email:g('email'),coach_id:g('coach_id')})
    .then(function(){return window.MFT_API.saveMyProfile({bio:g('bio').slice(0,500)})}).then(function(){return window.MFT_API.refreshCards()}).then(function(){AU.loaded=false;toast('Profil de l\'athlète enregistré.');render(true)},function(e){toast((e&&e.message)||'Enregistrement impossible.')})
}
function auSusp(id,on){
  window.MFT_API.call(on?'suspend':'unsuspend',{id:id}).then(function(r){AU.loaded=false;var m=r&&r.mail;toast((on?'Compte suspendu.':'Compte réactivé.')+(m===true?' E-mail d\'information envoyé.':m===false?' L\'e-mail d\'information n\'a pas pu être envoyé.':''));return window.MFT_API.refreshCards()}).then(function(){loadAU();render(true)},function(e){toast((e&&e.message)||'Action impossible.')})
}
function coachEditor(adm,formsOnly){
  var p=adm?(window.__editProfile||{}):(window.__myProfile||{}),card=adm?window.__editCard:window.__myCard;
  var h=adm?'<div class="col"><div><button type="button" class="link" data-action="coach-back">← Retour aux coachs</button></div>':adminHead('Mon profil coach','Votre profil public : il s\'affiche sur votre lien d\'inscription et chez vos athlètes.');
  if(formsOnly)h='<div class="col"><div><a class="link" href="#monprofil">← Retour à mon profil</a></div><div class="hd"><div><span class="eyebrow">Réglages</span><h1>Modifier mon profil</h1></div></div>'+visNote();
  if(adm&&!card)return h+'<p class="muted">Chargement du profil…</p></div>';
  if(!formsOnly)h+=card?window.MFT_coachCard(card,{editPrograms:true,delReviews:adm}):'';
  h+='<section class="panel"><div class="panel-h"><h2>Photo et bannière</h2></div><div class="row">'
    +'<label>Photo de profil<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="avatar"></label>'
    +'<label>Bannière<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="banner"></label></div>'
    +'<div class="au-act">'+(p.avatar_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="avatar">Retirer la photo</button>':'')+(p.banner_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="banner">Retirer la bannière</button>':'')+'</div>'
    +'<p class="small muted">JPEG, PNG ou WebP. L\'image est recadrée et réduite automatiquement.</p></section>';
  h+='<section class="panel"><div class="panel-h"><h2>Informations</h2></div><form data-form="my-coach" class="au-form"><div class="row"><label>Prénom<input name="first" required maxlength="60" value="'+esc(p.first_name||'')+'"></label><label>Nom<input name="last" required maxlength="60" value="'+esc(p.last_name||'')+'"></label></div>'
    +'<div class="row"><label>Programme proposé (titre du profil)<input name="programme" required maxlength="80" value="'+esc(p.programme||'')+'" placeholder="Course à pied, musculation, CrossFit…"></label><label>Niveau du coach<select name="level" required>'+lvlOpts(p.level)+'</select></label></div>'
    +'<label>Présentation<textarea name="bio" rows="3" maxlength="500" placeholder="Parcours, méthode, objectifs…">'+esc(p.bio||'')+'</textarea></label>'
    +(adm?'<div class="row"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" value="'+esc(p.email||'')+'"></label></label></div>':'')
    +'<div class="panel-h"><h2>Boutons vers vos pages</h2></div><p class="small muted">Laissez vide pour ne pas afficher le bouton. Les liens commencent par https://.</p>'
    +'<label>Instagram<input type="url" name="instagram" maxlength="200" value="'+esc(p.instagram||'')+'" placeholder="https://www.instagram.com/votre-compte"></label>'
    +'<label>Facebook<input type="url" name="facebook" maxlength="200" value="'+esc(p.facebook||'')+'" placeholder="https://www.facebook.com/votre-page"></label>'
    +'<label>LinkedIn<input type="url" name="linkedin" maxlength="200" value="'+esc(p.linkedin||'')+'" placeholder="https://www.linkedin.com/in/votre-profil"></label>'
    +'<label>Lien personnalisé<input type="url" name="website" maxlength="300" value="'+esc(p.website||'')+'" placeholder="https://votre-site.fr"></label>'
    +'<button class="btn" type="submit">Enregistrer</button></form></section>';
  if(adm)h+=suspPanel(Object.assign({role:'coach'},p));
  return h+'</div>'
}
function myCoachSave(fd){
  var g=function(k){return String(fd.get(k)||'').trim()};
  var f={first_name:g('first'),last_name:g('last'),programme:g('programme'),level:g('level'),bio:g('bio').slice(0,500)};
  if(!f.first_name||!f.last_name||!f.programme||!f.level){toast('Nom, prénom, programme et niveau sont obligatoires.');return}
  var bad='';
  ['instagram','facebook','linkedin','website'].forEach(function(k){
    var v=g(k);
    if(v&&!window.MFT_safeUrl(k,v))bad=bad||(k==='website'?'Le lien personnalisé doit commencer par https://.':'Le lien '+({instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn'})[k]+' doit commencer par https:// et pointer vers ce réseau.');
    f[k]=v
  });
  if(bad){toast(bad);return}
  if(window.__editCoach){
    var email=g('email'),extra={bio:f.bio,instagram:f.instagram,facebook:f.facebook,linkedin:f.linkedin,website:f.website};
    window.MFT_API.call('update',{id:window.__editCoach,first:f.first_name,last:f.last_name,email:email,programme:f.programme,level:f.level})
      .then(function(){return window.MFT_API.saveMyProfile(extra)}).then(function(){return window.MFT_API.refreshCards()}).then(function(){AU.loaded=false;toast('Profil du coach enregistré.');render(true)},function(e){toast((e&&e.message)||'Enregistrement impossible.')});
    return
  }
  window.MFT_API.saveMyProfile(f).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Profil enregistré.');render(true)},function(){toast('Enregistrement impossible.')})
}
function pdAct(){return false}
function progAdd(){}
function reviewSave(fd){
  var c=window.__coachCard;if(!c)return;
  var r=parseInt(fd.get('rating'),10);if(!(r>=1&&r<=5)){toast('Choisissez une note.');return}
  window.MFT_API.saveReview(c.id,r,String(fd.get('comment')||'').trim().slice(0,500)).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Avis enregistré.');render(true)},function(){toast('Avis impossible pour le moment.')})
}
function coachCardHtml(){
  var c=window.__coachCard;if(!c)return '';
  var form='';
  if(window.__role==='coache'){
    var m=window.__myReview||{};
    form='<form data-form="review" class="au-form cp-revform"><h4>'+(m.rating?'Modifier mon avis':'Laisser un avis')+'</h4><p class="small muted">Votre avis est anonyme : les autres athlètes et les coachs ne voient pas qui l\'a écrit.</p>'+'<div class="row"><label>Note<select name="rating" required><option value="" disabled'+(m.rating?'':' selected')+'>Choisir…</option>'
      +[5,4,3,2,1].map(function(n){return '<option value="'+n+'"'+(m.rating===n?' selected':'')+'>'+n+' sur 5</option>'}).join('')+'</select></label></div>'
      +'<label>Commentaire<textarea name="comment" rows="3" maxlength="500" placeholder="Votre expérience avec ce coach…">'+esc(m.comment||'')+'</textarea></label>'
      +'<div class="au-act"><button class="btn" type="submit">'+(m.rating?'Mettre à jour':'Publier')+'</button>'+(m.rating?'<button type="button" class="btn-g" data-action="review-del">Supprimer mon avis</button>':'')+'</div></form>';
  }
  return window.MFT_coachCard(c,{reviewForm:form})
}
if(!window.__cpBound){window.__cpBound=true;
  document.addEventListener('change',function(e){
    var t=e.target;if(!t||!t.matches||!t.matches('input[data-upload]'))return;
    var f=t.files&&t.files[0];if(!f)return;
    if(!/^image\/(jpeg|png|webp)$/.test(f.type)){toast('Format non accepté : JPEG, PNG ou WebP.');t.value='';return}
    toast('Envoi de l\'image…');
    window.MFT_API.uploadCoachImage(t.getAttribute('data-upload'),f).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Image enregistrée.');render(true)},function(){toast('Envoi impossible.')})
  })
}
function athleteCardHtml(a){
  var p=window.__myProfile||{},own=window.__role==='coache';
  var nm=own&&(p.first_name||p.last_name)?((p.first_name||'')+' '+(p.last_name||'')).trim():(a&&a.name)||'';
  var med=function(u){return window.MFT_media?window.MFT_media(u):''};
  var ban=own?med(p.banner_url):'',av=own?med(p.avatar_url):'',ini=((nm||'?').trim()[0]||'?').toUpperCase();
  var h='<article class="cp"><div class="cp-banner">'+(ban?'<img src="'+esc(ban)+'" alt="">':'')+'</div>'
   +'<div class="cp-head"><div class="cp-avatar">'+(av?'<img src="'+esc(av)+'" alt="">':'<span>'+esc(ini)+'</span>')+'</div>'
   +'<div class="cp-id"><h2>'+esc(nm)+'</h2><div class="cp-sub">'+esc((a&&a.sport)||'Athlète')+'</div></div></div><div class="cp-body">';
  if(own&&p.bio)h+='<p class="cp-bio">'+esc(p.bio)+'</p>';
  if(a&&a.goal)h+='<p class="note"><b>Objectif :</b> '+esc(a.goal)+'</p>';
  return h+'</div></article>'
}
function athleteEditHtml(){
  if(window.__role!=='coache')return '';
  var p=window.__myProfile||{};
  return '<section class="panel"><div class="panel-h"><h2>Photo et bannière</h2></div><div class="row">'
    +'<label>Photo de profil<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="avatar"></label>'
    +'<label>Bannière<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="banner"></label></div>'
    +'<div class="au-act">'+(p.avatar_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="avatar">Retirer la photo</button>':'')+(p.banner_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="banner">Retirer la bannière</button>':'')+'</div>'
    +'<p class="small muted">JPEG, PNG ou WebP. L\'image est recadrée et réduite automatiquement.</p></section>'
    +'<section class="panel"><div class="panel-h"><h2>Informations</h2></div>'+myCoachPanel()+'<form data-form="my-ath" class="au-form"><div class="row"><label>Prénom<input name="first" required maxlength="60" value="'+esc(p.first_name||'')+'"></label><label>Nom<input name="last" required maxlength="60" value="'+esc(p.last_name||'')+'"></label></div>'
    +'<label>Présentation<textarea name="bio" rows="3" maxlength="500" placeholder="Votre parcours, vos objectifs…">'+esc(p.bio||'')+'</textarea></label>'
    +'<button class="btn" type="submit">Enregistrer</button></form></section>'
}
function athSave(fd){
  var g=function(k){return String(fd.get(k)||'').trim()};
  var f={first_name:g('first'),last_name:g('last'),bio:g('bio').slice(0,500)};
  if(!f.first_name||!f.last_name){toast('Prénom et nom sont obligatoires.');return}
  window.MFT_API.saveMyProfile(f).then(function(){toast('Profil enregistré.');render(true)},function(){toast('Enregistrement impossible.')})
}
function myCoachPanel(){
  var c=window.__coachCard;
  var h='<p class="small muted"><b>Mon coach</b></p>';
  if(!c)return h+'<p class="muted small">Aucun coach rattaché pour le moment.</p>';
  var av=window.MFT_media?window.MFT_media(c.avatar):'',ini=((c.name||'?').trim()[0]||'?').toUpperCase();
  return h+'<a class="coach-chip" href="#moncoach" aria-label="Voir le profil de '+esc(c.name||'')+'"><span class="cp-avatar sm">'+(av?'<img src="'+esc(av)+'" alt="">':'<span>'+esc(ini)+'</span>')+'</span><b>'+esc(c.name||'')+'</b><span class="chev" aria-hidden="true">›</span></a>'
}
function viewMonCoach(){
  var h='<div class="ath-shell">'+heroHtml('Mon coach','')+'<div class="ath-grid"><div class="g-main"><div><a class="link" href="#profil">← Retour à mon profil</a></div>';
  h+=window.__coachCard?coachCardHtml():'<section class="panel"><p class="muted">Aucun coach rattaché pour le moment.</p></section>';
  return h+'</div></div></div>'
}

var CP={open:false,coaches:null,progs:null,q:'',busy:false,t:0};
function heroAv(a){
  var rt=(location.hash||'').replace(/^#/,'');
  if(window.__role==='coache'&&ACC.kind!=='admin'&&!RO&&rt&&rt!=='coache')return '<span aria-hidden="true"></span>';
  if(ACC.kind==='admin'||RO)return '<span class="avatar sm hero-av" aria-hidden="true">'+esc(initials(a?a.name:''))+'</span>';
  var c=window.__coachCard;
  return '<button type="button" class="avatar sm hero-av hero-av-b" data-action="cpick-open" aria-label="Changer de coach ou de programmation" title="Coach et programmation">'+esc(c?initials(c.name):'+')+'</button>'
}
function coachLine(){
  var c=window.__coachCard,pg=window.__myProgram;
  if(!c&&!pg)return 'Aucun coach rattaché · touchez les initiales pour en choisir un';
  var t=c?esc(c.name||''):'';
  if(pg)t+=(t?' - ':'')+esc(pg.title)+(!c||pg.coach_id!==c.id?' (par '+esc(pg.coach||'')+')':'');
  return t
}
function progResHtml(){
  var pg=window.__myProgram,cur=pg?pg.id:'';
  if(!CP.progs)return '<p class="muted small">Chargement…</p>';
  if(!CP.progs.length)return '<p class="muted small">Aucune programmation publique ne correspond.</p>';
  var LVN={debutant:'Débutant',intermediaire:'Intermédiaire',confirme:'Confirmé',expert:'Expert'};
  return '<ul class="cp-list">'+CP.progs.map(function(x){return '<li><button type="button" class="cp-opt" data-action="cpick-prog" data-id="'+esc(x.id)+'" aria-pressed="'+(x.id===cur)+'"'+(CP.busy?' disabled':'')+'><span class="cp-t"><b>'+esc(x.title)+'</b><small class="muted">par '+esc(x.coach||'')+(x.level?' · '+esc(LVN[x.level]||''):'')+'</small>'+(x.description?'<small class="muted">'+esc(x.description)+'</small>':'')+'</span>'+(x.id===cur?'<span class="pill ok">Suivie</span>':'')+'</button></li>'}).join('')+'</ul>'
}
function progLoad(){window.MFT_API.searchPrograms(CP.q||'').then(function(l){CP.progs=l;var e=document.getElementById('cp-res');if(e)e.innerHTML=progResHtml()},function(){CP.progs=[];var e=document.getElementById('cp-res');if(e)e.innerHTML=progResHtml()})}
function cpickHtml(){
  if(!CP.open)return '';
  var c=window.__coachCard,p=window.__myProfile||{},cur=c?c.id:'';
  var h='<div class="cp-modal" role="dialog" aria-modal="true" aria-label="Coach et programmation"><div class="cp-sheet"><div class="panel-h"><h2>Coach et programmation</h2><button type="button" class="btn-g" data-action="cpick-close">Fermer</button></div>';
  h+='<h3 class="cp-h3">Mon coach</h3>';
  if(!CP.coaches)h+='<p class="muted small">Chargement…</p>';
  else if(!CP.coaches.length)h+='<p class="muted small">Aucun coach disponible pour le moment.</p>';
  else{
    h+='<ul class="cp-list">'+CP.coaches.map(function(k){
      var av=window.MFT_media?window.MFT_media(k.avatar):'',ini=((k.name||'?').trim()[0]||'?').toUpperCase();
      return '<li><button type="button" class="cp-opt" data-action="cpick-coach" data-id="'+esc(k.id)+'" aria-pressed="'+(k.id===cur)+'"'+(CP.busy?' disabled':'')+'><span class="cp-avatar sm">'+(av?'<img src="'+esc(av)+'" alt="">':'<span>'+esc(ini)+'</span>')+'</span><span class="cp-t"><b>'+esc(k.name||'')+'</b><small class="muted">'+esc(k.programme||'')+'</small></span>'+(k.id===cur?'<span class="pill ok">Mon coach</span>':'')+'</button></li>'
    }).join('')+'</ul>';
    h+='<p class="small muted">Changer de coach remplace votre planning par celui du nouveau coach. Vos records sont conservés.</p>';
    if(cur)h+='<button type="button" class="btn-g" data-action="cpick-coach" data-id=""'+(CP.busy?' disabled':'')+'>Me détacher de mon coach</button>'
  }
  var mine=(window.__myPrograms||[]).filter(function(x){return !cur||x.coach_id===cur});
  h+='<h3 class="cp-h3">Mes programmations</h3><p class="small muted">'+(cur?'Programmations suivies de votre coach.':'Toutes les programmations que vous suivez.')+'</p>';
  if(!mine.length)h+='<p class="muted small">Aucune programmation suivie. Trouvez-en dans l\'onglet « Programmations publiques ».</p>';
  else h+='<ul class="cp-list">'+mine.map(function(x){return '<li><div class="cp-opt cp-own"><span class="cp-t"><b>'+esc(x.title)+'</b><small class="muted">par '+esc(x.coach||'')+'</small>'+(x.description?'<small class="muted">'+esc(x.description)+'</small>':'')+'</span><button type="button" class="btn-g" data-action="cpick-prog" data-id="'+esc(x.id)+'"'+(CP.busy?' disabled':'')+'>Ne plus suivre</button></div></li>'}).join('')+'</ul>';
  return h+'</div></div>'
}
function cpickAct(act,id){
  if(act==='cpick-open'){CP.open=true;render(true);if(!CP.coaches)window.MFT_API.listCoaches().then(function(l){CP.coaches=l;render(true)},function(){CP.coaches=[];render(true)});return true}
  if(act==='cpick-close'){CP.open=false;render(true);return true}
  if(act==='cpick-coach'||act==='cpick-prog'){
    if(CP.busy)return true;CP.busy=true;
    var f=act==='cpick-coach'?function(v){return window.MFT_API.chooseCoach(v)}:function(v){return window.MFT_API.followProgram(v,false)};
    f(id||null).then(function(){CP.busy=false;toast(act==='cpick-coach'?(id?'Coach mis à jour.':'Vous n\'avez plus de coach.'):'Programmation mise à jour.');render(true)},function(){CP.busy=false;toast('Modification impossible.');render(true)});
    return true
  }
  return false
}

if(!window.__cqBound){window.__cqBound=true;
  document.addEventListener('input',function(e){
    var t=e.target;if(!t||t.id!=='cp-q')return;
    CP.q=t.value;clearTimeout(CP.t);CP.t=setTimeout(progLoad,250)
  })
}


/* ---------- Coach : menu Athlètes (Mes athlètes / Programmations publiques) ---------- */
var UT={tab:'ath',open:{},fol:null,prof:{},uid:null,back:'ath',arm:null};
function avHtml(url,name,cls){
  var u=url&&window.MFT_media?window.MFT_media(url):'',ini=((name||'?').trim()[0]||'?').toUpperCase();
  return '<span class="cp-avatar '+(cls||'sm')+'">'+(u?'<img src="'+esc(u)+'" alt="">':'<span>'+esc(ini)+'</span>')+'</span>'
}
function memberRowC(m){
  var n=names[m.id]||{},has=!!athlete(m.athleteId);
  return '<li class="mem"><div class="nm mem-id">'+avHtml(n.avatar,n.name)+'<b data-uid="'+esc(m.id)+'">'+esc(n.name||'…')+'</b>'+(has?'':' <span class="pill warn">Profil supprimé</span>')+(m.pause?window.MFT_pauseHtml(m.pause,m.pauseNote,m.pauseUntil,false):'')+'</div>'
    +'<div class="mem-act"><button type="button" class="btn-o" data-action="mem-pr" data-id="'+esc(m.id)+'">Voir les PR</button><button type="button" class="btn-o" data-action="ath-profile" data-id="'+esc(m.id)+'" data-back="ath">Profil</button>'+delBtn('member',m.id,'Retirer de mes athlètes')+'</div></li>'
}
function folLoad(){window.MFT_API.programFollowers().then(function(l){UT.fol=l;render(true)},function(){UT.fol=[];render(true)})}
function viewUsersProg(){
  if(!UT.fol){UT.fol=[];folLoad()}
  var list=progList(),h='<div class="col"><section class="panel"><div class="panel-h"><h2>Programmations publiques</h2><span class="muted small num">'+list.length+'</span></div><p class="small muted">Dépliez une programmation pour voir les athlètes qui la suivent.</p>';
  if(!list.length)h+='<p class="muted">Vous n\'avez pas encore créé de programmation publique.</p>';
  else h+='<ul class="ut-progs">'+list.map(function(a){
    var fs=(UT.fol||[]).filter(function(f){return f.program_id===a.progId}),op=!!UT.open[a.progId];
    var r='<li class="ut-prog"><button type="button" class="ut-head" data-action="prog-open" data-id="'+esc(a.progId)+'" aria-expanded="'+op+'"><span class="ut-caret">'+(op?'▾':'▸')+'</span><span class="cp-t"><b>'+esc(a.name)+'</b>'+(a.goal?'<small class="muted">'+esc(a.goal)+'</small>':'')+'</span><span class="pill">'+fs.length+' athlète'+(fs.length>1?'s':'')+'</span></button>';
    if(op){
      r+=fs.length?'<ul class="ut-fol">'+fs.map(function(f){
        var k=a.progId+'|'+f.user_id,armed=UT.arm===k;
        return '<li class="mem"><div class="nm mem-id">'+avHtml(f.avatar,f.name)+'<b>'+esc(f.name||'Athlète')+'</b></div><div class="mem-act"><button type="button" class="btn-o" data-action="ath-profile" data-id="'+esc(f.user_id)+'" data-back="prog">Profil</button><button type="button" class="'+(armed?'btn':'btn-g')+'" data-action="'+(armed?'prog-rm':'prog-rm-arm')+'" data-id="'+esc(k)+'">'+(armed?'Confirmer le retrait':'Retirer de la programmation')+'</button></div></li>'
      }).join('')+'</ul>':'<p class="muted small ut-empty">Aucun athlète ne suit cette programmation.</p>'
    }
    return r+'</li>'
  }).join('')+'</ul>';
  return h+'</section></div>'
}
function viewUsers(){
  if(window.__role!=='coach')return viewUsersList();
  var t=UT.tab;
  var side='<aside class="panel ut-menu"><div class="panel-h"><h2>Athlètes</h2></div><div class="roster">'
    +[['ath','Mes athlètes'],['prog','Programmations publiques']].map(function(x){return '<button type="button" class="ath" data-action="ut-tab" data-id="'+x[0]+'" aria-pressed="'+(t===x[0])+'"><span><b>'+x[1]+'</b></span></button>'}).join('')+'</div></aside>';
  return '<div class="split ath-skin">'+side+(t==='prog'?viewUsersProg():viewUsersList())+'</div>'
}
function utAct(act,id,el){
  if(act==='ut-tab'){UT.tab=id;UT.arm=null;render(true);return true}
  if(act==='mem-pr'){var m=S.members.find(function(x){return x.id===id});if(m&&m.athleteId){UT.uid=id;sel.me=m.athleteId;location.hash='#prs'}return true}
  if(act==='ath-profile'){UT.uid=id;UT.back=(el&&el.dataset.back)||'ath';UT.tab=UT.back;location.hash='#athprofil';return true}
  if(act==='prog-open'){UT.open[id]=!UT.open[id];render(true);return true}
  if(act==='prog-rm-arm'){UT.arm=id;render(true);return true}
  if(act==='prog-rm'){var q=String(id).split('|');UT.arm=null;window.MFT_API.removeFollower(q[0],q[1]).then(function(){toast('Athlète retiré de la programmation.');folLoad()},function(){toast('Retrait impossible.')});return true}
  return false
}
function utBack(){return '<div><a class="link" href="#utilisateurs">← Retour aux athlètes</a></div>'}
function viewAthPR(){
  var m=S.members.find(function(x){return x.id===UT.uid}),a=m&&athlete(m.athleteId);
  if(!a)return '<div class="ath-shell">'+utBack()+'<section class="empty"><b>Athlète introuvable</b></section></div>';
  UT.tab='ath';sel.me=a.id;
  var o=RO,h;RO=true;try{h=viewRecords()}finally{RO=o}
  h=h.replace('Mes records','Records').replace('<div class="ath-shell">','<div class="ath-shell">'+utBack());
  return h
}
function viewAthProfile(){
  var u=UT.uid,P=UT.prof[u];
  if(!P){UT.prof[u]={loading:true};window.MFT_API.athleteProfile(u).then(function(r){UT.prof[u]=r||{missing:true};render(true)},function(){UT.prof[u]={missing:true};render(true)})}
  var h='<div class="ath-shell">'+heroHtml('Profil','',null,{noWho:true,noTheme:true})+'<div class="ath-grid solo"><div class="g-main"><div><a class="link" href="#utilisateurs">← Retour</a></div>';
  if(!P||P.loading)return h+'<p class="muted">Chargement…</p></div></div></div>';
  if(P.missing)return h+'<section class="empty"><b>Profil indisponible</b></section></div></div></div>';
  var med=function(x){return x&&window.MFT_media?window.MFT_media(x):''},ban=med(P.banner),av=med(P.avatar),ini=((P.name||'?').trim()[0]||'?').toUpperCase();
  h+='<article class="cp"><div class="cp-banner">'+(ban?'<img src="'+esc(ban)+'" alt="">':'')+'</div><div class="cp-head"><div class="cp-avatar">'+(av?'<img src="'+esc(av)+'" alt="">':'<span>'+esc(ini)+'</span>')+'</div><div class="cp-id"><h2>'+esc(P.name||'')+'</h2><div class="cp-sub">Athlète</div>'+window.MFT_pauseHtml(P.pause_status,P.pause_note,P.pause_until,false)+'</div></div><div class="cp-body">'
    +(P.bio?'<p class="cp-bio">'+esc(P.bio)+'</p>':'')+(P.goal?'<p class="note"><b>Objectif :</b> '+esc(P.goal)+'</p>':'')+'</div></article>';
  return h+'</div></div></div>'
}

var PUB={q:'',progs:null,t:0};
function pubResHtml(){
  if(!PUB.progs)return '<p class="muted">Chargement…</p>';
  if(!PUB.progs.length)return '<p class="muted">Aucune programmation publique ne correspond.</p>';
  var LVN={debutant:'Débutant',intermediaire:'Intermédiaire',confirme:'Confirmé',expert:'Expert'};
  return '<ul class="cp-list">'+PUB.progs.map(function(x){return '<li class="cp-pub"><span class="cp-t"><b>'+esc(x.title)+'</b><small class="muted">par '+esc(x.coach||'')+'</small>'+(x.description?'<small class="muted">'+esc(x.description)+'</small>':'')+'</span>'+(x.level?'<span class="pill">'+esc(LVN[x.level]||'')+'</span>':'')+(x.followers?'<span class="pill">'+x.followers+' abonné'+(x.followers>1?'s':'')+'</span>':'')+(x.coach_id===(window.__myProfile||{}).id?'<span class="pill ok">Ma programmation</span>':'<button type="button" class="'+(x.following?'btn-g':'btn-o')+'" data-action="pub-follow" data-id="'+esc(x.id)+'" data-on="'+(x.following?'0':'1')+'">'+(x.following?'Ne plus suivre':'Suivre')+'</button>')+'<div class="cp-full">'+window.MFT_sessionsHtml(x.sessions)+'</div></li>'}).join('')+'</ul>'
}
function pubLoad(){window.MFT_API.searchPrograms(PUB.q||'').then(function(l){PUB.progs=l},function(){PUB.progs=[]}).then(function(){var e=document.getElementById('pub-res');if(e)e.innerHTML=pubResHtml()})}
var PROG_LV={debutant:'Débutant',intermediaire:'Intermédiaire',confirme:'Confirmé',expert:'Expert'};
function progList(){return S.athletes.filter(function(x){return x.program}).sort(function(x,y){return (x.name||'').localeCompare(y.name||'','fr')})}
/* séances (jours distincts) de la semaine affichée (celle de dayISO) */
function progWeekLbl(aid){
  var ws=weekStart(dayISO),we=addDays(ws,6),days={};
  sessionsOf(aid).forEach(function(s){if(s.date&&s.date>=ws&&s.date<=we)days[s.date]=1});
  var n=Object.keys(days).length;
  if(ws===weekStart(today()))return n?n+' séance'+(n>1?'s':'')+' cette semaine':'Aucune séance cette semaine';
  var d=new Date(ws+'T12:00:00').toLocaleDateString(window.MFT_LOCALE||'fr-FR',{day:'numeric',month:'short'});
  return (n?n+' séance'+(n>1?'s':''):'Aucune séance')+' · sem. du '+d
}
function progRec(a){var c=window.__myCard;return c&&(c.programs||[]).find(function(z){return z.id===a.progId})}
var PROG_ARM=null;
function progAct(act,id,el){
  if(utAct(act,id,el))return true;
  if(act==='prog-arm'){PROG_ARM=PROG_ARM===id?null:id;render(true);return true}
  if(act==='pub-follow'){var on=(PUB.progs||[]).some(function(z){return z.id===id&&!z.following});window.MFT_API.followProgram(id,on).then(function(){toast(on?'Programmation suivie.':'Vous ne suivez plus cette programmation.');pubLoad();render(true)},function(){toast('Modification impossible.')});return true}
  if(act==='pick-prog'){sel.prog=id;sel.coach=id;if(draft&&draft.id)draft=null;render(true);return true}
  return false
}
function progForm(kind,f,val){
  var API=window.MFT_API;
  if(kind==='program-new'){
    var t=val('name');if(!t)return true;
    API.addProgram({title:t.slice(0,80),description:val('goal').slice(0,300),level:val('level')}).then(function(newId){
      return API.refreshCards().then(function(){return API.refreshCollections()}).then(function(){var x=progList().find(function(z){return z.progId===newId});if(x){sel.prog=x.id;sel.coach=x.id}f.reset();render(true);toast('Programmation créée.')})
    },function(){toast('Création impossible.')});
    return true
  }
  if(kind==='program-edit'){
    var id=f.dataset.id,t2=val('name');if(!t2)return true;
    API.updateProgram(id,{title:t2.slice(0,80),description:val('goal').slice(0,300),level:val('level')}).then(function(){return API.refreshCards()}).then(function(){return API.refreshCollections()}).then(function(){render(true);toast('Programmation enregistrée.')},function(){toast('Enregistrement impossible.')});
    return true
  }
  return false
}
function progLevelOpts(cur){return '<option value="">Tous niveaux</option>'+Object.keys(PROG_LV).map(function(k){return '<option value="'+k+'"'+(cur===k?' selected':'')+'>'+esc(PROG_LV[k])+'</option>'}).join('')}
function viewPubAth(){
  if(!PUB.progs)pubLoad();
  var h='<div class="ath-shell">'+heroHtml('Programmations publiques','Ouvertes à tous, sans être rattaché au coach')+'<div class="ath-grid solo"><div class="g-main">';
  h+='<section class="panel"><div class="panel-h"><h2>'+(PUB.q?'Résultats':'Programmations populaires')+'</h2></div><label class="cp-search">Rechercher<input type="search" id="pub-q" maxlength="80" autocomplete="off" placeholder="Nom, description, mots-clés" value="'+esc(PUB.q||'')+'"></label><div id="pub-res">'+pubResHtml()+'</div></section>';
  return h+'</div></div></div>'
}
function viewPublic(){
  if(window.__role!=='coach')return viewPubAth();
  if(!PUB.progs)pubLoad();
  if(!dayISO)dayISO=today();
  var list=progList(),a=athlete(sel.prog);
  if(!a||!a.program){a=list[0]||null;sel.prog=a?a.id:null}
  if(a)sel.coach=a.id;
  var roster='<aside class="panel"><div class="panel-h"><h2>Mes programmations publiques</h2><span class="muted small num">'+list.length+'</span></div><div class="roster">'
    +(list.length?list.map(function(x){var n=progWeekLbl(x.id);return '<button type="button" class="ath" data-action="pick-prog" data-id="'+esc(x.id)+'" aria-pressed="'+(a&&x.id===a.id)+'"><span class="avatar">'+esc(initials(x.name))+'</span><span><b>'+esc(x.name)+'</b><span class="muted small">'+esc(n)+'</span></span></button>'}).join(''):'<p class="muted small">Aucune programmation pour l\'instant.</p>')+'</div>'
    +'<form data-form="program-new"><span class="eyebrow">Ajouter une programmation</span><label>Nom<input name="name" required maxlength="80" autocomplete="off" placeholder="Préparation 10 km"></label><label>Objectif<input name="goal" maxlength="300" autocomplete="off" placeholder="Courir 10 km en moins de 50 min"></label><label>Niveau<select name="level">'+progLevelOpts('')+'</select></label><button class="btn-o" type="submit">Créer la programmation</button></form></aside>';
  var detail;
  if(!a){detail='<section class="empty"><b>Créez votre première programmation</b><span>Une fois créée, composez ses séances : elle sera ouverte à tous.</span></section>'}
  else{
    var sess=sessionsOf(a.id).filter(function(s){return s.date===dayISO}).sort(function(x,y){return (x.createdAt||0)-(y.createdAt||0)});
    var rec=progRec(a)||{};
    detail='<div class="ath-shell wide prog-view">'+heroHtml(esc(a.name),esc(a.goal||'Objectif à préciser'),weekBlock(a.id),{athlete:a,noWho:true,noTheme:true});
    detail+=sess.length?sess.map(coachCard).join(''):'<section class="empty"><b>Aucune séance ce jour</b><span>Utilisez le formulaire ci-dessous pour programmer le '+esc(fmtLong(dayISO))+'.</span></section>';
    detail+=composer(a)
      +'<section class="panel"><div class="panel-h"><h2>Informations de la programmation</h2>'+(rec.suspended?'<span class="pill warn">Suspendue</span>':'')+'</div>'+(rec.suspended?'<p class="small muted">Cette programmation a été suspendue par l\'administrateur : elle n\'est plus visible des athlètes. Contactez l\'administrateur pour la réactiver.</p>':'')+'<form data-form="program-edit" data-id="'+esc(a.progId||'')+'" class="au-form"><label>Nom<input name="name" required maxlength="80" value="'+esc(a.name)+'"></label><label>Objectif<input name="goal" maxlength="300" value="'+esc(a.goal||'')+'"></label><label>Niveau<select name="level">'+progLevelOpts(rec.level||'')+'</select></label><button class="btn-o" type="submit">Enregistrer</button></form></section>'
      +'<p class="del-row"><button type="button" class="btn-g'+(PROG_ARM===a.progId?' armed':'')+'" data-action="'+(PROG_ARM===a.progId?'prog-del':'prog-arm')+'" data-id="'+esc(a.progId||'')+'">'+(PROG_ARM===a.progId?'Confirmer : supprimer la programmation et ses séances':'Supprimer cette programmation')+'</button></p></div>'
  }
  var all='<section class="panel"><div class="panel-h"><h2>Programmations de tous les coachs</h2></div><p class="small muted">Ouvertes à tous, sans être rattaché au coach qui les a créées.</p><label class="cp-search">Rechercher<input type="search" id="pub-q" maxlength="60" autocomplete="off" placeholder="Titre, description ou coach" value="'+esc(PUB.q||'')+'"></label><div id="pub-res">'+pubResHtml()+'</div></section>';
  return '<div class="split ath-skin">'+roster+'<div class="col">'+detail+all+'</div></div>'
}
if(!window.__pubBound){window.__pubBound=true;
  document.addEventListener('input',function(e){var t=e.target;if(!t||t.id!=='pub-q')return;PUB.q=t.value;clearTimeout(PUB.t);PUB.t=setTimeout(pubLoad,250)})
}

function pubRes2(){return ''}

/* ---------- Admin › Programmations ---------- */
var AP={loaded:false,loading:false,list:[],edit:null,open:{},busy:'',msg:''};
function loadAP(){
  if(AP.loading)return;AP.loading=true;
  window.MFT_API.adminPrograms().then(function(l){AP.list=l;AP.loaded=true;AP.loading=false;AP.msg='';render(true)},function(){AP.loading=false;AP.loaded=true;AP.msg='Chargement des programmations impossible.';render(true)})
}
function apBtn(key,act,id,label){var on=armed===key;return '<button type="button" class="link del'+(on?' armed':'')+'" data-action="'+act+'" data-id="'+esc(id)+'"'+(AP.busy?' disabled':'')+'>'+(on?'Confirmer ?':label)+'</button>'}
function apHay(p){return auNorm([p.suspended?'suspendue':'',p.title,p.description,PROG_LV[p.level]||'',p.coach,p.coach_email,(p.followers||[]).map(function(f){return (f.name||'')+' '+(f.email||'')}).join(' ')].join(' '))}
function apRow(p){
  var fl=p.followers||[],nf=fl.length;
  if(AP.edit===p.id){
    return '<li class="acct"><form data-form="ap-edit" class="au-form"><input type="hidden" name="id" value="'+esc(p.id)+'">'
      +'<label>Nom<input name="name" required maxlength="80" value="'+esc(p.title||'')+'"></label>'
      +'<label>Objectif<input name="goal" maxlength="300" value="'+esc(p.description||'')+'"></label>'
      +'<label>Niveau<select name="level">'+progLevelOpts(p.level||'')+'</select></label>'
      +'<div class="au-act"><button class="btn" type="submit"'+(AP.busy?' disabled':'')+'>Enregistrer</button><button type="button" class="link" data-action="ap-cancel">Annuler</button></div></form></li>'
  }
  var h='<li class="acct"><div class="au-main"><div class="au-id"><b>'+esc(p.title||'Sans nom')+'</b> <span class="pill">'+esc(PROG_LV[p.level]||'Tous niveaux')+'</span>'+(p.suspended?' <span class="pill warn">Suspendue</span>':'')+'</div>'
    +(p.description?'<div class="small muted">'+esc(p.description)+'</div>':'')
    +'<div class="small muted">Coach : <b>'+esc(p.coach||'—')+'</b>'+(p.coach_email?' · '+esc(p.coach_email):'')+(p.coach_suspended?' <span class="pill warn">Coach suspendu</span>':'')+'</div>'
    +'<div class="small muted"><span>'+(Array.isArray(p.dates)?window.MFT_perWeekLbl(window.MFT_perWeek(p.dates.map(function(d){return {date:d}}))):(p.nsessions||0)+' séance(s)')+'</span> · <span>'+nf+' athlète(s) rattaché(s)</span></div></div>'
    +'<div class="au-act">'
    +(p.coach_id?'<button type="button" class="link" data-action="coach-open" data-id="'+esc(p.coach_id)+'"'+(AP.busy?' disabled':'')+'>Voir le coach</button>':'')
    +'<button type="button" class="link" data-action="ap-open" data-id="'+esc(p.id)+'" aria-expanded="'+(AP.open[p.id]?'true':'false')+'">'+(AP.open[p.id]?'Masquer les athlètes':'Voir les athlètes')+'</button>'
    +'<button type="button" class="link" data-action="ap-edit" data-id="'+esc(p.id)+'"'+(AP.busy?' disabled':'')+'>Modifier</button>'
    +(p.suspended?'<button type="button" class="link" data-action="ap-unsusp" data-id="'+esc(p.id)+'"'+(AP.busy?' disabled':'')+'>Réactiver</button>':apBtn('ap-susp:'+p.id,'ap-susp',p.id,'Suspendre'))
    +apBtn('ap-del:'+p.id,'ap-del',p.id,'Supprimer')+'</div>';
  if(AP.open[p.id]){
    h+='<div class="ap-fol">'+(nf?'<ul class="ap-list">'+fl.map(function(f){return '<li><div class="ap-who"><b>'+esc(f.name||f.email||'Sans nom')+'</b>'+(f.email?'<span class="small muted">'+esc(f.email)+'</span>':'')+'</div><button type="button" class="link" data-action="ath-open" data-id="'+esc(f.id)+'">Profil</button></li>'}).join('')+'</ul>':'<p class="small muted">Aucun athlète rattaché à cette programmation.</p>')+'</div>'
  }
  return h+'</li>'
}
function apPage(){
  var st=AU.s.progs,toks=auNorm(st.q).split(/\s+/).filter(Boolean),all=AP.list;
  var list=toks.length?all.filter(function(p){var h=apHay(p);return toks.every(function(t){return h.indexOf(t)>=0})}):all;
  var pages=Math.max(1,Math.ceil(list.length/AUP));st.p=Math.min(Math.max(1,st.p),pages);
  var a=(st.p-1)*AUP,part=list.slice(a,a+AUP);
  var h=part.length?'<ul class="acct-list">'+part.map(apRow).join('')+'</ul>':'<p class="muted">'+(toks.length?'Aucun résultat.':'Aucune programmation pour le moment.')+'</p>';
  if(list.length>AUP)h+='<nav class="au-pager" aria-label="Pages"><button type="button" class="btn-o" data-action="au-page" data-id="progs:'+(st.p-1)+'"'+(st.p<=1?' disabled':'')+'>‹ Précédent</button>'
    +'<span class="small muted num">Page '+st.p+' / '+pages+' · '+(a+1)+'–'+(a+part.length)+' sur '+list.length+'</span>'
    +'<button type="button" class="btn-o" data-action="au-page" data-id="progs:'+(st.p+1)+'"'+(st.p>=pages?' disabled':'')+'>Suivant ›</button></nav>';
  return {html:h,count:toks.length?list.length+' / '+all.length:String(all.length)}
}
function viewAdminProgs(){
  var h='<section class="panel"><div class="panel-h"><h2>Programmations</h2><span class="muted small num" id="au-count-progs">'+(AP.loaded?apPage().count:'')+'</span></div>'
    +'<p class="small muted">Toutes les programmations créées par les coachs. Vous pouvez les modifier, voir leur coach et leurs athlètes rattachés, les suspendre (elles disparaissent pour les athlètes, rien n\'est supprimé) ou les supprimer définitivement (séances et abonnements effacés).</p>'
    +(AP.msg?'<p class="err" role="alert">'+esc(AP.msg)+'</p>':'');
  if(!AP.loaded)return h+'<p class="muted">Chargement…</p></section>';
  h+=auSearchBar('progs')+'<div id="au-wrap-progs">'+apPage().html+'</div>';
  return h+'<div><button type="button" class="link" data-action="ap-refresh">Actualiser</button></div></section>'
}
function apCall(fn,okMsg){
  AP.busy='1';render(true);
  fn().then(function(){AP.busy='';AP.edit=null;AP.loaded=false;toast(okMsg);loadAP()},function(e){AP.busy='';render(true);toast((e&&e.message)||'Action impossible.')})
}
function apAct(act,id){
  var API=window.MFT_API;
  if(act==='ap-refresh'){AP.loaded=false;render(true);return true}
  if(act==='ap-edit'){AP.edit=id;render(true);return true}
  if(act==='ap-cancel'){AP.edit=null;render(true);return true}
  if(act==='ap-open'){AP.open[id]=!AP.open[id];render(true);return true}
  if(act==='ap-susp'){confirmDel('ap-susp:'+id,function(){apCall(function(){return API.adminProgramSuspend(id,true)},'Programmation suspendue.')});return true}
  if(act==='ap-unsusp'){apCall(function(){return API.adminProgramSuspend(id,false)},'Programmation réactivée.');return true}
  if(act==='ap-del'){confirmDel('ap-del:'+id,function(){apCall(function(){return API.adminDelProgram(id)},'Programmation supprimée.')});return true}
  return false
}
function apSave(fd){
  var t=String(fd.get('name')||'').trim();if(!t){toast('Le nom est obligatoire.');return}
  var id=String(fd.get('id')||'');
  apCall(function(){return window.MFT_API.adminUpdateProgram(id,{title:t.slice(0,80),description:String(fd.get('goal')||'').trim().slice(0,300),level:String(fd.get('level')||'')})},'Programmation enregistrée.')
}

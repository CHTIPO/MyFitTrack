function viewMyCoach(){return coachEditor(false)}
function viewAdminCoachEdit(){return coachEditor(true)}
function coachEditor(adm){
  var p=adm?(window.__editProfile||{}):(window.__myProfile||{}),card=adm?window.__editCard:window.__myCard;
  var h=adm?'<div class="col"><div><button type="button" class="link" data-action="coach-back">← Retour aux coachs</button></div>':adminHead('Mon profil coach','Votre profil public : il s\'affiche sur votre lien d\'inscription et chez vos athlètes.');
  if(adm&&!card)return h+'<p class="muted">Chargement du profil…</p></div>';
  h+=card?window.MFT_coachCard(card,{editPrograms:true,delReviews:adm}):'';
  h+='<section class="panel"><div class="panel-h"><h2>Photo et bannière</h2></div><div class="row">'
    +'<label>Photo de profil<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="avatar"></label>'
    +'<label>Bannière<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="banner"></label></div>'
    +'<div class="au-act">'+(p.avatar_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="avatar">Retirer la photo</button>':'')+(p.banner_url?'<button type="button" class="btn-g" data-action="img-clear" data-id="banner">Retirer la bannière</button>':'')+'</div>'
    +'<p class="small muted">JPEG, PNG ou WebP. L\'image est recadrée et réduite automatiquement.</p></section>';
  h+='<section class="panel"><div class="panel-h"><h2>Informations</h2></div><form data-form="my-coach" class="au-form"><div class="row"><label>Prénom<input name="first" required maxlength="60" value="'+esc(p.first_name||'')+'"></label><label>Nom<input name="last" required maxlength="60" value="'+esc(p.last_name||'')+'"></label></div>'
    +'<div class="row"><label>Programme proposé (titre du profil)<input name="programme" required maxlength="80" value="'+esc(p.programme||'')+'" placeholder="Course à pied, musculation, CrossFit…"></label><label>Niveau du coach<select name="level" required>'+lvlOpts(p.level)+'</select></label></div>'
    +'<label>Présentation<textarea name="bio" rows="3" maxlength="500" placeholder="Parcours, méthode, objectifs…">'+esc(p.bio||'')+'</textarea></label>'
    +(adm?'<div class="row"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" value="'+esc(p.email||'')+'"></label><label>Téléphone<input type="tel" name="phone" maxlength="30" value="'+esc(p.phone||'')+'"></label></div>':'<label>Téléphone (non affiché)<input type="tel" name="phone" maxlength="30" value="'+esc(p.phone||'')+'"></label>')
    +'<div class="panel-h"><h2>Boutons vers vos pages</h2></div><p class="small muted">Laissez vide pour ne pas afficher le bouton. Les liens commencent par https://.</p>'
    +'<label>Instagram<input type="url" name="instagram" maxlength="200" value="'+esc(p.instagram||'')+'" placeholder="https://www.instagram.com/votre-compte"></label>'
    +'<label>Facebook<input type="url" name="facebook" maxlength="200" value="'+esc(p.facebook||'')+'" placeholder="https://www.facebook.com/votre-page"></label>'
    +'<label>LinkedIn<input type="url" name="linkedin" maxlength="200" value="'+esc(p.linkedin||'')+'" placeholder="https://www.linkedin.com/in/votre-profil"></label>'
    +'<label>Lien personnalisé<input type="url" name="website" maxlength="300" value="'+esc(p.website||'')+'" placeholder="https://votre-site.fr"></label>'
    +'<button class="btn" type="submit">Enregistrer</button></form></section>';
  return h+'</div>'
}
function myCoachSave(fd){
  var g=function(k){return String(fd.get(k)||'').trim()};
  var f={first_name:g('first'),last_name:g('last'),programme:g('programme'),level:g('level'),bio:g('bio').slice(0,500),phone:g('phone')};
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
    window.MFT_API.call('update',{id:window.__editCoach,first:f.first_name,last:f.last_name,email:email,phone:f.phone,programme:f.programme,level:f.level})
      .then(function(){return window.MFT_API.saveMyProfile(extra)}).then(function(){return window.MFT_API.refreshCards()}).then(function(){AU.loaded=false;toast('Profil du coach enregistré.');render(true)},function(e){toast((e&&e.message)||'Enregistrement impossible.')});
    return
  }
  window.MFT_API.saveMyProfile(f).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Profil enregistré.');render(true)},function(){toast('Enregistrement impossible.')})
}
var PD={id:null,title:'',level:'',description:'',sessions:[]};
function pdReset(){PD={id:null,title:'',level:'',description:'',sessions:[]}}
function progBuilderHtml(){
  var h='<section class="panel" id="pd-panel"><div class="panel-h"><h2>'+(PD.id?'Modifier la programmation':'Nouvelle programmation')+'</h2>'+(PD.id?'<button type="button" class="btn-g" data-action="pd-cancel">Annuler</button>':'')+'</div>'
    +'<form data-form="prog-add" class="au-form"><div class="row"><label>Titre<input data-pd="title" required maxlength="80" value="'+esc(PD.title)+'" placeholder="Préparation 10 km, Force 5x5…"></label><label>Niveau<select data-pd="level"><option value="">Tous niveaux</option>'
    +Object.keys(LVL).map(function(k){return '<option value="'+k+'"'+(PD.level===k?' selected':'')+'>'+esc(LVL[k])+'</option>'}).join('')+'</select></label></div>'
    +'<label>Description<input data-pd="description" maxlength="300" value="'+esc(PD.description)+'" placeholder="Durée, fréquence, matériel…"></label>'
    +'<h3 class="cp-h3">Séances de la programmation</h3><p class="small muted">Composez-les comme une séance athlète : un titre, puis des blocs avec un exercice par ligne.</p>';
  PD.sessions.forEach(function(x,i){
    h+='<div class="pd-sess"><div class="panel-h"><b>Séance '+(i+1)+'</b><button type="button" class="btn-g" data-action="pd-sdel" data-id="'+i+'">Supprimer la séance</button></div>'
      +'<label>Titre de la séance<input data-pd="s.'+i+'.title" maxlength="80" value="'+esc(x.title)+'" placeholder="Jambes lourdes"></label>';
    x.blocks.forEach(function(b,j){
      h+='<div class="pd-blk"><label>Nom du bloc<input data-pd="s.'+i+'.b.'+j+'.name" maxlength="60" value="'+esc(b.name)+'" placeholder="Échauffement, Force, WOD…"></label>'
        +'<label>Exercices (un par ligne)<textarea rows="3" data-pd="s.'+i+'.b.'+j+'.ex" maxlength="1500">'+esc(b.ex)+'</textarea></label>'
        +(x.blocks.length>1?'<button type="button" class="btn-g" data-action="pd-bdel" data-id="'+i+'.'+j+'">Supprimer le bloc</button>':'')+'</div>'
    });
    h+='<button type="button" class="btn-o" data-action="pd-badd" data-id="'+i+'">+ Ajouter un bloc</button></div>'
  });
  h+='<div class="au-act"><button type="button" class="btn-o" data-action="pd-sadd">+ Ajouter une séance</button></div>'
    +'<button class="btn" type="submit">'+(PD.id?'Enregistrer la programmation':'Ajouter la programmation')+'</button></form></section>';
  return h
}
function pdSet(path,v){
  var p=path.split('.');
  if(p[0]==='title'||p[0]==='level'||p[0]==='description'){PD[p[0]]=v;return}
  var x=PD.sessions[+p[1]];if(!x)return;
  if(p[2]==='title'){x.title=v;return}
  var b=x.blocks[+p[3]];if(b)b[p[4]]=v
}
function pdAct(act,id){
  if(act==='pd-sadd'){if(PD.sessions.length>=30){toast('30 séances maximum.');return true}PD.sessions.push({title:'',blocks:[{name:'',ex:''}]});render(true);return true}
  if(act==='pd-sdel'){PD.sessions.splice(+id,1);render(true);return true}
  if(act==='pd-badd'){var x=PD.sessions[+id];if(x){if(x.blocks.length>=8){toast('8 blocs maximum.');return true}x.blocks.push({name:'',ex:''})}render(true);return true}
  if(act==='pd-bdel'){var q=String(id).split('.'),y=PD.sessions[+q[0]];if(y){y.blocks.splice(+q[1],1);if(!y.blocks.length)y.blocks.push({name:'',ex:''})}render(true);return true}
  if(act==='pd-cancel'||act==='pd-new'){pdReset();render(true);return true}
  if(act==='prog-edit'){return true}
  if(act==='prog-edit-old'){
    var card=window.__editCoach?window.__editCard:window.__myCard,pr=card&&(card.programs||[]).find(function(z){return z.id===id});
    if(pr){PD={id:pr.id,title:pr.title||'',level:pr.level||'',description:pr.description||'',sessions:(pr.sessions||[]).map(function(z){return {title:z.title||'',blocks:(z.blocks&&z.blocks.length?z.blocks:[{}]).map(function(b){return {name:b.name||'',ex:(b.exercises||[]).join('\n')}})}})};render(true);setTimeout(function(){var e=document.getElementById('pd-panel');if(e&&e.scrollIntoView)e.scrollIntoView({behavior:'smooth',block:'start'})},50)}
    return true
  }
  return false
}
function progAdd(){
  var t=String(PD.title||'').trim();if(!t){toast('Indiquez un titre.');return}
  var ss=PD.sessions.map(function(x){return {title:String(x.title||'').trim().slice(0,80),blocks:x.blocks.map(function(b){return {name:String(b.name||'').trim().slice(0,60),exercises:String(b.ex||'').split('\n').map(function(l){return l.trim().slice(0,200)}).filter(Boolean).slice(0,40),note:''}}).filter(function(b){return b.name||b.exercises.length})}}).filter(function(x){return x.title||x.blocks.length});
  if(ss.some(function(x){return !x.blocks.some(function(b){return b.exercises.length})})){toast('Chaque séance doit contenir au moins un exercice.');return}
  var p={title:t.slice(0,80),description:String(PD.description||'').trim().slice(0,300),level:String(PD.level||''),sessions:ss},id=PD.id;
  (id?window.MFT_API.updateProgram(id,p):window.MFT_API.addProgram(p)).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast(id?'Programmation enregistrée.':'Programmation ajoutée.');if(id)pdLoad(id);else pdReset();render(true)},function(){toast('Enregistrement impossible.')})
}
function reviewSave(fd){
  var c=window.__coachCard;if(!c)return;
  var r=parseInt(fd.get('rating'),10);if(!(r>=1&&r<=5)){toast('Choisissez une note.');return}
  window.MFT_API.saveReview(c.id,r,String(fd.get('comment')||'').trim().slice(0,500)).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Avis enregistré.');render(true)},function(){toast('Avis impossible pour le moment.')})
}
function coachCardHtml(){
  var c=window.__coachCard;if(!c)return '';
  var form='';
  if(window.__role==='coache'||window.__role==='observateur'){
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
  if(a)h+='<div class="stats"><div><b class="num">'+doneList(a.id).length+'</b><span>séances faites</span></div><div><b class="num">'+upcoming(a.id).length+'</b><span>à venir</span></div><div><b class="num">'+groups(a.id).length+'</b><span>records suivis</span></div></div>';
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
    +'<label>Téléphone (non affiché)<input type="tel" name="phone" maxlength="30" value="'+esc(p.phone||'')+'"></label>'
    +'<button class="btn" type="submit">Enregistrer</button></form></section>'
}
function athSave(fd){
  var g=function(k){return String(fd.get(k)||'').trim()};
  var f={first_name:g('first'),last_name:g('last'),bio:g('bio').slice(0,500),phone:g('phone')};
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
  h+='<h3 class="cp-h3">Programmations publiques</h3><p class="small muted">Suivez une programmation sans être rattaché à son coach.</p>';
  var pg=window.__myProgram;
  if(pg)h+='<div class="coach-chip cp-cur" style="margin:0"><b>'+esc(pg.title)+' <span class="muted small">par '+esc(pg.coach||'')+'</span></b><button type="button" class="btn-g" data-action="cpick-prog" data-id=""'+(CP.busy?' disabled':'')+'>Ne plus suivre</button></div>';
  h+='<label class="cp-search">Rechercher<input type="search" id="cp-q" maxlength="60" autocomplete="off" placeholder="Titre, description ou coach" value="'+esc(CP.q||'')+'"></label><div id="cp-res">'+progResHtml()+'</div>';
  return h+'</div></div>'
}
function cpickAct(act,id){
  if(act==='cpick-open'){CP.open=true;render(true);CP.q='';progLoad();if(!CP.coaches)window.MFT_API.listCoaches().then(function(l){CP.coaches=l;render(true)},function(){CP.coaches=[];render(true)});return true}
  if(act==='cpick-close'){CP.open=false;render(true);return true}
  if(act==='cpick-coach'||act==='cpick-prog'){
    if(CP.busy)return true;CP.busy=true;
    var f=act==='cpick-coach'?window.MFT_API.chooseCoach:window.MFT_API.setProgram;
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

var PUB={q:'',progs:null,t:0};
function pubResHtml(){
  if(!PUB.progs)return '<p class="muted">Chargement…</p>';
  if(!PUB.progs.length)return '<p class="muted">Aucune programmation publique ne correspond.</p>';
  var LVN={debutant:'Débutant',intermediaire:'Intermédiaire',confirme:'Confirmé',expert:'Expert'};
  return '<ul class="cp-list">'+PUB.progs.map(function(x){return '<li class="cp-pub"><span class="cp-t"><b>'+esc(x.title)+'</b><small class="muted">par '+esc(x.coach||'')+'</small>'+(x.description?'<small class="muted">'+esc(x.description)+'</small>':'')+'</span>'+(x.level?'<span class="pill">'+esc(LVN[x.level]||'')+'</span>':'')+(x.coach_id===(window.__myProfile||{}).id?'<span class="pill ok">Ma programmation</span>':'')+'<div class="cp-full">'+window.MFT_sessionsHtml(x.sessions)+'</div></li>'}).join('')+'</ul>'
}
function pubLoad(){window.MFT_API.searchPrograms(PUB.q||'').then(function(l){PUB.progs=l},function(){PUB.progs=[]}).then(function(){var e=document.getElementById('pub-res');if(e)e.innerHTML=pubResHtml()})}
function myPrograms(){var c=window.__myCard;return (c&&c.programs)||[]}
function pdLoad(id){
  var pr=myPrograms().find(function(z){return z.id===id});
  if(!pr){pdReset();return}
  PD={id:pr.id,title:pr.title||'',level:pr.level||'',description:pr.description||'',sessions:(pr.sessions||[]).map(function(z){return {title:z.title||'',blocks:(z.blocks&&z.blocks.length?z.blocks:[{}]).map(function(b){return {name:b.name||'',ex:(b.exercises||[]).join('\n')}})}})}
}
function viewPublic(){
  if(!PUB.progs)pubLoad();
  var mine=myPrograms();
  if(PD.id&&!mine.some(function(z){return z.id===PD.id}))pdReset();
  var side='<aside class="panel"><div class="panel-h"><h2>Mes programmations</h2><span class="muted small num">'+mine.length+'</span></div>'
    +'<label>Programmation<select id="pg-pick"><option value="">Nouvelle programmation</option>'+mine.map(function(z){return '<option value="'+esc(z.id)+'"'+(z.id===PD.id?' selected':'')+'>'+esc(z.title)+'</option>'}).join('')+'</select></label>'
    +'<button type="button" class="btn-o" data-action="pd-new">+ Créer une nouvelle programmation</button></aside>';
  var main='<div class="col">'+progBuilderHtml()
    +(PD.id?'<p class="del-row"><button type="button" class="btn-g" data-action="prog-del" data-id="'+esc(PD.id)+'">Supprimer cette programmation</button></p>':'')
    +'<section class="panel"><div class="panel-h"><h2>Programmations de tous les coachs</h2></div><p class="small muted">Ouvertes à tous, sans être rattaché au coach qui les a créées.</p>'
    +'<label class="cp-search">Rechercher<input type="search" id="pub-q" maxlength="60" autocomplete="off" placeholder="Titre, description ou coach" value="'+esc(PUB.q||'')+'"></label><div id="pub-res">'+pubResHtml()+'</div></section></div>';
  return '<div class="col"><div class="hd"><div><span class="eyebrow">Espace coach</span><h1>Programmations publiques</h1><p class="muted">Composez vos programmations : elles sont ouvertes à tous.</p></div></div><div class="split ath-skin">'+side+main+'</div></div>'
}
if(!window.__pubBound){window.__pubBound=true;
  document.addEventListener('input',function(e){var t=e.target;if(!t||t.id!=='pub-q')return;PUB.q=t.value;clearTimeout(PUB.t);PUB.t=setTimeout(pubLoad,250)})
}

if(!window.__pdBound){window.__pdBound=true;
  var h=function(e){var t=e.target;if(!t||!t.getAttribute)return;if(t.id==='pg-pick'&&e.type==='change'){pdLoad(t.value);render(true);return}var k=t.getAttribute('data-pd');if(k)pdSet(k,t.value)};
  document.addEventListener('input',h);document.addEventListener('change',h)
}
function pubRes2(){return ''}

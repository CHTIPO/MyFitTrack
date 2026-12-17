if(!window.MFT_LANG){try{window.MFT_LANG=localStorage.getItem('mft-lang')==='en'?'en':'fr'}catch(e){window.MFT_LANG='fr'}window.MFT_LOCALE=window.MFT_LANG==='en'?'en-US':'fr-FR'}
/* MyFitTrack : couche client GitHub Pages + Supabase.
   Remplace les capacités Claude (db, user) par Supabase (authentification + base Postgres protégée par RLS). */
(function(){
'use strict';
var CFG=window.MFT_CONFIG;
/* « Se souvenir de moi » : session conservée sur l'appareil (localStorage) ou limitée à l'onglet (sessionStorage). Le mot de passe n'est JAMAIS stocké par l'app. */
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function remembered(){return lsGet('mft-remember')!=='0'}
var AUTHSTORE={
  getItem:function(k){try{return sessionStorage.getItem(k)||localStorage.getItem(k)}catch(e){return null}},
  setItem:function(k,v){try{if(remembered()){localStorage.setItem(k,v);sessionStorage.removeItem(k)}else{sessionStorage.setItem(k,v);localStorage.removeItem(k)}}catch(e){}},
  removeItem:function(k){try{sessionStorage.removeItem(k)}catch(e){}try{localStorage.removeItem(k)}catch(e){}}
};
if(!window.MFT_DEMO&&!(window.supabase&&window.supabase.createClient)){
  /* bibliothèque Supabase non chargée (hors ligne, réseau filtré…) : message clair au lieu d'une page vide */
  var en=window.MFT_LANG==='en';
  var errBox=document.createElement('div');errBox.setAttribute('role','alert');
  errBox.style.cssText='margin:24px auto;max-width:420px;padding:20px;border:1px solid #929292;border-radius:14px;font:16px/1.5 system-ui,sans-serif;text-align:center';
  var h=document.createElement('b');h.textContent=en?'Unable to load the app':'Impossible de charger l\u2019application';
  var m=document.createElement('p');m.textContent=en?'A required component could not be loaded. Check your connection, then reload the page.':'Un composant n\u2019a pas pu être chargé. Vérifiez votre connexion, puis rechargez la page.';
  var bt=document.createElement('button');bt.type='button';bt.textContent=en?'Reload':'Recharger';bt.style.cssText='min-height:44px;padding:0 20px;font:inherit;cursor:pointer';bt.onclick=function(){location.reload()};
  errBox.appendChild(h);errBox.appendChild(m);errBox.appendChild(bt);document.body.appendChild(errBox);
  return;
}
var sb=window.MFT_DEMO?window.MFT_demoClient(window.MFT_DEMO):window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:AUTHSTORE}});
function tid(){return window.__editCoach&&ME&&ME.role==='admin'?window.__editCoach:ME.id}
function setProf(d){if(window.__editCoach&&ME.role==='admin')window.__editProfile=d;else window.__myProfile=d}
var ME=null,recovery=false,ADMIN=!!window.MFT_ADMIN;
function fail(e){var x=new Error((e&&e.message)||'Erreur');x.code='error';throw x}
function ok(r){if(r.error)fail(r.error);return r.data}
/* ----- base de données ----- */
var pulls={};
function refresh(c){(pulls[c]||[]).forEach(function(f){f()})}
function snap(docs){return {metadata:{fromCache:false},docs:docs.map(function(d){var o=Object.assign({},d),id=o.id;delete o.id;return {id:id,data:function(){return o}}})}}
var DOC=['athletes','sessions','records'];
function fromRow(r){return Object.assign({},r.data,{id:r.id})}
function load(c){
  if(DOC.indexOf(c)>=0)return sb.from(c).select('id,data').then(function(r){return ok(r).map(fromRow)});
  if(ME.role==='admin'&&(c==='members'||c==='requests'))return Promise.resolve([]);
  if(c==='members'){var qm=sb.from('profiles').select('id,role,athlete_id,created_at,pause_status,pause_note,pause_until').eq('role','coache');if(ME.role==='coach')qm=qm.eq('coach_id',ME.id);return qm.then(function(r){return ok(r).map(function(p){return {id:p.id,role:p.role,athleteId:p.athlete_id,addedAt:Date.parse(p.created_at)||0,pause:p.pause_status||'',pauseNote:p.pause_note||'',pauseUntil:p.pause_until||''}})})}
  if(c==='requests')return Promise.resolve([]);
  return Promise.resolve([]);
}
function write(c,id,v){
  if(DOC.indexOf(c)>=0){
    var data=Object.assign({},v);delete data.id;
    var row={data:data,updated_at:new Date().toISOString()};
    if(c!=='athletes')row.athlete_id=data.athleteId;
    return sb.from(c).update(row).eq('id',id).select('id').then(function(r){
      if(ok(r).length)return;
      row.id=id;if(c==='athletes')row.coach_id=ME.id;return sb.from(c).insert(row).then(ok)
    })
  }
  if(c==='members')return sb.from('profiles').update({role:'coache',athlete_id:v.athleteId||null}).eq('id',id).select('id').then(function(r){if(!ok(r).length)fail({message:'Refusé'})});
  return Promise.resolve();
}
function remove(c,id){
  if(DOC.indexOf(c)>=0)return sb.from(c).delete().eq('id',id).then(ok);
  if(c==='members')return sb.rpc('detach_athlete',{pid:id}).then(function(r){if(r.error)fail(r.error);['members','requests','athletes','sessions','records'].forEach(refresh)});
  if(c==='requests')return sb.from('profiles').update({role:'refused'}).eq('id',id).eq('role','pending').then(ok);
  return Promise.resolve();
}
var DB={collection:function(c){return {
  onSnapshot:function(okcb,err){
    var last=null,stopped=false;
    function pull(){load(c).then(function(docs){if(stopped)return;var s=JSON.stringify(docs);if(s===last)return;last=s;okcb(snap(docs))},function(e){if(!stopped&&err)err(e)})}
    (pulls[c]=pulls[c]||[]).push(pull);pull();var t=setInterval(pull,8000);
    return function(){stopped=true;clearInterval(t)}
  },
  doc:function(id){return {
    get:function(){return load(c).then(function(docs){var d=docs.find(function(x){return x.id===id});return {exists:!!d,data:function(){var o=Object.assign({},d);delete o.id;return o}}})},
    set:function(v){return write(c,id,v).then(function(){refresh(c)})},
    delete:function(){return remove(c,id).then(function(){refresh(c)})}
  }}
}}};
var USER={
  me:function(){return Promise.resolve({id:ME.id,name:ME.name,canEdit:ME.role==='admin'||ME.role==='coach'})},
  id:function(){return Promise.resolve(ME.id)},
  isOwner:function(){return Promise.resolve(ME.role==='admin'||ME.role==='coach')},
  canEdit:function(){return Promise.resolve(ME.role==='admin'||ME.role==='coach')},
  profiles:function(ids){
    if(!ids||!ids.length)return Promise.resolve({});
    return sb.from('profiles').select('id,first_name,last_name,email,avatar_url').in('id',ids).then(function(r){var o={};(r.data||[]).forEach(function(p){o[p.id]={name:((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email||'',avatar:p.avatar_url||''}});return o},function(){return {}})
  },
  search:function(q){
    if(ME.role!=='admin')return Promise.resolve([]);
    var s=String(q||'').replace(/[%,()*\\]/g,' ').trim(),qb=sb.from('profiles').select('id,first_name,last_name,email').in('role',['pending','refused','coache']).limit(20);
    if(s)qb=qb.or('first_name.ilike.%'+s+'%,last_name.ilike.%'+s+'%,email.ilike.%'+s+'%');
    return qb.then(function(r){return (r.data||[]).map(function(p){return {id:p.id,name:((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email}})},function(){return []})
  }
};

/* ----- administration des comptes (lecture directe protégée par RLS ; actions sensibles via la fonction serveur admin-users) ----- */
window.MFT_API={
  adoptAthlete:function(pid){return sb.rpc('adopt_athlete',{pid:pid}).then(function(r){if(r.error)fail(r.error);return r.data||null})},
  refreshCards:function(){
    var jobs=[sb.rpc('my_programs').then(function(r){window.__myPrograms=(r&&r.data)||[]},function(){window.__myPrograms=[]}),sb.rpc('my_program').then(function(r){window.__myProgram=(r&&r.data)||null},function(){window.__myProgram=null}),sb.rpc('get_my_coach').then(function(r){window.__coachCard=(r&&r.data)||null;if(!window.__coachCard){window.__myReview=null;return}
        return sb.from('coach_reviews').select('rating,comment').eq('coach_id',window.__coachCard.id).eq('author_id',ME.id).maybeSingle().then(function(q){window.__myReview=q.data||null},function(){})},function(){})];
    if(ME.role==='coach'||window.__role==='coach')jobs.push(sb.rpc('public_coach',{cid:ME.id}).then(function(r){window.__myCard=(r&&r.data)||null},function(){}),sb.from('profiles').select('*').eq('id',ME.id).maybeSingle().then(function(r){if(r.data)window.__myProfile=r.data},function(){}));
    if(window.__editCoach&&ME.role==='admin')jobs.push(sb.rpc('public_coach',{cid:window.__editCoach}).then(function(r){window.__editCard=(r&&r.data)||null},function(){}),sb.from('profiles').select('*').eq('id',window.__editCoach).maybeSingle().then(function(r){window.__editProfile=r.data||{}},function(){}));
    return Promise.all(jobs)
  },
  searchPrograms:function(q){return sb.rpc('search_programs',{q:q||''}).then(function(r){if(r.error)fail(r.error);return r.data||[]})},
  listCoaches:function(){return sb.rpc('list_coaches').then(function(r){if(r.error)fail(r.error);return r.data||[]})},
  reloadMe:function(){
    return sb.from('profiles').select('*').eq('id',ME.id).maybeSingle().then(function(r){if(r.data)window.__myProfile=r.data}).then(function(){return window.MFT_API.refreshCards()}).then(function(){['athletes','sessions','records','members'].forEach(refresh)})
  },
  chooseCoach:function(cid){return sb.rpc('choose_coach',{cid:cid||null}).then(function(r){if(r.error)fail(r.error);return window.MFT_API.reloadMe()})},
  programFollowers:function(){return sb.rpc('coach_program_followers').then(function(r){if(r.error)fail(r.error);return r.data||[]})},
  removeFollower:function(pid,uid){return sb.rpc('remove_program_follower',{prog:pid,uid:uid}).then(function(r){if(r.error)fail(r.error)})},
  athleteProfile:function(uid){return sb.rpc('athlete_profile',{uid:uid}).then(function(r){if(r.error)fail(r.error);return r.data||null})},
  followProgram:function(pid,on){return sb.rpc('follow_program',{prog:pid,follow:!!on}).then(function(r){if(r.error)fail(r.error);return window.MFT_API.reloadMe()})},
  setProgram:function(pid){return sb.rpc('set_program',{prog:pid||null}).then(function(r){if(r.error)fail(r.error);return window.MFT_API.reloadMe()})},
  refreshCollections:function(){['athletes','sessions'].forEach(refresh);return Promise.resolve()},
  addProgram:function(p){return sb.from('coach_programs').insert({coach_id:tid(),title:p.title,description:p.description||'',level:p.level||'',position:Date.now()%2000000000}).select('id').single().then(function(r){ok(r);return r.data&&r.data.id})},
  updateProgram:function(id,p){return sb.from('coach_programs').update({title:p.title,description:p.description||'',level:p.level||''}).eq('id',id).eq('coach_id',tid()).select('id').then(function(r){if(!ok(r).length)fail({message:'Refusé'})})},
  delProgram:function(id){return sb.from('coach_programs').delete().eq('id',id).eq('coach_id',tid()).then(function(r){ok(r);['athletes','sessions'].forEach(refresh)})},
  adminPrograms:function(){return sb.rpc('admin_programs').then(function(r){if(r.error)fail(r.error);return r.data||[]})},
  adminProgramSuspend:function(id,on){return sb.rpc('admin_program_suspend',{prog:id,on_:!!on}).then(function(r){if(r.error)fail(r.error)})},
  adminUpdateProgram:function(id,p){return sb.from('coach_programs').update({title:p.title,description:p.description||'',level:p.level||''}).eq('id',id).select('id').then(function(r){if(!ok(r).length)fail({message:'Refusé'})})},
  adminDelProgram:function(id){return sb.from('coach_programs').delete().eq('id',id).select('id').then(function(r){if(!ok(r).length)fail({message:'Suppression impossible'});['athletes','sessions'].forEach(refresh)})},
  saveReview:function(cid,rating,comment){return sb.from('coach_reviews').upsert({coach_id:cid,author_id:ME.id,rating:rating,comment:comment,updated_at:new Date().toISOString()},{onConflict:'coach_id,author_id'}).then(function(r){ok(r)})},
  delReviewById:function(id){return sb.from('coach_reviews').delete().eq('id',id).then(function(r){ok(r)})},
  delReview:function(cid){return sb.from('coach_reviews').delete().eq('coach_id',cid).eq('author_id',ME.id).then(function(r){ok(r)})},
  clearCoachImage:function(kind){
    if(kind!=='avatar'&&kind!=='banner')return Promise.reject(new Error('type'));
    var patch={};patch[kind+'_url']='';
    return sb.from('profiles').update(patch).eq('id',tid()).select('*').then(function(r){var d=ok(r);if(d[0])setProf(d[0])})
  },
  uploadCoachImage:function(kind,file){
    if(kind!=='avatar'&&kind!=='banner')return Promise.reject(new Error('type'));
    var W=kind==='avatar'?320:1280,H=kind==='avatar'?320:320;
    return new Promise(function(res,rej){
      var img=new Image(),u=URL.createObjectURL(file);
      img.onload=function(){
        var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
        var sc=Math.max(W/img.width,H/img.height),w=img.width*sc,h=img.height*sc;
        x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,(W-w)/2,(H-h)/2,w,h);URL.revokeObjectURL(u);
        c.toBlob(function(bl){bl?res(bl):rej(new Error('image'))},'image/jpeg',0.85)
      };
      img.onerror=function(){URL.revokeObjectURL(u);rej(new Error('image'))};img.src=u
    }).then(function(bl){
      var path=tid()+'/'+kind+'.jpg';
      return sb.storage.from('coach-media').upload(path,bl,{upsert:true,contentType:'image/jpeg',cacheControl:'3600'}).then(function(r){
        if(r.error)fail(r.error);
        var url=sb.storage.from('coach-media').getPublicUrl(path).data.publicUrl+'?v='+Date.now(),patch={};patch[kind+'_url']=url;
        return sb.from('profiles').update(patch).eq('id',tid()).select('*').then(function(q){var d=ok(q);if(d[0])setProf(d[0])})
      })
    })
  },
  changePassword:function(cur,next){return sb.auth.getSession().then(function(r){var u=r.data&&r.data.session&&r.data.session.user;if(!u||!u.email)throw {message:'Session expirée : reconnectez-vous.'};return sb.auth.signInWithPassword({email:u.email,password:cur})}).then(function(r){if(r.error)throw {message:'Mot de passe actuel incorrect.'};return sb.auth.updateUser({password:next})}).then(function(r){if(r.error)throw {message:human(r.error)}})},
  setPause:function(st,note,until){return sb.rpc('set_my_pause',{st:st||null,note:note||'',until:until||null}).then(function(r){if(r.error)throw {message:'Enregistrement impossible pour le moment.'};return sb.from('profiles').select('*').eq('id',tid()).maybeSingle()}).then(function(r){if(r&&r.data){setProf(r.data)}return window.MFT_API.refreshCards?window.MFT_API.refreshCards():null})},
  sendFeedback:function(kind,subject,message,page,agent){
    return sb.functions.invoke('feedback',{body:{kind:kind,subject:subject||'',message:message,page:page||'',ua:agent||'',lang:window.MFT_LANG||'fr'}}).then(function(r){
      if(!r.error&&r.data&&r.data.ticket)return r.data;
      var c=r.error&&r.error.context;
      var rd=(c&&typeof c.json==='function')?c.json().then(function(j){return j&&j.error},function(){return ''}):Promise.resolve((r.data&&r.data.error)||'');
      return rd.then(function(m){throw {message:m||'Envoi impossible pour le moment.'}})
    })
  },
  adminFeedback:function(){return sb.rpc('admin_feedback').then(function(r){if(r.error)throw {message:'Lecture impossible.'};return r.data||[]})},
  myTickets:function(){return sb.rpc('my_tickets').then(function(r){if(r.error)throw {message:'Lecture impossible.'};return r.data||[]})},
  ticketAction:function(action,id,message){
    return sb.functions.invoke('feedback',{body:{action:action,id:id,message:message||''}}).then(function(r){
      if(!r.error&&r.data&&r.data.ok)return r.data;
      var c=r.error&&r.error.context;
      var rd=(c&&typeof c.json==='function')?c.json().then(function(j){return j&&j.error},function(){return ''}):Promise.resolve((r.data&&r.data.error)||'');
      return rd.then(function(m){throw {message:m||'Action impossible pour le moment.'}})
    })
  },
  deleteAccount:function(){return sb.rpc('delete_my_account').then(function(r){if(r.error)throw {message:'Suppression impossible pour le moment.'};return sb.auth.signOut().catch(function(){})}).then(function(){location.reload()})},
  saveMyProfile:function(f){return sb.from('profiles').update(f).eq('id',tid()).select('*').then(function(r){var d=ok(r);if(!d.length)fail({message:'Refusé'});setProf(d[0]);return d[0]})},
  accounts:function(){return sb.from('profiles').select('id,email,first_name,last_name,role,athlete_id,coach_id,phone,programme,level,contact,must_change,created_at,suspended').order('created_at',{ascending:true}).then(function(r){return ok(r)})},
  call:function(action,payload){
    return sb.functions.invoke('admin-users',{body:Object.assign({action:action},payload)}).then(function(r){
      if(r.error){
        var c=r.error.context;
        return (c&&c.json?c.json():Promise.resolve({})).catch(function(){return {}}).then(function(j){throw new Error((j&&j.error)||'Action impossible pour le moment.')})
      }
      return r.data
    })
  }
};
window.claude={use:function(n){return Promise.resolve(n==='db'?DB:n==='user'?USER:null)}};

/* ----- écran d'authentification ----- */
var box;
function card(inner){box.hidden=false;box.innerHTML='<div class="auth-card"><div class="auth-brand">MyFitTrack</div>'+inner+'<div class="auth-lang" role="group" aria-label="Langue"><button type="button" class="link" data-lang="fr" lang="fr"'+(window.MFT_LANG!=='en'?' aria-current="true"':'')+'>Français</button><span aria-hidden="true">·</span><button type="button" class="link" data-lang="en" lang="en"'+(window.MFT_LANG==='en'?' aria-current="true"':'')+'>English</button></div></div>';
  Array.prototype.forEach.call(box.querySelectorAll('[data-lang]'),function(b){b.addEventListener('click',function(){var l=b.getAttribute('data-lang')==='en'?'en':'fr';if(l===window.MFT_LANG)return;try{localStorage.setItem('mft-lang',l)}catch(e){}location.reload()})})}
function msg(t,good){var m=box.querySelector('.msg');if(m){m.textContent=t||'';m.className='msg '+(good?'ok-msg':'err')}}
function busy(b,on,label){if(b){b.disabled=on;if(label)b.textContent=label}}
var SUSP_MSG='Le compte est suspendu. Merci de vous rapprocher de l\'administrateur.';
function showSuspended(){
  if(document.getElementById('susp-ov'))return;
  var o=document.createElement('div');o.id='susp-ov';o.className='susp-ov';
  o.innerHTML='<div class="susp-box" role="alertdialog" aria-modal="true" aria-labelledby="susp-t" aria-describedby="susp-d"><h2 id="susp-t">Compte suspendu</h2><p id="susp-d"></p><button type="button" class="btn" id="susp-ok">OK</button></div>';
  o.querySelector('#susp-d').textContent=SUSP_MSG;
  document.body.appendChild(o);
  var ok=o.querySelector('#susp-ok');ok.onclick=function(){o.remove()};ok.focus()
}
function human(e){
  var m=String((e&&e.message)||'');
  if(/banned|suspended/i.test(m))return SUSP_MSG;
  if(/invalid login/i.test(m))return 'Adresse e-mail ou mot de passe incorrect.';
  if(/email not confirmed/i.test(m))return 'Adresse e-mail non confirmée : ouvrez le lien reçu par e-mail.';
  if(/already registered|already been registered/i.test(m))return 'Un compte existe déjà avec cette adresse. Connectez-vous ou réinitialisez le mot de passe.';
  if(/rate limit|too many|seconds/i.test(m))return 'Trop de tentatives. Patientez quelques minutes puis réessayez.';
  if(/password/i.test(m))return 'Mot de passe refusé : 10 caractères minimum, avec lettres et chiffres.';
  return 'Une erreur est survenue. Réessayez dans un instant.';
}
function strong(p){return p.length>=10&&/[A-Za-z]/.test(p)&&/\d/.test(p)}
function showAdminLogin(note){
  card('<h1>Administration</h1><p class="muted">Accès réservé au super-administrateur. Connexion avec votre compte Google.</p>'+(note?'<p class="err" role="alert">'+note+'</p>':'')
   +'<p class="msg err" role="alert"></p><button class="btn" type="button" id="b-google">Continuer avec Google</button>');
  box.querySelector('#b-google').onclick=function(){var b=this;busy(b,true,'Redirection…');
    sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}).then(function(r){if(r.error){msg('La connexion Google n’est pas encore activée. Voir le guide dans le dépôt (docs/GOOGLE.md).');busy(b,false,'Continuer avec Google')}})};
}
function showLogin(note){
  if(ADMIN){showAdminLogin(note);return}
  card('<h1>Connexion</h1>'+(note?'<p class="ok-msg">'+note+'</p>':'')
   +'<form id="f-login"><label>Adresse e-mail<input type="email" name="email" required autocomplete="username" maxlength="120" value="'+esc(remembered()?(lsGet('mft-email')||''):'')+'"></label>'
   +'<label>Mot de passe<input type="password" name="password" required autocomplete="current-password" maxlength="200"></label>'
   +'<label class="remember"><input type="checkbox" name="remember" id="remember-me"'+(remembered()?' checked':'')+'><span>Se souvenir de moi</span></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Se connecter</button></form>'
   +'<div class="auth-pair"><button type="button" class="btn-o" id="b-forgot">Mot de passe oublié</button><button type="button" class="btn-o" id="b-signup">Créer mon compte</button></div>');
  box.querySelector('#f-login').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Connexion…');
    var rem=!!f.remember.checked,em=f.email.value.trim(),pw=f.password.value;
    lsSet('mft-remember',rem?'1':'0');if(rem)lsSet('mft-email',em);else lsDel('mft-email');
    sb.auth.signInWithPassword({email:em,password:pw}).then(function(r){if(r.error){if(/banned|suspended/i.test(String(r.error.message||'')+' '+String(r.error.code||''))){msg('');showSuspended()}else msg(human(r.error));busy(b,false,'Se connecter')}else{
      try{if(rem&&window.PasswordCredential&&navigator.credentials&&navigator.credentials.store)navigator.credentials.store(new PasswordCredential({id:em,password:pw,name:em}))}catch(e){}
      start()}})};
  box.querySelector('#b-signup').onclick=function(){showSignup()};
  box.querySelector('#b-forgot').onclick=showForgot;
}
var LVLS=[['debutant','Débutant'],['intermediaire','Intermédiaire'],['confirme','Confirmé'],['expert','Expert']];
function coachParam(){var m=/[?&]coach=([0-9a-f-]{36})/i.exec(location.search);return m?m[1]:''}
function coachCardHtml(c){return window.MFT_coachCard(c)}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]})}
function postSignup(f,b,payload){
  fetch(CFG.url+'/functions/v1/signup',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key},body:JSON.stringify(payload)})
    .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,j:j}})})
    .then(function(x){
      if(!x.ok){msg(x.j.error||'La création a échoué. Réessayez dans un instant.');busy(b,false,'Créer mon compte');return}
      showLogin('Si cette adresse peut être utilisée, un e-mail contenant un mot de passe temporaire vient de partir. Vérifiez aussi vos courriers indésirables.')
    },function(){msg('Connexion impossible. Réessayez dans un instant.');busy(b,false,'Créer mon compte')})
}
function showSignup(kind){
  var cid=coachParam();kind=kind||(cid?'coachee':'coach');
  var seg='<div class="seg" role="group" aria-label="Type de compte"><button type="button" data-k="coachee" aria-pressed="'+(kind==='coachee')+'">Je suis athlète</button><button type="button" data-k="coach" aria-pressed="'+(kind==='coach')+'">Je suis coach</button></div>';
  var ident='<div class="row"><label>Prénom<input name="first" required maxlength="60" autocomplete="given-name"></label><label>Nom<input name="last" required maxlength="60" autocomplete="family-name"></label></div>'
   +'<label>Adresse e-mail<input type="email" name="email" required maxlength="120" autocomplete="email"></label>';
  var back='<div class="auth-links"><button type="button" class="link" id="b-back">Retour à la connexion</button></div>';
  function bindSeg(){Array.prototype.forEach.call(box.querySelectorAll('.seg button'),function(x){x.onclick=function(){showSignup(x.dataset.k)}});box.querySelector('#b-back').onclick=function(){showLogin()}}
  if(kind==='coach'){
    card('<h1>Créer mon compte</h1>'+seg+'<p class="muted">Un mot de passe temporaire vous sera envoyé par e-mail. Les informations de profil ci-dessous sont visibles par tous.</p>'
     +'<form id="f-signup">'+ident
     +'<label>Programme proposé<input name="programme" required maxlength="80" placeholder="Course à pied, musculation, CrossFit…"></label>'
     +'<label>Niveau du coach<select name="level" required><option value="" selected disabled>Choisir…</option>'+LVLS.map(function(l){return '<option value="'+l[0]+'">'+l[1]+'</option>'}).join('')+'</select></label>'
     +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Créer mon compte</button></form>'+back);
    bindSeg();
    box.querySelector('#f-signup').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Création…');
      postSignup(f,b,{type:'coach',first:f.first.value.trim(),last:f.last.value.trim(),email:f.email.value.trim(),programme:f.programme.value.trim(),level:f.level.value})};
    return
  }
  if(!cid){
    card('<h1>Créer mon compte</h1>'+seg+'<p class="muted">Un mot de passe temporaire vous sera envoyé par e-mail. Sans lien de coach, votre planning reste vide jusqu\u2019à ce qu\u2019un coach vous rattache.</p>'
     +'<form id="f-signup">'+ident+'<p class="msg err" role="alert"></p><button class="btn" type="submit">Créer mon compte</button></form>'+back);
    bindSeg();
    box.querySelector('#f-signup').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Création…');
      postSignup(f,b,{type:'coachee',first:f.first.value.trim(),last:f.last.value.trim(),email:f.email.value.trim()})};
    return
  }
  card('<h1>Créer mon compte</h1>'+seg+'<p class="muted">Chargement du coach…</p>'+back);bindSeg();
  sb.rpc('public_coach',{cid:cid}).then(function(r){
    var c=r&&r.data;
    if(!c){card('<h1>Lien invalide</h1><p>Ce lien d’inscription n’est plus valide. Demandez-en un nouveau à votre coach.</p>'+back);box.querySelector('#b-back').onclick=function(){showLogin()};return}
    card('<h1>Créer mon compte</h1>'+seg+'<p class="muted">Vous rejoignez ce coach. Un mot de passe temporaire vous sera envoyé par e-mail ; vous aurez accès à sa programmation dès votre connexion.</p>'+coachCardHtml(c)
     +'<form id="f-signup">'+ident+'<p class="msg err" role="alert"></p><button class="btn" type="submit">Créer mon compte</button></form>'+back);
    bindSeg();
    box.querySelector('#f-signup').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Création…');
      postSignup(f,b,{type:'coachee',coach_id:cid,first:f.first.value.trim(),last:f.last.value.trim(),email:f.email.value.trim()})}
  },function(){card('<h1>Lien invalide</h1><p>Impossible de charger ce coach. Réessayez dans un instant.</p>'+back);box.querySelector('#b-back').onclick=function(){showLogin()}})
}
function showForgot(){
  card('<h1>Mot de passe oublié</h1><p class="muted">Saisissez votre adresse e-mail : un lien pour choisir un nouveau mot de passe vous sera envoyé.</p>'
   +'<form id="f-forgot"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" autocomplete="email"></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Envoyer</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-back">Retour à la connexion</button></div>');
  box.querySelector('#b-back').onclick=function(){showLogin()};
  box.querySelector('#f-forgot').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Envoi…');
    sb.auth.resetPasswordForEmail(f.email.value.trim(),{redirectTo:location.origin+location.pathname}).then(function(){showLogin('Si un compte existe avec cette adresse, un e-mail vient de partir.')})};
}
function showChange(temp){
  card('<h1>Nouveau mot de passe</h1>'+(temp?'<p class="muted">Pour votre sécurité, remplacez le mot de passe temporaire reçu par e-mail avant de continuer.</p>':'')
   +'<form id="f-change"><label>Nouveau mot de passe<input type="password" name="next" required minlength="10" autocomplete="new-password" maxlength="200"></label>'
   +'<label>Confirmer<input type="password" name="again" required minlength="10" autocomplete="new-password" maxlength="200"></label>'
   +'<p class="small muted">10 caractères minimum, avec au moins une lettre et un chiffre.</p>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Enregistrer</button></form>');
  box.querySelector('#f-change').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');
    if(f.next.value!==f.again.value){msg('Les deux mots de passe ne correspondent pas.');return}
    if(!strong(f.next.value)){msg('Mot de passe trop faible.');return}
    busy(b,true,'Enregistrement…');
    sb.auth.updateUser({password:f.next.value}).then(function(r){if(r.error){msg(human(r.error));busy(b,false,'Enregistrer')}else{recovery=false;sb.rpc('clear_must_change').then(function(){start()})}})};
}
function logout(){sb.auth.signOut().catch(function(){}).then(function(){location.reload()})}
var entered=false;
function enter(){
  box.hidden=true;document.body.classList.remove('locked');
  var lb=document.getElementById('logout-btn');if(lb){lb.hidden=false;lb.onclick=logout}
  if(!entered){entered=true;window.__role=ME.role;
    Promise.all([
      sb.from('profiles').select('*').eq('id',ME.id).maybeSingle().then(function(r){window.__myProfile=r.data||{}},function(){})
    ]).then(function(){return window.MFT_API.refreshCards()}).then(function(){window.__boot()},function(){window.__boot()})}
}
function start(){
  sb.auth.getSession().then(function(r){
    var s=r.data&&r.data.session;
    if(!s){showLogin();return}
    if(recovery){showChange();return}
    sb.from('profiles').select('id,first_name,last_name,email,role,must_change,suspended').eq('id',s.user.id).maybeSingle().then(function(p){
      if(!p.data){showLogin('Profil introuvable. Reconnectez-vous.');return}
      ME={id:p.data.id,role:p.data.role,name:((p.data.first_name||'')+' '+(p.data.last_name||'')).trim()||p.data.email};
      if(p.data.suspended&&p.data.role!=='admin'){sb.auth.signOut().then(function(){(ADMIN?showAdminLogin:showLogin)();showSuspended()});return}
      if(p.data.must_change){showChange(true);return}
      if(ME.role==='pending'&&!ADMIN){sb.rpc('activate_me').then(function(r){if(r&&r.data){ME.role=r.data}enter()},function(){enter()});return}
      if(ADMIN&&ME.role!=='admin'){sb.auth.signOut().then(function(){showAdminLogin('Ce compte n’a pas accès à l’administration.')});return}
      enter()
    },function(){showLogin()})
  })
}
sb.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){recovery=true;if(box)start()}});
window.addEventListener('DOMContentLoaded',function(){
  box=document.getElementById('auth');document.body.classList.add('locked');
  if(window.MFT_DEMO){var bar=document.createElement('div');bar.className='demo-bar';bar.textContent='Démonstration : données fictives, rien n’est enregistré.';document.body.insertBefore(bar,document.body.firstChild)}
  card('<p class="muted">Chargement…</p>');start()
});
})();

/* MyFitTrack : couche client GitHub Pages + Supabase.
   Remplace les capacités Claude (db, user) par Supabase (authentification + base Postgres protégée par RLS). */
(function(){
'use strict';
var CFG=window.MFT_CONFIG;
var sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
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
  if(c==='members')return sb.from('profiles').select('id,role,athlete_id,created_at').in('role',['coache','observateur']).then(function(r){return ok(r).map(function(p){return {id:p.id,role:p.role,athleteId:p.athlete_id,addedAt:Date.parse(p.created_at)||0}})});
  if(c==='requests')return sb.from('profiles').select('id,first_name,last_name,email,created_at').eq('role','pending').then(function(r){return ok(r).map(function(p){return {id:p.id,at:Date.parse(p.created_at)||0,firstName:p.first_name,lastName:p.last_name,email:p.email}})});
  return Promise.resolve([]);
}
function write(c,id,v){
  if(DOC.indexOf(c)>=0){
    var data=Object.assign({},v);delete data.id;
    var row={data:data,updated_at:new Date().toISOString()};
    if(c!=='athletes')row.athlete_id=data.athleteId;
    return sb.from(c).update(row).eq('id',id).select('id').then(function(r){
      if(ok(r).length)return;
      row.id=id;return sb.from(c).insert(row).then(ok)
    })
  }
  if(c==='members')return sb.from('profiles').update({role:v.role==='observateur'?'observateur':'coache',athlete_id:v.athleteId||null}).eq('id',id).select('id').then(function(r){if(!ok(r).length)fail({message:'Refusé'})});
  return Promise.resolve();
}
function remove(c,id){
  if(DOC.indexOf(c)>=0)return sb.from(c).delete().eq('id',id).then(ok);
  if(c==='members')return sb.from('profiles').update({role:'pending',athlete_id:null}).eq('id',id).then(ok);
  if(c==='requests')return sb.from('profiles').update({role:'refused'}).eq('id',id).then(ok);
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
  me:function(){return Promise.resolve({id:ME.id,name:ME.name,canEdit:ME.role==='admin'})},
  id:function(){return Promise.resolve(ME.id)},
  isOwner:function(){return Promise.resolve(ME.role==='admin')},
  canEdit:function(){return Promise.resolve(ME.role==='admin')},
  profiles:function(ids){
    if(!ids||!ids.length)return Promise.resolve({});
    return sb.from('profiles').select('id,first_name,last_name,email').in('id',ids).then(function(r){var o={};(r.data||[]).forEach(function(p){o[p.id]={name:((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email||''}});return o},function(){return {}})
  },
  search:function(q){
    if(ME.role!=='admin')return Promise.resolve([]);
    var s=String(q||'').replace(/[%,()*\\]/g,' ').trim(),qb=sb.from('profiles').select('id,first_name,last_name,email').in('role',['pending','refused','coache','observateur']).limit(20);
    if(s)qb=qb.or('first_name.ilike.%'+s+'%,last_name.ilike.%'+s+'%,email.ilike.%'+s+'%');
    return qb.then(function(r){return (r.data||[]).map(function(p){return {id:p.id,name:((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email}})},function(){return []})
  }
};

/* ----- administration des comptes (lecture directe protégée par RLS ; actions sensibles via la fonction serveur admin-users) ----- */
window.MFT_API={
  accounts:function(){return sb.from('profiles').select('id,email,first_name,last_name,role,athlete_id,phone,must_change,created_at').order('created_at',{ascending:true}).then(function(r){return ok(r)})},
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
function card(inner){box.hidden=false;box.innerHTML='<div class="auth-card"><div class="auth-brand">MyFitTrack</div>'+inner+'</div>'}
function msg(t,good){var m=box.querySelector('.msg');if(m){m.textContent=t||'';m.className='msg '+(good?'ok-msg':'err')}}
function busy(b,on,label){if(b){b.disabled=on;if(label)b.textContent=label}}
function human(e){
  var m=String((e&&e.message)||'');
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
   +'<form id="f-login"><label>Adresse e-mail<input type="email" name="email" required autocomplete="username" maxlength="120"></label>'
   +'<label>Mot de passe<input type="password" name="password" required autocomplete="current-password" maxlength="200"></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Se connecter</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-forgot">Mot de passe oublié</button><button type="button" class="btn-o" id="b-signup">Créer mon compte</button></div>');
  box.querySelector('#f-login').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Connexion…');
    sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value}).then(function(r){if(r.error){msg(human(r.error));busy(b,false,'Se connecter')}else start()})};
  box.querySelector('#b-signup').onclick=showSignup;
  box.querySelector('#b-forgot').onclick=showForgot;
}
function showSignup(){
  card('<h1>Créer mon compte</h1><p class="muted">Renseignez votre identité : un mot de passe temporaire vous sera envoyé par e-mail. Vous devrez le remplacer dès votre première connexion.</p>'
   +'<form id="f-signup"><div class="row"><label>Prénom<input name="first" required maxlength="60" autocomplete="given-name"></label><label>Nom<input name="last" required maxlength="60" autocomplete="family-name"></label></div>'
   +'<label>Adresse e-mail<input type="email" name="email" required maxlength="120" autocomplete="email"></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Créer mon compte</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-back">Retour à la connexion</button></div>');
  box.querySelector('#b-back').onclick=function(){showLogin()};
  box.querySelector('#f-signup').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Création…');
    fetch(CFG.url+'/functions/v1/signup',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key},body:JSON.stringify({first:f.first.value.trim(),last:f.last.value.trim(),email:f.email.value.trim()})})
      .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,j:j}})})
      .then(function(x){
        if(!x.ok){msg(x.j.error||'La création a échoué. Réessayez dans un instant.');busy(b,false,'Créer mon compte');return}
        showLogin('Si cette adresse peut être utilisée, un e-mail contenant un mot de passe temporaire vient de partir. Vérifiez aussi vos courriers indésirables.')
      },function(){msg('Connexion impossible. Réessayez dans un instant.');busy(b,false,'Créer mon compte')})};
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
  if(!entered){entered=true;sb.rpc('get_my_coach').then(function(r){window.__coachName=(r&&r.data)||''},function(){}).then(function(){window.__boot()})}
}
function start(){
  sb.auth.getSession().then(function(r){
    var s=r.data&&r.data.session;
    if(!s){showLogin();return}
    if(recovery){showChange();return}
    sb.from('profiles').select('id,first_name,last_name,email,role,must_change').eq('id',s.user.id).maybeSingle().then(function(p){
      if(!p.data){showLogin('Profil introuvable. Reconnectez-vous.');return}
      ME={id:p.data.id,role:p.data.role,name:((p.data.first_name||'')+' '+(p.data.last_name||'')).trim()||p.data.email};
      if(p.data.must_change){showChange(true);return}
      if(ADMIN&&ME.role!=='admin'){sb.auth.signOut().then(function(){showAdminLogin('Ce compte n’a pas accès à l’administration.')});return}
      enter()
    },function(){showLogin()})
  })
}
sb.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){recovery=true;if(box)start()}});
window.addEventListener('DOMContentLoaded',function(){
  box=document.getElementById('auth');document.body.classList.add('locked');
  card('<p class="muted">Chargement…</p>');start()
});
})();

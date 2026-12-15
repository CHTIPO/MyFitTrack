/* MyFitTrack : couche client de production.
   Remplace les capacités Claude (db, user, mcp) par l'API du serveur et affiche l'écran d'authentification. */
(function(){
'use strict';
var ME=null,lastPwd='';
function api(method,path,body){
  return fetch(path,{method:method,credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}).then(function(r){
    return r.json().catch(function(){return {}}).then(function(j){
      if(!r.ok){var e=new Error(j.error||('HTTP '+r.status));e.status=r.status;e.body=j;e.code=r.status===401||r.status===403||r.status===400?'invalid_argument':'error';throw e}
      return j
    })
  })
}
/* ----- base de données (API + rafraîchissement régulier) ----- */
var pulls={};
function refresh(c){(pulls[c]||[]).forEach(function(f){f()})}
function snap(docs){return {metadata:{fromCache:false},docs:docs.map(function(d){var o=Object.assign({},d),id=o.id;delete o.id;return {id:id,data:function(){return o}}})}}
var DB={collection:function(c){return {
  onSnapshot:function(ok,err){
    var last=null,stopped=false;
    function pull(){api('GET','/api/c/'+c).then(function(j){if(stopped)return;var s=JSON.stringify(j.docs);if(s===last)return;last=s;ok(snap(j.docs))},function(e){if(!stopped&&err)err(e)})}
    (pulls[c]=pulls[c]||[]).push(pull);pull();var t=setInterval(pull,5000);
    return function(){stopped=true;clearInterval(t)}
  },
  doc:function(id){var p='/api/c/'+c+'/'+encodeURIComponent(id);return {
    get:function(){return api('GET','/api/c/'+c).then(function(j){var d=j.docs.find(function(x){return x.id===id});return {exists:!!d,data:function(){var o=Object.assign({},d);delete o.id;return o}}})},
    set:function(v){return api('PUT',p,v).then(function(){refresh(c)})},
    delete:function(){return api('DELETE',p).then(function(){refresh(c)})}
  }}
}}};
var USER={
  me:function(){return Promise.resolve({id:ME.id,name:ME.name,canEdit:ME.role==='admin'})},
  id:function(){return Promise.resolve(ME.id)},
  isOwner:function(){return Promise.resolve(ME.role==='admin')},
  canEdit:function(){return Promise.resolve(ME.role==='admin')},
  profiles:function(ids){return api('POST','/api/profiles',{ids:ids}).then(function(j){return j.profiles}).catch(function(){return {}})},
  search:function(q){return api('GET','/api/users/search?q='+encodeURIComponent(q)).then(function(j){return j.users}).catch(function(){return []})}
};
/* ----- e-mail : envoi par le serveur (SMTP) ----- */
function mailStatus(){return api('GET','/api/mail/status').then(function(j){return !!j.configured}).catch(function(){return false})}
var MCP={
  listTools:function(){return mailStatus().then(function(ok){return {servers:ok?[{server:'Gmail',authStatus:'connected',tools:[{name:'send_message'},{name:'list_labels'}]}]:[]}})},
  invalidate:function(){return Promise.resolve()},
  callTool:function(server,tool,input){
    if(tool==='list_labels')return mailStatus().then(function(ok){if(!ok)throw {code:'server_not_connected',message:'SMTP non configuré'};return {payload:{}}});
    var to=input&&input.to&&input.to[0];
    return api('POST','/api/mail/send',{to:to,subject:input.subject,body:input.body}).then(function(){return {payload:{}}},function(e){
      var c=e.body&&e.body.code;
      throw {code:c==='not_configured'?'server_not_connected':c==='rate_limited'?'rate_limited':c==='smtp_error'?'tool_error':c==='bad_request'?'bad_request':'upstream_error',message:e.message}
    })
  }
};
window.claude={use:function(n){return Promise.resolve(n==='db'?DB:n==='user'?USER:n==='mcp'?MCP:null)}};

/* ----- écran d'authentification ----- */
var box;
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
function card(inner){box.innerHTML='<div class="auth-card"><div class="auth-brand">MyFitTrack</div>'+inner+'</div>'}
function msg(t,ok){var m=box.querySelector('.msg');if(m){m.textContent=t||'';m.className='msg '+(ok?'ok-msg':'err')}}
function busy(b,on,label){if(b){b.disabled=on;if(label)b.textContent=label}}
function showLogin(note){
  card('<h1>Connexion</h1>'+(note?'<p class="ok-msg">'+note+'</p>':'')
   +'<form id="f-login"><label>Adresse e-mail<input type="email" name="email" required autocomplete="username" maxlength="120"></label>'
   +'<label>Mot de passe<input type="password" name="password" required autocomplete="current-password" maxlength="200"></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Se connecter</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-forgot">Mot de passe oublié</button><button type="button" class="btn-o" id="b-signup">Créer mon compte</button></div>');
  box.querySelector('#f-login').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Connexion…');
    var pw=f.password.value;
    api('POST','/api/login',{email:f.email.value,password:pw}).then(function(r){lastPwd=r.mustChange?pw:'';start()},function(er){msg(er.message);busy(b,false,'Se connecter')})};
  box.querySelector('#b-signup').onclick=showSignup;
  box.querySelector('#b-forgot').onclick=showForgot;
}
function showSignup(){
  card('<h1>Créer mon compte</h1><p class="muted">Un mot de passe temporaire vous sera envoyé par e-mail. Vous devrez le remplacer à votre première connexion.</p>'
   +'<form id="f-signup"><div class="row"><label>Prénom<input name="first" required maxlength="60" autocomplete="given-name"></label><label>Nom<input name="last" required maxlength="60" autocomplete="family-name"></label></div>'
   +'<label>Adresse e-mail<input type="email" name="email" required maxlength="120" autocomplete="email"></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Créer mon compte</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-back">Retour à la connexion</button></div>');
  box.querySelector('#b-back').onclick=function(){showLogin()};
  box.querySelector('#f-signup').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Création…');
    api('POST','/api/signup',{first:f.first.value,last:f.last.value,email:f.email.value}).then(function(j){showLogin(j.message)},function(er){msg(er.message);busy(b,false,'Créer mon compte')})};
}
function showForgot(){
  card('<h1>Mot de passe oublié</h1><p class="muted">Saisissez votre adresse e-mail : un nouveau mot de passe temporaire vous sera envoyé.</p>'
   +'<form id="f-forgot"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" autocomplete="email"></label>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Envoyer</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-back">Retour à la connexion</button></div>');
  box.querySelector('#b-back').onclick=function(){showLogin()};
  box.querySelector('#f-forgot').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');busy(b,true,'Envoi…');
    api('POST','/api/forgot',{email:f.email.value}).then(function(j){showLogin(j.message)},function(er){msg(er.message);busy(b,false,'Envoyer')})};
}
function showChange(){
  card('<h1>Nouveau mot de passe</h1><p class="muted">Pour des raisons de sécurité, vous devez remplacer votre mot de passe temporaire avant de continuer.</p>'
   +'<form id="f-change">'+(lastPwd?'':'<label>Mot de passe actuel<input type="password" name="cur" required autocomplete="current-password" maxlength="200"></label>')
   +'<label>Nouveau mot de passe<input type="password" name="next" required minlength="10" autocomplete="new-password" maxlength="200"></label>'
   +'<label>Confirmer le nouveau mot de passe<input type="password" name="again" required minlength="10" autocomplete="new-password" maxlength="200"></label>'
   +'<p class="small muted">10 caractères minimum, avec au moins une lettre et un chiffre.</p>'
   +'<p class="msg err" role="alert"></p><button class="btn" type="submit">Enregistrer</button></form>'
   +'<div class="auth-links"><button type="button" class="link" id="b-out">Se déconnecter</button></div>');
  box.querySelector('#b-out').onclick=logout;
  box.querySelector('#f-change').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');
    if(f.next.value!==f.again.value){msg('Les deux mots de passe ne correspondent pas.');return}
    busy(b,true,'Enregistrement…');
    api('POST','/api/password',{current:lastPwd||f.cur.value,next:f.next.value}).then(function(){lastPwd='';start()},function(er){msg(er.message);busy(b,false,'Enregistrer')})};
}
function logout(){api('POST','/api/logout').catch(function(){}).then(function(){location.reload()})}
function enter(m){
  ME=m;lastPwd='';box.hidden=true;document.body.classList.remove('locked');
  var lb=document.getElementById('logout-btn');if(lb){lb.hidden=false;lb.onclick=logout}
  window.__boot()
}
function start(){
  api('GET','/api/me').then(function(m){if(m.mustChange){ME=m;showChange()}else enter(m)},function(){showLogin()})
}
window.addEventListener('DOMContentLoaded',function(){
  box=document.getElementById('auth');document.body.classList.add('locked');
  card('<p class="muted">Chargement…</p>');start()
});
})();

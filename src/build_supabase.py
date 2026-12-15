import re,sys
SRC='src/cadence.html'; OUT='docs/index.html'
s=open(SRC,encoding='utf-8').read()
def sub(pat,repl,flags=re.S,count=1):
    global s
    s,n=re.subn(pat,lambda m:repl,s,count=count,flags=flags); assert n>=1,pat[:70]
def lit(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
# 1. écran d'attente
sub(r"function ensureRequest\(\)\{.*?\n\}\nfunction noneHtml\(\)\{.*?\n\}\n",
 "function ensureRequest(){}\nfunction noneHtml(){return '<section class=\"auth\"><div class=\"auth-card\"><div class=\"auth-brand\">MyFitTrack</div><h1>Compte en attente</h1><p>Votre compte est créé. Votre coach doit l’associer à votre profil avant que vous puissiez accéder à vos séances.</p><p class=\"small muted\">Revenez sur cette page après sa validation.</p></div></section>'}\n")
# 2. textes administrateur
lit("Aucun utilisateur pour l\\'instant. Ajoutez une personne dans le menu Partager de Claude : dès qu\\'elle ouvre MyFitTrack, elle apparaît ici.","Aucun utilisateur pour l\\'instant. Les personnes qui créent un compte apparaissent ici.")
lit("Ajouter une personne de l\\'organisation","Associer un compte existant")
lit("Tapez un nom pour chercher parmi les personnes de votre organisation.","Tapez un nom pour chercher parmi les comptes créés.")
lit("Aucun résultat. Vérifiez l\\'orthographe et que la personne a reçu l\\'accès dans Partager.","Aucun résultat. Vérifiez l\\'orthographe.")
lit('<span class="pill">Éditeur</span>','<span class="pill">Administrateur</span>')
lit('<span class="pill">Contributeur</span>','<span class="pill">Son profil</span>')
lit('<span class="pill demo">Lecteur</span>','<span class="pill demo">Lecture seule</span>')
sub(r"\+'<p class=\"small muted\">Le niveau \(Éditeur.*?</p></section>';","+'<p class=\"small muted\">Ici, vous associez chaque compte à un profil de coaché. Tant qu\\'un compte n\\'est pas associé, il voit un écran d\\'attente. Un observateur ne peut rien modifier.</p></section>';")
# 3. pas d'e-mail dans cette version : menu réduit, pas de case de confirmation
lit("var MENU=[['Utilisateurs','utilisateurs','Accès et rôles'],['Coach','coach','Programmation des séances'],['Mails / Notifications','notifications','Messages aux coachés'],['Administration','administration','Vue coaché et niveaux d\\'accès']];","var MENU=[['Utilisateurs','utilisateurs','Accès et rôles'],['Coach','coach','Programmation des séances'],['Administration','administration','Vue coaché et niveaux d\\'accès']];")
lit("""(r.email?'<label class="chk"><input type="checkbox" data-req-mail="'+esc(r.id)+'" checked> E-mail de confirmation</label>':'')+""","")
lit("wantMail=!!(mc&&mc.checked);","wantMail=false;")
# 8. profil : coach de rattachement
lit("+(a.goal?'<p class=\"note\"><b>Objectif :</b> '+esc(a.goal)+'</p>':'')\n    +'<div class=\"stats\">","+(a.goal?'<p class=\"note\"><b>Objectif :</b> '+esc(a.goal)+'</p>':'')\n    +(window.__coachName?'<p class=\"note\"><b>Coach :</b> '+esc(window.__coachName)+'</p>':'')\n    +'<div class=\"stats\">")
# 9. Mes coachés : menu déroulant, plus d'ajout manuel ; le profil est créé à l'approbation du compte
sub(r"roster\+='<div class=\"roster\">'.*?Ajouter</button></form></aside>';",
 "roster+=list.length?'<label>Coaché<select id=\"coach-pick\" data-change=\"coach-pick\">'+list.map(function(a){return '<option value=\"'+esc(a.id)+'\"'+(a.id===sel.coach?' selected':'')+'>'+esc(a.name)+'</option>'}).join('')+'</select></label>':'<p class=\"muted small\">Aucun coaché pour l\\'instant. Un coaché apparaît ici dès que vous approuvez son compte dans Utilisateurs.</p>';\n  roster+='</aside>';")
lit("<b>Commencez par ajouter un coaché</b><span>Une fois ajouté, vous pourrez lui programmer des séances.</span>","<b>Aucun coaché pour l\\'instant</b><span>Approuvez un compte dans le menu Utilisateurs : le coaché apparaîtra ici.</span>")
lit("  if(k==='pick-me'){","  if(k==='coach-pick'){sel.coach=t.value;if(draft&&draft.id)draft=null;render(true);return}\n  if(k==='pick-me'){")
lit("    var ra=document.querySelector('[data-req-ath=\"'+id+'\"]'),rr=document.querySelector('[data-req-role=\"'+id+'\"]');\n    if(!ra||!ra.value){toast('Choisissez un profil de coaché.');return}\n","    var rr=document.querySelector('[data-req-role=\"'+id+'\"]');\n")
lit("    put('members',{id:id,role:rr&&rr.value==='observateur'?'observateur':'coache',athleteId:ra.value,addedAt:Date.now()}).then(function(ok){if(ok){",
    "    if(!rq){return}\n    var na={id:uid(),name:((rq.firstName||'')+' '+(rq.lastName||'')).trim()||rq.email||'Coaché',sport:'',goal:'',createdAt:Date.now()};\n    put('athletes',na).then(function(ok0){if(!ok0)return;put('members',{id:id,role:rr&&rr.value==='observateur'?'observateur':'coache',athleteId:na.id,addedAt:Date.now()}).then(function(ok){if(ok){")
lit("      })}})\n  }\n  else if(act==='gm-connect')","      })}})})\n  }\n  else if(act==='gm-connect')")
lit("""    +'<label>Profil<select data-req-ath="'+esc(r.id)+'"><option value="" selected disabled>Choisir…</option>'+athOpts('')+'</select></label>'\n""","")
# 10. plus de choix de profil : le coaché est rattaché au coach qui valide son compte
lit("""+(has?'':' <span class="pill warn">Profil supprimé</span>')""","")
lit("""    +'<label>Profil<select data-change="mem-ath" data-id="'+esc(m.id)+'">'+(has?'':'<option value="" selected disabled>Choisir…</option>')+athOpts(m.athleteId)+'</select></label>'\n""","")
lit("""  var free=ath.filter(function(a){return !S.members.some(function(m){return m.athleteId===a.id})});\n  if(free.length)h+='<p class="small muted">Profils sans compte lié : '+free.map(function(a){return esc(a.name)}).join(', ')+'.</p>';\n""","")
lit("""Associez chacune à un profil de coaché, changez son rôle ou retirez son accès.""","""Approuver un compte le rattache à vous : le coaché rejoint votre programmation. Vous pouvez changer son rôle ou retirer son accès.""")
lit("""  if(!ath.length){h+='<p class="muted">Ajoutez d\\'abord un coaché dans l\\'espace coach.</p>'}\n  else if(!adm.pick){""","""  if(!adm.pick){""")
lit("""<label>Profil de coaché<select name="ath" required>'+athOpts(ex?ex.athleteId:sel.coach)+'</select></label></div>""","""</div>""")
lit("""    var mAth=val('ath'),mRole=val('role')==='observateur'?'observateur':'coache';
    if(!athlete(mAth)){toast('Choisissez un profil de coaché.');return}
    var mName=adm.pick.name;
    put('members',{id:adm.pick.id,role:mRole,athleteId:mAth,addedAt:Date.now()}).then(function(ok){if(ok){adm.pick=null;render(true);toast('Accès donné à '+mName+'.')}})""",
"""    var mRole=val('role')==='observateur'?'observateur':'coache',mName=adm.pick.name,mId=adm.pick.id;
    var exm=S.members.find(function(x){return x.id===mId}),have=exm&&athlete(exm.athleteId)?exm.athleteId:null;
    var link=function(aid){put('members',{id:mId,role:mRole,athleteId:aid,addedAt:Date.now()}).then(function(ok){if(ok){adm.pick=null;render(true);toast('Accès donné à '+mName+'.')}})};
    if(have)link(have);else{var nb={id:uid(),name:mName,sport:'',goal:'',createdAt:Date.now()};put('athletes',nb).then(function(ok0){if(ok0)link(nb.id)})}""")
# 11. Administration : onglets à gauche, gestion des comptes
NEWVIEW = r"""var adminTab='users',lastR='',AU={loaded:false,loading:false,list:[],edit:null,busy:'',msg:''};
function loadAU(){
  if(AU.loading)return;AU.loading=true;
  window.MFT_API.accounts().then(function(l){AU.list=l;AU.loaded=true;AU.loading=false;AU.msg='';render(true)},function(){AU.loading=false;AU.loaded=true;AU.msg='Chargement des comptes impossible.';render(true)})
}
var ROLE_LBL={admin:'Coach (admin)',coache:'Coaché',observateur:'Observateur',pending:'En attente',refused:'Refusé'};
function auCoach(){var c=AU.list.find(function(p){return p.role==='admin'});return c?(((c.first_name||'')+' '+(c.last_name||'')).trim()||c.email):''}
function auName(p){return ((p.first_name||'')+' '+(p.last_name||'')).trim()||'Sans nom'}
function auBtn(key,act,id,label){var on=armed===key;return '<button type="button" class="link del'+(on?' armed':'')+'" data-action="'+act+'" data-id="'+esc(id)+'"'+(AU.busy?' disabled':'')+'>'+(on?'Confirmer ?':label)+'</button>'}
function auRow(p){
  var pc=p.role==='admin'?'pill':p.role==='coache'?'pill ok':p.role==='pending'?'pill warn':'pill demo';
  if(AU.edit===p.id){
    return '<li class="acct"><form data-form="au-edit" class="au-form"><input type="hidden" name="id" value="'+esc(p.id)+'">'
      +'<div class="row"><label>Prénom<input name="first" required maxlength="60" value="'+esc(p.first_name||'')+'"></label><label>Nom<input name="last" required maxlength="60" value="'+esc(p.last_name||'')+'"></label></div>'
      +'<div class="row"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" value="'+esc(p.email||'')+'"'+(p.role==='admin'?' readonly':'')+'></label><label>Téléphone<input type="tel" name="phone" maxlength="30" value="'+esc(p.phone||'')+'" placeholder="06 00 00 00 00"></label></div>'
      +'<div class="au-act"><button class="btn" type="submit"'+(AU.busy?' disabled':'')+'>Enregistrer</button><button type="button" class="link" data-action="au-cancel">Annuler</button></div></form></li>'
  }
  var isMe=p.id===myId,att=(p.role==='coache'||p.role==='observateur')?('Rattaché à : <b>'+esc(auCoach()||'—')+'</b>'):'';
  return '<li class="acct"><div class="au-main"><div class="au-id"><b>'+esc(auName(p))+'</b> <span class="'+pc+'">'+esc(ROLE_LBL[p.role]||p.role)+'</span>'+(p.must_change?' <span class="pill warn">Mot de passe temporaire</span>':'')+'</div>'
    +'<div class="small muted">'+esc(p.email||'')+' · '+(p.phone?esc(p.phone):'téléphone non renseigné')+'</div>'
    +(att?'<div class="small muted">'+att+'</div>':'')+'</div>'
    +'<div class="au-act"><button type="button" class="link" data-action="au-edit" data-id="'+esc(p.id)+'"'+(AU.busy?' disabled':'')+'>Modifier</button>'
    +(p.role==='admin'?'':auBtn('au-reset:'+p.id,'au-reset',p.id,'Réinitialiser le mot de passe')+auBtn('au-del:'+p.id,'au-del',p.id,'Supprimer le compte'))+'</div></li>'
}
function viewAdminUsers(){
  var h='<section class="panel"><div class="panel-h"><h2>Comptes</h2><span class="muted small num">'+AU.list.length+'</span></div>'
   +'<p class="small muted">Tous les comptes existants. Réinitialiser le mot de passe envoie un mot de passe temporaire par e-mail ; la personne devra en choisir un nouveau à la connexion. Supprimer un compte efface aussi le profil, les séances et les records du coaché : l\'adresse peut ensuite être réutilisée.</p>'
   +(AU.msg?'<p class="err" role="alert">'+esc(AU.msg)+'</p>':'');
  if(!AU.loaded)return h+'<p class="muted">Chargement…</p></section>';
  h+=AU.list.length?'<ul class="acct-list">'+AU.list.map(auRow).join('')+'</ul>':'<p class="muted">Aucun compte.</p>';
  return h+'<div><button type="button" class="link" data-action="au-refresh">Actualiser</button></div></section>'
}
function auCall(action,payload,okMsg){
  AU.busy=action;render(true);
  window.MFT_API.call(action,payload).then(function(){AU.busy='';AU.edit=null;AU.loaded=false;toast(okMsg);loadAU()},function(e){AU.busy='';render(true);toast((e&&e.message)||'Action impossible.')})
}
function auSave(fd){
  auCall('update',{id:String(fd.get('id')||''),first:String(fd.get('first')||''),last:String(fd.get('last')||''),email:String(fd.get('email')||''),phone:String(fd.get('phone')||'')},'Compte mis à jour.')
}
function viewSettings(){
  var h=adminHead('Administration','Comptes et accès.');
  var tabs=[['users','Utilisateurs'],['view','Changer de vue'],['levels','Niveaux d\'accès']];
  var body=adminTab==='users'?viewAdminUsers():adminTab==='view'?viewAsPanel():'<section class="panel"><div class="panel-h"><h2>Niveaux d\'accès</h2></div><ul class="levels">'
    +'<li><b>Coach</b><span class="pill">Admin</span><span>Gère les coachés, programme les séances et administre les comptes.</span></li>'
    +'<li><b>Coaché</b><span class="pill ok">Son profil</span><span>Voit et valide ses séances, enregistre ses records, sur son profil uniquement.</span></li>'
    +'<li><b>Observateur</b><span class="pill demo">Lecture seule</span><span>Consulte un profil en lecture seule, par exemple un parent ou un kiné.</span></li></ul></section>';
  h+='<div class="adm-layout"><nav class="adm-tabs" aria-label="Administration">'+tabs.map(function(t){return '<button type="button" data-action="adm-tab" data-id="'+t[0]+'"'+(adminTab===t[0]?' aria-current="page"':'')+'>'+t[1]+'</button>'}).join('')+'</nav><div class="adm-body">'+body+'</div></div>';
  return h+'</div>'
}
"""
sub(r"function viewSettings\(\)\{.*?\n\}\n(?=/\* ---------- Gmail)", NEWVIEW)
lit("  if(act==='menu-toggle'){","""  if(act==='adm-tab'){adminTab=id;AU.edit=null;if(id==='users')AU.loaded=false;render(true);return}
  if(act==='au-edit'){AU.edit=id;render(true);return}
  if(act==='au-cancel'){AU.edit=null;render(true);return}
  if(act==='au-refresh'){AU.loaded=false;render(true);return}
  if(act==='au-reset'){confirmDel('au-reset:'+id,function(){auCall('reset',{id:id},'Mot de passe réinitialisé : un e-mail avec un mot de passe temporaire est parti.')});return}
  if(act==='au-del'){confirmDel('au-del:'+id,function(){auCall('delete',{id:id},'Compte supprimé. Cette adresse peut être réutilisée.')});return}
  if(act==='menu-toggle'){""")
lit("  if(RO)return;\n  if(kind==='mail'){","  if(kind==='au-edit'){auSave(fd);return}\n  if(RO)return;\n  if(kind==='mail'){")
lit("  if(r==='utilisateurs')resolveNames(","  if(r==='administration'){if(lastR!=='administration')AU.loaded=false;if(adminTab==='users'&&!AU.loaded)loadAU()}\n  lastR=r;\n  if(r==='utilisateurs')resolveNames(")
lit("@media (prefers-reduced-motion:reduce)",""".adm-layout{display:grid;grid-template-columns:200px minmax(0,1fr);gap:16px;align-items:start}
.adm-tabs{display:flex;flex-direction:column;gap:4px;position:sticky;top:8px}
.adm-tabs button{text-align:left;background:transparent;border:1px solid transparent;border-radius:8px;padding:10px 12px;color:var(--ink);font:inherit;font-weight:600;cursor:pointer}
.adm-tabs button[aria-current="page"]{background:var(--accent-soft);color:var(--accent);border-color:var(--line)}
.adm-body{min-width:0;display:flex;flex-direction:column;gap:16px}
.acct-list{list-style:none;margin:0;padding:0}
.acct{display:flex;justify-content:space-between;align-items:flex-start;gap:10px 16px;flex-wrap:wrap;padding:12px 0;border-top:1px solid var(--line)}
.acct:first-child{border-top:0}
.au-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 260px;overflow-wrap:anywhere}
.au-act{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.au-form{display:flex;flex-direction:column;gap:12px;width:100%}
@media (max-width:720px){.adm-layout{grid-template-columns:minmax(0,1fr)}.adm-tabs{flex-direction:row;overflow-x:auto;position:static}.adm-tabs button{white-space:nowrap}}
@media (prefers-reduced-motion:reduce)""")
# 5. démarrage différé
lit("\nboot();\n})();\n</script>","\nwindow.__boot=boot;\n})();\n</script>")
# 7. déconnexion depuis le profil
sub(r"(vous gérez vos séances et vos records\.'\)\+'</p></section>';\n  return h\+'</div>'\n\})","vous gérez vos séances et vos records.')+'</p></section>';\n  h+='<section class=\"panel\"><div class=\"panel-h\"><h2>Compte</h2></div><button type=\"button\" class=\"btn-o\" data-action=\"logout\">Se déconnecter</button></section>';\n  return h+'</div>'\n}")
lit("  if(act==='menu-toggle'){","  if(act==='logout'){var lb=document.getElementById('logout-btn');if(lb)lb.click();return}\n  if(act==='menu-toggle'){")
# 6. entête : déconnexion
lit('<button type="button" class="icon-btn" id="theme-btn"','<button type="button" class="logout" id="logout-btn" hidden>Se déconnecter</button><button type="button" class="icon-btn" id="theme-btn"')
css=""".logout{height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:600;cursor:pointer;white-space:nowrap}
body.locked .top-r,body.locked #app{display:none}
#auth{min-height:80vh;display:grid;place-items:center;padding:24px 0}
#auth .auth-card form{display:flex;flex-direction:column;gap:12px}
.auth-links{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.ok-msg{color:var(--ok);font-size:14px}
.msg:empty{display:none}
"""
lit("@media (prefers-reduced-motion:reduce)",css+"@media (prefers-reduced-motion:reduce)")
assert 'id="app"' in s or "id='app'" in s, 'app container'
s=s.replace('<main id="app"','<div id="auth"></div><main id="app"',1) if '<main id="app"' in s else s
shim=open('src/shim_supabase.js',encoding='utf-8').read()
cfg=open('src/config.js',encoding='utf-8').read()
s=s.replace('</body>','',1)
doc='<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>\n'+s+'\n<script>'+cfg+'</script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>\n<script>'+shim+'</script>\n</body></html>\n'
open(OUT,'w',encoding='utf-8').write(doc)
print('built',len(doc))

import os
os.makedirs('docs/admin',exist_ok=True)
adm=doc.replace('<script>'+cfg+'</script>','<script>window.MFT_ADMIN=true;</script>\n<script>'+cfg+'</script>',1)
assert adm!=doc
open('docs/admin/index.html','w',encoding='utf-8').write(adm)
print('admin built')

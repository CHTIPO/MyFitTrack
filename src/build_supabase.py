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

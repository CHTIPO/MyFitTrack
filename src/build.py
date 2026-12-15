import re,sys
SRC='/home/claude/cadence.html'; OUT='/home/claude/prod/app/index.html'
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
# 3. e-mails
lit("Gmail n’est pas connecté à votre compte Claude.","Le serveur d’e-mail n’est pas configuré.")
lit("Gmail a refusé le message","Le serveur d’e-mail a refusé le message")
lit("Gmail n’a pas confirmé l’envoi. Vérifiez le dossier Envoyés avant de réessayer.","L’envoi n’a pas été confirmé. Vérifiez avant de réessayer.")
sub(r"Votre compte MyFitTrack est activé\. Vous pouvez ouvrir l’application avec votre compte Claude :\\n'\+APP_URL\+'\\n\\nAucun mot de passe n’est nécessaire\.","Votre compte MyFitTrack est activé. Connectez-vous avec votre adresse e-mail et votre mot de passe :\\n'+APP_URL+'")
sub(r"var APP_URL='[^']*'","var APP_URL=location.origin")
# 4. panneaux serveur d'e-mail
sub(r"function gmPanel\(\)\{.*?\n\}\nfunction composePanel",
"""function gmPanel(){
  var ok=gm.st==='ready'||gm.st==='ok',chk=gm.st==='check';
  return '<section class="panel"><div class="panel-h"><h2>Serveur d’e-mail</h2><span class="pill '+(ok?'ok':chk?'demo':'warn')+'">'+(ok?'Configuré':chk?'Vérification…':'Non configuré')+'</span></div>'
    +'<p class="small muted">Les e-mails (mot de passe temporaire, messages aux coachés) partent du serveur SMTP défini dans le fichier .env de MyFitTrack.</p>'
    +'<p>'+(ok?'Le serveur peut envoyer des e-mails.':chk?'':'Aucun serveur SMTP n’est configuré : les mots de passe temporaires sont écrits dans le dossier outbox du serveur au lieu d’être envoyés par e-mail.')+'</p>'
    +'<div class="btn-row"><button type="button" class="btn-o" data-action="gm-refresh"'+(chk?' disabled':'')+'>Actualiser</button></div></section>'
}
function composePanel""")
sub(r"function linkPanel\(\)\{.*?\n\}\nfunction mailRow","function linkPanel(){return ''}\nfunction mailRow")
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
shim=open('/home/claude/prod/shim.js',encoding='utf-8').read()
s=s.replace('</body>','',1)
doc='<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>\n'+s+'\n<script>'+shim+'</script>\n</body></html>\n'
open(OUT,'w',encoding='utf-8').write(doc)
print('built',len(doc))

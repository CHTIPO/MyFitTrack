import re,sys
import json
sys.path.insert(0,'src')
from i18n_dict import EN, RULES
I18N_JS=open('src/i18n.js',encoding='utf-8').read().replace('__EN__',json.dumps(EN,ensure_ascii=False)).replace('__RULES__',','.join('[/'+pat+'/,'+json.dumps(rep,ensure_ascii=False)+']' for pat,rep in RULES)).replace('</script','<\\/script')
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
sub(r"\+'<p class=\"small muted\">Le niveau \(Éditeur.*?</p></section>';","+'<p class=\"small muted\">Ici, vous associez chaque compte à un profil de coaché. Tant qu\\'un compte n\\'est pas associé, il voit un écran d\\'attente. Un observateur ne peut rien modifier.</p></section>';")
# 3. pas d'e-mail dans cette version : menu réduit, pas de case de confirmation
lit("var MENU=[['Utilisateurs','utilisateurs','Accès et rôles'],['Coach','coach','Programmation des séances'],['Mails / Notifications','notifications','Messages aux coachés'],['Administration','administration','Vue coaché et niveaux d\\'accès']];","var MENU=[['Utilisateurs','utilisateurs','Accès et rôles'],['Coach','coach','Programmation des séances'],['Administration','administration','Vue coaché et niveaux d\\'accès']];")
lit("""(r.email?'<label class="chk"><input type="checkbox" data-req-mail="'+esc(r.id)+'" checked> E-mail de confirmation</label>':'')+""","")
lit("wantMail=!!(mc&&mc.checked);","wantMail=false;")
# 8. profil : coach de rattachement
lit("+(a.goal?'<p class=\"note\"><b>Objectif :</b> '+esc(a.goal)+'</p>':'')\n    +'<div class=\"stats\">","+(a.goal?'<p class=\"note\"><b>Objectif :</b> '+esc(a.goal)+'</p>':'')\n    +'<div class=\"stats\">")
# 9. Mes coachés : menu déroulant, plus d'ajout manuel ; le profil est créé à l'approbation du compte
sub(r"roster\+='<div class=\"roster\">'.*?Ajouter</button></form></aside>';",
 "roster+=list.length?'<label>Coaché<select id=\"coach-pick\" data-change=\"coach-pick\">'+list.map(function(a){return '<option value=\"'+esc(a.id)+'\"'+(a.id===sel.coach?' selected':'')+'>'+esc(a.name)+'</option>'}).join('')+'</select></label>':'<p class=\"muted small\">Aucun coaché pour l\\'instant. Un athlète apparaît ici dès qu\\'il s\\'inscrit avec votre lien.</p>';\n  roster+='</aside>';")
lit("<b>Commencez par ajouter un coaché</b><span>Une fois ajouté, vous pourrez lui programmer des séances.</span>","<b>Aucun coaché pour l\\'instant</b><span>Partagez votre lien d\\'inscription (menu Athlètes) : l\\'athlète apparaîtra ici.</span>")
lit("  if(k==='pick-me'){","  if(k==='coach-pick'){sel.coach=t.value;if(draft&&draft.id)draft=null;render(true);return}\n  if(k==='pick-me'){")
lit("    var ra=document.querySelector('[data-req-ath=\"'+id+'\"]'),rr=document.querySelector('[data-req-role=\"'+id+'\"]');\n    if(!ra||!ra.value){toast('Choisissez un profil de coaché.');return}\n","    var rr=document.querySelector('[data-req-role=\"'+id+'\"]');\n")
lit("    put('members',{id:id,role:'coache',athleteId:ra.value,addedAt:Date.now()}).then(function(ok){if(ok){",
    "    if(!rq){return}\n    var na={id:uid(),name:((rq.firstName||'')+' '+(rq.lastName||'')).trim()||rq.email||'Coaché',sport:'',goal:'',createdAt:Date.now()};\n    put('athletes',na).then(function(ok0){if(!ok0)return;put('members',{id:id,role:'coache',athleteId:na.id,addedAt:Date.now()}).then(function(ok){if(ok){")
lit("      })}})\n  }\n  else if(act==='gm-connect')","      })}})})\n  }\n  else if(act==='gm-connect')")
lit("""    +'<label>Profil<select data-req-ath="'+esc(r.id)+'"><option value="" selected disabled>Choisir…</option>'+athOpts('')+'</select></label>'\n""","")
# 10. plus de choix de profil : le coaché est rattaché au coach qui valide son compte
lit("""+(has?'':' <span class="pill warn">Profil supprimé</span>')""","")
lit("""    +'<label>Profil<select data-change="mem-ath" data-id="'+esc(m.id)+'">'+(has?'':'<option value="" selected disabled>Choisir…</option>')+athOpts(m.athleteId)+'</select></label>'\n""","")
lit("""  var free=ath.filter(function(a){return !S.members.some(function(m){return m.athleteId===a.id})});\n  if(free.length)h+='<p class="small muted">Profils sans compte lié : '+free.map(function(a){return esc(a.name)}).join(', ')+'.</p>';\n""","")
lit("""Associez chacune à un profil de coaché, changez son rôle ou retirez son accès.""","""Un athlète inscrit avec votre lien est rattaché à vous automatiquement. Vous pouvez retirer son accès.""")
lit("""  if(!ath.length){h+='<p class="muted">Ajoutez d\\'abord un coaché dans l\\'espace coach.</p>'}\n  else if(!adm.pick){""","""  if(!adm.pick){""")
lit("""<label>Profil de coaché<select name="ath" required>'+athOpts(ex?ex.athleteId:sel.coach)+'</select></label></div>""","""</div>""")
lit("""    var mAth=val('ath'),mRole='coache';
    if(!athlete(mAth)){toast('Choisissez un profil de coaché.');return}
    var mName=adm.pick.name;
    put('members',{id:adm.pick.id,role:mRole,athleteId:mAth,addedAt:Date.now()}).then(function(ok){if(ok){adm.pick=null;render(true);toast('Accès donné à '+mName+'.')}})""",
"""    var mRole='coache',mName=adm.pick.name,mId=adm.pick.id;
    var exm=S.members.find(function(x){return x.id===mId}),have=exm&&athlete(exm.athleteId)?exm.athleteId:null;
    var link=function(aid){put('members',{id:mId,role:mRole,athleteId:aid,addedAt:Date.now()}).then(function(ok){if(ok){adm.pick=null;render(true);toast('Accès donné à '+mName+'.')}})};
    if(have)link(have);else{var nb={id:uid(),name:mName,sport:'',goal:'',createdAt:Date.now()};put('athletes',nb).then(function(ok0){if(ok0)link(nb.id)})}""")
# 11. Administration : onglets à gauche, gestion des comptes
NEWVIEW = r"""var adminTab='users',lastR='',AU={loaded:false,loading:false,list:[],edit:null,busy:'',msg:''};
var LVL={debutant:'Débutant',intermediaire:'Intermédiaire',confirme:'Confirmé',expert:'Expert'};
function loadAU(){
  if(AU.loading)return;AU.loading=true;
  window.MFT_API.accounts().then(function(l){AU.list=l;AU.loaded=true;AU.loading=false;AU.msg='';render(true)},function(){AU.loading=false;AU.loaded=true;AU.msg='Chargement des comptes impossible.';render(true)})
}
var ROLE_LBL={admin:'Admin',coach:'Coach',coache:'Coaché',pending:'En attente',refused:'Refusé'};
function auName(p){return ((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email||'Sans nom'}
function auCoaches(){return AU.list.filter(function(x){return x.role==='coach'})}
function auCoachOf(p){var c=AU.list.find(function(x){return x.id===p.coach_id});return c?auName(c):''}
function auBtn(key,act,id,label){var on=armed===key;return '<button type="button" class="link del'+(on?' armed':'')+'" data-action="'+act+'" data-id="'+esc(id)+'"'+(AU.busy?' disabled':'')+'>'+(on?'Confirmer ?':label)+'</button>'}
function lvlOpts(cur){return '<option value=""'+(cur?'':' selected')+' disabled>Choisir…</option>'+Object.keys(LVL).map(function(k){return '<option value="'+k+'"'+(k===cur?' selected':'')+'>'+LVL[k]+'</option>'}).join('')}
function auRow(p){
  var pc=p.role==='admin'||p.role==='coach'?'pill':p.role==='coache'?'pill ok':p.role==='pending'?'pill warn':'pill demo';
  if(AU.edit===p.id){
    var extra='';
    if(p.role==='coach')extra='<div class="row"><label>Programme proposé<input name="programme" required maxlength="80" value="'+esc(p.programme||'')+'"></label><label>Niveau<select name="level" required>'+lvlOpts(p.level)+'</select></label></div>';
    else if(p.role==='coache'||p.role==='pending')extra='<label>Coach rattaché<select name="coach_id"><option value="">Aucun</option>'+auCoaches().map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===p.coach_id?' selected':'')+'>'+esc(auName(c))+'</option>'}).join('')+'</select></label>';
    return '<li class="acct"><form data-form="au-edit" class="au-form"><input type="hidden" name="id" value="'+esc(p.id)+'">'
      +'<div class="row"><label>Prénom<input name="first" required maxlength="60" value="'+esc(p.first_name||'')+'"></label><label>Nom<input name="last" required maxlength="60" value="'+esc(p.last_name||'')+'"></label></div>'
      +'<div class="row"><label>Adresse e-mail<input type="email" name="email" required maxlength="120" value="'+esc(p.email||'')+'"'+(p.role==='admin'?' readonly':'')+'></label></div>'
      +extra
      +'<div class="au-act"><button class="btn" type="submit"'+(AU.busy?' disabled':'')+'>Enregistrer</button><button type="button" class="link" data-action="au-cancel">Annuler</button></div></form></li>'
  }
  var line='';
  if(p.role==='coach')line='<div class="small muted">'+esc(p.programme||'—')+(p.level?' · '+esc(LVL[p.level]||''):'')+' · '+AU.list.filter(function(x){return x.coach_id===p.id&&x.role==='coache'}).length+' coaché(s)</div>';
  else if(p.role==='admin')line='<div class="small muted">Gestion des comptes uniquement</div>';
  else line='<div class="small muted">Rattaché à : <b>'+esc(auCoachOf(p)||'aucun coach')+'</b></div>';
  return '<li class="acct"><div class="au-main"><div class="au-id"><b>'+esc(auName(p))+'</b> <span class="'+pc+'">'+esc(ROLE_LBL[p.role]||p.role)+'</span>'+(p.must_change?' <span class="pill warn">Mot de passe temporaire</span>':'')+(p.suspended?' <span class="pill warn">Suspendu</span>':'')+'</div>'
    +'<div class="small muted">'+esc(p.email||'')+'</div>'+line+'</div>'
    +'<div class="au-act"><button type="button" class="link" data-action="'+(p.role==='coach'?'coach-open':'ath-open')+'" data-id="'+esc(p.id)+'"'+(AU.busy?' disabled':'')+'>Modifier</button>'
    +(p.role==='admin'?'':(p.suspended?'<button type="button" class="link" data-action="au-unsusp" data-id="'+esc(p.id)+'"'+(AU.busy?' disabled':'')+'>Réactiver le compte</button>':auBtn('au-susp:'+p.id,'au-susp',p.id,'Suspendre le compte'))+auBtn('au-reset:'+p.id,'au-reset',p.id,'Réinitialiser le mot de passe')+auBtn('au-del:'+p.id,'au-del',p.id,'Supprimer le compte'))+'</div></li>'
}
var AUP=10;
AU.s={users:{q:'',p:1},coachs:{q:'',p:1},progs:{q:'',p:1}};
function auNorm(x){return String(x==null?'':x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function auHay(p){return auNorm([p.suspended?'suspendu':'',auName(p),p.first_name,p.last_name,p.email,ROLE_LBL[p.role]||p.role,auCoachOf(p),p.programme,LVL[p.level]||''].join(' '))}
function auKind(kind){return kind==='coachs'?auCoaches():AU.list.filter(function(x){return x.role!=='coach'&&x.role!=='admin'})}
function auSearchBar(kind){
  var ph=kind==='progs'?'Programmation, coach, athlète…':kind==='coachs'?'Rechercher un coach, un e-mail, un programme…':'Rechercher un nom, un e-mail, un coach…';
  return '<div class="au-tools"><input type="search" id="au-q-'+kind+'" class="au-search" data-au-q="'+kind+'" placeholder="'+ph+'" aria-label="Rechercher" autocomplete="off" maxlength="80" value="'+esc(AU.s[kind].q)+'"></div>'
}
function auPage(kind){
  if(kind==='progs')return apPage();
  var all=auKind(kind),st=AU.s[kind],toks=auNorm(st.q).split(/\s+/).filter(Boolean);
  var list=toks.length?all.filter(function(p){var h=auHay(p);return toks.every(function(t){return h.indexOf(t)>=0})}):all;
  var pages=Math.max(1,Math.ceil(list.length/AUP));st.p=Math.min(Math.max(1,st.p),pages);
  var a=(st.p-1)*AUP,part=list.slice(a,a+AUP);
  var h=part.length?'<ul class="acct-list">'+part.map(auRow).join('')+'</ul>':'<p class="muted">'+(toks.length?'Aucun résultat.':kind==='coachs'?'Aucun coach pour le moment.':'Aucun athlète.')+'</p>';
  if(list.length>AUP)h+='<nav class="au-pager" aria-label="Pages"><button type="button" class="btn-o" data-action="au-page" data-id="'+kind+':'+(st.p-1)+'"'+(st.p<=1?' disabled':'')+'>‹ Précédent</button>'
    +'<span class="small muted num">Page '+st.p+' / '+pages+' · '+(a+1)+'–'+(a+part.length)+' sur '+list.length+'</span>'
    +'<button type="button" class="btn-o" data-action="au-page" data-id="'+kind+':'+(st.p+1)+'"'+(st.p>=pages?' disabled':'')+'>Suivant ›</button></nav>';
  return {html:h,count:toks.length?list.length+' / '+all.length:String(all.length)}
}
function auWrap(kind){var r=auPage(kind);return '<div id="au-wrap-'+kind+'">'+r.html+'</div>'}
function auRefresh(kind){
  var r=auPage(kind),w=document.getElementById('au-wrap-'+kind),c=document.getElementById('au-count-'+kind);
  if(w)w.innerHTML=r.html;if(c)c.textContent=r.count
}
if(!window.__auBound){window.__auBound=true;document.addEventListener('input',function(e){var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-au-q');if(k&&AU.s[k]){AU.s[k].q=t.value;AU.s[k].p=1;auRefresh(k)}})}
function viewAdminUsers(){
  if(window.__editCoach&&window.__editKind==='ath')return viewAdminAthEdit();
  var ath=AU.list.filter(function(x){return x.role!=='coach'&&x.role!=='admin'});
  var h='<section class="panel"><div class="panel-h"><h2>Athlètes</h2><span class="muted small num" id="au-count-users">'+auPage('users').count+'</span></div>'
   +'<p class="small muted">Modifiez les informations du compte (nom, prénom, e-mail) et voyez le coach auquel chaque athlète est rattaché. Réinitialiser le mot de passe envoie un mot de passe temporaire par e-mail ; l\'athlète devra en choisir un nouveau à la connexion. Supprimer un compte efface ses séances mais conserve ses records (ses statistiques) ; l\'adresse peut ensuite être réutilisée.</p>'
   +(AU.msg?'<p class="err" role="alert">'+esc(AU.msg)+'</p>':'');
  if(!AU.loaded)return h+'<p class="muted">Chargement…</p></section>';
  h+=auSearchBar('users')+auWrap('users');
  return h+'<div><button type="button" class="link" data-action="au-refresh">Actualiser</button></div></section>'
}
function viewAdminCoachs(){
  if(window.__editCoach&&window.__editKind!=='ath')return viewAdminCoachEdit();
  var cs=AU.loaded?auCoaches():[];
  var h='<section class="panel"><div class="panel-h"><h2>Coachs</h2><span class="muted small num" id="au-count-coachs">'+auPage('coachs').count+'</span></div><p class="small muted">Les coachs inscrits. Vous pouvez modifier leurs informations, réinitialiser leur mot de passe ou supprimer leur compte (leurs athlètes repassent alors en attente).</p>';
  if(!AU.loaded)return h+'<p class="muted">Chargement…</p></section>';
  h+=(AU.msg?'<p class="err" role="alert">'+esc(AU.msg)+'</p>':'')+auSearchBar('coachs')+auWrap('coachs');
  return h+'</section>'
}
function auCall(action,payload,okMsg){
  AU.busy=action;render(true);
  window.MFT_API.call(action,payload).then(function(){AU.busy='';AU.edit=null;AU.loaded=false;toast(okMsg);loadAU()},function(e){AU.busy='';render(true);toast((e&&e.message)||'Action impossible.')})
}
function auSave(fd){
  var pl={id:String(fd.get('id')||''),first:String(fd.get('first')||''),last:String(fd.get('last')||''),email:String(fd.get('email')||''),phone:''};
  ['programme','level','contact','coach_id'].forEach(function(k){if(fd.has(k))pl[k]=String(fd.get(k)||'')});
  auCall('update',pl,'Compte mis à jour.')
}
var SUP={role:'coach',w:'desktop'};
var SUP_ROLES={
  admin:{label:'Admin',pill:'Gestion',sees:['Administration : onglets Athlètes, Coachs et Supervision'],can:['Modifier les informations de tous les comptes','Réinitialiser un mot de passe (envoi d\'un mot de passe temporaire)','Voir le coach de chaque athlète et changer le rattachement','Modifier le profil complet d\'un coach et modérer ses avis','Supprimer un compte'],no:['Séances, records et fiches des athlètes (données d\'entraînement)']},
  coach:{label:'Coach',pill:'Programmation',sees:['Coach : programmation des séances','Athlètes : lien d\'inscription, mes athlètes, records (PR)','Mon profil coach : photo, bannière, programmations, avis'],can:['Programmer des séances par blocs','Consulter les PR de ses athlètes','Retirer un athlète (ses records sont conservés)','Gérer son profil public et ses liens'],no:['Les athlètes des autres coachs','L\'administration des comptes','L\'identité des auteurs d\'avis']},
  coache:{label:'Athlète',pill:'Son profil',sees:['Mon espace : ses séances','Mes records','Profil : son coach, ses programmations, les avis'],can:['Valider une séance avec son ressenti et un commentaire','Enregistrer ses records','Laisser un avis anonyme sur son coach'],no:['Les autres athlètes','La programmation et la liste des athlètes du coach','L\'identité des auteurs d\'avis']}
};
function supList(a){return '<ul class="sup-list">'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function viewSupervision(){
  var r=SUP_ROLES[SUP.role],base=location.pathname.replace(/admin\/?(index\.html)?$/,''),src=base+(SUP.role==='admin'?'admin/':'')+'?demo='+SUP.role+'&_='+(window.__supT||(window.__supT=Date.now()));
  var h='<section class="panel"><div class="panel-h"><h2>Supervision</h2></div><p class="small muted">Visualisez ce que voit chaque rôle. L\'aperçu utilise des données fictives : aucune donnée réelle n\'est affichée, rien n\'est enregistré, et vous pouvez tout essayer.</p>'
    +'<div class="sup-seg" role="group" aria-label="Rôle">'+Object.keys(SUP_ROLES).map(function(k){return '<button type="button" data-action="sup-role" data-id="'+k+'" aria-pressed="'+(SUP.role===k)+'">'+esc(SUP_ROLES[k].label)+'</button>'}).join('')+'</div>'
    +'<div class="sup-cols"><div><h3>Voit <span class="pill">'+esc(r.pill)+'</span></h3>'+supList(r.sees)+'</div><div><h3>Peut</h3>'+supList(r.can)+'</div><div><h3>Ne voit pas</h3>'+supList(r.no)+'</div></div>'
    +'<div class="sup-seg" role="group" aria-label="Affichage"><button type="button" data-action="sup-w" data-id="desktop" aria-pressed="'+(SUP.w==='desktop')+'">Ordinateur</button><button type="button" data-action="sup-w" data-id="tablet" aria-pressed="'+(SUP.w==='tablet')+'">Tablette</button><button type="button" data-action="sup-w" data-id="mobile" aria-pressed="'+(SUP.w==='mobile')+'">Mobile</button></div>'
    +'<div class="sup-frame" data-w="'+(SUP.w==='mobile'?390:SUP.w==='tablet'?820:1280)+'"><iframe title="Aperçu : '+esc(r.label)+'" src="'+esc(src)+'" loading="lazy"></iframe></div></section>';
  setTimeout(supFit,0);
  return h
}
/* L'aperçu est rendu à sa vraie largeur (ordinateur 1280, tablette 820, mobile 390) puis réduit pour tenir dans la page : il affiche ainsi la même mise en page que le site. */
function supFit(){
  var f=document.querySelector('.sup-frame'),i=f&&f.querySelector('iframe');if(!f||!i)return;
  var w=+f.getAttribute('data-w')||1280,H=Math.max(520,Math.min(860,Math.round(innerHeight*0.78)));
  f.style.width='100%';var avail=f.clientWidth;if(!avail)return;
  var k=Math.min(1,avail/w);
  f.style.width=(Math.round(w*k)+2)+'px';f.style.height=(H+2)+'px';
  i.style.width=w+'px';i.style.height=Math.round(H/k)+'px';i.style.transform=k<1?'scale('+k+')':'none'
}
if(!window.__supFitBound){window.__supFitBound=true;window.addEventListener('resize',function(){supFit()})}
function viewSupport(){return adminHead('Support','Bugs et demandes de support des utilisateurs.')+viewFeedbackAdmin()+'</div>'}
function viewSettings(){
  var h=adminHead('Administration','Comptes, coachs, programmations et supervision.');
  var tabs=[['users','Athlètes'],['coachs','Coachs'],['progs','Programmations'],['supervision','Supervision']];
  var body=adminTab==='users'?viewAdminUsers():adminTab==='coachs'?viewAdminCoachs():adminTab==='progs'?viewAdminProgs():viewSupervision();
  h+='<div class="adm-layout"><nav class="adm-tabs" aria-label="Administration">'+tabs.map(function(t){return '<button type="button" data-action="adm-tab" data-id="'+t[0]+'"'+(adminTab===t[0]?' aria-current="page"':'')+'>'+t[1]+'</button>'}).join('')+'</nav><div class="adm-body">'+body+'</div></div>';
  return h+'</div>'
}
"""
sub(r"function viewSettings\(\)\{.*?\n\}\n(?=/\* ---------- Gmail)", NEWVIEW)
lit("  if(act==='menu-toggle'){","""  if(act==='adm-tab'){adminTab=id;AU.edit=null;AP.edit=null;if(id==='progs')AP.loaded=false;window.__editCoach=null;window.__editKind=null;if(id==='users')AU.loaded=false;render(true);return}
  if(apAct(act,id))return;
  if(act==='sup-role'){SUP.role=id;render(true);return}
  if(act==='sup-w'){SUP.w=id;render(true);return}
  if(act==='au-edit'){AU.edit=id;render(true);return}
  if(act==='ath-open'){window.__editCoach=id;window.__editKind='ath';window.__editCard=null;window.__editProfile=null;adminTab='users';render(true);window.MFT_API.refreshCards().then(function(){render(true)});return}
  if(act==='ath-back'){window.__editCoach=null;window.__editKind=null;AU.loaded=false;render(true);return}
  if(act==='au-susp'){confirmDel('au-susp:'+id,function(){auSusp(id,true)});return}
  if(act==='au-unsusp'){auSusp(id,false);return}
  if(act==='coach-open'){window.__editKind='coach';window.__editCoach=id;window.__editCard=null;window.__editProfile=null;adminTab='coachs';render(true);window.MFT_API.refreshCards().then(function(){render(true)});return}
  if(act==='coach-back'){window.__editCoach=null;window.__editKind=null;AU.loaded=false;render(true);return}
  if(act==='rev-del'){window.MFT_API.delReviewById(id).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Avis supprimé.');render(true)},function(){toast('Suppression impossible.')});return}
  if(act==='au-page'){var pp=String(id).split(':');if(AU.s[pp[0]]){AU.s[pp[0]].p=parseInt(pp[1],10)||1;auRefresh(pp[0])}return}
  if(act==='au-cancel'){AU.edit=null;render(true);return}
  if(act==='au-refresh'){AU.loaded=false;render(true);return}
  if(act==='au-reset'){confirmDel('au-reset:'+id,function(){auCall('reset',{id:id},'Mot de passe réinitialisé : un e-mail avec un mot de passe temporaire est parti.')});return}
  if(act==='au-del'){confirmDel('au-del:'+id,function(){auCall('delete',{id:id},'Compte supprimé. Cette adresse peut être réutilisée.')});return}
  if(act==='menu-toggle'){""")
lit("  if(RO)return;\n  if(kind==='mail'){","  if(kind==='au-edit'){auSave(fd);return}\n  if(kind==='ap-edit'){apSave(fd);return}\n  if(kind==='my-coach'){myCoachSave(fd);return}\n  if(kind==='prog-add'){progAdd();return}\n  if(kind==='review'){reviewSave(fd);return}\n  if(RO)return;\n  if(kind==='mail'){")
lit("  if(r==='utilisateurs')resolveNames(","  if(r==='administration'){if(lastR!=='administration')AU.loaded=false;if(adminTab==='users'&&!AU.loaded)loadAU();if(adminTab==='progs'&&!AP.loaded)loadAP()}\n  if(r==='support'&&lastR!=='support')FB.list=null;\n  lastR=r;\n  if(r==='utilisateurs')resolveNames(")
lit("@media (prefers-reduced-motion:reduce)",""".adm-layout{display:grid;grid-template-columns:200px minmax(0,1fr);gap:16px;align-items:start}
.adm-tabs{display:flex;flex-direction:column;gap:4px;position:sticky;top:8px}
.adm-tabs button{text-align:left;background:transparent;border:1px solid transparent;border-radius:8px;padding:10px 12px;color:var(--ink);font:inherit;font-weight:600;cursor:pointer}
.adm-tabs button[aria-current="page"]{background:var(--accent-soft);color:var(--accent);border-color:var(--line)}
.adm-body{min-width:0;display:flex;flex-direction:column;gap:16px}
.acct-list{list-style:none;margin:0;padding:0}
.au-tools{margin:12px 0 4px}.au-search{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit}
.au-pager{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--line)}.au-pager .btn-o:disabled{opacity:.45;cursor:default}.au-pager .small{text-align:center;flex:1 1 140px}
.acct{display:flex;justify-content:space-between;align-items:flex-start;gap:10px 16px;flex-wrap:wrap;padding:12px 0;border-top:1px solid var(--line)}
.acct:first-child{border-top:0}
.au-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 260px;overflow-wrap:anywhere}
.au-act{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.au-form{display:flex;flex-direction:column;gap:12px;width:100%}
.link-row{display:flex;gap:8px}.link-row input{flex:1;min-width:0}
.cp{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden;display:flex;flex-direction:column;min-width:0}
.cp-banner{height:140px;background:linear-gradient(135deg,var(--accent-soft),var(--surface-2))}.cp-banner img{width:100%;height:100%;object-fit:cover;display:block}
.cp-head{display:flex;gap:14px;align-items:flex-end;padding:0 16px;margin-top:-40px;flex-wrap:wrap}
.cp-avatar{width:96px;height:96px;border-radius:12px;border:3px solid var(--surface);background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-size:38px;font-weight:700;overflow:hidden;flex:none}.cp-avatar img{width:100%;height:100%;object-fit:cover}
.cp-id{min-width:0;flex:1 1 200px;padding-bottom:4px}.cp-id h2{margin:0;overflow-wrap:anywhere}.cp-sub{color:var(--muted);font-size:14px}.cp-rate{font-size:14px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.cp-stars{color:var(--line);letter-spacing:1px}.cp-stars .on{color:#e0a100}
.cp-body{padding:14px 16px 18px;display:flex;flex-direction:column;gap:14px}.cp-bio,.cp-contact{margin:0;overflow-wrap:anywhere}
.cp-socials{display:flex;gap:8px;flex-wrap:wrap}.cp-soc{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface-2);color:var(--ink);text-decoration:none;font-size:14px;font-weight:600;max-width:100%}.cp-soc span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cp-soc:hover{border-color:var(--accent);color:var(--accent)}
.cp-sec{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line);padding-top:12px}.cp-sec h3{margin:0;font-size:16px}
.cp-progs,.cp-revs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.cp-progs li{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2)}.cp-progs li>div{min-width:0;flex:1 1 200px;overflow-wrap:anywhere}.cp-progs p{margin:2px 0 0;font-size:13px;color:var(--muted)}
.cp-revs li{padding:10px 12px;border:1px solid var(--line);border-radius:10px}.cp-revs p{margin:4px 0 0;overflow-wrap:anywhere}.cp-rh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px}
.cp-revform{margin-top:6px}.cp-revform h4{margin:0}
.coach-card.cp{padding:0}
@media (max-width:520px){.cp-banner{height:100px}}
.coach-card{display:flex;flex-direction:column;gap:2px;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2)}
.coach-card span{font-size:13px}
#auth .seg{display:flex;gap:6px}#auth .seg button{flex:1;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--ink);font:inherit;font-weight:600;cursor:pointer}#auth .seg button[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent)}
@media (max-width:720px){.adm-layout{grid-template-columns:minmax(0,1fr)}.adm-tabs{flex-direction:row;overflow-x:auto;position:static}.adm-tabs button{white-space:nowrap}}
@media (prefers-reduced-motion:reduce)""")
# 13. rôles distincts : Admin (comptes) et Coach (programmation, lien d'inscription, profil public)
lit("var MENU=[['Utilisateurs','utilisateurs','Accès et rôles'],['Coach','coach','Programmation des séances'],['Administration','administration','Vue coaché et niveaux d\\'accès']];",
"""function menuItems(){
  if(window.__role==='admin')return [['Administration','administration','Comptes, coachs et accès'],['Support','support','Tickets : bugs et demandes']];
  return [['Coach','coach','Programmation des séances'],['Athlètes','utilisateurs','Mes athlètes et lien d\\'inscription'],['Programmations publiques','publiques','Ouvertes à tous'],['Mon profil coach','monprofil','Photo, programmations, avis']];
}""")
lit("var m=MENU.find(","var m=menuItems().find(")
lit("}).join('')+'</ul>';","}).join('')+(window.__role==='admin'?'<li class=\"menu-out-li\"><button type=\"button\" class=\"menu-out\" data-action=\"logout\"><b>Se déconnecter</b></button></li>':'')+'</ul>';")
lit("""<p class="muted">'+sub+'</p></div></div>'}""","""<p class="muted">'+sub+'</p></div>'+(window.__role==='admin'?'<button type="button" class="btn-o adm-logout" data-action="logout">Se déconnecter</button>':'')+'</div>'}""")
lit("'+MENU.map(function(m){","'+menuItems().map(function(m){")
lit("var ok=acc.kind==='admin'?['coach','utilisateurs','notifications','administration','coache','records','profil']:['coache','records','profil'];",
    "var ok=acc.kind==='admin'?(window.__role==='admin'?['administration','support']:['coach','utilisateurs','publiques','monprofil','prs','athprofil','coache','records','profil'].concat(SETR)):['coache','chrono','records','profil','moncoach','publiques'].concat(SETR);")
lit("r==='utilisateurs'?viewUsers():r==='notifications'?viewNotifs():viewSettings()","r==='support'?viewSupport():r==='utilisateurs'?viewUsers():r==='monprofil'?viewMyCoach():r==='publiques'?viewPublic():r==='prs'?viewAthPR():r==='athprofil'?viewAthProfile():SETR.indexOf(r)>=0?viewSet(r):viewSettings()")
lit('<span class="eyebrow">Espace coach</span><h1>\'+t+\'</h1>','<span class="eyebrow">\'+(window.__role===\'admin\'?\'Administration\':\'Espace coach\')+\'</span><h1>\'+t+\'</h1>')
lit("  var h=adminHead('Utilisateurs','Les personnes qui ont accès à MyFitTrack.');",
"""  var h=adminHead('Athlètes','Vos athlètes et votre lien d\\'inscription.');
  h+='<section class="panel"><div class="panel-h"><h2>Votre lien d\\'inscription</h2></div><p class="small muted">Envoyez ce lien à vos coachés : ils créent leur compte et sont rattachés à vous automatiquement, avec accès à votre programmation.</p><div class="link-row"><input id="coach-link" readonly value="'+esc(coachLink())+'" aria-label="Lien d\\'inscription"><button type="button" class="btn-o" data-action="copy-link">Copier</button></div></section>';""")
sub(r"  h\+='<div class=\"add-acc\">.*?\n  return h\+'</div></section></div>'","  return h+'</section></div>'")
lit("""    +'<label>Rôle<select data-req-role="'+esc(r.id)+'">'+roleOpts('coache')+'</select></label>'\n    +'<div class="req-actions">'""",
"""    +'<label>Rôle<select data-req-role="'+esc(r.id)+'">'+roleOpts('coache')+'</select></label>'\n    +'<label>Profil<select data-req-ath="'+esc(r.id)+'"><option value="">Nouveau profil</option>'+athOpts('')+'</select></label>'\n    +'<div class="req-actions">'""")
sub(r"else if\(act==='req-ok'\)\{.*?\n  \}\n(?=  else if\(act==='gm-connect'\))",
"""else if(act==='req-ok'){
    var rr=document.querySelector('[data-req-role="'+id+'"]'),ra=document.querySelector('[data-req-ath="'+id+'"]');
    var rq=S.requests.find(function(x){return x.id===id});if(!rq)return;
    var role='coache',existing=ra&&ra.value?ra.value:'';
    var link=function(aid){put('members',{id:id,role:role,athleteId:aid,addedAt:Date.now()}).then(function(ok){if(ok){render(true);toast('Accès accordé.')}})};
    var fresh=function(){var na={id:uid(),name:((rq.firstName||'')+' '+(rq.lastName||'')).trim()||rq.email||'Coaché',sport:'',goal:'',createdAt:Date.now()};put('athletes',na).then(function(ok0){if(ok0)link(na.id)})};
    if(existing)link(existing);
    else if(rq.athleteId&&role==='coache')window.MFT_API.adoptAthlete(id).then(function(aid){if(aid)link(aid);else fresh()},fresh);
    else fresh()
  }
""")
lit("  if(act==='menu-toggle'){","""  if(act==='prog-del'){window.MFT_API.delProgram(id).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Programmation supprimée.');render(true)},function(){toast('Suppression impossible.')});return}
  if(act==='review-del'){var cc=window.__coachCard;if(cc)window.MFT_API.delReview(cc.id).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Avis supprimé.');render(true)},function(){toast('Suppression impossible.')});return}
  if(act==='img-clear'){window.MFT_API.clearCoachImage(id).then(function(){return window.MFT_API.refreshCards()}).then(function(){toast('Image retirée.');render(true)},function(){toast('Action impossible.')});return}
  if(act==='copy-link'){var li=document.getElementById('coach-link');if(li){var done=function(){toast('Lien copié.')};try{navigator.clipboard.writeText(li.value).then(done,function(){li.select();toast('Sélectionné : copiez avec Ctrl+C.')})}catch(e){li.select();toast('Sélectionné : copiez avec Ctrl+C.')}}return}
  if(act==='menu-toggle'){""")
lit("function varChips(aid){","function varChips(aid){return recVarChips(aid)}\nfunction varChipsOld(aid){")
lit("function viewAsPanel(){","""function coachLink(){return location.origin+location.pathname.replace(/admin\\/?$/,'')+'?coach='+(myId||'')}
function viewAsPage(){return adminHead('Changer de vue','Affichez MyFitTrack comme un de vos coachés le voit.')+viewAsPanel()+'</div>'}
""" + I18N_JS + open("src/coach_profile.js",encoding="utf-8").read() + open("src/records_view.js",encoding="utf-8").read() + open("src/settings_menu.js",encoding="utf-8").read() + open("src/timer_view.js",encoding="utf-8").read() + """function viewAsPanel(){""")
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
.auth-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:stretch}.auth-pair button{width:100%;min-width:0;margin:0;padding:12px 8px;line-height:1.2;text-align:center;overflow-wrap:anywhere}
.auth-links{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.ok-msg{color:var(--ok);font-size:14px}
.msg:empty{display:none}
"""
lit("@media (prefers-reduced-motion:reduce)",css+"@media (prefers-reduced-motion:reduce)")
assert 'id="app"' in s or "id='app'" in s, 'app container'
s=s.replace('<main id="app"','<div id="auth"></div><main id="app"',1) if '<main id="app"' in s else s
# 14. « Gérer mes athlètes » : PR, retrait du rattachement, pas de vue athlète
sub(r"<h2>Gérer les accès</h2><span class=\"muted small num\">'\+\(reqs\.length\+mem\.length\)\+' utilisateur'\+\(reqs\.length\+mem\.length>1\?'s':''\)\+'</span></div>'\n\s*\+'<p class=\"small muted\">.*?</p>';",
    "<h2>Gérer mes athlètes</h2><span class=\"muted small num\">'+mem.length+' athlète'+(mem.length>1?'s':'')+'</span></div>'\n    +'<p class=\"small muted\">Consultez les records de vos athlètes ou retirez-en un. Retirer un athlète supprime son rattachement à vous et ses séances ; ses records (ses statistiques) sont conservés.</p>';")
lit("""<p class="muted">Aucun utilisateur pour l\\'instant. Les personnes qui créent un compte apparaissent ici.</p>""","""<p class="muted">Aucun athlète pour l\\'instant. Partagez votre lien d\\'inscription : vos athlètes apparaissent ici dès leur inscription.</p>""")
lit("""    +'<div>'+delBtn('member',m.id,'Retirer l\\'accès')+'</div></li>'
}""","""    +'<div class="mem-act"><button type="button" class="btn-o" data-action="mem-pr" data-id="'+esc(m.id)+'">'+(prOpen[m.id]?'Masquer les PR':'Voir les PR')+'</button>'+delBtn('member',m.id,'Retirer de mes athlètes')+'</div>'+(prOpen[m.id]?prPanel(m):'')+'</li>'
}
var prOpen={};
function prPanel(m){
  var g=m.athleteId?groups(m.athleteId).sort(function(a,b){return a.exercise.localeCompare(b.exercise,'fr')}):[];
  return '<div class="mem-pr">'+(g.length?'<ul>'+g.map(function(x){return '<li><b>'+esc(x.exercise)+'</b><span class="v">'+esc(fmtVal(x.best.value,x.unit))+'</span><span class="small muted">'+esc(fmtLong(x.best.date))+'</span></li>'}).join('')+'</ul>':'<p class="muted small">Aucun record enregistré pour l\\'instant.</p>')+'</div>'
}""")
lit("toast('Accès retiré.')","toast('Athlète retiré.')")
lit("  if(act==='prog-del'){","  if(progAct(act,id,b))return;\n  if(act==='prog-del'){")
lit(".coach-card{display:flex",""".sup-seg{display:flex;gap:6px;flex-wrap:wrap}.sup-seg button{padding:8px 14px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--ink);font:inherit;font-weight:600;cursor:pointer}.sup-seg button[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent);border-color:var(--accent)}
.sup-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.sup-cols h3{margin:0 0 6px;font-size:15px}.sup-list{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:14px}
.sup-frame{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg);margin:0 auto;width:100%;max-width:100%;position:relative}.sup-frame iframe{display:block;border:0;width:100%;height:clamp(520px,78vh,860px);transform-origin:0 0}
.demo-bar{background:var(--accent-soft);color:var(--accent);text-align:center;font-size:13px;font-weight:600;padding:6px 12px}
@media (max-width:620px){.top-r{flex-wrap:nowrap}.top-r .burger{min-width:0}.burger-btn{min-width:0}.burger-btn span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.logout{padding:0 10px;font-size:13px}}
:root{--ath-w:480px}
@media (min-width:700px){:root{--ath-w:680px}}
@media (min-width:1100px){:root{--ath-w:860px}}
.ath-shell:not(.wide){max-width:var(--ath-w)}.bar{max-width:var(--ath-w)}
@media (min-width:1100px){.ath-shell:not(.wide) .grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}}
@media (max-width:380px){.auth-card{padding:20px}.brand{font-size:26px}.brand small{display:none}.cp-head{padding:0 12px}.cp-body{padding:12px}}
@media (pointer:coarse){.link,.btn-o,.btn-g,.adm-tabs button,.sup-seg button,.cp-soc,.logout{min-height:44px}.link{padding:10px 6px}.au-act,.mem-act{gap:6px 14px}select,input,textarea{font-size:16px}}
@media (max-height:480px) and (orientation:landscape){.bar{position:static;transform:none;max-width:none;border-radius:12px;margin-top:12px}body.ath-mode{padding-bottom:16px}}
.mem{flex-wrap:wrap}.mem-act{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.mem-pr{flex:1 1 100%;border-top:1px solid var(--line);padding-top:10px}.mem-pr ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.mem-pr li{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}.mem-pr li b{flex:1 1 140px;min-width:0;overflow-wrap:anywhere}.mem-pr .v{font-weight:700;font-variant-numeric:tabular-nums}
.coach-card{display:flex""")
lit("var ATH=r==='coache'||r==='records'||r==='profil';","var ATH=r==='coache'||r==='chrono'||r==='records'||r==='profil'||r==='moncoach'||(r==='publiques'&&window.__role!=='coach')||(SETR.indexOf(r)>=0&&window.__role!=='coach');")
lit("r==='profil'?viewProfil():","r==='chrono'?viewChrono():r==='profil'?viewProfilRO():r==='moncoach'?viewMonCoach():SETR.indexOf(r)>=0?viewSet(r):")
lit("(ATH?bottomBar(r):'')","(ATH?bottomBar(r==='moncoach'||SETR.indexOf(r)>=0?'profil':r):'')")
lit("  if(kind==='my-coach'){myCoachSave(fd);return}","  if(kind==='my-coach'){myCoachSave(fd);return}\n  if(kind==='my-ath'){athSave(fd);return}\n  if(kind==='adm-ath'){admAthSave(fd);return}\n  if(kind==='set-pwd'){setPwdSave(fd);return}\n  if(kind==='set-del'){setDelSave(fd);return}\n  if(kind==='set-pause'){setPauseSave(fd);return}\n  if(kind==='set-bug'){setFeedbackSave(fd,'bug');return}\n  if(kind==='set-contact'){setFeedbackSave(fd,'contact');return}")

# 16. Coach : même navigation que l'athlète (barre en bas / menu latéral)
lit("    tabs.hidden=false;tabs.className='burger';","    if(window.__role==='coach'){tabs.hidden=true;tabs.innerHTML='';return}\n    tabs.hidden=false;tabs.className='burger';")
lit("document.body.classList.toggle('ath-mode',ATH);","var CM=window.__role==='coach'&&(r==='coach'||r==='utilisateurs'||r==='publiques'||r==='monprofil'||r==='prs'||r==='athprofil'||SETR.indexOf(r)>=0);document.body.classList.toggle('coach-mode',CM);document.body.classList.toggle('ath-mode',ATH||CM);")
lit("+(ATH?bottomBar(r==='moncoach'||SETR.indexOf(r)>=0?'profil':r):'')","+(ATH?bottomBar(r==='moncoach'||SETR.indexOf(r)>=0?'profil':r):'')+(CM?coachBar(r==='prs'||r==='athprofil'?'utilisateurs':SETR.indexOf(r)>=0?'monprofil':r):'')")
lit("document.body.classList.remove('ath-mode','ath-only');","document.body.classList.remove('ath-mode','ath-only','coach-mode');")
lit("function wodCard(s){","""function coachBar(r){
  var people='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.700 1.900 6.500 5.500"/><circle cx="17" cy="9" r="2.800"/><path d="M17 14.300c2.300.2 4 1.800 4.600 4.700"/></svg>';
  var calUser='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4"/><circle cx="12" cy="12.200" r="2.100"/><path d="M8.300 19c.5-2.100 2-3.200 3.700-3.200s3.200 1.100 3.700 3.200"/></svg>';\n  var items=[['coach','Programmation',ICONS.cal],['publiques','<span class="l-full">Programmations publiques</span><span class="l-short">Publiques</span>',calUser],['utilisateurs','Athlètes',people],['monprofil','Mon profil',ICONS.user]];
  return '<nav class="bar bar4" aria-label="Navigation coach">'+items.map(function(i){return '<a href="#'+i[0]+'"'+(r===i[0]?' aria-current="page"':'')+'>'+i[2]+'<span>'+i[1]+'</span></a>'}).join('')+'</nav>'
}
function wodCard(s){""")

# 17. Athlète : initiales du coach, coach - programmation, choix du coach / de la programmation
lit("<header class=\"hero\"><div class=\"hero-top\"><span class=\"avatar sm hero-av\" aria-hidden=\"true\">'+esc(initials(a?a.name:''))+'</span>","<header class=\"hero\"><div class=\"hero-top\">'+heroAv(a)+'")
lit("  var sub=esc(a.name)+(a.sport?' · '+esc(a.sport):'')+(RO?' · lecture seule':'');\n  var h='<div class=\"ath-shell\">'+heroHtml(esc(dayTitle()),sub,","  var sub=(ACC.kind==='admin'||RO)?esc(a.name)+(a.sport?' · '+esc(a.sport):'')+(RO?' · lecture seule':''):coachLine();\n  var h='<div class=\"ath-shell\">'+heroHtml(esc(dayTitle()),sub,")
lit("+(CM?coachBar(r==='prs'||r==='athprofil'?'utilisateurs':SETR.indexOf(r)>=0?'monprofil':r):'')","+(CM?coachBar(r==='prs'||r==='athprofil'?'utilisateurs':SETR.indexOf(r)>=0?'monprofil':r):'')+cpickHtml()")
lit("  if(act==='menu-toggle'){","  if(cpickAct(act,id))return;\n  if(pdAct(act,id))return;\n  if(act==='menu-toggle'){")

lit("function viewUsers(){\n  if(!usingDb","function viewUsersList(){\n  if(!usingDb")
lit("mem.map(memberRow).join('')","mem.map(typeof memberRowC==='function'?memberRowC:memberRow).join('')")
lit("names[id]={name:p.name||'',guest:!!p.guest}","if(!names[id])window.__nmNew=1;names[id]={name:p.name||'',guest:!!p.guest,avatar:p.avatar||''}")
lit("if(n)el.textContent=n.name||'Personne non identifiée'});","if(n)el.textContent=n.name||'Personne non identifiée'});\n    if(window.__nmNew){window.__nmNew=0;if(window.__role==='coach'&&(location.hash||'')==='#utilisateurs')render(true)}")
lit(".mem{flex-wrap:wrap}",".mem-id{display:flex;align-items:center;gap:10px;min-width:0}.mem-id b{overflow-wrap:anywhere}.cp-avatar.sm{width:40px;height:40px;border-width:1px;border-radius:50%;font-size:16px;flex:none;overflow:hidden}.cp-avatar.sm img{width:100%;height:100%;object-fit:cover}\n.ut-progs,.ut-fol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.ut-prog{border:1px solid var(--line);border-radius:12px;background:var(--surface-2);padding:6px}.ut-head{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;color:var(--ink);font:inherit;text-align:left;padding:8px;cursor:pointer;min-width:0}.ut-head .cp-t{flex:1;min-width:0}.ut-fol{padding:4px 8px 8px}.ut-empty{padding:0 10px 8px}.ut-menu .roster{display:flex;flex-direction:column;gap:6px}.ut-menu .ath{display:block;width:100%;text-align:left}.ut-menu .ath b{display:block;white-space:normal}.ut-fol .mem{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 4px}.ut-fol .mem .mem-act{margin-left:auto}\n/* Options : menu à gauche sur tous les écrans */\n.split.opt-split{grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:12px}\n@media(max-width:900px){.split.opt-split{grid-template-columns:minmax(0,34%) minmax(0,1fr);gap:10px}.opt-split>.ut-menu{padding:12px 8px;position:sticky;top:8px}.opt-split>.ut-menu .panel-h h2{font-size:16px}.opt-split>.ut-menu .ath{padding:10px 8px}.opt-split>.ut-menu .ath b{font-size:13px;overflow-wrap:anywhere;hyphens:auto}.opt-split>.col>.panel{padding:14px 12px}.opt-split .seg button{padding-left:4px;padding-right:4px;font-size:13px}}\n.mem{flex-wrap:wrap}")

lit("function viewRecords(){\n  if(!sortedAthletes().length)return noAthletes();\n  var a=athlete(sel.me),g=groups(a.id);\n  if(recOpen===null)","function viewRecordsOld(){\n  if(!sortedAthletes().length)return noAthletes();\n  var a=athlete(sel.me),g=groups(a.id);\n  if(recOpen===null)")
lit("    else{var sp=exv.split('|');name=sp[0];unit=sp[1]}","    else{var sp=exv.split('|');name=sp[0];unit=sp[1];var ex0=groups(sel.me).find(function(g){return recNorm(g.exercise)===recNorm(sp[0])&&g.unit===sp[1]});if(ex0)name=ex0.exercise}")
lit("function progAct(act,id,el){\n  if(utAct(act,id,el))return true;","function progAct(act,id,el){\n  if(utAct(act,id,el))return true;\n  if(recAct(act,id))return true;")
lit(".mem{flex-wrap:wrap}",""".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.rc-panel{display:flex;flex-direction:column;gap:12px}.rc-search input{width:100%}
.rc-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.rc-tabs::-webkit-scrollbar,.rc-chips::-webkit-scrollbar{display:none}
.rc-tabs button{flex:none;padding:10px 13px;border-radius:999px;border:0;background:transparent;color:var(--ink);font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.rc-tabs button[aria-pressed="true"]{background:var(--ink);color:var(--surface)}
.rc-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}
.rc-chip{flex:none;padding:9px 16px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:1px solid color-mix(in srgb,var(--c,var(--ink)) 35%,transparent);background:color-mix(in srgb,var(--c,var(--ink)) 14%,transparent);color:var(--c,var(--ink))}
.rc-chip.all{--c:var(--ink)}.rc-chip[aria-pressed="true"]{background:var(--c);color:var(--surface);border-color:var(--c)}
.rc-cat h3{display:flex;align-items:center;gap:10px;margin:14px 0 4px;font-size:20px}.rc-dot{width:9px;height:9px;border-radius:50%;background:var(--c)}
.rc-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}.rc-row{border-bottom:1px solid var(--line)}
.rc-head{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:14px 4px;background:none;border:0;color:var(--ink);font:inherit;font-size:17px;text-align:left;cursor:pointer;min-height:48px}
.rc-n{min-width:0;overflow-wrap:anywhere}.rc-v{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.rc-body{padding:0 4px 14px;display:flex;flex-direction:column;gap:10px}.rc-form{display:flex;flex-direction:column;gap:10px}
.mem{flex-wrap:wrap}""")

# 18. Programmations publiques = même interface que Programmation (une programmation est un "athlète" de type programme)
lit("function sortedAthletes(){return S.athletes.slice()","function sortedAthletes(){return S.athletes.filter(function(a){return !a.program}).slice()")
lit("  var a=athlete(sel.coach),detail;\n  if(!dayISO)dayISO=today();","  var a=athlete(sel.coach),detail;\n  if(a&&a.program){a=list[0]||null;sel.coach=a?a.id:null}\n  if(!dayISO)dayISO=today();")
lit("  if(cpickAct(act,id))return;","  if(cpickAct(act,id))return;\n  if(progAct(act,id))return;")
lit("  }else if(kind==='athlete'){","  }else if(progForm(kind,f,val)){\n  }else if(kind==='athlete'){")
lit("PROG_LV_PLACEHOLDER","") if False else None

lit("  var items=[['coache','Séances',ICONS.cal],['records','Records',ICONS.cup],['profil','Profil',ICONS.user]];\n  return '<nav class=\"bar\" aria-label=\"Navigation athlète\">'","  var items=[['chrono','<span class=\"l-xfull\">Chronomètre</span><span class=\"l-xshort\">Chrono</span>','<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"13.500\" r=\"7.500\"/><path d=\"M12 13.500V9M9.500 2.500h5\"/></svg>'],['coache','Séances',ICONS.cal],['publiques','<span class=\"l-full\">Programmations publiques</span><span class=\"l-short\">Publiques</span>','<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M8 3v4M16 3v4\"/><circle cx=\"12\" cy=\"12.200\" r=\"2.100\"/><path d=\"M8.300 19c.5-2.100 2-3.200 3.700-3.200s3.200 1.100 3.700 3.200\"/></svg>'],['records','Records',ICONS.cup],['profil','Profil',ICONS.user]];\n  return '<nav class=\"bar bar4 bar5\" aria-label=\"Navigation athlète\">'")

# 15. Espace athlète : mise en page adaptée (mobile : colonne ; tablette/ordinateur : menu latéral et deux colonnes)
sub(r"  if\(list\.length\)\{h\+=list\.map\(wodCard\)\.join\(''\)\}\n  else\{.*?\n  return h\+'</div>'\n\}",
"""  h+='<div class="ath-grid'+(late.length?'':' solo')+'"><div class="g-main">';
  if(list.length){h+=list.map(wodCard).join('')}
  else{
    h+='<section class="empty"><b>Rien de prévu ce jour</b><span>'+(nxt?'Prochaine séance : '+esc(fmtLong(nxt.date))+' · '+esc(nxt.title):'Votre coach n\\'a pas encore programmé de séance.')+'</span>'
      +(nxt?'<button type="button" class="btn-o" data-action="pick-day" data-id="'+esc(nxt.date)+'">Voir cette séance</button>':'')+'</section>'
  }
  h+='</div>';
  if(late.length){
    h+='<aside class="g-side"><section class="panel"><div class="panel-h"><h2>À rattraper</h2><span class="pill warn num">'+late.length+'</span></div><ul class="late">'
      +late.map(function(s){return '<li><button type="button" class="late-b" data-action="pick-day" data-id="'+esc(s.date)+'"><span><b>'+esc(s.title)+'</b><small class="muted">'+esc(fmtLong(s.date))+'</small></span><span class="pill warn">En retard</span></button></li>'}).join('')+'</ul></section>'
  }
  return h+'</aside></div></div>'
}""")
lit("""  var h='<div class="ath-shell">'+heroHtml('Mes records',esc(a.name)+' · '+g.length+' exercice'+(g.length>1?'s':'')+' suivi'+(g.length>1?'s':'')+(RO?' · lecture seule':''));""",
    """  var sideOpen=false,h='<div class="ath-shell">'+heroHtml('Mes records',esc(a.name)+' · '+g.length+' exercice'+(g.length>1?'s':'')+' suivi'+(g.length>1?'s':'')+(RO?' · lecture seule':''))+'<div class="ath-grid"><div class="g-main">';""")
lit("""    h+='<section class="panel"><div class="panel-h"><h2>Historique</h2>""","""    sideOpen=true;h+='</div><aside class="g-side"><section class="panel"><div class="panel-h"><h2>Historique</h2>""")
s=re.sub(r"(h\+='<section class=\"empty\"><b>Aucun record pour '.*?</section>'\n  \}\n)  return h\+'</div>'\n\}",lambda m:m.group(1)+"  return h+(sideOpen?'</aside>':'</div>')+'</div></div>'\n}",s,count=1,flags=re.S)
lit("""  var h='<div class="ath-shell">'+heroHtml('Profil','');""","""  var h='<div class="ath-shell">'+heroHtml('Profil','')+'<div class="ath-grid"><div class="g-main">';""")
lit("""</div></section>';
  h+='<section class="panel"><div class="panel-h"><h2>Apparence</h2>""","""</div></section>';
  h+='</div><aside class="g-side"><section class="panel"><div class="panel-h"><h2>Apparence</h2>""")
s=re.sub(r"h\+='<section class=\"panel\"><div class=\"who\">.*?records suivis</span></div></div></section>';",lambda m:"h+=athleteCardHtml(a)+athleteEditHtml();",s,count=1,flags=re.S)
assert 'athleteCardHtml(a)' in s
s=re.sub(r"(vous gérez vos séances et vos records\.'\)\+'</p></section>';\n)(.*?)  return h\+'</div>'\n\}",lambda m:m.group(1)+m.group(2)+"  return h+'</aside></div></div>'\n}",s,count=1,flags=re.S)
lit(".mem{flex-wrap:wrap}",""".ath-grid{display:flex;flex-direction:column;gap:14px;min-width:0}.g-main,.g-side{display:flex;flex-direction:column;gap:14px;min-width:0}
.coach-chip{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);color:var(--ink);text-decoration:none;margin-bottom:12px;min-width:0}.coach-chip b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.coach-chip:hover{border-color:var(--accent)}.coach-chip .chev{font-size:22px;color:var(--muted)}
.cp-avatar.sm{width:44px;height:44px;border-radius:50%;border-width:0;font-size:18px}
.hero-av-b{border:0;cursor:pointer;font:inherit;font-weight:700;padding:0}.hero-av-b:hover{filter:brightness(1.15)}.hero-av-b:focus-visible{outline:2px solid var(--hero-ink);outline-offset:2px}
.cp-modal{position:fixed;inset:0;z-index:60;background:rgba(10,15,30,.55);display:flex;align-items:flex-end;justify-content:center;padding:0}
.cp-sheet{background:var(--surface);color:var(--ink);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px}
@media (min-width:700px){.cp-modal{align-items:center}.cp-sheet{border-radius:18px;max-height:84vh}}
.cp-cur b{white-space:normal}.cp-cur{flex-wrap:wrap}
.vc-det{margin:10px 0}.vc-det summary{cursor:pointer;font-weight:600;padding:6px 0}.vc-t{margin:10px 0 4px}.chip.vc-none{opacity:.6}.chip code{font-size:12px}.rc-varline{margin:6px 0}.rc-varline code{background:var(--surface-2);padding:2px 6px;border-radius:6px}
.tm-list{display:flex;flex-direction:column;gap:10px;max-width:400px;margin:6px auto;width:100%}
.tm-pill{border-radius:999px;font-weight:800;font-size:18px;line-height:1;font-family:inherit;letter-spacing:.05em;padding:16px 18px;cursor:pointer;width:100%;text-transform:uppercase;border:1px solid var(--line)}
.tm-pill:active{transform:scale(.98)}
.tm-cfg{display:flex;flex-direction:column;align-items:center;gap:18px;max-width:440px;margin:10px auto;width:100%;text-align:center}
.tm-title{font-size:30px;font-weight:800;letter-spacing:.03em;margin:4px 0 0;text-transform:uppercase}
.tm-grp{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
.tm-lead{margin:0;font-size:17px;font-weight:600}
.tm-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 22px}
.tm-bx{display:flex;align-items:center;gap:10px;font-size:17px;font-weight:600}
.tm-bx input{width:68px;height:56px;min-height:56px;padding:0;text-align:center;font-size:26px;font-weight:700;font-variant-numeric:tabular-nums;border-radius:14px;border:2px solid var(--accent);background:transparent;color:var(--ink);-moz-appearance:textfield}
.tm-bx input::-webkit-outer-spin-button,.tm-bx input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.tm-notes-btn{display:inline-flex;align-items:center;gap:8px;background:none;border:0;color:var(--ink);font:inherit;font-weight:600;font-size:15px;cursor:pointer;padding:6px 8px}
.tm-notes-ed{width:100%;display:flex;flex-direction:column;gap:6px;text-align:left}
.tm-notes-ed textarea{width:100%;min-height:110px;resize:vertical;font-size:16px}
.tm-go{font-weight:800;font-size:15px;letter-spacing:.06em;text-transform:uppercase;padding:13px 22px;border-radius:999px;border:0;cursor:pointer;width:100%;max-width:340px}
html.tm-open,html.tm-open body{overflow:hidden}
.tm-run{--tm:#8198B3;position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column;padding:max(10px,env(safe-area-inset-top)) 16px max(10px,env(safe-area-inset-bottom))}
.tm-top{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;font-size:20px;letter-spacing:.04em;text-align:center;font-weight:600}
.tm-ib{background:none;color:#fff;border:0;width:44px;height:44px;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:50%}
.tm-head{text-align:center;margin-top:10px}
.tm-total{font-size:30px;font-weight:800;line-height:1.1}
.tm-last{font-size:17px;font-weight:600;min-height:24px;margin-top:4px;color:#F2F3F4}
.tm-ring{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;margin:6px 0}
.tm-svg{height:100%;max-height:min(86vw,440px);aspect-ratio:1;width:auto;max-width:100%}
.tm-tk{stroke:#3b3b3b;stroke-width:3;stroke-linecap:round}.tm-tk.on{stroke:var(--tm)}
.tm-dotg circle{fill:var(--tm)}
.wod-go{display:inline-flex;align-items:center;gap:8px;margin-top:10px;background:var(--accent);color:var(--accent-ink);border:0;border-radius:999px;font-weight:700;font-size:var(--fs-sm);padding:10px 18px;min-height:44px;cursor:pointer}
.wod-pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:10px 0}
.wod-pick .chip-btn{justify-content:center;font-weight:700}
.blk-wod{border-color:var(--accent)}
.wod-par{display:flex;flex-direction:column;gap:10px;margin:12px 0;padding:12px;border:1px dashed var(--accent);border-radius:12px}
.wp-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.wp-row b{font-size:var(--fs-sm)}
.wp-bx{display:flex;flex-direction:row;align-items:center;gap:6px;font-size:var(--fs-sm);margin:0}
.wp-bx input{width:76px;min-height:44px;text-align:center;font-variant-numeric:tabular-nums}
.tm-hit{position:absolute;inset:0;z-index:1;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tm-svg{pointer-events:none}
.tm-cb{display:none;flex-direction:column;align-items:center;gap:10px;margin-top:6px}
.tm-idle .tm-cb,.tm-paused .tm-cb{display:flex}
.tm-ic{display:none;width:60px;height:60px;border-radius:50%;background:#242424;color:var(--tm);align-items:center;justify-content:center}
.tm-idle .tm-ic-play,.tm-paused .tm-ic-pause{display:flex}
.tm-stop{display:none;position:relative;z-index:2;pointer-events:auto;background:#242424;color:#fff;border:0;border-radius:999px;font-size:15px;font-weight:700;padding:10px 22px;min-height:44px;cursor:pointer}
.tm-paused .tm-stop{display:block}
.tm-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;pointer-events:none}
.tm-phase{font-size:20px;font-weight:800;letter-spacing:.12em;color:var(--tm);min-height:24px}
.tm-time{font-size:min(21vw,11vh,100px);font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:var(--tm)}
.tm-sub{font-size:18px;min-height:24px;color:#F2F3F4}
.tm-bot{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;min-height:96px}
.tm-ctl{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.tm-ctl button,.tm-fin{background:#242424;color:#fff;border:0;border-radius:999px;font-size:15px;font-weight:700;padding:10px 22px;min-height:44px;cursor:pointer}
.tm-fin{background:var(--tm);color:#000}
.tm-cnt{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:14px;color:#F2F3F4}
.tm-cnt-b{width:84px;height:84px;min-height:84px;border-radius:50%;border:2px solid #6b6b6b;background:transparent;color:var(--tm);font-size:38px;font-weight:700;cursor:pointer;padding:0;line-height:1}
.tm-cnt-b:active{background:#1c1c1c}.tm-cnt-b:disabled{opacity:.5}
.tm-tog{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:#fff;font-family:inherit;font-size:18px;font-weight:600;padding:8px 0 2px;cursor:pointer;min-height:44px}
.tm-sheetp{flex:1;min-height:0;overflow:auto;margin:10px -4px 6px;padding:14px 16px;background:#151515;border-radius:16px;text-align:left}
.tm-sheetp h3{margin:0;font-size:22px;font-weight:800}
.tm-sheet-sub{margin:2px 0 10px;color:#929292;font-size:15px}
.tm-note{white-space:pre-wrap;overflow-wrap:anywhere;font-size:18px;line-height:1.45;color:#F2F3F4;margin:0 0 14px}
.tm-laps{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:17px}
.tm-laps td{padding:6px 8px 6px 0}.tm-laps .tm-d{text-align:right;font-weight:600}.tm-d.slow{color:#E39A8F}.tm-d.fast{color:#8CCBAE}.tm-st{color:#929292;font-size:14px;text-align:right;white-space:nowrap}
.tm-avg{margin:8px 0 0;color:#929292;font-size:16px;font-variant-numeric:tabular-nums}
.tm-sheeton .tm-svg,.tm-sheeton .tm-phase{display:none}
.tm-sheeton .tm-ring{flex:none;margin:0}.tm-sheeton .tm-center{position:static;gap:2px}
.tm-sheeton .tm-time{font-size:min(20vw,76px)}
.tm-sheeton .tm-head{margin-top:4px}.tm-sheeton .tm-total{font-size:20px}
.bar4{grid-template-columns:repeat(4,minmax(0,1fr))}@media (max-width:899px){.bar5{grid-template-columns:repeat(5,minmax(0,1fr))}.bar5 a span{font-size:10px}.bar4 a span{font-size:11px}.l-full{display:none}}@media (min-width:900px){.bar.bar4{grid-template-columns:minmax(0,1fr)}.bar4 a{min-width:0;white-space:normal}.l-short{display:none}.bar4 a{padding:12px 10px;gap:10px}.bar4 a span{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.2;font-size:14px}}.bar4 a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}.cp-pub .cp-t{flex:1 1 200px}
.cp-det{margin-top:8px;width:100%}.cp-det summary{cursor:pointer;font-weight:600;color:var(--accent);font-size:14px}.cp-sess{display:flex;flex-direction:column;gap:10px;margin-top:8px}.cp-sess .wod{margin:0;box-shadow:none}.cp-full{flex:1 1 100%;min-width:0}
.pd-sess{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;background:var(--surface-2)}.pd-blk{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.prog-view .wod-h .pill,.prog-view .wk .num,.prog-view .wk-bar{display:none}
.cp-pub{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)}
.cp-search{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.cp-search input{font-weight:400}
.cp-h3{margin:6px 0 0;font-size:16px}.cp-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.cp-opt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);color:var(--ink);font:inherit;cursor:pointer;min-width:0}
.cp-opt[aria-pressed="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.cp-opt:disabled{opacity:.6}
.cp-t{display:flex;flex-direction:column;min-width:0;flex:1}.cp-t b,.cp-t small{overflow-wrap:anywhere}
.mini-pr{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.mini-pr li{display:flex;justify-content:space-between;gap:12px;align-items:baseline;border-top:1px solid var(--line);padding-top:8px}.mini-pr li:first-child{border-top:0;padding-top:0}.mini-pr b{font-size:18px}
@media (min-width:900px){
  :root{--ath-w:1120px}
  body.coach-mode .top .brand{display:none}body.coach-mode .top{justify-content:flex-end}
  body.ath-mode{padding-left:248px;padding-bottom:28px}body.ath-mode .toast{bottom:24px}
  .bar{left:0;top:0;bottom:0;transform:none;width:232px;max-width:none;grid-template-columns:1fr;grid-auto-rows:min-content;align-content:start;gap:4px;border:0;border-right:1px solid var(--line);border-radius:0;padding:78px 12px 16px}
  .bar::before{content:"MyFitTrack";position:absolute;top:22px;left:24px;font-family:var(--font-display);font-weight:700;font-size:26px;letter-spacing:.02em;color:var(--ink)}
  .bar a{flex-direction:row;gap:12px;padding:12px 14px;font-size:15px;border-radius:12px}.bar a[aria-current="page"]{background:var(--ath-soft)}.bar svg{width:22px;height:22px}
  .ath-grid.solo{grid-template-columns:minmax(0,1fr)}
  .ath-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:18px;align-items:start}
  .g-side{position:sticky;top:16px}
  .hero{padding:22px 26px;border-radius:20px}.hero-top{grid-template-columns:36px minmax(0,1fr) 36px}.hero h1{text-align:left;font-size:34px}.hero-sub,.hero-month{text-align:left;font-size:14px}.hero-who{justify-content:flex-start}
  .day{padding:10px 0 9px}
}
/* profils coach / athlète : en-tête lisible (le texte ne chevauche plus la bannière) */
.cp-head{display:grid;grid-template-columns:128px minmax(0,1fr);gap:0 20px;align-items:center;margin-top:0;padding:18px 18px 0}
.cp-head .cp-avatar{width:128px;height:128px;font-size:48px;border:3px solid var(--surface);box-shadow:0 4px 14px rgba(0,0,0,.4)}
.cp-id{flex:none;padding:0;display:flex;flex-direction:column;gap:4px;min-width:0}
.cp-id h2{font-size:26px;line-height:1.15;margin:0;color:var(--ink)}
.cp-id .cp-sub{font-size:15px;line-height:1.4;color:var(--muted)}
.cp-id .cp-rate{font-size:14px;color:var(--muted)}
.cp-body{padding:18px 18px 22px;gap:18px;font-size:15px;line-height:1.55}
.cp-bio,.cp-contact{font-size:15px;line-height:1.6;color:var(--ink)}
.cp-sec{gap:10px;padding-top:16px}.cp-sec h3{font-size:18px}
.cp-soc{font-size:15px;padding:9px 14px}
.cp-progs li,.cp-revs li{padding:12px 14px}.cp-progs p{font-size:14px;line-height:1.45}
.cp .stats{gap:10px}.cp .stats>div{padding:12px 8px}
@media (max-width:520px){
.cp-head{grid-template-columns:104px minmax(0,1fr);gap:0 14px;margin-top:0;padding:14px 14px 0}
.cp-head .cp-avatar{width:104px;height:104px;font-size:40px}
.cp-id{padding-top:0}.cp-id h2{font-size:22px}
.cp-body{padding:16px 14px 20px}
}
/* roue crantée + menu latéral de réglages */
.user-app #logout-btn,.user-app #theme-btn,.user-app .hero-top [data-action="theme-toggle"]{display:none!important}
.auth-lang{display:flex;justify-content:center;align-items:center;gap:6px;margin-top:14px;font-size:13px;color:var(--muted)}.auth-lang [aria-current="true"]{font-weight:700;text-decoration:none;color:var(--ink)}
.au-form label.chk{flex-direction:row;align-items:flex-start;gap:10px}.au-form label.chk input{margin-top:3px;flex:none}
.seg.seg2{grid-template-columns:repeat(2,1fr)}
.remember{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;font-weight:600;cursor:pointer}.remember input{width:20px;height:20px;min-height:0;margin:0;flex:0 0 auto;accent-color:var(--accent)}
.tk-bar{display:flex;gap:10px;align-items:stretch;flex-wrap:wrap}.tk-bar .seg{flex:1 1 280px;width:auto;min-width:0;margin:0}
.tk-resbtn{flex:0 0 auto;min-height:51px;border-radius:12px;font-weight:600}.tk-resbtn[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent);border-color:var(--accent)}
.tk-filter{flex:0 0 auto;width:auto;min-width:170px;font:inherit;font-weight:600;padding:0 14px;min-height:51px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);cursor:pointer}
.tk-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;width:100%;text-align:left;background:transparent;border:0;color:var(--ink);font:inherit;cursor:pointer;padding:0}
.tk-head b{flex:1 1 200px;min-width:0;overflow-wrap:anywhere}
.tk-thread{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:10px}
.tk-m{padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface)}
.tk-m.tk-admin{border-color:var(--accent)}
.tk-mh{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}.tk-m p{margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.tk-form{display:flex;flex-direction:column;gap:10px;padding-top:10px;border-top:1px solid var(--line)}.tk-form .btn,.tk-form .btn-o{align-self:flex-start}
.tk-form textarea{width:100%;min-height:80px;resize:vertical;font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)}
.tk-form label{display:flex;flex-direction:column;gap:6px;font-weight:600}
.tk-st{display:flex;gap:8px}
.pause-b{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:6px}
.mem-id{flex-wrap:wrap}.mem-id>b{flex:1 1 120px;min-width:0;overflow-wrap:break-word;word-break:normal}
.mem-id>.pause-b{flex:1 1 100%;margin:0 0 0 50px}
.au-form textarea{width:100%;min-height:110px;resize:vertical;font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)}
.fb-list{list-style:none;margin:12px 0;padding:0;display:flex;flex-direction:column;gap:12px}
.fb{padding:14px;border:1px solid var(--line);border-radius:12px;display:flex;flex-direction:column;gap:8px;background:var(--surface-2)}
.fb.done .tk-head{opacity:.7}.fb-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.fb-m{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.fb .btn-o{align-self:flex-start}
.gear-btn{flex:none}.hd .gear-btn{margin-left:auto}
.hd:has(>.gear-btn){flex-wrap:nowrap;align-items:flex-start}.hd:has(>.gear-btn)>div{flex:1;min-width:0}
#set-drawer{position:fixed;inset:0;z-index:300}#set-drawer[hidden]{display:none}
.drawer-bg{position:absolute;inset:0;background:rgba(0,0,0,.55)}
.drawer-p{position:absolute;top:0;right:0;bottom:0;width:min(340px,88vw);background:var(--surface);color:var(--ink);border-left:1px solid var(--line);display:flex;flex-direction:column;padding:max(16px,env(safe-area-inset-top)) 0 max(16px,env(safe-area-inset-bottom));box-shadow:-12px 0 32px rgba(0,0,0,.35);animation:drawerIn .2s ease-out}
@keyframes drawerIn{from{transform:translateX(100%)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.drawer-p{animation:none}}
.drawer-h{display:flex;justify-content:space-between;align-items:center;padding:4px 14px 14px 20px;font-size:19px;border-bottom:1px solid var(--line)}
.drawer-h .icon-btn{font-size:24px;line-height:1}
.drawer-nav{display:flex;flex-direction:column;gap:2px;padding:10px;overflow:auto}
.drawer-it{text-align:left;background:none;border:0;color:var(--ink);font:inherit;font-size:16px;padding:14px 12px;border-radius:10px;cursor:pointer;min-height:48px}
.drawer-it:hover,.drawer-it:focus-visible{background:var(--surface-2)}
.drawer-it.danger{color:#e05a5a}
body.drawer-open{overflow:hidden}
.btn.danger{background:#c0392b;border-color:#c0392b;color:#fff}
.set-text p{margin:0 0 10px;line-height:1.6}.set-list{margin:0 0 10px;padding-left:18px;display:flex;flex-direction:column;gap:6px}
/* liste « Mes athlètes » sur téléphone : nom, rôle, puis boutons alignés */
@media (max-width:640px){
.col>.panel .mem{display:grid;grid-template-columns:1fr 1fr;gap:12px 10px;align-items:stretch}
.col>.panel .mem>.mem-id{grid-column:1/-1}
.col>.panel .mem>label{grid-column:1/-1;display:flex;flex-direction:column;gap:6px}
.col>.panel .mem>label select{width:100%}
.col>.panel .mem>.mem-act{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0}
.col>.panel .mem>.mem-act .btn-o{width:100%;text-align:center;justify-content:center}
.col>.panel .mem>.mem-act .link,.col>.panel .mem>.mem-act .btn-g,.col>.panel .mem>.mem-act .btn{grid-column:1/-1;text-align:center}
.col>.panel .ut-fol .mem>.mem-act{grid-column:1/-1}
}
.mem{flex-wrap:wrap}""")
# 19. PWA : bouton d'installation (Android/Chrome) ; manifeste, service worker et icônes injectés plus bas
lit('<button type="button" class="logout" id="logout-btn" hidden>','<button type="button" class="logout" id="install-btn" hidden>Installer l\'app</button><button type="button" class="logout" id="logout-btn" hidden>')
shim=open('src/demo_client.js',encoding='utf-8').read()+'\n'+open('src/coach_card.js',encoding='utf-8').read()+'\n'+open('src/shim_supabase.js',encoding='utf-8').read()
cfg=open('src/config.js',encoding='utf-8').read()
# 20. Harmonisation typographique : toutes les tailles en px passent par l'échelle --fs-* (avatars et chrono plein écran exclus)
def _fs(px):
    v=float(px)
    t='xs' if v<=12.5 else 'sm' if v<=14.5 else 'md' if v<=16.5 else 'lg' if v<=19 else 'xl' if v<=23 else '2xl' if v<=31 else '3xl'
    return 'var(--fs-'+t+')'
_i=s.index('<style>');_j=s.index('</style>',_i)
_css=s[_i:_j]
def _rule(m):
    sel,body=m.group(1),m.group(2)
    if re.search(r'avatar|hero-av|\.tm-',sel):return m.group(0)
    return sel+'{'+re.sub(r'font-size:(\d+(?:\.\d+)?)px',lambda k:'font-size:'+_fs(k.group(1)),body)+'}'
_css=re.sub(r'([^{}]*)\{([^{}]*)\}',_rule,_css)
_css+='\n'+open('src/harmony.css',encoding='utf-8').read()+'\n'
_css+='\n'+open('src/ambiance.css',encoding='utf-8').read()+'\n'
_rest=re.sub(r'(style=\\?"[^"]*?)font-size:(\d+(?:\.\d+)?)px',lambda k:k.group(1)+'font-size:'+_fs(k.group(2)),s[_j:])
s=s[:_i]+_css+_rest
s=s.replace('</body>','',1)
doc='<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>\n'+s+'\n<script>'+cfg+'</script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>\n<script>'+shim+'</script>\n</body></html>\n'
# vocabulaire : « coaché » devient « athlète » partout dans l'interface (les identifiants internes sans accent restent inchangés)
def rename(t):
    A="\u2019"
    pairs=[(r"\b([Ll])e coaché\b",lambda m:m.group(1)+A+"athlète"),(r"\bdu coaché\b","de l"+A+"athlète"),(r"\bDu coaché\b","De l"+A+"athlète"),(r"\bau coaché\b","à l"+A+"athlète"),
           (r"\b([Dd])e coaché\b",lambda m:m.group(1)+A+"athlète"),(r"\bcoachés\b","athlètes"),(r"\bCoachés\b","Athlètes"),(r"\bcoaché\b","athlète"),(r"\bCoaché\b","Athlète"),(r"COACHÉ","ATHLÈTE")]
    for pat,rep in pairs: t=re.sub(pat,rep,t)
    return t
doc=rename(doc)
import hashlib,shutil,os
build=hashlib.sha1(doc.encode('utf-8')+b''.join(open('docs/icons/'+n,'rb').read() for n in sorted(os.listdir('docs/icons')))).hexdigest()[:10]
PWA_HEAD=('<link rel="manifest" href="manifest.webmanifest">'
 '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000000"><meta name="theme-color" media="(prefers-color-scheme: light)" content="#f2f3f4">'
 '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="MyFitTrack"><meta name="apple-mobile-web-app-status-bar-style" content="default">'
 '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png"><link rel="apple-touch-icon" sizes="512x512" href="icons/apple-touch-icon.png">'
 '<script>(function(){var dp=null,b=function(){return document.getElementById("install-btn")};'
 'var standalone=function(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true};'
 'var touch=function(){return window.matchMedia&&matchMedia("(pointer: coarse)").matches};'
 'var show=function(){var x=b();if(x&&!standalone()&&touch())x.hidden=false};'
 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",show);else show();'
 'window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;var x=b();if(x&&!standalone())x.hidden=false;});'
 'window.addEventListener("appinstalled",function(){dp=null;var x=b();if(x)x.hidden=true;});'
 'var help=function(){var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);'
 'var o=document.createElement("div");o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:20px";'
 'var c=document.createElement("div");c.style.cssText="max-width:420px;width:100%;background:#151515;color:#f2f3f4;border-radius:16px;padding:20px;font:16px/1.45 system-ui,sans-serif;display:flex;flex-direction:column;gap:12px";'
 'var h=document.createElement("b");h.textContent="Installer MyFitTrack";h.style.fontSize="20px";'
 'var t=document.createElement("p");t.style.margin="0";t.textContent=ios?"Touchez le bouton Partager de Safari, puis « Sur l\u2019écran d\u2019accueil ».":"Ouvrez le menu \u22EE du navigateur, puis « Installer l\u2019application » (ou « Ajouter à l\u2019écran d\u2019accueil »). Si l\u2019option est grisée, rechargez la page une fois, puis réessayez.";'
 'var k=document.createElement("button");k.type="button";k.textContent="Fermer";k.style.cssText="padding:12px;border-radius:10px;border:1px solid #8198b3;background:transparent;color:#8198b3;font:inherit;font-weight:700;cursor:pointer";'
 'k.onclick=function(){o.remove()};c.appendChild(h);c.appendChild(t);c.appendChild(k);o.appendChild(c);document.body.appendChild(o)};'
 'document.addEventListener("click",function(e){var t=e.target&&e.target.closest?e.target.closest("#install-btn"):null;if(!t)return;if(dp){dp.prompt();dp.userChoice.then(function(){dp=null;t.hidden=true},function(){})}else help()});'
 'if("serviceWorker" in navigator&&/^https?:/.test(location.protocol)){window.addEventListener("load",function(){try{navigator.serviceWorker.register("sw.js").catch(function(){})}catch(_){}})}'
 '})();</script>')
doc=doc.replace("'fr-FR'","(window.MFT_LOCALE||'fr-FR')")
anchor='</style></head><body>'
assert doc.count(anchor)==1, 'tête du document introuvable'
doc=doc.replace(anchor,'</style>'+PWA_HEAD+'</head><body>',1)  # les balises manifest / theme-color doivent être dans le VRAI <head>
open(OUT,'w',encoding='utf-8').write(doc)
shutil.copy('src/pwa/manifest.webmanifest','docs/manifest.webmanifest')
open('docs/sw.js','w',encoding='utf-8').write(open('src/pwa/sw.js',encoding='utf-8').read().replace('__BUILD__',build))
print('built',len(doc))

import os
os.makedirs('docs/admin',exist_ok=True)
adm=doc.replace('<script>'+cfg+'</script>','<script>window.MFT_ADMIN=true;</script>\n<script>'+cfg+'</script>',1)
assert adm!=doc
adm=adm.replace(PWA_HEAD,'',1)
open('docs/admin/index.html','w',encoding='utf-8').write(adm)
print('admin built')

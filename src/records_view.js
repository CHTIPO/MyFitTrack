/* ---------- Records : catalogue complet, onglets Lift / Gym / Cardio / Benchmarks ---------- */
var REC_CAT=[
 {t:'Lift',cats:[
  {c:'Squats',u:'kg',i:['Back Squat','Front Squat','Overhead Squat','Box Squat','Pause Squat','Zercher Squat','Bulgarian Split Squat','Safety Bar Squat']},
  {c:'Cleans',u:'kg',i:['Clean','Power Clean','Hang Clean','Hang Power Clean','Muscle Clean','Clean Pull','Clean Deadlift']},
  {c:'Snatches',u:'kg',i:['Snatch','Power Snatch','Hang Snatch','Hang Power Snatch','Muscle Snatch','Snatch Pull','Snatch Balance']},
  {c:'Presses',u:'kg',i:['Strict Press','Push Press','Behind the Neck Press','Bench Press','Incline Bench Press','Floor Press','Z Press']},
  {c:'Jerks',u:'kg',i:['Push Jerk','Split Jerk','Squat Jerk','Clean and Jerk','Jerk Balance']},
  {c:'Deadlifts',u:'kg',i:['Deadlift','Sumo Deadlift','Snatch Grip Deadlift','Romanian Deadlift','Stiff-Leg Deadlift','Deficit Deadlift','Trap Bar Deadlift']},
  {c:'Autres lifts',u:'kg',i:['Thruster','Cluster','Barbell Row','Pendlay Row','Hip Thrust','Good Morning','Walking Lunge','Front Rack Lunge','Overhead Lunge']}]},
 {t:'Gym',cats:[
  {c:'Max Reps',u:'reps',i:['Pull-ups','Pull-ups Strict','Chin-ups','Chest-to-Bar','Chest-to-Bar Strict','Bar Muscle-ups','Ring Muscle-ups','Toes-to-Bar','Knees-to-Elbows','Push-ups','Dips','Ring Dips','HSPU Kipping','HSPU Strict','Pistols','Rope Climbs','Double Unders','Burpees','Air Squats','Sit-ups','Box Jumps','Inverted Rows','Hanging Leg Raises']},
  {c:'Weighted',u:'kg',i:['Weighted Pull-up','Weighted Chin-up','Weighted Chest-to-Bar','Weighted Muscle-up','Weighted Dip','Weighted Ring Dip','Weighted Push-up','Weighted Pistol','Weighted Sit-up']},
  {c:'Max Distance',u:'m',i:['Handstand Walk','Bear Crawl','Broad Jump','Vertical Jump']}]},
 {t:'Cardio',cats:[
  {c:'Run',u:'chrono',i:['400m Run','800m Run','1km Run','1600m Run','2km Run','3km Run','5km Run','10km Run','Half Marathon Run','Marathon Run','VO2 max|ml/kg/min']},
  {c:'Row',u:'chrono',i:['250m Row','500m Row','1000m Row','2000m Row','5000m Row','6000m Row','10000m Row','Half Marathon Row','Marathon Row']},
  {c:'Ski Erg',u:'chrono',i:['500m Ski Erg','1000m Ski Erg','2000m Ski Erg','5000m Ski Erg','10000m Ski Erg']},
  {c:'Assault Bike',u:'chrono',i:['10 Cal Assault Bike','20 Cal Assault Bike','50 Cal Assault Bike','1km Assault Bike','5km Assault Bike','10km Assault Bike']},
  {c:'Bike Erg',u:'chrono',i:['1km Bike Erg','2km Bike Erg','5km Bike Erg','10km Bike Erg','20km Bike Erg']},
  {c:'Swim',u:'chrono',i:['50m Swim','100m Swim','200m Swim','400m Swim','800m Swim','1500m Swim']}]},
 {t:'Benchmarks',cats:[
  {c:'Girls',u:'chrono',i:['Angie','Annie','Barbara','Cindy|reps','Diane','Elizabeth','Eva','Fran','Grace','Helen','Isabel','Jackie','Karen','Kelly','Linda','Mary|reps','Nancy','Nicole|reps']},
  {c:'Heroes',u:'chrono',i:['Murph','DT','Randy','Michael','JT','Chad','Nate|reps','Jerry','Badger','Daniel','Josh','Loredo']},
  {c:'Classiques',u:'chrono',i:['Filthy Fifty','Fight Gone Bad|reps','Chelsea|reps','Tabata Something|reps']}]}
];
var REC_COL=['#ef5350','#2f8de4','#e0951a','#1fb978','#a06cf0','#26a6a6','#d8559a'];
var REC={tab:'Lift',cat:'all',open:null,q:'',custom:false};
function recNorm(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function recSplit(it,u){var p=it.split('|');return {n:p[0],u:p[1]||u}}
function recIndex(aid){var ix={};groups(aid).forEach(function(g){ix[recNorm(g.exercise)+'|'+g.unit]=g});return ix}
function recTabs(aid){
  var ix=recIndex(aid),used={};
  var tabs=REC_CAT.map(function(T){return {t:T.t,cats:T.cats.map(function(C,ci){return {c:C.c,col:REC_COL[ci%REC_COL.length],rows:C.i.map(function(it){var e=recSplit(it,C.u),k=recNorm(e.n)+'|'+e.u;if(ix[k])used[k]=1;return {n:e.n,u:e.u,g:ix[k]||null}})}})}});
  var extra=Object.keys(ix).filter(function(k){return !used[k]}).map(function(k){var g=ix[k];return {n:g.exercise,u:g.unit,g:g}}).sort(function(a,b){return a.n.localeCompare(b.n,'fr')});
  if(extra.length)tabs.push({t:'Autres',cats:[{c:'Mes mouvements',col:REC_COL[5],rows:extra}]});
  return tabs
}
/* ---------- variables de séance pour chaque exercice Lift / Gym (@1_RM_… / @PR_…) ---------- */
function recVarList(){
  var out=[];
  REC_CAT.forEach(function(T){if(T.t!=='Lift'&&T.t!=='Gym')return;T.cats.forEach(function(C){C.i.forEach(function(it){var e=recSplit(it,C.u);out.push({tab:T.t,cat:C.c,ex:e.n,u:e.u,name:varNameOf(e.n,e.u)})})})});
  return out
}
var REC_VARSET=null;
function recVarSet(){if(!REC_VARSET){REC_VARSET={};recVarList().forEach(function(v){REC_VARSET[v.name]=1})}return REC_VARSET}
function recVarChips(aid){
  var g=groups(aid),have={};
  g.forEach(function(x){have[varNameOf(x.exercise,x.unit)]=x});
  var chip=function(name,val){return '<button type="button" class="chip'+(val?'':' vc-none')+'" data-action="ins-var" data-id="'+esc(name)+'"><code>@'+esc(name)+'</code><span>'+(val?esc(val):'—')+'</span></button>'};
  var mine=g.map(function(x){return chip(varNameOf(x.exercise,x.unit),fmtVal(x.best.value,x.unit))}).join('');
  var h=mine?'<p class="small muted vc-t">Mes records</p><div class="chips">'+mine+'</div>':'<p class="small muted">Aucun record enregistré pour le moment : toutes les variables ci-dessous sont disponibles et prendront leur valeur dès qu\'un record sera saisi.</p>';
  var vv=vmaOf(aid,'9999-12-31');
  h+='<details class="vc-det"><summary>Variable Cardio : VMA</summary><p class="small muted vc-t">Allure de course : <code>80% @VMA</code> donne l\'allure à 80 % de la VMA (VMA = VO2 max ÷ 3,5)</p><div class="chips">'+chip('VMA',vv!=null?vv.toFixed(1).replace('.',',')+' km/h':'')+'</div></details>';
  var list=recVarList(),tabs=['Lift','Gym'];
  tabs.forEach(function(t){
    var cats={},order=[];
    list.filter(function(v){return v.tab===t}).forEach(function(v){if(!cats[v.cat]){cats[v.cat]=[];order.push(v.cat)}cats[v.cat].push(v)});
    h+='<details class="vc-det"><summary>Toutes les variables '+t+'</summary>'+order.map(function(c){return '<p class="small muted vc-t">'+esc(c)+'</p><div class="chips">'+cats[c].map(function(v){var x=have[v.name];return chip(v.name,x?fmtVal(x.best.value,x.unit):'')}).join('')+'</div>'}).join('')+'</details>'
  });
  var known=recVarSet(),others=g.filter(function(x){return !known[varNameOf(x.exercise,x.unit)]});
  return h+(others.length?'<p class="small muted vc-t">Autres exercices (cardio, benchmarks, perso)</p><div class="chips">'+others.map(function(x){return chip(varNameOf(x.exercise,x.unit),fmtVal(x.best.value,x.unit))}).join('')+'</div>':'')
}
/* Variables dans les programmations publiques : libellé lisible (sans record) ou calcul avec les records de l'athlète connecté */
function progVarLabel(pct,name){
  if(name==='VMA')return pct!=null?'Allure à '+fmtNum(pct,'')+' % de la VMA':'VMA';
  var v=recVarList().filter(function(x){return x.name===name})[0];
  if(!v){return (pct!=null?fmtNum(pct,'')+' % de ':'')+'@'+name}
  return (pct!=null?fmtNum(pct,'')+' % de ':'')+(v.u==='kg'?'1 RM ':'record ')+v.ex
}
function pubVarHtml(t){
  var me=window.__role==='coache'?(S.athletes.filter(function(a){return !a.program})[0]||{}).id:null;
  if(!me)return resolveText(t,null,'9999-12-31',2.5).html;
  RV_READ=true;try{return resolveText(t,me,'9999-12-31',2.5).html}finally{RV_READ=false}
}
window.MFT_resolve=pubVarHtml;
function recIsVo2(u){return u==='ml/kg/min'}
function recVma(v){var n=Number(v);if(!isFinite(n)||n<=0)return '';return (Math.round(n/3.5*10)/10).toFixed(1).replace('.',',')+' km/h'}
function recVmaHtml(v){var t=recVma(v);return '<p class="small rc-vma" id="rec-vma">'+(t?'VMA estimée : <b>'+esc(t)+'</b> <span class="muted">(VO2 max ÷ 3,5)</span>':'')+'</p>'}
function recRowHtml(r,aid){
  var key=r.n+'|'+r.u,op=REC.open===key,g=r.g;
  var h='<li class="rc-row'+(op?' open':'')+'"><button type="button" class="rc-head" data-action="rec-open" data-id="'+esc(key)+'" aria-expanded="'+op+'"><span class="rc-n">'+esc(r.n)+'</span><span class="rc-v">'+(g?esc(fmtVal(g.best.value,g.unit)):'')+'</span></button>';
  if(op){
    h+='<div class="rc-body">';
    if(g){
      var dt=deltaText(g);
      h+='<p class="small muted">Record du '+esc(fmtLong(g.best.date))+(dt?' · <span class="delta">'+dt+'</span>':'')+'</p>'+(recIsVo2(g.unit)?recVmaHtml(g.best.value):'')+spark(g.list,g.unit)
        +'<ul class="hist">'+g.list.slice().reverse().map(function(x){return '<li><span class="when small muted">'+esc(fmtLong(x.date))+'</span><span>'+(x.note?'<span class="muted small">'+esc(x.note)+'</span>':'')+'</span><span class="v">'+esc(fmtVal(x.value,x.unit))+'</span>'+(RO?'<span></span>':delBtn('record',x.id))+'</li>'}).join('')+'</ul>'
    }else h+='<p class="small muted">Aucune performance enregistrée.</p>'+(recIsVo2(r.u)?recVmaHtml(0):'');
    if(!RO)h+='<form data-form="record" class="rc-form"><input type="hidden" name="ex" value="'+esc(key)+'"><div class="row"><label>Performance<span class="valrow"><input name="value" id="rec-val" required inputmode="decimal" autocomplete="off" placeholder="'+(r.u==='chrono'?'24:35':r.u==='reps'?'12':r.u==='m'?'5,40':r.u==='ml/kg/min'?'52':'100')+'"><span class="u">'+(r.u==='chrono'?'mm:ss':esc(r.u))+'</span></span></label><label>Date<input type="date" name="date" value="'+today()+'" max="'+today()+'" required></label></div><label>Note<input name="note" maxlength="140" placeholder="Ceinture, barre guidée…"></label><p class="err" id="rec-err" role="alert"></p><button class="btn" type="submit">Enregistrer</button></form>';
    h+='</div>'
  }
  return h+'</li>'
}
function recListHtml(aid){
  var tabs=recTabs(aid),q=recNorm(REC.q),h='',n=0;
  var T=tabs.find(function(x){return x.t===REC.tab})||tabs[0];
  var scope=q?tabs:[T];
  scope.forEach(function(Tb){
    Tb.cats.forEach(function(C){
      if(!q&&REC.cat!=='all'&&REC.cat!==C.c)return;
      var rows=q?C.rows.filter(function(r){return recNorm(r.n).indexOf(q)>=0||recNorm(C.c).indexOf(q)>=0}):C.rows;
      if(!rows.length)return;n+=rows.length;
      h+='<section class="rc-cat"><h3 style="--c:'+C.col+'"><span>'+esc(C.c)+'</span><i class="rc-dot"></i></h3><ul class="rc-list">'+rows.map(function(r){return recRowHtml(r,aid)}).join('')+'</ul></section>'
    })
  });
  return n?h:'<p class="muted">Aucun mouvement ne correspond.</p>'
}
function viewRecords(){
  if(!sortedAthletes().length)return noAthletes();
  var a=athlete(sel.me),g=groups(a.id),tabs=recTabs(a.id);
  if(!tabs.some(function(x){return x.t===REC.tab})){REC.tab='Lift'}
  var T=tabs.find(function(x){return x.t===REC.tab});
  var h='<div class="ath-shell">'+heroHtml('Mes records',esc(a.name)+' · '+g.length+' mouvement'+(g.length>1?'s':'')+' suivi'+(g.length>1?'s':'')+(RO?' · lecture seule':''));
  h+='<section class="panel rc-panel"><label class="rc-search"><span class="sr">Rechercher un mouvement</span><input type="search" id="rec-q" maxlength="40" autocomplete="off" placeholder="Rechercher un mouvement" value="'+esc(REC.q)+'"></label>';
  h+='<div class="rc-tabs" role="tablist">'+tabs.map(function(x){return '<button type="button" role="tab" data-action="rec-tab" data-id="'+esc(x.t)+'" aria-pressed="'+(!REC.q&&x.t===REC.tab)+'">'+esc(x.t)+'</button>'}).join('')+'</div>';
  h+='<div class="rc-chips"><button type="button" class="rc-chip all" data-action="rec-cat" data-id="all" aria-pressed="'+(REC.cat==='all')+'">All</button>'+T.cats.map(function(C){return '<button type="button" class="rc-chip" style="--c:'+C.col+'" data-action="rec-cat" data-id="'+esc(C.c)+'" aria-pressed="'+(REC.cat===C.c)+'">'+esc(C.c)+'</button>'}).join('')+'</div>';
  h+='<div id="rec-list">'+recListHtml(a.id)+'</div></section>';
  if(!RO){
    if(REC.custom){
      h+='<section class="panel"><div class="panel-h"><h2>Mouvement personnalisé</h2><button type="button" class="link" data-action="rec-custom">Fermer</button></div><form data-form="record"><input type="hidden" name="ex" value="__custom"><div class="row"><label>Nom du mouvement<input name="custom" maxlength="60" required></label><label>Unité<select name="cunit"><option value="kg">kg</option><option value="reps">répétitions</option><option value="m">mètres</option><option value="chrono">chrono (mm:ss)</option></select></label></div><div class="row"><label>Performance<input name="value" required inputmode="decimal" autocomplete="off" placeholder="100 ou 24:35"></label><label>Date<input type="date" name="date" value="'+today()+'" max="'+today()+'" required></label></div><label>Note<input name="note" maxlength="140"></label><p class="err" id="rec-err" role="alert"></p><button class="btn" type="submit">Enregistrer</button></form></section>'
    }else h+='<button type="button" class="btn-o wide" data-action="rec-custom">+ Mouvement personnalisé</button>'
  }
  return h+'</div>'
}
function recAct(act,id){
  if(act==='rec-tab'){REC.tab=id;REC.cat='all';REC.q='';REC.open=null;render(true);return true}
  if(act==='rec-cat'){REC.cat=id;REC.open=null;render(true);return true}
  if(act==='rec-open'){REC.open=REC.open===id?null:id;render(true);return true}
  if(act==='rec-custom'){REC.custom=!REC.custom;render(true);return true}
  return false
}
if(!window.__recBound){window.__recBound=true;
  document.addEventListener('input',function(e){var t=e.target;if(t&&t.id==='rec-val'){var f=t.form,x=f&&f.querySelector('input[name=ex]'),m=document.getElementById('rec-vma');if(x&&m&&/\|ml\/kg\/min$/.test(x.value)){var tx=recVma(parseFloat(String(t.value).replace(',','.')));m.innerHTML=tx?'VMA estimée : <b>'+esc(tx)+'</b> <span class="muted">(VO2 max ÷ 3,5)</span>':''}}if(!t||t.id!=='rec-q')return;REC.q=t.value;var a=athlete(sel.me),el=document.getElementById('rec-list');if(a&&el)el.innerHTML=recListHtml(a.id);document.querySelectorAll('.rc-tabs button').forEach(function(b){b.setAttribute('aria-pressed',String(!REC.q&&b.dataset.id===REC.tab))})})
}

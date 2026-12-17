/* ---------- Chronomètre (espace athlète) : AMRAP, FOR TIME, EMOM, TABATA, Minuteur ---------- */
var TM={mode:null,run:null};
var TM_MODES={
  amrap:{name:'AMRAP',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Un maximum de rounds dans le temps imparti.'},
  fortime:{name:'FOR TIME',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Terminez le travail le plus vite possible.'},
  emom:{name:'EMOM',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Un nouveau travail au début de chaque intervalle.'},
  tabata:{name:'TABATA',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Alternance de travail et de repos.'},
  minuteur:{name:'Minuteur',color:'var(--surface-2)',fg:'var(--ink)',run:'#F2F3F4',desc:'Un compte à rebours simple.'}
};
var TM_DEF={ready:10,sound:true,notes:{},amrap:{min:12,sec:0},fortime:{cap:0},emom:{iv:60,rounds:10},tabata:{work:20,rest:10,rounds:8},minuteur:{min:5,sec:0}};
function tmCfg(){
  var c={};try{c=JSON.parse(localStorage.getItem('mft-timer-cfg')||'{}')||{}}catch(e){c={}}
  var o={ready:TM_DEF.ready,sound:TM_DEF.sound};
  o.notes={};if(c.notes&&typeof c.notes==='object')Object.keys(c.notes).forEach(function(k){if(TM_MODES[k]&&typeof c.notes[k]==='string')o.notes[k]=c.notes[k].slice(0,1500)});
  if(typeof c.sound==='boolean')o.sound=c.sound;
  ['amrap','fortime','emom','tabata','minuteur'].forEach(function(k){o[k]=Object.assign({},TM_DEF[k],c[k]&&typeof c[k]==='object'?c[k]:{})});
  return o
}
function tmSave(c){try{localStorage.setItem('mft-timer-cfg',JSON.stringify(c))}catch(e){}}
function tmNum(id,min,max,def){var e=document.getElementById(id),v=e?parseInt(e.value,10):NaN;if(isNaN(v))v=def;return Math.max(min,Math.min(max,v))}
function tmBox(id,val,max,unit){return '<label class="tm-bx"><input id="'+id+'" type="number" inputmode="numeric" min="0" max="'+max+'" value="'+val+'" aria-label="'+unit+'"><span>'+unit+'</span></label>'}
function tmGrp(lead,boxes){return '<div class="tm-grp"><p class="tm-lead">'+lead+'</p><div class="tm-row">'+boxes+'</div></div>'}

function viewChrono(){
  var h;
  if(!TM.mode){
    h='<div class="tm-list">'+['amrap','fortime','emom','tabata','minuteur'].map(function(k){var m=TM_MODES[k];return '<button type="button" class="tm-pill" style="background:'+m.color+';color:'+m.fg+'" data-action="tm-pick" data-id="'+k+'">'+m.name+'</button>'}).join('')+'</div>';
  }else{
    var k=TM.mode,m=TM_MODES[k],c=tmCfg(),f='',nt=c.notes[k]||'';
    if(k==='amrap')f=tmGrp('Autant de tours que possible en',tmBox('tm-min',c.amrap.min,180,'minutes')+tmBox('tm-sec',c.amrap.sec,59,'secondes'));
    else if(k==='minuteur')f=tmGrp('Compte à rebours de',tmBox('tm-min',c.minuteur.min,180,'minutes')+tmBox('tm-sec',c.minuteur.sec,59,'secondes'));
    else if(k==='fortime')f=tmGrp('Le plus vite possible, avec un temps limite de (0 = aucun)',tmBox('tm-cap',c.fortime.cap,180,'minutes'));
    else if(k==='emom')f=tmGrp('Un nouveau travail toutes les',tmBox('tm-min',Math.floor(c.emom.iv/60),10,'minutes')+tmBox('tm-sec',c.emom.iv%60,59,'secondes'))+tmGrp('pendant',tmBox('tm-rounds',c.emom.rounds,99,'rounds'));
    else f=tmGrp('Travail',tmBox('tm-work',c.tabata.work,600,'secondes'))+tmGrp('Repos',tmBox('tm-rest',c.tabata.rest,600,'secondes'))+tmGrp('Nombre de rounds',tmBox('tm-rounds',c.tabata.rounds,99,'rounds'));
    h='<div><a class="link" href="#chrono" data-action="tm-back">← Retour</a></div>'
      +'<section class="panel tm-cfg"><h2 class="tm-title">'+m.name+'</h2>'
      +f
      +'<button type="button" class="tm-notes-btn" data-action="tm-notes-edit" aria-expanded="'+(nt?'true':'false')+'"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><span>Ajouter des notes</span></button>'
      +'<div class="tm-notes-ed"'+(nt?'':' hidden')+'><textarea id="tm-notes" rows="5" maxlength="1500" placeholder="Ex. : 10 pompes, 15 squats, 20 abdos">'+esc(nt)+'</textarea><small class="muted">Visibles pendant le chrono (bouton « Notes »).</small></div>'
      +'<label class="remember"><input type="checkbox" id="tm-sound"'+(c.sound?' checked':'')+'><span>Sons et vibrations</span></label>'
      +'<button type="button" class="btn tm-go" style="background:'+m.color+';color:'+m.fg+'" data-action="tm-start">Démarrer le timer</button></section>';
  }
  return '<div class="ath-shell">'+heroHtml('Chronomètre','',null,{noTheme:true})+'<div class="ath-grid solo"><div class="g-main">'+h+'</div></div></div>'
}

/* ---- moteur ---- */
function tmSegs(mode,c){
  var s=[];if(c.ready>0)s.push({k:'ready',d:c.ready});
  if(mode==='amrap')s.push({k:'work',d:c.amrap.min*60+c.amrap.sec});
  else if(mode==='minuteur')s.push({k:'work',d:c.minuteur.min*60+c.minuteur.sec});
  else if(mode==='fortime')s.push({k:'up',d:c.fortime.cap>0?c.fortime.cap*60:Infinity});
  else if(mode==='emom'){for(var i=1;i<=c.emom.rounds;i++)s.push({k:'work',d:c.emom.iv,r:i})}
  else if(mode==='tabata'){for(var j=1;j<=c.tabata.rounds;j++){s.push({k:'work',d:c.tabata.work,r:j});if(j<c.tabata.rounds&&c.tabata.rest>0)s.push({k:'rest',d:c.tabata.rest,r:j})}}
  return s
}
function tmFmt(sec){sec=Math.max(0,Math.floor(sec));var m=Math.floor(sec/60),s=sec%60;return (m<10?'0':'')+m+':'+(s<10?'0':'')+s}
function tmBeep(R,long){
  if(!R.cfg.sound)return;
  try{if(R.ac){var o=R.ac.createOscillator(),g=R.ac.createGain();o.connect(g);g.connect(R.ac.destination);o.frequency.value=long?1320:880;g.gain.setValueAtTime(0.25,R.ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,R.ac.currentTime+(long?0.6:0.15));o.start();o.stop(R.ac.currentTime+(long?0.65:0.2))}}catch(e){}
  try{if(navigator.vibrate)navigator.vibrate(long?350:60)}catch(e){}
}
function tmElapsed(R){return ((R.paused?R.pausedAt:performance.now())-R.t0-R.off)/1000}
function tmClose(){
  var R=TM.run;if(!R)return;
  clearInterval(R.iv);cancelAnimationFrame(R.raf);try{if(R.wl)R.wl.release()}catch(e){}try{if(R.ac&&R.ac.close)R.ac.close()}catch(e){}
  if(R.el&&R.el.parentNode)R.el.parentNode.removeChild(R.el);
  document.documentElement.classList.remove('tm-open');TM.run=null
}
function tmClock(sec){return tmFmt(Math.round(sec))}
function tmAvg(sec){var m=Math.floor(sec/60),r=sec-m*60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r.toFixed(2)}
function tmTotalLabel(mode,c){
  if(mode==='amrap'){var t=c.amrap.min*60+c.amrap.sec;return t%60===0?(t/60)+' minutes':tmFmt(t)}
  if(mode==='minuteur'){var u=c.minuteur.min*60+c.minuteur.sec;return u%60===0?(u/60)+' minutes':tmFmt(u)}
  if(mode==='emom')return c.emom.rounds+' rounds · toutes les '+tmFmt(c.emom.iv);
  if(mode==='tabata')return c.tabata.rounds+' rounds · '+c.tabata.work+' s / '+c.tabata.rest+' s';
  return c.fortime.cap>0?'Temps limite : '+c.fortime.cap+' min':'FOR TIME'
}
function tmHasLaps(mode){return mode==='amrap'}
function tmSheet(R){
  var mode=R.mode,c=R.cfg,note=c.notes&&c.notes[mode]||'';
  var box=R.el.querySelector('.tm-sheetp');
  box.textContent='';
  var t=document.createElement('h3');t.textContent=TM_MODES[mode].name;box.appendChild(t);
  var sub=document.createElement('p');sub.className='tm-sheet-sub';sub.textContent=tmTotalLabel(mode,c);box.appendChild(sub);
  if(note){var n=document.createElement('div');n.className='tm-note';n.textContent=note;box.appendChild(n)}
  var rows=[],laps=R.laps,sum=0;
  if(mode==='emom'||mode==='tabata'){
    for(var r=1;r<=(R.curRound||0);r++){var iv=mode==='emom'?c.emom.iv:c.tabata.work,st=mode==='emom'?(r-1)*c.emom.iv:(r-1)*(c.tabata.work+c.tabata.rest);rows.push({n:r,l:{split:iv},start:st})}
  }else if(mode==='amrap')rows=laps.map(function(l,i){return {n:i+1,l:l}});
  else return;
  if(!rows.length){var e=document.createElement('p');e.className='muted';e.textContent=mode==='amrap'?'Aucun tour pour le moment.':'';box.appendChild(e);return}
  var tb=document.createElement('table');tb.className='tm-laps';var prev=null,cnt=0;
  rows.forEach(function(r){
    var tr=document.createElement('tr'),td;
    td=document.createElement('td');td.textContent='Tour '+r.n;tr.appendChild(td);
    td=document.createElement('td');td.textContent=tmClock(r.l.split);tr.appendChild(td);
    td=document.createElement('td');td.className='tm-d';
    if(mode==='amrap'){sum+=r.l.split;cnt++;if(prev!==null){var d=Math.round(r.l.split-prev);td.textContent=d===0?'0 s':(d>0?'+':'−')+Math.abs(d)+' s';td.className='tm-d '+(d>0?'slow':d<0?'fast':'')}prev=r.l.split}
    tr.appendChild(td);
    if(r.start!=null){td=document.createElement('td');td.className='tm-st';td.textContent='début '+tmFmt(r.start);tr.appendChild(td)}
    tb.appendChild(tr)
  });
  box.appendChild(tb);
  if(mode==='amrap'&&cnt>0){var av=document.createElement('p');av.className='tm-avg';av.textContent='Ø '+tmAvg(sum/cnt);box.appendChild(av)}
}
function tmRing(R,p){
  p=Math.max(0,Math.min(1,p));var x=p*60,n=Math.min(60,Math.floor(x+0.0001)),f=x-n;
  if(n!==R.lit){R.lit=n;for(var i=0;i<R.ticks.length;i++)R.ticks[i].classList.toggle('on',i<n)}
  var t=R.ticks[n];if(R.part&&R.part!==t){R.part.style.stroke='';R.part=null}
  if(t&&n<60){t.style.stroke='color-mix(in srgb,var(--tm) '+Math.round(f*100)+'%,#3b3b3b)';R.part=t}
  R.dot.setAttribute('transform','rotate('+(p*360).toFixed(2)+')')
}
function tmProg(R){
  var e=tmElapsed(R),acc=0,seg=null;
  for(var i=0;i<R.segs.length;i++){if(e<acc+R.segs[i].d){seg=R.segs[i];break}acc+=R.segs[i].d}
  if(!seg)return 1;var inSeg=e-acc;
  return seg.k==='up'?(isFinite(seg.d)?inSeg/seg.d:(inSeg%60)/60):inSeg/seg.d
}
function tmFrame(){
  var R=TM.run;if(!R||R.done)return;
  if(!R.paused)tmRing(R,tmProg(R));
  R.raf=requestAnimationFrame(tmFrame)
}
function tmFinish(R,total){
  if(R.done)return;R.done=true;R.el.classList.remove('tm-idle','tm-paused');clearInterval(R.iv);cancelAnimationFrame(R.raf);tmBeep(R,true);
  var mode=R.mode;
  R.el.style.setProperty('--tm',TM_MODES[mode].run);
  var line=mode==='fortime'?'Temps : '+tmFmt(total):mode==='amrap'?'Rounds : '+R.laps.length:mode==='emom'||mode==='tabata'?'Rounds : '+(R.cfg[mode].rounds):'';
  R.el.querySelector('.tm-time').textContent=mode==='fortime'?tmFmt(total):'00:00';
  R.el.querySelector('.tm-phase').textContent='Terminé !';
  R.el.querySelector('.tm-sub').textContent=line;
  tmRing(R,1);
  R.el.querySelector('.tm-ctl').innerHTML='<button type="button" data-action="tm-again">Recommencer</button><button type="button" data-action="tm-close">Fermer</button>';
  var cb=R.el.querySelector('.tm-cnt-b');if(cb)cb.disabled=true
}
function tmTick(force){
  var R=TM.run;if(!R||R.done||(R.paused&&force!==true))return;
  var e=tmElapsed(R),acc=0,i=0,seg=null;
  for(;i<R.segs.length;i++){if(e<acc+R.segs[i].d){seg=R.segs[i];break}acc+=R.segs[i].d}
  if(!seg){tmFinish(R,e-R.readyLen);return}
  var inSeg=e-acc,left=seg.k==='up'?0:seg.d-inSeg,mode=R.mode;
  R.cur={k:seg.k,r:seg.r||0,inSeg:inSeg,work:Math.max(0,e-R.readyLen)};
  if(i!==R.idx){if(R.idx>=0)tmBeep(R,true);R.idx=i;R.lastKey='';if(seg.k==='work'&&seg.r){R.curRound=seg.r;tmSheet(R)}}
  var key=i+':'+Math.ceil(left);
  if(seg.k!=='up'&&left<=3&&left>0&&key!==R.lastKey){R.lastKey=key;tmBeep(R,false)}
  var col=seg.k==='ready'?'#F2F3F4':seg.k==='rest'?'#929292':TM_MODES[mode].run;
  R.el.style.setProperty('--tm',col);
  R.el.querySelector('.tm-time').textContent=seg.k==='up'?tmFmt(inSeg):tmFmt(Math.ceil(left));
  R.el.querySelector('.tm-phase').textContent=seg.k==='ready'?'PRÊT':seg.k==='rest'?'REPOS':(mode==='emom'||mode==='tabata')?'TRAVAIL':'';
  R.el.querySelector('.tm-sub').textContent=seg.r?'Round '+seg.r+' / '+R.cfg[mode].rounds:'';
  var fin=R.el.querySelector('.tm-fin');if(fin)fin.hidden=!(mode==='fortime'&&seg.k==='up')
}
function tmStart(mode){
  var c=tmCfg();
  if(mode==='amrap'){c.amrap={min:tmNum('tm-min',0,180,12),sec:tmNum('tm-sec',0,59,0)};if(c.amrap.min*60+c.amrap.sec<1){toast('Choisissez une durée supérieure à zéro.');return}}
  else if(mode==='minuteur'){c.minuteur={min:tmNum('tm-min',0,180,5),sec:tmNum('tm-sec',0,59,0)};if(c.minuteur.min*60+c.minuteur.sec<1){toast('Choisissez une durée supérieure à zéro.');return}}
  else if(mode==='fortime')c.fortime={cap:tmNum('tm-cap',0,180,0)};
  else if(mode==='emom'){var iv=tmNum('tm-min',0,10,1)*60+tmNum('tm-sec',0,59,0);if(iv<1){toast('Choisissez une durée supérieure à zéro.');return}c.emom={iv:iv,rounds:tmNum('tm-rounds',1,99,10)}}
  else if(mode==='tabata'){c.tabata={work:tmNum('tm-work',1,600,20),rest:tmNum('tm-rest',0,600,10),rounds:tmNum('tm-rounds',1,99,8)}}
  c.ready=10;var sd=document.getElementById('tm-sound');c.sound=sd?sd.checked:true;
  var nt=document.getElementById('tm-notes');c.notes=Object.assign({},c.notes);if(nt){var nv=nt.value.trim().slice(0,1500);if(nv)c.notes[mode]=nv;else delete c.notes[mode]}
  tmSave(c);tmRun(mode,c)
}
function tmIcSound(on){return on?'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>':'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4Z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>'}
function tmRun(mode,c){
  tmClose();
  if(mode==='minuteur')c=Object.assign({},c,{ready:0});
  var segs=tmSegs(mode,c),el=document.createElement('div'),ticks='';
  for(var i=0;i<60;i++){ticks+='<line class="tm-tk" x1="0" y1="-146" x2="0" y2="-'+(i%5===0?'130':'134')+'" transform="rotate('+(i*6)+')"/>'}
  el.className='tm-run';el.setAttribute('role','dialog');el.setAttribute('aria-label',TM_MODES[mode].name);
  var laps=tmHasLaps(mode);
  el.innerHTML='<div class="tm-top"><button type="button" class="tm-ib" data-action="tm-close" aria-label="Fermer le chronomètre"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><b>'+TM_MODES[mode].name+'</b><button type="button" class="tm-ib tm-snd" data-action="tm-sound" aria-label="Son">'+tmIcSound(c.sound)+'</button></div>'
    +'<div class="tm-sheetp" hidden></div>'
    +'<div class="tm-head"><div class="tm-total"></div><div class="tm-last"></div></div>'
    +'<div class="tm-ring"><button type="button" class="tm-hit" data-action="tm-center" aria-label="Lancer ou mettre en pause"></button><svg class="tm-svg" viewBox="-150 -150 300 300" aria-hidden="true">'+ticks+'<g class="tm-dotg"><circle cx="0" cy="-138" r="8"/></g></svg>'
    +'<div class="tm-center"><div class="tm-phase"></div><div class="tm-time" aria-live="off">00:00</div><div class="tm-sub"></div><div class="tm-cb"><span class="tm-ic tm-ic-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span><span class="tm-ic tm-ic-pause" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></span><button type="button" class="tm-stop" data-action="tm-fin">Terminer</button></div></div></div>'
    +'<div class="tm-bot"><div class="tm-ctl"><button type="button" class="tm-fin" data-action="tm-fin" hidden>Terminé</button></div>'
    +(laps?'<div class="tm-cnt"><button type="button" class="tm-cnt-b" data-action="tm-lap" aria-label="Ajouter un tour"><span class="tm-n">0</span></button><span>compteur de tours</span></div>':'')+'</div>'
    +'<button type="button" class="tm-tog" data-action="tm-sheet" aria-expanded="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg><span>Affiche l\'entraînement</span></button>';
  el.querySelector('.tm-total').textContent=tmTotalLabel(mode,c);
  document.body.appendChild(el);document.documentElement.classList.add('tm-open');
  var R={mode:mode,cfg:c,segs:segs,el:el,t0:performance.now(),off:0,paused:false,pausedAt:0,idx:-1,lastKey:'',laps:[],curRound:0,cur:null,done:false,lit:-1,readyLen:c.ready>0?c.ready:0};
  R.ticks=el.querySelectorAll('.tm-tk');R.dot=el.querySelector('.tm-dotg');R.part=null;
  try{var AC=window.AudioContext||window.webkitAudioContext;if(AC&&c.sound)R.ac=new AC()}catch(e){}
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){R.wl=l},function(){})}catch(e){}
  TM.run=R;tmSheet(R);if(mode!=='minuteur'){R.paused=true;R.idle=true;R.pausedAt=R.t0;el.classList.add('tm-idle')}
  tmTick(true);R.iv=setInterval(tmTick,100);tmFrame()
}
function tmLap(R){
  if(!R||R.done||R.paused||!R.cur||R.mode!=='amrap'||R.cur.k==='ready')return;
  var last=R.laps.length?R.laps[R.laps.length-1].cum:0,lap={split:R.cur.work-last,cum:R.cur.work};
  R.laps.push(lap);
  R.el.querySelector('.tm-n').textContent=R.laps.length;
  R.el.querySelector('.tm-last').textContent='Dernier tour : '+tmClock(lap.split);
  tmSheet(R);try{if(navigator.vibrate)navigator.vibrate(30)}catch(e){}
}

/* ---------- WOD dans les séances : choix AMRAP / EMOM / FOR TIME / TABATA, paramètres, envoi vers le chrono ---------- */
var WODS={},WSEQ=0,WP=false,WOD_ORDER=['amrap','emom','fortime','tabata'];
function tmInt(v,min,max,def){v=parseInt(v,10);if(isNaN(v))v=def;return Math.max(min,Math.min(max,v))}
function wodClean(w){
  if(!w||typeof w!=='object'||!TM_MODES[w.type]||w.type==='minuteur')return null;
  var t=w.type,p=w.p&&typeof w.p==='object'?w.p:{},d=TM_DEF[t],o;
  if(t==='amrap'){o={min:tmInt(p.min,0,180,d.min),sec:tmInt(p.sec,0,59,0)};if(o.min*60+o.sec<1)o={min:d.min,sec:0}}
  else if(t==='fortime')o={cap:tmInt(p.cap,0,180,0)};
  else if(t==='emom'){var iv=p.ivm!=null||p.ivs!=null?tmInt(p.ivm,0,60,1)*60+tmInt(p.ivs,0,59,0):tmInt(p.iv,1,3600,60);o={iv:iv<1?60:iv,rounds:tmInt(p.rounds,1,99,10)}}
  else o={work:tmInt(p.work,1,600,20),rest:tmInt(p.rest,0,600,10),rounds:tmInt(p.rounds,1,99,8)};
  return {type:t,p:o}
}
function wodDraft(w){
  var c=wodClean(w);if(!c)return null;
  if(c.type==='emom')c.p={ivm:Math.floor(c.p.iv/60),ivs:c.p.iv%60,rounds:c.p.rounds};
  return c
}
function wodNew(t){var d=TM_DEF[t];return wodDraft({type:t,p:d})}
function wodCfg(w){var c=tmCfg();c[w.type]=Object.assign({},TM_DEF[w.type],w.p);return c}
function wodPlain(html){try{return new DOMParser().parseFromString('<body>'+html+'</body>','text/html').body.textContent||''}catch(e){return ''}}
/* bouton affiché dans une séance : html = lignes du WOD (HTML déjà échappé) */
function wodBtn(w,lines){
  var c=wodClean(w);if(!c)return '';
  if(WSEQ>3000){WODS={};WSEQ=0}
  var key='w'+(++WSEQ);
  WODS[key]={w:c,text:(lines||[]).map(wodPlain).filter(function(x){return x.trim()}).join('\n').slice(0,1500)};
  return '<button type="button" class="wod-go" data-action="tm-wod" data-id="'+key+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>'+esc(TM_MODES[c.type].name)+' · '+esc(tmTotalLabel(c.type,wodCfg(c)))+'</span></button>'
}
window.MFT_wodBtn=function(w,lines){return wodBtn(w,lines)};
function wodBx(i,f,val,max,unit){return '<label class="wp-bx"><input type="number" inputmode="numeric" min="0" max="'+max+'" value="'+esc(val)+'" data-wodp="'+f+'" data-i="'+i+'" aria-label="'+unit+'"><span>'+unit+'</span></label>'}
function wodFields(b,i){
  var w=b.wod;if(!w)return '';var p=w.p||{},r='';
  if(w.type==='amrap')r='<div class="wp-row"><b>Durée</b>'+wodBx(i,'min',p.min,180,'min')+wodBx(i,'sec',p.sec,59,'s')+'</div>';
  else if(w.type==='fortime')r='<div class="wp-row"><b>Temps limite</b>'+wodBx(i,'cap',p.cap,180,'min')+'<span class="small muted">0 = sans limite</span></div>';
  else if(w.type==='emom')r='<div class="wp-row"><b>Toutes les</b>'+wodBx(i,'ivm',p.ivm,60,'min')+wodBx(i,'ivs',p.ivs,59,'s')+'</div><div class="wp-row"><b>Nombre de tours</b>'+wodBx(i,'rounds',p.rounds,99,'rounds')+'</div>';
  else r='<div class="wp-row"><b>Travail</b>'+wodBx(i,'work',p.work,600,'s')+'<b>Repos</b>'+wodBx(i,'rest',p.rest,600,'s')+'</div><div class="wp-row"><b>Nombre de tours</b>'+wodBx(i,'rounds',p.rounds,99,'rounds')+'</div>';
  return '<div class="wod-par"><span class="eyebrow">Paramètres du chrono · '+esc(TM_MODES[w.type].name)+'</span>'+r+'</div>'
}
function wodAddHtml(){
  return '<button type="button" class="btn-o wide" data-action="tm-wodtog" aria-expanded="'+WP+'">+ Ajouter un WOD</button>'
    +(WP?'<div class="wod-pick" role="group" aria-label="Type de WOD">'+WOD_ORDER.map(function(k){return '<button type="button" class="chip-btn" data-action="tm-wodadd" data-id="'+k+'">'+TM_MODES[k].name+'</button>'}).join('')+'</div>':'')
}
document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.dataset||!t.dataset.wodp||!draft)return;
  var b=draft.blocks[+t.dataset.i];if(b&&b.wod)b.wod.p[t.dataset.wodp]=t.value
},true);
function tmAct(act,id){
  var R=TM.run;
  if(act==='tm-pick'){TM.mode=TM_MODES[id]?id:null;render(true)}
  else if(act==='tm-back'){TM.mode=null;render(true)}
  else if(act==='tm-start'){tmStart(TM.mode)}
  else if(act==='tm-wodtog'){WP=!WP;render(true)}
  else if(act==='tm-wodadd'){
    if(WOD_ORDER.indexOf(id)<0)return;
    var dr=getDraft();dr.blocks.push({name:TM_MODES[id].name,ex:'',bnote:'',wod:wodNew(id)});lastBlk=dr.blocks.length-1;WP=false;render(true);
    setTimeout(function(){var el=document.getElementById('bx-'+(dr.blocks.length-1));if(el)el.focus()},0)
  }
  else if(act==='tm-wod'){
    var we=WODS[id];if(!we)return;
    var wc=wodCfg(we.w);wc.notes=Object.assign({},wc.notes);if(we.text)wc.notes[we.w.type]=we.text;else delete wc.notes[we.w.type];
    tmRun(we.w.type,wc);if(TM.run&&we.text)tmAct('tm-sheet')
  }
  else if(act==='tm-notes-edit'){var ed=document.querySelector('.tm-notes-ed'),bt=document.querySelector('.tm-notes-btn');if(ed){ed.hidden=!ed.hidden;if(bt)bt.setAttribute('aria-expanded',String(!ed.hidden));if(!ed.hidden){var ta=document.getElementById('tm-notes');if(ta)ta.focus()}}}
  else if(act==='tm-sheet'&&R){var sh=R.el.querySelector('.tm-sheetp'),op=sh.hidden;sh.hidden=!op;R.el.classList.toggle('tm-sheeton',op);var tg=R.el.querySelector('.tm-tog');tg.setAttribute('aria-expanded',String(op));tg.querySelector('span').textContent=op?'Cache l\'entraînement':'Affiche l\'entraînement';var ic=tg.querySelector('svg path');if(ic)ic.setAttribute('d',op?'m6 9 6 6 6-6':'m6 15 6-6 6 6')}
  else if(act==='tm-lap'&&R){tmLap(R)}
  else if(act==='tm-sound'&&R){R.cfg.sound=!R.cfg.sound;if(R.cfg.sound&&!R.ac){try{var AC2=window.AudioContext||window.webkitAudioContext;if(AC2)R.ac=new AC2()}catch(e){}}var sb=R.el.querySelector('.tm-snd');if(sb)sb.innerHTML=tmIcSound(R.cfg.sound);if(R.cfg.sound)tmBeep(R,false)}
  else if(act==='tm-close'){tmClose()}
  else if(act==='tm-again'&&R){tmRun(R.mode,R.cfg)}
  else if(act==='tm-fin'&&R&&!R.done){tmFinish(R,tmElapsed(R)-R.readyLen)}
  else if(act==='tm-center'&&R&&!R.done){
    var now=performance.now();
    if(R.paused){
      if(R.idle){R.t0=now;R.off=0;R.idle=false;try{if(R.ac&&R.ac.resume)R.ac.resume()}catch(e){}}
      else R.off+=now-R.pausedAt;
      R.paused=false;R.el.classList.remove('tm-idle','tm-paused')
    }else{R.pausedAt=now;R.paused=true;R.el.classList.add('tm-paused')}
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-action^="tm-"]');if(!b)return;
  if(b.getAttribute('data-action')==='tm-back')e.preventDefault();
  e.stopPropagation();tmAct(b.getAttribute('data-action'),b.getAttribute('data-id'))
},true);
window.addEventListener('hashchange',function(){if(TM.run)tmClose()});

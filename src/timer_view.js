/* ---------- Chronomètre (espace athlète) : AMRAP, FOR TIME, EMOM, TABATA, Minuteur ---------- */
var TM={mode:null,run:null};
var TM_MODES={
  amrap:{name:'AMRAP',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Un maximum de rounds dans le temps imparti.'},
  fortime:{name:'FOR TIME',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Terminez le travail le plus vite possible.'},
  emom:{name:'EMOM',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Un nouveau travail au début de chaque intervalle.'},
  tabata:{name:'TABATA',color:'var(--accent)',fg:'var(--accent-ink)',run:'#8198B3',desc:'Alternance de travail et de repos.'},
  minuteur:{name:'Minuteur',color:'var(--surface-2)',fg:'var(--ink)',run:'#F2F3F4',desc:'Un compte à rebours simple.'}
};
var TM_DEF={ready:10,sound:true,amrap:{min:12,sec:0},fortime:{cap:0},emom:{iv:60,rounds:10},tabata:{work:20,rest:10,rounds:8},minuteur:{min:5,sec:0}};
function tmCfg(){
  var c={};try{c=JSON.parse(localStorage.getItem('mft-timer-cfg')||'{}')||{}}catch(e){c={}}
  var o={ready:TM_DEF.ready,sound:TM_DEF.sound};
  if(typeof c.ready==='number')o.ready=c.ready;if(typeof c.sound==='boolean')o.sound=c.sound;
  ['amrap','fortime','emom','tabata','minuteur'].forEach(function(k){o[k]=Object.assign({},TM_DEF[k],c[k]&&typeof c[k]==='object'?c[k]:{})});
  return o
}
function tmSave(c){try{localStorage.setItem('mft-timer-cfg',JSON.stringify(c))}catch(e){}}
function tmNum(id,min,max,def){var e=document.getElementById(id),v=e?parseInt(e.value,10):NaN;if(isNaN(v))v=def;return Math.max(min,Math.min(max,v))}
function tmFld(id,label,val,max){return '<label class="tm-f">'+label+'<input id="'+id+'" type="number" inputmode="numeric" min="0" max="'+max+'" value="'+val+'"></label>'}

function viewChrono(){
  var h;
  if(!TM.mode){
    h='<div class="tm-list">'+['amrap','fortime','emom','tabata','minuteur'].map(function(k){var m=TM_MODES[k];return '<button type="button" class="tm-pill" style="background:'+m.color+';color:'+m.fg+'" data-action="tm-pick" data-id="'+k+'">'+m.name+'</button>'}).join('')+'</div>';
  }else{
    var k=TM.mode,m=TM_MODES[k],c=tmCfg(),f='';
    if(k==='amrap')f=tmFld('tm-min','Minutes',c.amrap.min,180)+tmFld('tm-sec','Secondes',c.amrap.sec,59);
    else if(k==='minuteur')f=tmFld('tm-min','Minutes',c.minuteur.min,180)+tmFld('tm-sec','Secondes',c.minuteur.sec,59);
    else if(k==='fortime')f=tmFld('tm-cap','Temps limite en minutes (0 = aucun)',c.fortime.cap,180);
    else if(k==='emom')f=tmFld('tm-min','Intervalle : minutes',Math.floor(c.emom.iv/60),10)+tmFld('tm-sec','Intervalle : secondes',c.emom.iv%60,59)+tmFld('tm-rounds','Nombre de rounds',c.emom.rounds,99);
    else f=tmFld('tm-work','Travail en secondes',c.tabata.work,600)+tmFld('tm-rest','Repos en secondes',c.tabata.rest,600)+tmFld('tm-rounds','Nombre de rounds',c.tabata.rounds,99);
    h='<div><a class="link" href="#chrono" data-action="tm-back">← Retour</a></div>'
      +'<section class="panel tm-cfg"><div class="tm-badge" style="background:'+m.color+';color:'+m.fg+'">'+m.name+'</div><p class="muted">'+m.desc+'</p>'
      +'<div class="tm-fields">'+f+tmFld('tm-ready','Compte à rebours de départ en secondes',c.ready,30)+'</div>'
      +'<label class="remember"><input type="checkbox" id="tm-sound"'+(c.sound?' checked':'')+'><span>Sons et vibrations</span></label>'
      +'<button type="button" class="btn tm-go" style="background:'+m.color+';color:'+m.fg+'" data-action="tm-start">Démarrer</button></section>';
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
  clearInterval(R.iv);try{if(R.wl)R.wl.release()}catch(e){}try{if(R.ac&&R.ac.close)R.ac.close()}catch(e){}
  if(R.el&&R.el.parentNode)R.el.parentNode.removeChild(R.el);
  document.documentElement.classList.remove('tm-open');TM.run=null
}
function tmFinish(R,total){
  if(R.done)return;R.done=true;clearInterval(R.iv);tmBeep(R,true);
  var pl=R.el.querySelector('.tm-panel'),mode=R.mode;
  R.el.style.setProperty('--tm',TM_MODES[mode].run);
  var line=mode==='fortime'?'Temps : '+tmFmt(total):mode==='amrap'?'Rounds : '+R.rounds:mode==='emom'||mode==='tabata'?'Rounds : '+(R.cfg[mode].rounds):'';
  R.el.querySelector('.tm-time').textContent=mode==='fortime'?tmFmt(total):'00:00';
  R.el.querySelector('.tm-phase').textContent='Terminé !';
  R.el.querySelector('.tm-sub').textContent=line;
  R.el.querySelector('.tm-ctl').innerHTML='<button type="button" data-action="tm-again">Recommencer</button><button type="button" data-action="tm-close">Fermer</button>'
}
function tmTick(){
  var R=TM.run;if(!R||R.done||R.paused)return;
  var e=tmElapsed(R),acc=0,i=0,seg=null;
  for(;i<R.segs.length;i++){if(e<acc+R.segs[i].d){seg=R.segs[i];break}acc+=R.segs[i].d}
  if(!seg){tmFinish(R,e-R.readyLen);return}
  var inSeg=e-acc,left=seg.k==='up'?0:seg.d-inSeg,mode=R.mode;
  if(i!==R.idx){if(R.idx>=0)tmBeep(R,true);R.idx=i;R.lastKey=''}
  var key=i+':'+Math.ceil(left);
  if(seg.k!=='up'&&left<=3&&left>0&&key!==R.lastKey){R.lastKey=key;tmBeep(R,false)}
  var col=seg.k==='ready'?'#F2F3F4':seg.k==='rest'?'#929292':TM_MODES[mode].run;
  R.el.style.setProperty('--tm',col);
  R.el.querySelector('.tm-time').textContent=seg.k==='up'?tmFmt(inSeg):tmFmt(Math.ceil(left));
  R.el.querySelector('.tm-phase').textContent=seg.k==='ready'?'PRÊT':seg.k==='rest'?'REPOS':(mode==='emom'||mode==='tabata')?'TRAVAIL':'';
  R.el.querySelector('.tm-sub').textContent=seg.r?'Round '+seg.r+' / '+R.cfg[mode].rounds:(mode==='amrap'&&seg.k==='work'?'Rounds : '+R.rounds:'');
  var plus=R.el.querySelector('.tm-plus');if(plus)plus.hidden=!(mode==='amrap'&&seg.k==='work');
  var fin=R.el.querySelector('.tm-fin');if(fin)fin.hidden=!(mode==='fortime'&&seg.k==='up')
}
function tmStart(mode){
  var c=tmCfg();
  if(mode==='amrap'){c.amrap={min:tmNum('tm-min',0,180,12),sec:tmNum('tm-sec',0,59,0)};if(c.amrap.min*60+c.amrap.sec<1){toast('Choisissez une durée supérieure à zéro.');return}}
  else if(mode==='minuteur'){c.minuteur={min:tmNum('tm-min',0,180,5),sec:tmNum('tm-sec',0,59,0)};if(c.minuteur.min*60+c.minuteur.sec<1){toast('Choisissez une durée supérieure à zéro.');return}}
  else if(mode==='fortime')c.fortime={cap:tmNum('tm-cap',0,180,0)};
  else if(mode==='emom'){var iv=tmNum('tm-min',0,10,1)*60+tmNum('tm-sec',0,59,0);if(iv<1){toast('Choisissez une durée supérieure à zéro.');return}c.emom={iv:iv,rounds:tmNum('tm-rounds',1,99,10)}}
  else if(mode==='tabata'){c.tabata={work:tmNum('tm-work',1,600,20),rest:tmNum('tm-rest',0,600,10),rounds:tmNum('tm-rounds',1,99,8)}}
  c.ready=tmNum('tm-ready',0,30,10);var sd=document.getElementById('tm-sound');c.sound=sd?sd.checked:true;
  tmSave(c);tmRun(mode,c)
}
function tmRun(mode,c){
  tmClose();
  var segs=tmSegs(mode,c),el=document.createElement('div');
  el.className='tm-run';el.setAttribute('role','dialog');el.setAttribute('aria-label',TM_MODES[mode].name);
  el.innerHTML='<div class="tm-top"><b>'+TM_MODES[mode].name+'</b><button type="button" class="tm-x" data-action="tm-close" aria-label="Fermer le chronomètre">✕</button></div>'
    +'<div class="tm-panel"><div class="tm-phase"></div><div class="tm-time" aria-live="off">00:00</div><div class="tm-sub"></div>'
    +'<button type="button" class="tm-plus" data-action="tm-plus" hidden>+1 round</button><button type="button" class="tm-fin" data-action="tm-fin" hidden>Terminé</button>'
    +'<div class="tm-ctl"><button type="button" data-action="tm-pause">Pause</button></div></div>';
  document.body.appendChild(el);document.documentElement.classList.add('tm-open');
  var R={mode:mode,cfg:c,segs:segs,el:el,t0:performance.now(),off:0,paused:false,pausedAt:0,idx:-1,lastKey:'',rounds:0,done:false,readyLen:c.ready>0?c.ready:0};
  try{var AC=window.AudioContext||window.webkitAudioContext;if(AC&&c.sound)R.ac=new AC()}catch(e){}
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){R.wl=l},function(){})}catch(e){}
  TM.run=R;tmTick();R.iv=setInterval(tmTick,100)
}
function tmAct(act,id){
  var R=TM.run;
  if(act==='tm-pick'){TM.mode=TM_MODES[id]?id:null;render(true)}
  else if(act==='tm-back'){TM.mode=null;render(true)}
  else if(act==='tm-start'){tmStart(TM.mode)}
  else if(act==='tm-close'){tmClose()}
  else if(act==='tm-again'&&R){tmRun(R.mode,R.cfg)}
  else if(act==='tm-plus'&&R&&!R.done){R.rounds++;tmTick();try{if(navigator.vibrate)navigator.vibrate(30)}catch(e){}}
  else if(act==='tm-fin'&&R&&!R.done){tmFinish(R,tmElapsed(R)-R.readyLen)}
  else if(act==='tm-pause'&&R&&!R.done){
    var b=R.el.querySelector('[data-action="tm-pause"]');
    if(R.paused){R.off+=performance.now()-R.pausedAt;R.paused=false;if(b)b.textContent='Pause'}
    else{R.pausedAt=performance.now();R.paused=true;if(b)b.textContent='Reprendre'}
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-action^="tm-"]');if(!b)return;
  if(b.getAttribute('data-action')==='tm-back')e.preventDefault();
  e.stopPropagation();tmAct(b.getAttribute('data-action'),b.getAttribute('data-id'))
},true);
window.addEventListener('hashchange',function(){if(TM.run)tmClose()});

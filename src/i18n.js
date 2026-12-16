/* ---------- Langue : français (défaut) / anglais ----------
   Le texte de l'application est écrit en français. En anglais, chaque texte affiché (nœuds de texte et attributs
   placeholder / aria-label / title / alt) est traduit par dictionnaire exact (MFT_EN) puis par motifs (MFT_RULES).
   Les contenus saisis par les utilisateurs ne correspondent pas aux entrées du dictionnaire et restent inchangés. */
(function(){
  var L='fr';try{L=localStorage.getItem('mft-lang')==='en'?'en':'fr'}catch(e){}
  window.MFT_LANG=L;window.MFT_LOCALE=L==='en'?'en-US':'fr-FR';
  document.documentElement.setAttribute('lang',L);
  if(L!=='en')return;
  var D=__EN__;
  var R=[__RULES__];
  var cache=Object.create(null);
  function look(c){
    var k=c.replace(/[\u2019\u2018]/g,"'"),r=Object.prototype.hasOwnProperty.call(D,k)?D[k]:null;
    if(r===null){for(var i=0;i<R.length;i++){if(R[i][0].test(k)){r=k.replace(R[i][0],R[i][1]);break}}}
    if(r===null&&k.indexOf(' \u00b7 ')>0){
      var ps=k.split(' \u00b7 '),ch=false,o=ps.map(function(x){var y=look(x);if(y===null)return x;ch=true;return y});
      if(ch)r=o.join(' \u00b7 ')
    }
    return r
  }
  function tr(s){
    if(!s||typeof s!=='string')return s;
    var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),c=m[2];if(!c)return s;
    var r=cache[c];
    if(r===undefined){r=look(c);cache[c]=r}
    return r===null?s:m[1]+r+m[3]
  }
  window.MFT_tr=tr;
  var ATTR=['placeholder','aria-label','title','alt','data-label'];
  function el(n){
    for(var i=0;i<ATTR.length;i++){var v=n.getAttribute(ATTR[i]);if(v){var t=tr(v);if(t!==v)n.setAttribute(ATTR[i],t)}}
    if(n.tagName==='INPUT'&&(n.type==='submit'||n.type==='button')&&n.value){var tv=tr(n.value);if(tv!==n.value)n.value=tv}
  }
  function walk(n){
    if(n.nodeType===3){var v=n.nodeValue,t=tr(v);if(t!==v)n.nodeValue=t;return}
    if(n.nodeType!==1)return;
    var g=n.tagName;if(g==='SCRIPT'||g==='STYLE')return;
    el(n);if(g==='TEXTAREA')return;
    for(var c=n.firstChild;c;c=c.nextSibling)walk(c)
  }
  var obs=new MutationObserver(function(ms){
    obs.disconnect();
    try{ms.forEach(function(m){
      if(m.type==='childList')m.addedNodes.forEach(walk);
      else if(m.type==='characterData')walk(m.target);
      else if(m.type==='attributes')el(m.target)
    })}finally{start()}
  });
  function start(){obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR})}
  function init(){walk(document.documentElement);document.title=tr(document.title);start()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})();

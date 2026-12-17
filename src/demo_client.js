/* Mode démonstration (?demo=admin|coach|coache|observateur) : le site tourne sur un faux client Supabase en mémoire,
   avec des données fictives. Aucun accès réseau, aucune donnée réelle, rien n'est enregistré. */
(function(){
var m=/[?&]demo=(admin|coach|coache|observateur)\b/.exec(location.search);
if(!m)return;
window.MFT_DEMO=m[1];
function iso(off){var d=new Date(Date.now()+off*86400000);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
window.MFT_demoClient=function(role){
  var IDS={admin:'d-admin',coach:'d-coach',coache:'d-ath1',observateur:'d-obs'},me=IDS[role],now=Date.now(),seq=0;
  function P(id,f,l,r,x){return Object.assign({id:id,first_name:f,last_name:l,email:f.toLowerCase()+'.'+l.toLowerCase()+'@demo.fr',role:r,athlete_id:null,coach_id:null,phone:'',programme:'',level:'',contact:'',must_change:false,created_at:new Date(now-30*86400000+(seq++)*3600000).toISOString(),avatar_url:'',banner_url:'',bio:'',instagram:'',facebook:'',linkedin:'',website:''},x||{})}
  var T={
    profiles:[
      P('d-admin','Alex','Admin','admin'),
      P('d-coach','Camille','Durand','coach',{programme:'Préparation physique',level:'confirme',bio:'Coach depuis 8 ans : force, endurance et préparation de compétitions.',instagram:'https://www.instagram.com/camille.coach',website:'https://camille-coach.fr',phone:'06 12 34 56 78'}),
      P('d-ath1','Léa','Martin','coache',{athlete_id:'a1',coach_id:'d-coach',phone:'06 00 11 22 33'}),
      P('d-ath2','Tom','Bernard','coache',{athlete_id:'a2',coach_id:'d-coach',pause_status:'vacances',pause_note:'Retour début janvier',pause_until:iso(20)}),
      P('d-obs','Paul','Martin','observateur',{athlete_id:'a1',coach_id:'d-coach'}),
      P('d-pend','Sarah','Lopez','pending',{coach_id:'d-coach'}),
      P('d-coach2','Nadia','Roux','coach',{programme:'CrossFit',level:'expert'})
    ],
    feedback:[
      {id:'f1',ticket:1,kind:'bug',user_id:'d-ath1',role:'coache',name:'Léa Martin',email:'lea.martin@demo.fr',subject:'Record non enregistré',message:'Après avoir saisi un record de squat, la page se recharge sans l\'afficher.',page:'#records',ua:'Mozilla/5.0 (démo)',lang:'fr',status:'taken',solution:null,mail_admin:true,mail_user:true,created_at:new Date(Date.now()-7200000).toISOString(),messages:[{id:'m1',author:'admin',kind:'reply',body:'Merci pour le signalement, je regarde cela aujourd\'hui. Sur quel appareil êtes-vous ?',mail_sent:true,created_at:new Date(Date.now()-3600000).toISOString()}]},
      {id:'f2',ticket:1,kind:'contact',user_id:'d-coach',role:'coach',name:'Camille Durand',email:'camille.durand@demo.fr',subject:'Idée',message:'Pourrait-on exporter les séances en PDF ?',page:'',ua:'',lang:'fr',status:'resolved',solution:'L\'export PDF est prévu dans une prochaine version.',mail_admin:true,mail_user:false,created_at:new Date(Date.now()-86400000).toISOString(),messages:[{id:'m2',author:'admin',kind:'solution',body:'L\'export PDF est prévu dans une prochaine version.',mail_sent:true,created_at:new Date(Date.now()-80000000).toISOString()}]},
      {id:'f3',ticket:2,kind:'contact',user_id:'d-ath1',role:'coache',name:'Léa Martin',email:'lea.martin@demo.fr',subject:'Changer de coach',message:'Comment changer de coach sans perdre mes records ?',page:'',ua:'',lang:'fr',status:'resolved',solution:'Utilisez les initiales du coach en haut de la page Séances : vos records sont conservés.',mail_admin:true,mail_user:true,created_at:new Date(Date.now()-172800000).toISOString(),messages:[{id:'m3',author:'admin',kind:'solution',body:'Utilisez les initiales du coach en haut de la page Séances : vos records sont conservés.',mail_sent:true,created_at:new Date(Date.now()-170000000).toISOString()}]}
    ],
    athletes:[{id:'a1',data:{name:'Léa Martin',sport:'CrossFit',goal:'Premier muscle-up',createdAt:now-20*86400000},coach_id:'d-coach'},{id:'a2',data:{name:'Tom Bernard',sport:'Course à pied',goal:'10 km en moins de 45 min',createdAt:now-15*86400000},coach_id:'d-coach'}],
    sessions:[
      {id:'s1',athlete_id:'a1',data:{athleteId:'a1',title:'Force : jambes',date:iso(2),done:false,createdAt:now-86400000,blocks:[{name:'Échauffement',exercises:['5 min de rameur','10 squats à vide'],note:''},{name:'Force',exercises:['5 x 5 back squat à 80 %','3 x 10 fentes'],note:'Gardez le buste droit, descendez sous la parallèle.'}]}},
      {id:'s2',athlete_id:'a1',data:{athleteId:'a1',title:'Gymnastique',date:iso(-3),done:true,rpe:7,feedback:'Bonnes sensations sur les tractions.',doneAt:now-3*86400000,createdAt:now-6*86400000,blocks:[{name:'Skills',exercises:['5 x 3 tractions strictes','4 x 20 s de suspension'],note:''}]}},
      {id:'s3',athlete_id:'a2',data:{athleteId:'a2',title:'Fractionné 6 x 800 m',date:iso(1),done:false,createdAt:now-86400000,blocks:[{name:'Séance',exercises:['15 min d’échauffement','6 x 800 m récup 1 min 30','10 min de retour au calme'],note:''}]}}
    ],
    records:[
      {id:'r1',athlete_id:'a1',data:{athleteId:'a1',exercise:'Back squat',value:80,unit:'kg',date:iso(-40),createdAt:now-40*86400000}},
      {id:'r2',athlete_id:'a1',data:{athleteId:'a1',exercise:'Back squat',value:92.5,unit:'kg',date:iso(-8),createdAt:now-8*86400000,note:'Avec ceinture'}},
      {id:'r3',athlete_id:'a1',data:{athleteId:'a1',exercise:'Tractions',value:9,unit:'reps',date:iso(-12),createdAt:now-12*86400000}},
      {id:'r4',athlete_id:'a2',data:{athleteId:'a2',exercise:'5 km',value:1545,unit:'chrono',date:iso(-10),createdAt:now-10*86400000}}
    ],
    coach_programs:[{id:'p3',coach_id:'d-coach2',title:'WOD du jour CrossFit',description:'Un entraînement varié, adapté à tous.',level:'',position:1,created_at:new Date().toISOString()},{id:'p1',coach_id:'d-coach',sessions:[{title:'Force : jambes',blocks:[{name:'Échauffement',exercises:['5 min de rameur','10 squats à vide']},{name:'Force',exercises:['5 × 5 back squat à 80 %','3 × 10 fentes']}]},{title:'Force : haut du corps',blocks:[{name:'Force',exercises:['5 × 5 développé couché','4 × 8 tractions']}]}],title:'Force 5x5',description:'3 séances par semaine, barre et haltères.',level:'intermediaire',position:1,created_at:new Date().toISOString()},{id:'p2',coach_id:'d-coach',title:'Préparation 10 km',description:'8 semaines, 4 séances par semaine.',level:'debutant',position:2,created_at:new Date().toISOString()}],
    coach_reviews:[{id:'v1',coach_id:'d-coach',author_id:'d-ath1',rating:5,comment:'Programmation claire et suivi réactif.',updated_at:new Date(now-5*86400000).toISOString()},{id:'v2',coach_id:'d-coach',author_id:'d-ath2',rating:4,comment:'Très motivant, j’ai gagné 4 minutes sur mon 10 km.',updated_at:new Date(now-9*86400000).toISOString()}],
    superadmins:[],signup_attempts:[]
  };
  function prof(id){return T.profiles.find(function(p){return p.id===id})}
  function card(cid){
    var c=prof(cid);if(!c||c.role!=='coach')return null;
    var rv=T.coach_reviews.filter(function(r){return r.coach_id===cid}).sort(function(a,b){return b.updated_at.localeCompare(a.updated_at)});
    var avg=rv.length?Math.round(rv.reduce(function(s,r){return s+r.rating},0)/rv.length*10)/10:null;
    return {id:c.id,name:(c.first_name+' '+c.last_name).trim(),programme:c.programme,level:c.level,contact:c.contact,avatar:'',banner:'',bio:c.bio,instagram:c.instagram,facebook:c.facebook,linkedin:c.linkedin,website:c.website,
      programs:T.coach_programs.filter(function(p){return p.coach_id===cid}).map(function(p){return {id:p.id,title:p.title,description:p.description,level:p.level,sessions:psess(p)}}),
      reviews:rv.map(function(r){var a=prof(r.author_id)||{};return {id:r.id,author:role==='admin'?(a.first_name+' '+(a.last_name||'')[0]+'.'):(r.author_id===me?'Vous':'Athlète'),rating:r.rating,comment:r.comment,at:r.updated_at}}),
      rating_avg:avg,rating_count:rv.length,pause_status:c.pause_status||null,pause_note:c.pause_note||'',pause_until:c.pause_until||null}
  }
  function q(t){
    var st={op:'select',f:[],patch:null,row:null};
    var o={
      select:function(){return o},order:function(){return o},limit:function(){return o},or:function(){return o},
      eq:function(c,v){st.f.push(function(r){return r[c]===v});return o},neq:function(c,v){st.f.push(function(r){return r[c]!==v});return o},
      in:function(c,v){st.f.push(function(r){return v.indexOf(r[c])>=0});return o},
      update:function(p){st.op='update';st.patch=p;return o},insert:function(r){st.op='insert';st.row=r;return o},upsert:function(r){st.op='upsert';st.row=r;return o},delete:function(){st.op='delete';return o},
      maybeSingle:function(){return run(true)},single:function(){return run(true)},then:function(a,b){return run().then(a,b)}
    };
    function run(single){
      var tb=T[t]||(T[t]=[]),rows=tb.filter(function(r){return st.f.every(function(f){return f(r)})});
      if(st.op==='insert'||st.op==='upsert'){var r=Object.assign({id:'n'+(++seq)+Math.random().toString(36).slice(2,6)},st.row);
        if(st.op==='upsert'){var ex=tb.find(function(x){return x.coach_id===r.coach_id&&x.author_id===r.author_id});if(ex){Object.assign(ex,r,{id:ex.id});return Promise.resolve({data:null,error:null})}}
        tb.push(r);if(t==='coach_programs')mkProg(r);return Promise.resolve({data:single?{id:r.id}:null,error:null})}
      if(st.op==='update'){rows.forEach(function(r){Object.assign(r,st.patch);if(t==='coach_programs'){var pa=T.athletes.find(function(a){return a.id===r.athlete_id});if(pa){pa.data.name=r.title;pa.data.goal=r.description}}});return Promise.resolve({data:rows.map(function(r){return Object.assign({},r)}),error:null})}
      if(st.op==='delete'){if(t==='coach_programs')rows.forEach(function(r){T.athletes=T.athletes.filter(function(a){return a.id!==r.athlete_id});T.sessions=T.sessions.filter(function(z){return z.athlete_id!==r.athlete_id})});T[t]=tb.filter(function(r){return rows.indexOf(r)<0});return Promise.resolve({data:null,error:null})}
      var out=rows.map(function(r){return Object.assign({},r)});
      return Promise.resolve({data:single?(out[0]||null):out,error:null})
    }
    return o
  }
  function psess(x){return (T.sessions||[]).filter(function(r){return r.athlete_id===x.athlete_id}).map(function(r){return {title:r.data.title,date:r.data.date,note:r.data.note,blocks:r.data.blocks}}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))})}
  function mkProg(x){if(x.coach_id!=='d-coach')return;x.athlete_id='p_'+x.id;if(!T.athletes.find(function(a){return a.id===x.athlete_id}))T.athletes.push({id:x.athlete_id,data:{id:x.athlete_id,name:x.title,sport:'',goal:x.description,program:true,progId:x.id,createdAt:Date.now()},coach_id:x.coach_id})}
  T.coach_programs.forEach(function(x){var old=x.sessions||[];delete x.sessions;mkProg(x);old.forEach(function(se,i){var d=new Date(Date.now()+i*86400000);var iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');T.sessions.push({id:'ps'+x.id+i,athlete_id:x.athlete_id,data:{athleteId:x.athlete_id,title:se.title,date:iso,blocks:se.blocks,createdAt:Date.now()+i}})})});
  var meP=prof(me);
  return {
    from:q,
    rpc:function(n,a){
      var r=null;
      if(n==='public_coach')r=card(a.cid);
      else if(n==='get_my_coach')r=meP&&meP.coach_id?card(meP.coach_id):null;
      else if(n==='search_programs'){var toks=String((a&&a.q)||'').toLowerCase().split(/[^a-z0-9àâäçéèêëîïôöùûüÿœæ]+/).filter(function(w){return w.length>=2});r=T.coach_programs.map(function(x){var c=prof(x.coach_id)||{};var hay=(x.title+' '+(x.description||'')).toLowerCase();var sc=toks.filter(function(k){return hay.indexOf(k)>=0}).length+toks.filter(function(k){return String(x.title).toLowerCase().indexOf(k)>=0}).length;return {id:x.id,title:x.title,description:x.description,level:x.level,sessions:psess(x),coach_id:x.coach_id,coach:((c.first_name||'')+' '+(c.last_name||'')).trim(),followers:(T.follows||[]).filter(function(f){return f.p===x.id}).length+(x.id==='p3'?5:0),following:(T.follows||[]).some(function(f){return f.p===x.id}),score:sc}}).filter(function(x){return !toks.length||x.score>0}).sort(function(a,b){return b.score-a.score||b.followers-a.followers||a.title.localeCompare(b.title)})}
      else if(n==='my_programs'){r=(T.follows||[]).map(function(f){var x=T.coach_programs.find(function(z){return z.id===f.p});if(!x)return null;var c=prof(x.coach_id)||{};return {id:x.id,title:x.title,description:x.description,level:x.level,coach_id:x.coach_id,coach:((c.first_name||'')+' '+(c.last_name||'')).trim()}}).filter(Boolean)}
      else if(n==='coach_program_followers'){T.pf=T.pf||[{program_id:'p1',user_id:'d-a1',name:'Léa Martin',avatar:''},{program_id:'p1',user_id:'d-a2',name:'Tom Bernard',avatar:''}];r=T.pf}
      else if(n==='remove_program_follower'){T.pf=(T.pf||[]).filter(function(f){return !(f.program_id===a.prog&&f.user_id===a.uid)})}
      else if(n==='athlete_profile'){var pq=prof(a.uid)||{};r={id:a.uid,name:((pq.first_name||'')+' '+(pq.last_name||'')).trim()||'Léa Martin',avatar:'',banner:'',bio:'Passionnée de CrossFit.',sport:'CrossFit',goal:'Premier muscle-up',pause_status:pq.pause_status||null,pause_note:pq.pause_note||'',pause_until:pq.pause_until||null}}
      else if(n==='set_my_pause'){var st=a.st||null;if(meP.role==='coach'&&st)st='indisponible';meP.pause_status=st;meP.pause_note=st?String(a.note||'').slice(0,200):'';meP.pause_until=st?(a.until||null):null}
      else if(n==='send_feedback'){T.feedback=T.feedback||[];if(String(a.msg||'').trim().length<5)return Promise.resolve({data:null,error:{message:'Message trop court'}});T.feedback.unshift({id:'f'+(++seq),kind:a.k,role:meP.role,name:(meP.first_name+' '+meP.last_name).trim(),email:meP.email,subject:a.subj||'',message:a.msg,page:a.pg||'',ua:a.agent||'',lang:a.lng||'fr',status:'new',created_at:new Date().toISOString()})}
      else if(n==='my_integrations')r=(T.integ?[JSON.parse(JSON.stringify(T.integ))]:[]).concat(Object.keys(T.music||{}).map(function(k){return JSON.parse(JSON.stringify(T.music[k]))}))
      else if(n==='my_activities')r=(T.acts||[]).slice(0,(a&&a.lim)||8)
      else if(n==='my_tickets')r=(T.feedback||[]).filter(function(f){return f.user_id===me}).map(function(f){return JSON.parse(JSON.stringify(f))})
      else if(n==='admin_feedback')r=meP.role==='admin'?(T.feedback||[]):null
      else if(n==='admin_feedback_done'){(T.feedback||[]).forEach(function(f){if(f.id===a.fid)f.status=a.done?'done':'new'})}
      else if(n==='follow_program'){T.follows=T.follows||[];T.follows=T.follows.filter(function(f){return f.p!==a.prog});if(a.follow){T.follows.push({p:a.prog});meP.program_id=a.prog}else if(meP.program_id===a.prog){meP.program_id=T.follows.length?T.follows[T.follows.length-1].p:null}}
      else if(n==='my_program'){var pp=T.coach_programs.find(function(x){return x.id===meP.program_id});if(pp){var cc=prof(pp.coach_id)||{};r={id:pp.id,title:pp.title,description:pp.description,level:pp.level,coach_id:pp.coach_id,coach:((cc.first_name||'')+' '+(cc.last_name||'')).trim()}}}
      else if(n==='list_coaches')r=(T.profiles||[]).filter(function(x){return x.role==='coach'}).map(function(x){return {id:x.id,name:((x.first_name||'')+' '+(x.last_name||'')).trim(),programme:x.programme||'',avatar:null}});
      else if(n==='delete_my_account'){r=null}
      else if(n==='choose_coach'){meP.coach_id=a.cid||null}
      else if(n==='set_program'){meP.program_id=a.prog||null}
      else if(n==='detach_athlete'){var p=prof(a.pid);if(p){p.coach_id=null;p.role='pending'}}
      else if(n==='adopt_athlete'){var p2=prof(a.pid);r=p2?p2.athlete_id:null}
      return Promise.resolve({data:r,error:null})
    },
    auth:{
      getSession:function(){return Promise.resolve({data:{session:{user:{id:me,email:meP.email}}}})},
      onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}},
      signOut:function(){return Promise.resolve({})},
      signInWithPassword:function(){return Promise.resolve({error:null})},updateUser:function(){return Promise.resolve({error:null})},
      resetPasswordForEmail:function(){return Promise.resolve({error:null})},signInWithOAuth:function(){return Promise.resolve({error:null})}
    },
    functions:{invoke:function(n,o){
      var b=(o&&o.body)||{},p=prof(b.id);
      if(n==='admin-users'&&p){
        if(b.action==='update')Object.assign(p,{first_name:b.first||p.first_name,last_name:b.last||p.last_name,email:b.email||p.email,phone:b.phone||'',programme:b.programme!==undefined?b.programme:p.programme,level:b.level!==undefined?b.level:p.level},b.coach_id!==undefined?{coach_id:b.coach_id||null}:{});
        if(b.action==='delete')T.profiles=T.profiles.filter(function(x){return x.id!==p.id});
      }
      if(n==='music'){
        var ME=function(m){return Promise.resolve({data:{error:m},error:null})},pv=b.provider;T.music=T.music||{};
        if(pv!=='spotify'&&pv!=='youtube')return ME('Service inconnu.');
        var LB=pv==='spotify'?'Spotify':'YouTube Music';
        if(b.action==='start'){T.music[pv]={provider:pv,name:'Compte '+LB+' (démo)',connected_at:new Date().toISOString(),last_sync:null};return Promise.resolve({data:{connected:true},error:null})}
        if(!T.music[pv])return ME(LB+' n\'est pas connecté.');
        if(b.action==='playlists')return Promise.resolve({data:{ok:true,playlists:[{id:'1',name:'Running 170 BPM',url:pv==='spotify'?'https://open.spotify.com/playlist/demo1':'https://music.youtube.com/playlist?list=demo1',count:42},{id:'2',name:'Séance jambes',url:pv==='spotify'?'https://open.spotify.com/playlist/demo2':'https://music.youtube.com/playlist?list=demo2',count:28},{id:'3',name:'Étirements',url:'',count:1}]},error:null})
        if(b.action==='disconnect'){delete T.music[pv];return Promise.resolve({data:{ok:true},error:null})}
        return ME('Action invalide.')
      }
      if(n==='strava'){
        var SE=function(m){return Promise.resolve({data:{error:m},error:null})};
        if(b.action==='start'){T.integ={provider:'strava',name:'Compte Strava (démo)',connected_at:new Date().toISOString(),last_sync:null};return Promise.resolve({data:{connected:true},error:null})}
        if(!T.integ)return SE('Strava n\'est pas connecté.');
        if(b.action==='sync'){var d=Date.now();T.acts=[{ext_id:'1',type:'Run',name:'Footing du matin',start_date:new Date(d-864e5).toISOString(),distance_m:8420,moving_s:2760,avg_hr:148},{ext_id:'2',type:'Ride',name:'Sortie vélo',start_date:new Date(d-3*864e5).toISOString(),distance_m:32100,moving_s:5400,avg_hr:132},{ext_id:'3',type:'Swim',name:'Natation 1 500 m',start_date:new Date(d-5*864e5).toISOString(),distance_m:1500,moving_s:2100,avg_hr:null}];T.integ.last_sync=new Date().toISOString();return Promise.resolve({data:{ok:true,imported:3},error:null})}
        if(b.action==='disconnect'){T.integ=null;if(b.purge)T.acts=[];return Promise.resolve({data:{ok:true},error:null})}
        return SE('Action invalide.')
      }
      if(n==='feedback'){
        if(b.action&&b.action!=='create'){
          var tk=(T.feedback||[]).find(function(f){return f.id===b.id}),txt=String(b.message||'').trim(),E=function(m){return Promise.resolve({data:null,error:{message:m}})};
          if(!tk)return E('Ticket introuvable.');
          var adm=meP.role==='admin',push=function(au,ki,bo){tk.messages=tk.messages||[];tk.messages.push({id:'m'+(++seq),author:au,kind:ki,body:bo,mail_sent:null,created_at:new Date().toISOString()})};
          if(b.action==='reply'){if(!adm)return E('Action non autorisée.');if(!txt)return E('Écrivez un message.');push('admin','reply',txt)}
          else if(b.action==='taken'){if(!adm)return E('Action non autorisée.');if(tk.status==='resolved')return E('Ticket déjà résolu.');tk.status='taken'}
          else if(b.action==='resolve'){if(!adm)return E('Action non autorisée.');if(txt.length<3)return E('Renseignez la solution pour résoudre le ticket.');tk.status='resolved';tk.solution=txt;push('admin','solution',txt)}
          else if(b.action==='userreply'){if(tk.user_id!==me)return E('Action non autorisée.');if(tk.status==='resolved')return E('Ticket déjà résolu.');if(txt.length<3)return E('Message trop court.');push('user','reply',txt)}
          else if(b.action==='reopen'){if(tk.user_id!==me||tk.status!=='resolved')return E('Ce ticket ne peut pas être rouvert.');if(txt.length<3)return E('Message trop court.');tk.status='new';push('user','reopen',txt)}
          return Promise.resolve({data:{ok:true,mail:null,status:tk.status},error:null})
        }
        if(String(b.message||'').trim().length<5)return Promise.resolve({data:null,error:{message:'Message trop court.'}});
        T.feedback=T.feedback||[];var kk=b.kind==='bug'?'bug':'contact',nn=T.feedback.filter(function(f){return f.kind===kk}).reduce(function(m,f){return Math.max(m,f.ticket||0)},0)+1;
        T.feedback.unshift({id:'f'+(++seq),ticket:nn,kind:kk,user_id:me,messages:[],role:meP.role,name:(meP.first_name+' '+meP.last_name).trim(),email:meP.email,subject:b.subject||'',message:b.message,page:b.page||'',ua:b.ua||'',lang:b.lang||'fr',status:'new',mail_admin:null,mail_user:null,created_at:new Date().toISOString()});
        return Promise.resolve({data:{ticket:nn,kind:kk,label:kk==='bug'?'BUG':'SUPPORT',mailUser:null,mailAdmin:null},error:null})
      }
      return Promise.resolve({data:{ok:true},error:null})
    }},
    storage:{from:function(){return {upload:function(){return Promise.resolve({error:null})},getPublicUrl:function(){return {data:{publicUrl:''}}}}}}
  }
};
})();

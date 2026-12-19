/* Multiplayer online (do 3 graczy). Wczytywany po ui.js (współdzieli globalne).
   Sieć: P2P przez bibliotekę Trystero (bez własnego serwera i bez kont), pokój = krótki kod.
   Każdy klient symuluje tylko swój rower, pozostałych rysuje jako "duchy" z migawek (15 razy na sekundę).
   Kopniaki: napastnik sprawdza trafienie na pozycji ducha i wysyła ofierze komunikat "kick", ofiara sama nakłada pchnięcie.
   Zderzenia ciał: obie strony odpychają się od ducha drugiej (symetrycznie, bez komunikatów). */
const MP=(()=>{
 const APP='thenatoorat1/stromizna',MAXP=6,HZ=15,KT=.42,CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 const ID=Math.random().toString(36).slice(2,10);
 const KEYS=['s','d','y','psi','v','crouch','lean','crank','pedal','fc','rc','wa','charge','pitch','crashT','tumble','te','spin','rs','rd','ryW','roll','rpsi','rtilt','pw','kick'];
 let tr=null,code='',host=false,hostId=null,self=ID,order=[],pl={},G={},map={k:'stary-singiel',b:0,sd:1},st='off',on=false,hold=false,room=false;
 let maxP=4,pw='',roomT=0,pushTm=null,lastCode='',spec=false,specId=null,dead=false,lives=true,sendT=0,posT=0,cdT=0,cdSent=false,rdy={},fin={},myFin=null,goT=0,lobbyT=0,joinT=null,bufs=null,raceIds=[];
 const $$=id=>document.getElementById(id);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const num=(v,a,b,d=0)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
 const myProf=()=>({n:(SV.name||'Kolarz').slice(0,14),hr:SV.hr||0,hf:SV.hf||0,g:gearClean(SV.gear)});
 const fmt=ms=>{const s=ms/1000;return Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0')};
 const nameOf=id=>id===self?(SV.name||'Kolarz'):(pl[id]&&pl[id].n)||'Gracz';
 const mapName=m=>m.k==='rand'?(m.b?'Kanion (losowa góra)':'Las (losowa góra)'):((MAPS.find(x=>x.id===m.k)||{}).name||m.k);

 /* ---------- transport ---------- */
 const TURN=[{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}];
 function testTransport(c,pw){ /* ten sam przeglądarkowy profil, różne karty: do testów bez internetu (adres z ?mpt=1) */
  const ch=new BroadcastChannel('stromizna-test-'+c+'|'+(pw||'')),known=new Set(),H={};
  const T={self:ID,H,send(m,to){ch.postMessage({f:ID,to:to||null,m})},leave(){try{ch.postMessage({f:ID,bye:1});ch.close()}catch(e){}}};
  ch.onmessage=e=>{const d=e.data;if(!d||d.f===ID||(d.to&&d.to!==ID))return;
   if(d.bye){known.delete(d.f);H.leave&&H.leave(d.f);return}
   if(!known.has(d.f)){known.add(d.f);H.join&&H.join(d.f);if(!d.hi2)ch.postMessage({f:ID,hi2:1,to:d.f})}
   if(d.m&&H.msg)H.msg(d.m,d.f)};
  setTimeout(()=>ch.postMessage({f:ID,hi:1}),60);
  return Promise.resolve(T)}
 async function realTransport(c,pw){ /* kilka strategii sygnalizacji naraz (torrent, mqtt, nostr); pierwszy działający kanał wystarcza, duplikaty odrzucamy po numerze */
  const SRC=[['torrent','/torrent'],['mqtt','/mqtt'],['nostr','']],H={},links=[],peers={};let seq=0;
  const iceTurn=TURN.concat([{urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun1.l.google.com:19302'}]);
  const recv=(i,d,pid)=>{if(!d||typeof d!=='object'||typeof d.f!=='string'||d.f===ID)return;let p=peers[d.f],nw=false;if(!p){p=peers[d.f]={r:{},seen:[]};nw=true}p.r[i]=pid;if(nw&&H.join)H.join(d.f);
   if(d.k==='h')return;if(typeof d.q==='number'){if(p.seen.indexOf(d.q)>=0)return;p.seen.push(d.q);if(p.seen.length>300)p.seen.shift()}if(H.msg)H.msg(d.m,d.f)};
  await Promise.all(SRC.map(async([nm,sub],i)=>{try{
   const mod=await Promise.race([import('https://esm.run/trystero@0.22.0'+sub),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),20000))]);
   const r=mod.joinRoom(pw?{appId:APP,turnConfig:iceTurn,password:pw}:{appId:APP,turnConfig:iceTurn},'stromizna-'+c),[send,get]=r.makeAction('g');
   links[i]={nm,send:(d,pid)=>{try{send(d,pid)}catch(e){}},room:r};
   r.onPeerJoin(pid=>links[i].send({f:ID,k:'h'},pid));
   r.onPeerLeave(pid=>{for(const f in peers){const p=peers[f];if(p.r[i]===pid){delete p.r[i];if(!Object.keys(p.r).length){delete peers[f];H.leave&&H.leave(f)}}}});
   get((d,pid)=>recv(i,d,pid))}catch(e){console.warn('sygnalizacja '+nm+': '+e.message)}}));
  const ok=links.filter(Boolean);if(!ok.length)throw new Error('brak sygnalizacji');
  return{self:ID,H,info:()=>ok.length,send:(m,to)=>{const q=++seq,pack={f:ID,q,m},fs=to?[to]:Object.keys(peers);
    for(const f of fs){const p=peers[f];if(!p)continue;for(const i in p.r){links[i].send(pack,p.r[i]);if(m.t==='p')break}}},
   leave:()=>{for(const l of ok){try{l.room.leave()}catch(e){}}}}}
 const connect=(c,pw)=>/[?&]mpt=1/.test(location.search)||window.__NETT?testTransport(c,pw):realTransport(c,pw);

 /* ---------- lobby ---------- */
 const setErr=t=>{$$('mpErr').textContent=t||''};
 function renderLobby(){
  $$('mpA').hidden=true;$$('mpB').hidden=false;$$('mpCodeV').textContent=code;
  const ids=host?order:(order||[]);
  $$('mpPl').innerHTML=ids.map((id,i)=>{const p=id===self?myProf():pl[id]||{n:'…',hr:0,hf:0};
   return `<div class="mpp"><i style="filter:hue-rotate(${p.hr|0}deg)"></i><i style="background:#2a6fd0;filter:hue-rotate(${p.hf|0}deg)"></i>${esc(p.n)}<em>${i===0?'host':''}${id===self?(i===0?' · Ty':'Ty'):''}</em></div>`}).join('');
  const sel=$$('mpMap');$$('mpMapL').hidden=!host;$$('mpLvL').hidden=!host;if(host){$$('mpLv').value=map.lv===0?'0':'1';$$('mpMax').value=String(maxP)}$$('mpMaxL').hidden=!host;
  if(host){const v=map.k==='rand'?'rand'+map.b:map.k;if(sel.value!==v)sel.value=v}
  $$('mpGo').hidden=!host;
  $$('mpSt').textContent=host?(ids.length<2?`Czekam na graczy (${ids.length}/${maxP}). Podaj im kod pokoju. Serwery sygnałowe: ${tr&&tr.info?tr.info():'?'}/3.`:`Gotowe: ${ids.length} graczy. Trasa: ${mapName(map)}. ${lvTxt()}`):`Trasa: ${mapName(map)}. ${lvTxt()} Czekam, aż host rozpocznie wyścig.`;
  $$('mpGo').disabled=host&&ids.length<2}
function uiMap(sd){const v=$$('mpMap').value,lv=$$('mpLv').value==='0'?0:1,mx=+$$('mpMax').value||4;return v.startsWith('rand')?{k:'rand',b:+v.slice(4),sd,lv,mx}:{k:v,b:0,sd,lv,mx}}
 const lvTxt=()=>(pw?'🔒 Pokój z hasłem. ':'')+`Limit: ${maxP} graczy. `+(map.lv===0?'Tryb: bez żyć (wywrotka tylko kosztuje czas).':'Tryb: z życiami (3, po utracie wszystkich odpadasz).');
 function lobbyMsg(){return{t:'lobby',ids:order,map,st:st==='lobby'?'lobby':'race'}}
 function bcastLobby(){if(host&&tr)tr.send(lobbyMsg())}
 function fillMaps(){const s=$$('mpMap');if(s.options.length)return;
  const add=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o)};
  add('rand0','Las (losowa góra)');add('rand1','Kanion (losowa góra)');MAPS.forEach(m=>add(m.id,m.name+' · '+km(m.len)))}
 function resetRoom(){if(tr){try{tr.leave()}catch(e){}}tr=null;room=false;host=false;hostId=null;order=[];pl={};st='off';clearInterval(joinT)}
 async function enter(isHost,c,pass){
  pw=pass||'';
  setErr('');$$('mpRetry').hidden=true;fillMaps();code=c;host=isHost;st=isHost?'lobby':'join';order=isHost?[]:[];pl={};
  $$('mpNew').disabled=$$('mpJoin').disabled=true;
  try{tr=await connect(c,pw)}catch(e){console.warn(e);$$('mpNew').disabled=$$('mpJoin').disabled=false;setErr('Nie udało się połączyć z serwerami sygnałowymi P2P (sprawdź internet, wyłącz blokery lub VPN) i spróbuj ponownie.');tr=null;return}
  self=tr.self;room=true;hostId=isHost?self:null;order=isHost?[self]:[];tr.H.msg=onMsg;tr.H.join=id=>{tr.send(Object.assign({t:'hi'},myProf()),id)};tr.H.leave=onLeave;
  $$('mpNew').disabled=$$('mpJoin').disabled=false;
  if(isHost){setTimeout(pushRoom,300);map={k:'stary-singiel',b:0,sd:1,lv:1,mx:4};maxP=4;$$('mpMax').value='4';$$('mpMap').value=map.k;renderLobby()}
  else{lastCode=c;tr.send(Object.assign({t:'hi'},myProf()));$$('mpA').hidden=false;let n=0;
   const upd=()=>{if(hostId){clearInterval(joinT);return}n++;setErr(`Szukam pokoju ${c}… ${n} s (serwery: ${tr.info?tr.info():'?'}). Bywa, że trwa do pół minuty.`);
    if(n>=45){clearInterval(joinT);resetRoom();setErr('Nie udało się połączyć z pokojem '+c+(pw?' (sprawdź też hasło)':'')+'. Sprawdź kod i czy host nadal ma otwarte lobby, albo spróbuj ponownie.');$$('mpRetry').hidden=false}};
   $$('mpRetry').hidden=true;upd();joinT=setInterval(upd,1000)}}
 function newCode(){let c='';for(let i=0;i<5;i++)c+=CODE_CH[Math.floor(Math.random()*CODE_CH.length)];return c}
 function open(){UI.go('mp');setTimeout(refreshList,50);if(!room){$$('mpA').hidden=false;$$('mpB').hidden=true;setErr('')}else renderLobby()}
 function leave(){ /* całkowite wyjście z pokoju */
  dropRoom();
  spec=false;dead=false;$$('mpSpec').hidden=true;$$('lives').style.display='';clearGhosts();resetRoom();on=false;hold=false;document.body.classList.remove('mpon');FAUNA.det(null);
  $$('mpCount').hidden=true;$$('mpPos').hidden=true;$$('mpRes').hidden=true;$$('mpA').hidden=false;$$('mpB').hidden=true}
 /* ---------- wiadomości ---------- */
 function onLeave(id){
  const was=order.indexOf(id)>=0;delete pl[id];order=order.filter(x=>x!==id);
  if(G[id]){killGhost(id);delete G[id]}
  if(on||st==='load'){if(!fin[id])fin[id]={dnf:1,s:0,left:1,t:Date.now()};afterFin();if(host)maybeCD()}
  if(!on&&st!=='load'){
   if(!host&&id===hostId){leave();UI.go('mp');setErr('Host zamknął pokój.');return}
   if(host&&was){bcastLobby();renderLobby();pushRoomSoon()}}}
 function onMsg(m,from){
  if(!m||typeof m!=='object'||!tr)return;
  switch(m.t){
   case 'hi':{const p=pl[from]=Object.assign(pl[from]||{},{n:String(m.n||'Gracz').slice(0,14),hr:num(m.hr,-720,720),hf:num(m.hf,-720,720),g:gearClean(m.g)});
    if(host){if(order.indexOf(from)<0){
      if(st!=='lobby'){tr.send({t:'busy'},from);return}
      if(order.length>=maxP){tr.send({t:'full'},from);return}
      order.push(from);if(on)return;bcastLobby();pushRoomSoon()}renderLobby()}
    else if(room&&!on)renderLobby();break}
   case 'lobby':if(host)break;if(!hostId){hostId=from;clearInterval(joinT);setErr('')}if(from!==hostId)break;
    order=(Array.isArray(m.ids)?m.ids:[]).filter(x=>typeof x==='string').slice(0,MAXP);
    if(m.map&&typeof m.map==='object')map={k:String(m.map.k||'rand').slice(0,40),b:m.map.b?1:0,sd:num(m.map.sd,1,99999,1),lv:m.map.lv===0?0:1,mx:num(m.map.mx,2,6,4)};maxP=map.mx;
    if(order.indexOf(self)<0){if(m.st!=='lobby'){leave();UI.go('mp');setErr('Wyścig już trwa.')}return}
    if(!on)renderLobby();break;
   case 'full':if(!host){const c=code;leave();UI.go('mp');setErr('Pokój '+c+' jest pełny (maks. 3 graczy).')}break;
   case 'busy':if(!host){const c=code;leave();UI.go('mp');setErr('W pokoju '+c+' trwa wyścig. Spróbuj za chwilę.')}break;
   case 'go':if(from===hostId||(host&&from===self))onGo(m,from);break;
   case 'rdy':if(host){rdy[from]=1;maybeCD()}break;
   case 'cd':if(from===hostId)beginCD();break;
   case 'p':{const g=G[from];if(!g||!Array.isArray(m.a)||m.a.length<32)break;const a=m.a.slice(0,32).map(v=>num(v,-1e5,1e5));g.buf.push({t:performance.now(),a});if(g.buf.length>12)g.buf.shift();break}
   case 'fin':if(on){fin[from]={ms:num(m.ms,0,1e8),lost:num(m.lost,0,3),won:!!m.won,s:num(m.s,0,1e5),dnf:m.won?0:1,t:Date.now()};afterFin()}break;
   case 'kick':onKick(from,m);break}}
 /* ---------- start wyścigu ---------- */
 const setCount=(t,small)=>{const e=$$('mpCount');e.hidden=!t;e.textContent=t||'';e.style.fontSize=small?'clamp(22px,4.5vw,40px)':''};
 function startRace(){
  if(!host||order.length<2||st!=='lobby')return;
  map=uiMap(1+Math.floor(Math.random()*9000));dropRoom();
  st='load';const msg={t:'go',map,ids:order.slice()};tr.send(msg);onGo(msg,self)}
 async function onGo(m,from){
  if(on||st==='run')return;
  if(!m.map||!Array.isArray(m.ids)||m.ids.indexOf(self)<0)return;
  st='load';raceIds=m.ids.slice(0,MAXP);order=raceIds.slice();map={k:String(m.map.k).slice(0,40),b:m.map.b?1:0,sd:num(m.map.sd,1,99999,1),lv:m.map.lv===0?0:1,mx:num(m.map.mx,2,6,4)};lives=map.lv!==0;spec=false;dead=false;$$('mpSpec').hidden=true;$$('lives').style.display=lives?'':'none';
  rdy={};fin={};myFin=null;cdSent=false;clearGhosts();hold=true;UI.show(null);$$('mpRes').hidden=true;setCount('Wczytuję trasę…',true);
  try{
   FAUNA.det(map.k==='rand'?map.sd:map.k.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0xffff||7);
   if(map.k==='rand'){RT=null;biome=map.b;seed=map.sd}else{const r=await loadMap(map.k);RT=r;biome=0}
   if(!bufs)bufs=await Promise.all([fetch('assets/rider.glb?v='+VERSION).then(r=>r.arrayBuffer()),fetch('assets/frame.glb?v='+VERSION).then(r=>r.arrayBuffer())]);
   rebuild();hold=true;start();hold=true;on=true;st='run';document.body.classList.add('mpon');
   const n=raceIds.length,i=raceIds.indexOf(self);P.d=(i-(n-1)/2)*1.1;P.y=ground(P.s,P.d);P.psi=trailAng(P.s);
   FAUNA.reset();FAUNA.det(map.k==='rand'?map.sd:map.k.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0xffff||7);
   for(const id of raceIds)if(id!==self)G[id]=mkGhost(id);
   setCount('Czekam na pozostałych graczy…',true);$$('mpPos').hidden=false;
   if(host){rdy[self]=1;maybeCD();goT=setTimeout(()=>{if(!cdSent)sendCD()},15000)}else tr.send({t:'rdy'},hostId)
  }catch(e){console.warn('mp go',e);setCount('Błąd wczytywania trasy',true)}}
 function maybeCD(){if(!cdSent&&on&&raceIds.every(id=>rdy[id]||(!pl[id]&&id!==self)))sendCD()}
 function sendCD(){if(cdSent)return;cdSent=true;clearTimeout(goT);tr.send({t:'cd'});beginCD()}
 function beginCD(){cdT=3.2}
 /* ---------- duchy ---------- */
 function clearGhosts(){for(const id in G)killGhost(id);G={}}
 function killGhost(id){const g=G[id];if(g&&g.bike&&g.bike.root.parent){g.bike.root.parent.remove(g.bike.root);g.bike.pivot.parent&&g.bike.pivot.parent.remove(g.bike.pivot)}}
 function mkGhost(id){
  const p=pl[id]||{n:'Gracz',hr:0,hf:0},gb=makeBike();scene.add(gb.root,gb.pivot);
  let hr=p.hr||0;{const idx=raceIds.indexOf(id),others=raceIds.filter(x=>x!==id).map(x=>x===self?SV.hr||0:(pl[x]||{}).hr||0);if(others.some(o=>Math.abs(((hr-o+900)%360)-180)<30))hr+=70*(idx+1);p.hrx=hr}
  const u={r:{value:hr*Math.PI/180},f:{value:(p.hf||0)*Math.PI/180}},L=new THREE.GLTFLoader();
  const gg=gearClean(p.g),dh=hr-(p.hr||0);if(gg.j<0&&dh)gg.j=(2+3*(raceIds.indexOf(id)+1))%12;
  try{L.parse(bufs[0].slice(0),'',g=>{gb.useModel(riderRig(g,gg,gg.j>=0&&p.g&&p.g.j>=0?dh:0))},e=>console.warn(e));
   L.parse(bufs[1].slice(0),'',g=>{patchHue(g.scene,u.f);gb.useFrame(g)},e=>console.warn(e))}catch(e){console.warn('duch',e)}
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.font='800 34px sans-serif';c.textAlign='center';c.lineWidth=7;c.strokeStyle='rgba(0,0,0,.8)';c.strokeText(p.n,128,44);c.fillStyle='#fff';c.fillText(p.n,128,44);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true,opacity:.55}));sp.scale.set(1.5,.375,1);sp.position.set(0,2.3,0);sp.renderOrder=20;gb.root.add(sp);
  const Q=Object.assign({tk:[0,0,0,0,0],air:false,kick:0},...KEYS.map(k=>({[k]:0})));Q.s=3;Q.psi=0;Q.fc=Q.rc=.25;
  return{id,bike:gb,Q,buf:[],ok:false,col:`hsl(${(50+(p.hrx!==undefined?p.hrx:p.hr||0)+720)%360},90%,55%)`,ini:(p.n||'?')[0].toUpperCase()}}
 const interp=(g,now)=>{const b=g.buf;if(!b.length)return;const t=now-110;let i=b.length-1;while(i>0&&b[i-1].t>t)i--;
  const A=b[Math.max(0,i-1)],B=b[i];let k=B.t>A.t?(t-A.t)/(B.t-A.t):1;k=k<0?0:k>1?1:k;if(B.t-A.t>700)k=1;
  const Q=g.Q;KEYS.forEach((key,j)=>{Q[key]=lerp(A.a[j],B.a[j],k)});for(let j=0;j<5;j++)Q.tk[j]=lerp(A.a[26+j],B.a[26+j],k);
  Q.crashT=B.a[14];Q.air=!!B.a[31];Q.sl=lerp(A.a[32]||0,B.a[32]||0,k);Q.sy=lerp(A.a[33]||0,B.a[33]||0,k);g.ok=true}
 /* ---------- co klatkę ---------- */
 function snapshot(){const a=KEYS.map(k=>+(+P[k]||0).toFixed(3));for(let j=0;j<5;j++)a.push(+(P.tk[j]||0).toFixed(2));a.push(P.air?1:0);a.push(+(P.sl||0).toFixed(2),+(P.sy||0).toFixed(2));return a}
 function tick(dt){
  if(paused)paused=false;
  const now=performance.now();
  if(P.crashT>0)P.kick=0;
  if(!lives&&P.lives<3)P.lives=3;
  if(tr&&!dead&&!spec&&(sendT-=dt)<=0){sendT=1/HZ;tr.send({t:'p',a:snapshot()})}
  for(const id in G){const g=G[id];interp(g,now);g.bike.root.visible=g.bike.pivot.visible=g.ok&&!(fin[id]&&!fin[id].won);if(g.ok&&Math.abs(g.Q.s-P.s)>220)g.bike.root.visible=g.bike.pivot.visible=false;else if(g.ok)poseBike(g.bike,g.Q,dt,0,false)}
  if(spec)specTick();
  if(cdT>0){cdT-=dt;const n=Math.ceil(cdT-.2);if(n>0)setCount(String(n));else{cdT=0;hold=false;setCount('START!');setTimeout(()=>{if(!hold)setCount('')},900)}}
  if((posT-=dt)<=0){posT=.25;renderPos()}}
 function prog(id){if(id===self)return fin[id]&&fin[id].ms?1e6-fin[id].ms:(myFin?-1e6+P.s:P.s);const f=fin[id];if(f&&f.ms&&f.won)return 1e6-f.ms;const g=G[id];return f?-1e6+(f.s||0):(g&&g.Q?g.Q.s:0)}
 function renderPos(){
  const ids=raceIds.filter(id=>id===self||G[id]),sc=id=>id===self?(myFin&&myFin.won?1e6-myFin.ms:myFin?-1e6+P.s:P.s):prog(id);
  ids.sort((a,b)=>sc(b)-sc(a));
  $$('mpPos').innerHTML=ids.map((id,i)=>{const done=id===self?myFin:fin[id];const s=id===self?P.s:(G[id]&&G[id].Q.s)||0;
   return `<div class="${id===self?'me':''}">${i+1}. ${esc(nameOf(id))} <small>${done?(done.won?fmt(done.ms):'koniec'):Math.max(0,Math.round(LEN-s))+' m'}</small></div>`}).join('')}
 function finish(won){
  const lost=lives?Math.max(0,3-P.lives):0,ms=Math.round((P.time+10*lost)*1000);
  myFin=fin[self]={ms,lost,won:!!won,s:P.s,dnf:won?0:1,t:Date.now()};if(!won)dead=true;tr&&tr.send({t:'fin',ms,lost,won:!!won,s:+P.s.toFixed(1)});
  mode='over';P.v=0;P.kick=0;$$('hud').hidden=true;$$('touch').hidden=true;say(won?'Meta!':'Koniec żyć. Odpadasz z wyścigu',!won);renderRes();if(alive().length)startSpec();else $$('mpRes').hidden=false}
 const alive=()=>raceIds.filter(id=>id!==self&&G[id]&&!fin[id]);
 function afterFin(){renderRes();if(spec){if(!alive().length)endSpec()}}
 function startSpec(){spec=true;specId=alive()[0];$$('mpSpec').hidden=false;bike.root.visible=bike.pivot.visible=false;updSpec()}
 function endSpec(){spec=false;$$('mpSpec').hidden=true;bike.root.visible=bike.pivot.visible=true;renderRes();$$('mpRes').hidden=false}
 const updSpec=()=>{$$('mpSpecN').textContent=nameOf(specId)};
 function cycleSpec(d){const a=alive();if(!a.length)return;const i=Math.max(0,a.indexOf(specId));specId=a[(i+d+a.length)%a.length];updSpec()}
 function specTick(){const a=alive();if(!a.length){endSpec();return}if(a.indexOf(specId)<0){specId=a[0];updSpec()}const g=G[specId];if(g&&g.ok){const Q=g.Q;Object.assign(P,{s:Q.s,d:Q.d,y:Q.y,psi:Q.psi,v:Q.v,pitch:Q.pitch,air:Q.air,lives:3,crashT:0})}}
 function renderRes(){
  if(!on)return;const ids=raceIds.filter(id=>id===self||pl[id]||fin[id]);
  const row=id=>{const f=fin[id];return{id,f,t:f&&f.won?f.ms:null,s:id===self?P.s:f?f.s:(G[id]&&G[id].Q.s)||0}};
  const ord=r=>r.f?(r.f.t||0):1e15,rs=ids.map(row).sort((a,b)=>(a.t!==null&&b.t!==null)?a.t-b.t:a.t!==null?-1:b.t!==null?1:(!a.f&&!b.f)?b.s-a.s:ord(b)-ord(a));
  $$('mpRL').innerHTML=rs.map((r,i)=>`<div class="mpr ${r.id===self?'me':''}"><b>${i+1}.</b>${esc(nameOf(r.id))}<em>${r.t!==null?fmt(r.t)+(r.f.lost?` (+${r.f.lost*10} s)`:''):r.f?(r.f.left?'wyszedł':lives?'odpadł':'nie dojechał'):'w trasie…'}</em></div>`).join('');
  $$('mpNote').textContent=(lives?'Wynik = czas zjazdu plus 10 s za każde utracone życie.':'Wynik = czas zjazdu (tryb bez żyć, bez kar).')+' Wyścigi online nie trafiają do Hiscore.'}
 function backToRoom(){
  spec=false;dead=false;$$('mpSpec').hidden=true;$$('lives').style.display='';$$('mpRes').hidden=true;clearGhosts();on=false;hold=false;document.body.classList.remove('mpon');FAUNA.det(null);FAUNA.reset();
  $$('mpCount').hidden=true;$$('mpPos').hidden=true;mode='menu';paused=false;$$('hud').hidden=true;$$('touch').hidden=true;$$('back').hidden=true;
  if(host){st='lobby';bcastLobby();pushRoom()}else st='join';
  rebuild();UI.go('mp');if(room)renderLobby()}
 /* ---------- fizyka: kopniaki i zderzenia (wołane z step) ---------- */
 function kickCheck(){
  const xm=cx(P.s)+P.d,zm=-P.s,h=[Math.sin(P.psi),-Math.cos(P.psi)],r=[Math.cos(P.psi),Math.sin(P.psi)];let best=null,bl=9;
  for(const id in G){const g=G[id];if(!g.ok||g.Q.crashT>0)continue;const dx=cx(g.Q.s)+g.Q.d-xm,dz=-g.Q.s-zm,al=dx*h[0]+dz*h[1],la=(dx*r[0]+dz*r[1])*P.ks;
   if(la>.2&&la<2.1&&Math.abs(al)<1.4&&Math.abs(g.Q.y-P.y)<1.4&&la<bl){best=id;bl=la}}
  if(best){P.kh=true;tr.send({t:'kick',d:P.ks,v:+P.v.toFixed(1)},best);say('Kopnąłeś: '+nameOf(best));thud(.25,260)}}
 function onKick(from,m){
  if(!on||mode!=='play'||hold||P.crashT>0||(P.invul||0)>0||P.safe>0)return;
  const d=m.d<0?-1:1;P.kbT=.35;P.kbV=d*5.5;P.kbR=d*1.2;P.v*=.8;P.slowT=.7;P.invul=1.2;thud(.4,300);
  const nm=nameOf(from);
  if(P.air||P.skid>.35||(P.v>17&&Math.abs(P.steer)>.55))crash(nm+' cię kopnął!');else say(nm+' cię kopnął!',true)}
 function hook(dt,inp){
  if(hold||!tr)return;
  P.kcd=Math.max(0,(P.kcd||0)-dt);P.invul=Math.max(0,(P.invul||0)-dt);
  if(P.slowT>0){P.slowT-=dt;P.v*=1-.45*dt}
  if(P.kbT>0){const f=P.kbT/.35;P.d+=P.kbV*f*dt;P.psi+=P.kbR*f*dt;P.kbT-=dt}
  if(P.kk>0){P.kk-=dt;P.kick=P.ks*Math.sin(Math.PI*clamp(1-P.kk/KT,0,1));if(!P.kh&&P.kk<KT*.55)kickCheck();if(P.kk<=0)P.kick=0}
  else if((inp.kl||inp.kr)&&P.kcd<=0&&!P.air&&P.crashT<=0){P.ks=inp.kl?-1:1;P.kk=KT;P.kcd=1.2;P.kh=false}
  const xm=cx(P.s)+P.d,zm=-P.s;
  for(const id in G){const g=G[id];if(!g.ok||g.Q.crashT>0||P.crashT>0)continue;
   const dx=xm-(cx(g.Q.s)+g.Q.d),dz=zm+g.Q.s,dist=Math.hypot(dx,dz);
   if(dist<.95&&dist>.001&&Math.abs(g.Q.y-P.y)<1.1){const pen=(.95-dist)*.5,nx=dx/dist,nz=dz/dist;P.d+=nx*pen;P.s+=-nz*pen;
    if(g.Q.s>P.s&&P.v>g.Q.v)P.v=Math.max(g.Q.v,P.v-6*dt)}}
 }
 
 /* ---------- lista otwartych pokoi (Firestore REST w projekcie z HS_CFG); hasła nie trafiają do bazy, tylko flaga locked ---------- */
 const RC='stromizna_rooms',cfg=()=>window.HS_CFG&&window.HS_CFG.project&&window.HS_CFG.key?window.HS_CFG:null;
 const fbu=()=>'https://firestore.googleapis.com/v1/projects/'+cfg().project+'/databases/(default)/documents';
 const nowS=()=>Math.floor(Date.now()/1000);
 function roomDoc(){const f=(v)=>typeof v==='number'?{integerValue:String(v)}:typeof v==='boolean'?{booleanValue:v}:{stringValue:String(v)};
  const d={code,hostName:(SV.name||'Kolarz').slice(0,14),map:mapName(map).slice(0,40),players:order.length,max:maxP,locked:!!pw,started:st!=='lobby',ts:nowS()};
  const o={};for(const k in d)o[k]=f(d[k]);return{fields:o}}
 function pushRoom(){if(!cfg()||!host||!tr||st!=='lobby'||!code)return;
  fetch(fbu()+'/'+RC+'/'+code+'?key='+cfg().key,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(roomDoc())}).catch(()=>{})}
 function pushRoomSoon(){clearTimeout(pushTm);pushTm=setTimeout(pushRoom,700)}
 function dropRoom(keep){clearTimeout(pushTm);if(!cfg()||!code||!host)return;
  try{fetch(fbu()+'/'+RC+'/'+code+'?key='+cfg().key,{method:'DELETE',keepalive:!!keep}).catch(()=>{})}catch(e){}}
 let listBusy=false;
 async function refreshList(){
  const el=$$('mpList');if(!el||room||$$('mp').hidden||$$('mpA').hidden)return;
  if(!cfg()){el.textContent='';return}if(listBusy)return;listBusy=true;
  try{const r=await fetch(fbu()+':runQuery?key='+cfg().key,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({structuredQuery:{from:[{collectionId:RC}],where:{fieldFilter:{field:{fieldPath:'ts'},op:'GREATER_THAN_OR_EQUAL',value:{integerValue:String(nowS()-45)}}},orderBy:[{field:{fieldPath:'ts'},direction:'DESCENDING'}],limit:30}})});
   if(!r.ok)throw r.status;const j=await r.json();
   const rs=j.filter(x=>x.document).map(x=>{const f=x.document.fields||{},g=k=>f[k]&&Object.values(f[k])[0];return{code:String(g('code')||''),host:String(g('hostName')||'?'),map:String(g('map')||''),n:+g('players')||1,max:+g('max')||4,lock:g('locked')===true,started:g('started')===true}}).filter(x=>x.code&&!x.started);
   el.innerHTML=rs.length?rs.map(x=>`<button class="mpr2" data-c="${esc(x.code)}" data-l="${x.lock?1:0}"><span>${x.lock?'🔒 ':''}<b>${esc(x.host)}</b> · ${esc(x.map)}</span><em>${x.n}/${x.max} · ${esc(x.code)}</em></button>`).join(''):'<p class="chint">Brak otwartych pokoi. Utwórz własny albo wpisz kod od znajomego.</p>';
   el.querySelectorAll('button').forEach(b=>b.onclick=()=>{$$('mpCode').value=b.dataset.c;if(b.dataset.l==='1'&&!$$('mpPass').value.trim()){setErr('Ten pokój ma hasło. Wpisz je w polu „Hasło” i kliknij pokój ponownie.');$$('mpPass').focus();return}$$('mpJoin').onclick()})
  }catch(e){el.innerHTML='<p class="chint">Lista pokoi niedostępna (baza nie odpowiada albo brakuje reguł w Firebase). Wpisz kod ręcznie.</p>'}
  listBusy=false}
 setInterval(()=>{refreshList();if(host&&tr&&st==='lobby'&&++roomT%3===0)pushRoom()},5000);
 /* ---------- UI ---------- */
 $$('mMulti').onclick=()=>{audioInit();au&&au.c.resume();open()};
 $$('mpBack').onclick=()=>UI.go('title');
 $$('mpNew').onclick=()=>enter(true,newCode(),$$('mpPass').value.trim().slice(0,32));
 $$('mpRetry').onclick=()=>{if(lastCode)enter(false,lastCode,pw)};
 $$('mpJoin').onclick=()=>{const c=$$('mpCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){setErr('Wpisz kod pokoju (5 znaków).');return}enter(false,c,$$('mpPass').value.trim().slice(0,32))};
 $$('mpCode').onkeydown=e=>{if(e.key==='Enter')$$('mpJoin').onclick()};
 $$('mpLeave').onclick=()=>{leave();UI.go('title')};
 $$('mpMap').onchange=$$('mpLv').onchange=$$('mpMax').onchange=()=>{if(!host)return;map=uiMap(1);maxP=map.mx;bcastLobby();renderLobby();pushRoomSoon()};
 $$('mpGo').onclick=startRace;
 let xT=0;const exitAsk=()=>{if(!spec)return;const b=$$('mpSpX');if(xT){clearTimeout(xT);xT=0;b.textContent='☰ Wyjdź';$$('mpExit').onclick();return}b.textContent='Na pewno? Wyjdź z wyścigu';xT=setTimeout(()=>{xT=0;b.textContent='☰ Wyjdź'},3500)};
 $$('mpSpX').onclick=exitAsk;addEventListener('keydown',e=>{if(spec&&e.code==='Escape')exitAsk()});
 $$('mpSpL').onclick=()=>cycleSpec(-1);$$('mpSpR').onclick=()=>cycleSpec(1);
 addEventListener('keydown',e=>{if(!spec||e.repeat)return;if(e.code==='ArrowLeft'||e.code==='KeyA')cycleSpec(-1);if(e.code==='ArrowRight'||e.code==='KeyD')cycleSpec(1)});
 $$('mpAgain').onclick=backToRoom;
 $$('mpExit').onclick=()=>{leave();$$('mpRes').hidden=true;mode='menu';$$('hud').hidden=true;$$('touch').hidden=true;rebuild();UI.go('title')};
 const oldMain=$$('pMain').onclick;$$('pMain').onclick=()=>{if(on||room)leave();oldMain()};
 setInterval(()=>{if(host&&tr&&(st==='lobby'))bcastLobby();if(!host&&tr&&room&&!on&&order.indexOf(self)<0)tr.send(Object.assign({t:'hi'},myProf()))},2000);
 window.MPmini=o=>{for(const id in G){const g=G[id];if(!g.ok||(fin[id]&&!fin[id].won))continue;o(g)}};
 addEventListener('pagehide',()=>{if(host)dropRoom(true);if(tr)tr.leave()});
 return{hook,tick,finish,leave,open,get on(){return on},get hold(){return hold},get room(){return room},get id(){return self},get order(){return order},get ghosts(){return G},get state(){return st},startRace,enter}
})();

/* Zwierzęta: sarny, zające, ptaki i rzadko niedźwiedź. Wczytywany po game.js (współdzieli globalne).
   Zasady: sarna i niedźwiedź na trasie = wywrotka (życie), zając = mocne wyhamowanie, ptaki nieszkodliwe.
   Zwierzę stojące przy trasie ucieka, gdy się zbliżysz; część przebiega przez trasę, wtedy pokazuje się ostrzeżenie. */
const FAUNA=(()=>{
 const SPR={ /* plik, wysokość lub szerokość w metrach */
  deerS:['deer_stand',{h:1.25}],deerR:['deer_run',{w:2.1}],hareR:['hare_run',{w:.95}],hareS:['hare_sit',{h:.56}],bear:['bear',{w:2.1}],deerR2:['deer_run2',{w:2.1}],bear2:['bear2',{w:2.1}],bearL:['bear_look',{h:1.6}],bird:['bird',{w:1.5}]};
 const mats={},geo=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
 const mat=k=>mats[k]||(mats[k]=(()=>{const t=ldTex('assets/fauna/'+SPR[k][0]+'.png',THREE.SRGBColorSpace);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:1,color:0xe8e8e0})})());
 const ASP={deerS:512/471,deerR:304/512,hareR:259/512,hareS:512/356,bear:295/512,deerR2:301/512,bear2:286/512,bearL:609/400,bird:352/512};
 let warnT=0,warnOn=false,grp=null,list=[],nextT=8,lastBear=-999,clock=0,snd=null,loading=false;
 const NAMES={deer:'sarna',hare:'zając',bear:'niedźwiedź',bird:'ptak'};
 function loadSnd(){if(snd||loading||!au)return;loading=true;snd={};
  for(const k of['deer1','deer2','hare','bird1','bird2','bear','gallop','rockfall'])fetch('assets/audio/'+k+'.mp3?v='+VERSION).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>au.c.decodeAudioData(a,ok,no))).then(b=>{snd[k]=b}).catch(()=>{})}
 function play(k,x,z,vol){const b=snd&&snd[k];if(!b||!au)return;try{const s=au.c.createBufferSource(),g=au.c.createGain(),dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz);
  g.gain.value=Math.max(.12,1-d/70)*vol;s.buffer=b;let node=s.connect(g);if(au.c.createStereoPanner){const p=au.c.createStereoPanner(),yaw=camera.rotation.y;p.pan.value=Math.max(-1,Math.min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/14));node=g.connect(p)}node.connect(au.out);s.start()}catch(e){}}
 function ensure(){if(grp&&grp.userData.sc===scene)return;['deerR2','bear2','bearL'].forEach(mat);grp=new THREE.Group();grp.userData.sc=scene;scene.add(grp);list=[]}
 function place(a){const m=a.mesh,[f,o]=SPR[a.spr],w=o.w||o.h/ASP[a.spr],h=w*ASP[a.spr];
  const x=cx(a.s)+a.d,z=-a.s,gy=a.type==='bird'?ground(a.s,a.d)+a.alt:ground(a.s,a.d);
  const dx=camera.position.x-x,dz=camera.position.z-z,yaw=Math.atan2(dx,dz),rx=Math.cos(yaw);
  m.position.set(x,gy+a.hop,z);m.rotation.y=yaw;m.rotation.z=a.lean||0;
  const side=a.vd!==0?Math.sign(a.vd*rx):a.face;if(side)a.face=side;
  m.scale.set(1.25*w*(a.spr==='bearL'?1:(a.face||1)),1.25*h*(a.type==='bird'?.8+.2*Math.sin(clock*20):1),1)}
 function make(type,spr,s,d){ensure();const a={type,spr,s,d,vd:0,face:Math.random()<.5?1:-1,hop:0,alt:0,t:0,mode:'idle',cross:false,asleep:false,mesh:new THREE.Mesh(geo,mat(spr))};a.mesh.castShadow=false;grp.add(a.mesh);list.push(a);place(a);return a}
 function setSpr(a,spr){a.spr=spr;a.mesh.material=mat(spr)}
 const canyon=()=>biome===1&&!RT;let evs=[],rocks=[],rgrp=null,rgeo=null,rmat=null;
 let det=null; /* multiplayer: deterministyczne zwierzęta przy znakach (ten sam los dla wszystkich graczy) */
 function spawn(){ /* zwierzę pojawia się tylko za znakiem ostrzegawczym; ptaki bez znaku */
  const sg=(T.fsigns||[]).find(g=>!g.used&&g.s>P.s+15&&g.s<P.s+200),R=det&&sg?rng(det*977+Math.round(sg.s)):Math.random;
  const sd=R()<.5?-1:1,off=(HW+3.2+R()*2.5);
  if(det&&!sg)return;
  if(canyon()){if(sg){sg.used=true;evs.push({s:sg.s+22+R()*28,st:0,t:0,n:3+(R()*3|0),sd:R()<.5?-1:1,R})}return}
  if(!sg||(!det&&Math.random()<.25)){if(Math.random()<.6){const a=make('bird','bird',P.s+Math.max(75,P.v*5.5),-sd*16);a.mode='fly';a.vd=sd*(6+Math.random()*3);a.alt=6+Math.random()*7;a.cross=true;a.cawed=false}return}
  sg.used=true;const sA=sg.s+22+R()*28;if(sA>LEN-35)return;const type=sg.type;
  if(type==='bear'&&clock-lastBear<100)return;
  if(type==='deer'){const a=make('deer','deerS',sA,sd*off);a.cross=R()<.9;a.R=R;return}
  if(type==='hare'){const a=make('hare','hareS',sA,sd*off);a.cross=R()<.9;return}
  lastBear=clock;const a=make('bear','bear',sA,sd*(off+1));a.cross=R()<.8;a.vd=0;a.face=-sd;a.R=R;a.look=R()<.7;a.lookT=2.2+R()*1.8}
 function trigger(a){ /* zwierzę reaguje na zbliżającego się rowerzystę */
  a.mode='run';const sd=Math.sign(a.d)||1,x=cx(a.s)+a.d,z=-a.s,ax=a.cross?-sd:sd;
  if(a.type==='deer'){setSpr(a,'deerR');a.vd=ax*(8.5+Math.random()*2);play(Math.random()<.5?'deer1':'deer2',x,z,.9);setTimeout(()=>play('gallop',x,z,.5),250)}
  else if(a.type==='hare'){setSpr(a,'hareR');a.vd=ax*(7+Math.random()*2);play('hare',x,z,.9);setTimeout(()=>play('gallop',x,z,.35),200)}
  else{a.mode='walk';a.ax=ax;a.vd=ax*(a.cross?1.9:2.3);play('bear',x,z,1)}
  if(a.cross&&mode==='play'&&Math.abs(a.s-P.s)<90)say(`Uwaga: ${NAMES[a.type]}!`,true)}
 function setWarn(v){if(v!==warnOn){warnOn=v;const w=document.getElementById('warn');w&&w.classList.toggle('on',v)}}
 function reset(){setWarn(false);warnT=0;evs=[];rocks=[];if(rgrp){scene.remove(rgrp);rgrp=null}if(grp){scene.remove(grp);grp=null}list=[];nextT=7+Math.random()*7;clock=0;lastBear=-999}
 function rockMake(ev,i){
  if(!rgrp||rgrp.userData.sc!==scene){rgrp=new THREE.Group();rgrp.userData.sc=scene;scene.add(rgrp);rocks=[]}
  if(!rgeo){rgeo=new THREE.IcosahedronGeometry(1,1);const p=rgeo.attributes.position;for(let k=0;k<p.count;k++){const h=1+.18*Math.sin(k*12.9898)*Math.cos(k*4.1)}rmat=new THREE.MeshStandardMaterial({color:0x8c5a3c,roughness:1,flatShading:true})}
  const R=ev.R,r=.5+R()*.55,sd=R()<.7?ev.sd:-ev.sd,s=ev.s+(R()-.5)*16,d=sd*(HW+6+R()*3),m=new THREE.Mesh(rgeo,rmat);m.scale.set(r*(1+R()*.3),r*(.8+R()*.3),r);m.castShadow=true;
  const a={s,d,y:ground(s,d)+7+R()*5,vy:0,vd:-sd*(4.5+R()*3),r,mesh:m,t:0,hit:false,rx:(R()-.5)*6,rz:(R()-.5)*6};m.position.set(cx(s)+d,a.y,-s);rgrp.add(m);rocks.push(a)}
 function rockUpdate(dt){
  if(!canyon())return;
  for(const ev of evs){const dist=ev.s-P.s;
   if(ev.st===0&&dist<P.v*2.4+32&&dist>-5){ev.st=1;ev.t=1.1;warnT=1.5;say('Uwaga: spadają skały!',true);play('rockfall',cx(ev.s),-ev.s,1)}
   else if(ev.st===1){ev.t-=dt;if(ev.t<=0){ev.st=2;for(let i=0;i<ev.n;i++)rockMake(ev,i)}}}
  for(let i=rocks.length-1;i>=0;i--){const a=rocks[i];a.t+=dt;a.vy-=G*dt;a.y+=a.vy*dt;a.d+=a.vd*dt;
   const gy=ground(a.s,a.d)+a.r*.8;
   if(a.y<gy){a.y=gy;if(a.vy<-3){a.vy*=-.32;dust.emit(cx(a.s)+a.d,gy-a.r*.5,-a.s,7,1.3)}else{a.vy=0;if(Math.random()<dt*4)dust.emit(cx(a.s)+a.d,gy-a.r*.5,-a.s,1)}a.vd*=1-.12*dt}
   a.s+=0;a.mesh.position.set(cx(a.s)+a.d,a.y,-a.s);a.mesh.rotation.x+=a.rx*dt*Math.sign(a.vd||1);a.mesh.rotation.z+=a.rz*dt;
   if(mode==='play'&&!a.hit&&P.crashT<=0){const dd=(cx(P.s)+P.d)-(cx(a.s)+a.d),ds=P.s-a.s;if(Math.hypot(dd,ds)<a.r+.55&&P.y<a.y+a.r+.6&&P.y>a.y-a.r-1.6){a.hit=true;a.vd*=.4;crash('Spadający głaz!');dust.emit(cx(a.s)+a.d,a.y,-a.s,14,2)}}
   if(a.t>10||Math.abs(a.d)>HW+24){rgrp.remove(a.mesh);rocks.splice(i,1)}}}
 function update(dt){
  if(mode!=='play'){if(list.length||warnOn)reset();return}
  if(paused)return;if(typeof TUT!=='undefined'&&TUT.on)return;if(typeof TRN!=='undefined'&&TRN.train)return;
  ensure();loadSnd();rockUpdate(dt);clock+=dt;nextT-=dt;warnT=Math.max(0,warnT-dt);let soon=false;
  if(nextT<=0){nextT=det?.7:3+Math.random()*5;if(list.length<3)spawn()}
  for(let i=list.length-1;i>=0;i--){const a=list[i];a.t+=dt;
   if(a.mode==='idle'){a.lean=Math.sin(a.t*1.6+i)*.006;const dist=a.s-P.s,trig=a.cross?P.v*1.85+8:22+P.v*.8;if(a.cross&&dist<P.v*3.2+16&&dist>-5)soon=true;if(dist<trig&&dist>-5){if(a.cross)warnT=1;trigger(a)}}
   else{
    if(a.mode==='look'){a.lt-=dt;a.vd=0;if(a.lt<=0){a.mode='walk';a.lookDone=true;a.vd=a.ax*2.7;a.t=0;setSpr(a,'bear');play('bear',cx(a.s)+a.d,-a.s,.7)}}
    else if(a.type==='bear'&&a.mode==='walk'&&a.look&&!a.lookDone&&a.cross&&Math.abs(a.d)<HW*.5&&a.s>P.s+6&&a.s-P.s<P.v*3+34){a.mode='look';a.lt=a.lookT;a.vd=0;setSpr(a,'bearL');play('bear',cx(a.s)+a.d,-a.s,.6)}
    a.d+=a.vd*dt;const run=a.mode==='run';
    /* animacja: sarna = galop na dwóch fazach (wyciągnięta, zebrana) + łuk skoku, niedźwiedź = krok na dwóch fazach z kołysaniem, w trybie 'look' stoi przodem do gracza i oddycha */
    const fc=a.face||1;
    if(a.type==='deer'&&run){const u=(a.t%.36)/.36;const w=u<.5?'deerR':'deerR2';if(a.spr!==w)setSpr(a,w);a.hop=Math.sin(Math.PI*u)*.5;a.lean=(u<.5?.07:-.09)*fc}
    else if(a.type==='bear'&&a.mode==='walk'){const sp=Math.abs(a.vd)>2.3?.7:.95,u=(a.t%sp)/sp,w=u<.5?'bear':'bear2';if(a.spr!==w)setSpr(a,w);a.hop=.035*Math.abs(Math.sin(2*Math.PI*u));a.lean=Math.sin(2*Math.PI*u)*.02*fc}
    else if(a.mode==='look'){a.hop=0;a.lean=Math.sin(a.t*1.3)*.012}
    else{a.hop=run?Math.abs(Math.sin(a.t*(a.type==='deer'?11:14)))*(a.type==='deer'?.55:.32):0;a.lean=run?Math.sin(a.t*11)*.05:0}
    if(a.mode==='fly'){a.hop=Math.sin(a.t*3)*.3;a.s+=P.v*.35*dt;if(!a.cawed&&Math.abs(a.s-P.s)<45){a.cawed=true;play(Math.random()<.5?'bird1':'bird2',cx(a.s)+a.d,-a.s,.8)}}
    /* kolizja: tylko zwierzę na trasie */
    if(a.mode!=='fly'&&P.crashT<=0&&!a.hit){const dd=Math.abs((cx(P.s)+P.d)-(cx(a.s)+a.d)),ds=Math.abs(P.s-a.s),big=a.type==='bear'?1.1:.8;
     if(dd<big&&ds<1.2&&P.y<ground(P.s,P.d)+1.1){a.hit=true;
      if(a.type==='hare'){P.v*=.55;say('Zając! Wyhamowałeś',true)}else crash(a.type==='bear'?'Niedźwiedź!':'Sarna!')}}
    if(Math.abs(a.d)>HW+26||a.s<P.s-25){grp.remove(a.mesh);list.splice(i,1);continue}}
   place(a)}
  setWarn(soon||warnT>0)
 }
 return{rocks:()=>rocks,det:v=>{det=v},snd:()=>snd,update,reset,spawn,make,trigger,list:()=>list}
})();

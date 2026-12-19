/* Kaski i stroje rowerzysty: katalog (rozszerzalny) + budowa modeli. Wczytywany po game.js (używa jego globalnych: THREE, mat, canvasTex, rng, smooth, clamp, V).
   Aby dodać kask: dopisz wpis do HELMETS (shape: full | open | shell | jet) i ewentualnie nową gałąź w buildHelmet.
   Aby dodać kolor lub wzór: dopisz do GEAR_PAL / HEL_PATTERNS / HEL_VISORS. Zapis gracza trzyma tylko indeksy (SV.gear). */
const GEAR_PAL=[['Biały','#f2f3f5'],['Czarny','#1b1d21'],['Czerwony','#d8281e'],['Pomarańczowy','#f26a14'],['Żółty','#f0c419'],['Limonka','#8fd81f'],['Zielony','#1f9a52'],['Turkusowy','#16b2bf'],['Niebieski','#2457d6'],['Fioletowy','#7b2fd0'],['Różowy','#e0309c'],['Grafitowy','#4a4f58']];
const HELMETS=[
 {id:'full',n:'Full-face Klasyk',d:'Pełna ochrona twarzy, jak na zjeździe. Bez daszka, z dużym otworem na gogle.',shape:'full',peak:0},
 {id:'mx',n:'Full-face z daszkiem',d:'Pełny kask z daszkiem i wydłużoną szczęką, styl enduro i motocross.',shape:'full',peak:1},
 {id:'trail',n:'Enduro otwarty',d:'Otwarta twarz, długi daszek i gogle na czole. Lżejszy, ale bez osłony szczęki.',shape:'open',peak:1,gog:1},
 {id:'shell',n:'Półskorupa',d:'Niski kask na trasy trail i do skate parku. Bez daszka, z rzędem otworów.',shape:'shell',peak:0},
 {id:'jet',n:'Retro jet z goglami',d:'Zaokrąglony kask osłaniający uszy, z goglami na twarzy.',shape:'jet',peak:0,gog:2}];
const HEL_PATTERNS=['Pazury','Pasy','Szachownica','Fale','Gładki'];
const HEL_VISORS=[['Dymione','#2a2d33'],['Lustrzane złote','#c9a227'],['Lustrzane niebieskie','#2c6fb8'],['Przezroczyste','#9fc4d4'],['Pomarańczowe','#e0701a'],['Czerwone','#b3262a']];
const OUTFITS=[
 {n:'Klasyk (oryginał)',j:-1,p:-1,a:-1},
 {n:'Czerwony wyścigowy',j:2,p:1,a:0},
 {n:'Neon i grafit',j:5,p:11,a:1},
 {n:'Niebieski chłodny',j:8,p:1,a:7},
 {n:'Pomarańczowy trail',j:3,p:11,a:4},
 {n:'Czarno-różowy',j:1,p:1,a:10},
 {n:'Leśny zielony',j:6,p:11,a:5},
 {n:'Biała koszulka',j:0,p:8,a:2},
 {n:'Fiolet i turkus',j:9,p:1,a:7}];
const GEAR0={h:0,hc:0,hp:0,hv:0,gc:1,j:-1,p:-1,a:-1};
/* wartości z zapisu lub z sieci -> bezpieczny obiekt z indeksami w zakresie */
function gearClean(g){g=g||{};const n=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)&&v>=a&&v<=b?v:d},P=GEAR_PAL.length-1;
 return{h:n(g.h,0,HELMETS.length-1,0),hc:n(g.hc,0,P,0),hp:n(g.hp,0,HEL_PATTERNS.length-1,0),hv:n(g.hv,0,HEL_VISORS.length-1,0),gc:n(g.gc,0,P,1),j:n(g.j,-1,P,-1),p:n(g.p,-1,P,-1),a:n(g.a,-1,P,-1)}}
const palCol=i=>new THREE.Color(GEAR_PAL[i][1]);
const SKIN='#e8b99c';

/* ---------- tekstura kasku: kolor bazowy + wzór w drugim kolorze ---------- */
function helmTex(base,acc,pat){return canvasTex(512,(g,n)=>{
 g.fillStyle=base;g.fillRect(0,0,n,n);
 const sh=g.createLinearGradient(0,0,0,n);sh.addColorStop(0,'rgba(255,255,255,.12)');sh.addColorStop(.55,'rgba(0,0,0,0)');sh.addColorStop(.85,'rgba(0,0,0,.18)');sh.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=sh;g.fillRect(0,0,n,n);
 const r=rng(42+pat*7);g.fillStyle=acc;g.strokeStyle=acc;
 if(pat===0){const claw=(x0,dir)=>{for(let k=0;k<5;k++){const sx=x0-dir*n*.11+dir*k*n*.028,sy=n*(.16+k*.035),len=n*(.6-k*.06),w=n*(.05-k*.006),dx=dir*len*.42;
   const px=t=>sx+dx*t+Math.sin(t*7+k*2)*n*.008,py=t=>sy+len*t;
   g.beginPath();g.moveTo(px(0),py(0));for(let t=0;t<=1.001;t+=.05)g.lineTo(px(t)+dir*w*(1-t*.9)*(.7+.3*Math.sin(t*15+k)),py(t));for(let t=1;t>=-.001;t-=.05)g.lineTo(px(t)-dir*w*(1-t)*.3,py(t));g.fill()}};
  for(const [x,d] of [[n*.5,1],[0,-1],[n,-1]])claw(x,d)}
 else if(pat===1){for(const [x,w] of [[.71,.035],[.79,.035],[.75,.012]]){g.fillRect(n*(x-w/2),0,n*w,n*.93)}for(const [x,w] of [[.21,.035],[.29,.035],[.25,.012]])g.fillRect(n*(x-w/2),0,n*w,n*.93)}
 else if(pat===2){const s=n/32,y0=n*.5;for(let i=0;i<32;i++)for(let k=0;k<3;k++)if((i+k)%2===0)g.fillRect(i*s,y0+k*s,s,s)}
 else if(pat===3){for(let k=0;k<4;k++){g.globalAlpha=.9-k*.15;g.beginPath();g.moveTo(0,n*(.2+k*.1));for(let x=0;x<=n;x+=16)g.lineTo(x,n*(.2+k*.1)+Math.sin(x/n*Math.PI*4+k)*n*.04);for(let x=n;x>=0;x-=16)g.lineTo(x,n*(.26+k*.1)+Math.sin(x/n*Math.PI*4+k+.5)*n*.04);g.closePath();g.fill()}g.globalAlpha=1}
 else{g.fillRect(0,n*.9,n,n*.04)}
 g.fillStyle='rgba(20,22,26,.9)';g.fillRect(0,n-n*.035,n,n*.035)})}

/* ---------- budowa kasku (układ jak dawny makeHelmet: przód = -z, środek kuli = środek głowy) ---------- */
function buildHelmet(G){
 const H=HELMETS[G.h]||HELMETS[0],base=GEAR_PAL[G.hc][1],acc=(()=>{const c=palCol(G.hc),l=c.r*.3+c.g*.59+c.b*.11;return l>.55?'#1d1f24':'#f2f3f5'})(),vis=new THREE.Color(HEL_VISORS[G.hv][1]);
 const grp=new THREE.Group(),R=.15,F=Math.PI*1.5;
 const shell=mat(0xffffff,{map:helmTex(base,acc,G.hp),roughness:.32,metalness:.05,side:THREE.DoubleSide});
 const trim=mat(0x1a1c20,{roughness:.6,side:THREE.DoubleSide});
 const add=(geo,m,pos)=>{const o=new THREE.Mesh(geo,m);if(pos)o.position.set(...pos);o.castShadow=true;grp.add(o);return o};
 const fin=(geo,sc,fn)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.hypot(x,y,z)||1,nx=x/l,ny=y/l,nz=z/l,o=fn?fn(x,y,z,nx,ny,nz,l):[x,y,z];p.setXYZ(i,o[0]*sc[0]*R,o[1]*sc[1]*R,o[2]*sc[2]*R)}geo.computeVertexNormals();return geo};
 /* głowa pod kaskiem */
 {const skin=mat(SKIN,{roughness:.7}),hair=mat(0x2a1d14,{roughness:.9});
  const hd=add(new THREE.SphereGeometry(.098,24,18),skin,[0,-.012,.004]);hd.scale.set(.95,1.08,1.02);
  add(new THREE.SphereGeometry(.02,10,8),skin,[0,-.03,-.098]);
  for(const s of [-1,1]){add(new THREE.SphereGeometry(.012,8,6),mat(0x1b1613),[s*.04,.012,-.088]);add(new THREE.SphereGeometry(.022,10,8),skin,[s*.098,-.02,.01]).scale.set(.5,1,.8)}
  const hr=add(new THREE.SphereGeometry(.1,20,14,0,Math.PI*2,0,Math.PI*.62),hair,[0,-.005,.012]);hr.scale.set(.98,1.1,1.06)}
 if(H.shape==='full'){
  const SC=[1,1.08,1.18];
  const def=(x,y,z,nx,ny,nz,l)=>{const f=smooth(-.2,-.8,ny)*smooth(.2,-.8,nz);y-=.24*f*l;z-=.55*f*l;x*=1-.3*f*smooth(-.4,-.95,nz);x*=1-.08*smooth(.3,.9,ny);y+=.14*smooth(-.35,-.85,ny)*smooth(-.1,.6,nz)*l;return[x,y,z]};
  add(fin(new THREE.SphereGeometry(1,48,34,0,Math.PI*2,0,Math.PI*.8),SC,def),shell);
  const port=(rad,m,lift)=>{const g=new THREE.SphereGeometry(rad,32,8,F-.85,1.7,Math.PI*.22,Math.PI*.17),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),th=Math.acos(clamp(y/rad,-1,1)),u=smooth(Math.PI*.22,Math.PI*.39,th),fr=smooth(.2,.95,-z/rad);p.setXYZ(i,x*(1+.15*u*fr),y+(.1+lift)*u*fr*rad,z*(1+.6*u*fr))}
   add(fin(g,SC,def),m)};
  port(1.03,shell,0);port(1.015,mat(vis,{roughness:.2,metalness:.35,side:THREE.DoubleSide}),-.03);
  /* wentylacja i nity */
  for(const s of [-1,1])add(new THREE.SphereGeometry(.011,10,8),mat(0x9aa1ab,{metalness:.7,roughness:.3}),[s*.105,.09,-.115]);
  if(H.peak)peak(grp,R,.14,1.0,.2,shell,.115);
 }else{
  /* kopuły otwarte: shell (niska), open (enduro), jet (zaokrąglona z osłoną uszu) */
  const tm=H.shape==='shell'?.56:H.shape==='jet'?.66:.6,SC=H.shape==='shell'?[1.02,.95,1.1]:H.shape==='jet'?[1.06,1.05,1.12]:[1.04,1.0,1.12];
  const ear=H.shape==='jet'?.18:.06,back=H.shape==='shell'?.12:.26;
  const def=(x,y,z,nx,ny,nz)=>{const f=smooth(0,-.65,nz);if(ny<.16){y=y*(1-f)+Math.max(y,.16)*f}
   y-=back*smooth(.15,.85,nz)*smooth(.2,-.3,ny)*1.2;
   y-=ear*smooth(.45,.95,Math.abs(nx))*smooth(.3,-.2,ny)*(1-f);
   return[x,y,z]};
  add(fin(new THREE.SphereGeometry(1,44,26,0,Math.PI*2,0,Math.PI*tm),SC,def),shell);
  /* obrzeże */
  if(H.peak)peak(grp,R,.04,1.05,.3,shell,.13);
  if(H.gog===1){goggles(grp,R,vis,trim,true)}
  if(H.gog===2){goggles(grp,R,vis,trim,false)}
  if(H.shape==='jet'){for(const s of [-1,1])add(new THREE.CylinderGeometry(.014,.014,.012,10),mat(0xb8bcc4,{metalness:.7,roughness:.3}),[s*.158,.015,-.01]).rotation.z=Math.PI/2}
 }
 return grp;
}
/* daszek: wachlarz na brwi kasku */
function peak(grp,R,y,len,rise,m,z0){
 const N=14,pos=[],idx=[];
 for(let i=0;i<=N;i++){const a=-1.15+2.3*i/N,c=Math.cos(a),s=Math.sin(a);
  pos.push(s*R*1.0,y*1,-c*R*1.12);
  pos.push(s*R*1.18*(1+.1*len),y*1+rise*R*.5*c,-c*R*(1.12+len*.42*(.4+.6*c)))}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const o=new THREE.Mesh(g,mat(0x24272c,{roughness:.55,side:THREE.DoubleSide}));o.castShadow=true;grp.add(o)}
/* gogle: pasek wokół głowy + ramka i szkło; up=true na czole, false na oczach */
function goggles(grp,R,vis,frameM,up){
 const y=up?.1:.02,z=up?-.125:-.118;
 const band=new THREE.Mesh(new THREE.TorusGeometry(R*1.0,.012,6,40),mat(0x23262b,{roughness:.8}));band.rotation.x=Math.PI/2;band.position.y=y;band.scale.set(1.02,1.12,.98);grp.add(band);
 const pv=new THREE.Group();
 const fr=new THREE.Mesh(new THREE.BoxGeometry(.19,.07,.04),mat(0x23262b,{roughness:.6}));
 const ln=new THREE.Mesh(new THREE.BoxGeometry(.165,.05,.044),mat(vis,{roughness:.15,metalness:.4}));ln.position.z=-.004;
 pv.add(fr,ln);pv.position.set(0,y,z);if(up)pv.rotation.x=-.5;pv.castShadow=true;grp.add(pv)}
/* ---------- strój: przekolorowanie oryginalnej tekstury w shaderze (koszulka = żółć, spodnie = granat, akcenty = turkus) ---------- */
function outfitUniforms(){return{uJ:{value:new THREE.Color()},uP:{value:new THREE.Color()},uA:{value:new THREE.Color()},uF:{value:new THREE.Vector3()}}}
function patchOutfit(root,U){root.traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material)){if(m.__outfit)continue;m.__outfit=1;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.fragmentShader='uniform vec3 uJ,uP,uA,uF;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.001);\n'
   +'float wy=smoothstep(.5,.7,sat)*smoothstep(.3,.45,mx)*step(c.b*1.8,c.r)*step(c.b*1.4,c.g);\n'
   +'float wc=smoothstep(.35,.55,sat)*smoothstep(.3,.45,mx)*step(c.r*1.6,c.g)*step(c.r*1.6,c.b);\n'
   +'float wn=smoothstep(.45,.3,mx)*smoothstep(.06,.14,mx)*step(c.r+.03,c.b)*step(c.g,c.b+.02)*smoothstep(.12,.25,sat);\n'
   +'c=mix(c,uJ*clamp(mx/.95,0.,1.2),wy*uF.x);c=mix(c,uA*clamp(mx/.8,0.,1.2),wc*uF.z);c=mix(c,uP*clamp(mx/.24,0.,1.5),wn*uF.y);diffuseColor.rgb=c;}')};
 m.needsUpdate=true}})}
function applyOutfit(U,G,dh){const set=(c,i,f,k)=>{if(i>=0){c.copy(palCol(i));U.uF.value[k]=1}else U.uF.value[k]=0};
 set(U.uJ.value,G.j,1,'x');set(U.uP.value,G.p,1,'y');set(U.uA.value,G.a,1,'z');
 if(dh&&G.j>=0){const h={};U.uJ.value.getHSL(h);U.uJ.value.setHSL((h.h+dh/360+1)%1,h.s,h.l)}}
/* przypięcie kasku do kości głowy i usunięcie wypalonej w modelu głowy (zostaje szyja) */
function riderHead(sc,N,G){
 sc.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bn=o.skeleton.bones.map(b=>/Head_[12]$/.test(b.name));
  const hw=new Float32Array(si.count);for(let i=0;i<si.count;i++){let w=0;for(let k=0;k<4;k++)if(bn[si.getComponent(i,k)])w+=sw.getComponent(i,k);hw[i]=w}
  const ix=g.index.array,out=[];for(let t=0;t<ix.length;t+=3)if(!(hw[ix[t]]>.5&&hw[ix[t+1]]>.5&&hw[ix[t+2]]>.5))out.push(ix[t],ix[t+1],ix[t+2]);
  g.setIndex(out)});
 sc.updateMatrixWorld(true);
 const b=N.hd2,inv=new THREE.Matrix4().copy(sc.matrixWorld).invert().multiply(b.matrixWorld).invert();
 const HG=new THREE.Group();HG.matrixAutoUpdate=false;
 HG.matrix.copy(inv.multiply(new THREE.Matrix4().compose(new THREE.Vector3(0,GEAR_HY,0),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-Math.PI/2),new THREE.Vector3(.5,.5,.5))));
 b.add(HG);return HG}
const GEAR_HY=.885;
function setHelmet(HG,G){while(HG.children.length){const c=HG.children.pop();c.traverse(o=>{if(o.geometry)o.geometry.dispose()})}HG.add(buildHelmet(G))}

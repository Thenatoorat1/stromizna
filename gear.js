/* Kaski i stroje rowerzysty: katalog (rozszerzalny) + budowa modeli. Wczytywany po game.js (używa jego globalnych: THREE, mat, canvasTex, rng, smooth, clamp, V).
   Aby dodać kask: dopisz wpis do HELMETS (shape: full | enduro | mtb | road | city) i ewentualnie nową gałąź w buildHelmet.
   Aby dodać kolor lub wzór: dopisz do GEAR_PAL / HEL_PATTERNS / HEL_VISORS. Zapis gracza trzyma tylko indeksy (SV.gear). */
const GEAR_PAL=[['Biały','#f2f3f5'],['Czarny','#1b1d21'],['Czerwony','#d8281e'],['Pomarańczowy','#f26a14'],['Żółty','#f0c419'],['Limonka','#8fd81f'],['Zielony','#1f9a52'],['Turkusowy','#16b2bf'],['Niebieski','#2457d6'],['Fioletowy','#7b2fd0'],['Różowy','#e0309c'],['Grafitowy','#4a4f58']];
const HELMETS=[
 {id:'full',n:'Full-face zjazdowy',d:'Pełny kask z daszkiem i szczęką, jak na zjeździe i w bike parku. Gogle na oczach.',shape:'full',glb:1,gog:1},
 {id:'enduro',n:'Enduro, odpinana szczęka',d:'Kask enduro z dużym daszkiem i wentylacją, ze szczęką, którą można odpiąć na podjazdach.',shape:'enduro',glb:1},
 {id:'mtb',n:'MTB z daszkiem',d:'Otwarty kask trail i freeride: daszek, długie otwory wentylacyjne, osłonięty tył głowy.',shape:'mtb',glb:1},
 {id:'road',n:'Szosowy',d:'Lekki, niski i opływowy, z wieloma otworami. Na szosę, gravel i dłuższe wyprawy.',shape:'road',glb:1},
 {id:'city',n:'Miejski',d:'Gładka, zaokrąglona skorupa z krótkim daszkiem i tylną lampką. Na miasto i trekking.',shape:'city',glb:1}];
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

/* ---------- budowa kasku: skorupa parametryczna (azymut + kąt od czubka), wewnętrzna wyściółka, krawędź, otwory, daszek i paski ---------- */
const DEG=Math.PI/180;
/* tabela [|azymut°, kąt°]: gdzie kończy się skorupa (kąt od czubka głowy), wygładzona; azymut 0 = przód */
function rimFn(t){return A=>{A=Math.abs(A)/DEG;for(let i=1;i<t.length;i++)if(A<=t[i][0]){const a=t[i-1],b=t[i],k=smooth(a[0],b[0],A);return(a[1]+(b[1]-a[1])*k)*DEG}return t[t.length-1][1]*DEG}}
/* siatka punktów -> geometria (jedna część = jeden materiał); normalne uśredniane po położeniu, bez szwów i biegunów */
function MB(){return{p:[],uv:[],ix:[],
 grid(nu,nv,P,UV,flip){const o=this.p.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=P(i/nu,j/nv),w=UV?UV(i/nu,j/nv):[i/nu,1-j/nv];this.p.push(q[0],q[1],q[2]);this.uv.push(w[0],w[1])}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;if(flip)this.ix.push(a,c,b,b,c,d);else this.ix.push(a,b,c,b,d,c)}return this},
 strip(A,B,flip){const o=this.p.length/3,n=A.length;for(const q of A)this.p.push(q[0],q[1],q[2]),this.uv.push(0,0);for(const q of B)this.p.push(q[0],q[1],q[2]),this.uv.push(0,0);
  for(let i=0;i<n-1;i++){const a=o+i,b=a+1,c=o+n+i,d=c+1;if(flip)this.ix.push(a,c,b,b,c,d);else this.ix.push(a,b,c,b,d,c)}return this},
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));g.setIndex(this.ix);g.computeVertexNormals();
  const nr=g.attributes.normal,p=g.attributes.position,m=new Map(),key=i=>Math.round(p.getX(i)*4e4)+','+Math.round(p.getY(i)*4e4)+','+Math.round(p.getZ(i)*4e4);
  for(let i=0;i<p.count;i++){const k=key(i),e=m.get(k)||[0,0,0];e[0]+=nr.getX(i);e[1]+=nr.getY(i);e[2]+=nr.getZ(i);m.set(k,e)}
  for(let i=0;i<p.count;i++){const e=m.get(key(i)),l=Math.hypot(e[0],e[1],e[2])||1;nr.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}return g}}}
/* otwór wentylacyjny: wstęga po powierzchni kopuły (Sy = wysokość kopuły w punkcie x,z), pts = [[x,z],...] od przodu do tyłu, w = szerokość */
function ventLine(mb,Sy,pts,w){const N=pts.length,L=[],Rr=[];
 for(let k=0;k<N;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(N-1,k+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  const hw=w*.5*Math.pow(Math.sin(Math.PI*(k+.5)/N),.45),x=pts[k][0],z=pts[k][1];
  for(const [sg,out] of [[-1,L],[1,Rr]]){const px=x+dz*hw*sg,pz=z-dx*hw*sg;out.push([px,Sy(px,pz)+.0016,pz])}}
 mb.strip(L,Rr)}
const fillRibbon=(mb,Sy,list)=>{for(const v of list)ventLine(mb,Sy,v[0],v[1])};
/* linia przez dwa punkty z N próbkami; conv = zbieżność do tyłu (kask szosowy) */
const vline=(x0,z0,x1,z1,w,n=7)=>{const P=[];for(let i=0;i<n;i++){const t=i/(n-1);P.push([x0+(x1-x0)*t,z0+(z1-z0)*t])}return[P,w]};
/* daszek: wachlarz od brwi, górna strona w kolorze kasku, spód w kolorze wkładki; rise = uniesienie ku przodowi */
function peakMesh(grp,o,topM,botM){const {y,z,hw,len,rise,tip}=o,nu=22,nv=6,am=Math.min(1.1,hw*7.4),Bz=-z+.004,Bx=Bz*.93,
 /* daszek jak w czapce z daszkiem: podstawa na łuku czoła, bryła wysuwa się do przodu, zaokrąglona z przodu i wygięta w dół na boki */
 P=(u,v,dy)=>{const A=(u*2-1)*am,r=Math.abs(A/am),f=len*Math.pow(Math.max(0,1-r*r),.55)*(1-tip*.25*r),x=Bx*Math.sin(A)*(1+.12*v);
  return[x,y+rise*v*len*.9-4.2*x*x*(.45+.55*v)+dy,-Bz*Math.cos(A)-f*v]};
 const top=new MB().grid(nu,nv,(u,v)=>P(u,v,0),null,false),bot=new MB().grid(nu,nv,(u,v)=>P(u,v,-.004),null,true);
 for(const [mb,m] of [[top,topM],[bot,botM]]){const me=new THREE.Mesh(mb.geo(),m);me.castShadow=true;grp.add(me)}}
function strapTube(grp,pts,m,r){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const me=new THREE.Mesh(new THREE.TubeGeometry(c,24,r||.0045,5,false),m);grp.add(me)}
/* kopuła: spec {Rx,Ry,Rz,rim:[[|A|°,θ°],...],tw(x,y,z,A,th)->[x,y,z]} -> {outer,inner,rim geometrie, Sy} */
function domeParts(sp){const rimF=rimFn(sp.rim),tw=sp.tw||((x,y,z)=>[x,y,z]),NU=72,NV=26;
 const outer=(u,v)=>{const A=u*2*Math.PI-Math.PI,th=v*rimF(A),st=Math.sin(th);return tw(sp.Rx*st*Math.sin(A),sp.Ry*Math.cos(th),-sp.Rz*st*Math.cos(A),A,th)};
 const kin=sp.thick||.9,inner=(u,v)=>{const q=outer(u,v);return[q[0]*kin,q[1]*(1-(1-kin)*.7)-.003*v,q[2]*kin]};
 const uvf=(u,v)=>[.75-(u*2*Math.PI-Math.PI)/(2*Math.PI),1-v];
 const ring=f=>{const r=[];for(let i=0;i<=NU;i++)r.push(f(i/NU,1));return r};
 return{outer:new MB().grid(NU,NV,outer,uvf,true).geo(),inner:new MB().grid(NU,NV,inner,uvf,false).geo(),rim:new MB().strip(ring(outer),ring(inner),false).geo(),
  Sy:(x,z)=>sp.Ry*Math.sqrt(Math.max(0,1-(x/sp.Rx)*(x/sp.Rx)-(z/sp.Rz)*(z/sp.Rz))),outerAt:outer}}
/* ---------- modele 3D kasków (assets/helmets/*.glb, wygenerowane w Magnific): wczytywane raz, dopasowane do głowy, kolor i wzór w shaderze ---------- */
/* f = w którą stronę patrzy model w pliku, h/w = docelowa wysokość lub szerokość [m, układ kasku], top = wysokość czubka nad środkiem głowy */
const HELM_GLB={full:{f:'z',h:.27,top:.14},enduro:{f:'x',h:.28,top:.14},mtb:{f:'x',w:.30,top:.13},road:{f:'x',w:.29,top:.12},city:{f:'z',w:.30,top:.13}};
const HELM_CACHE={},HELM_WAIT={};
function helmGlbPrepare(id,gl){const sp=HELM_GLB[id],rot=({'z':Math.PI,'x':Math.PI/2,'-x':-Math.PI/2})[sp.f],R=new THREE.Matrix4().makeRotationY(rot),parts=[];
 gl.scene.updateMatrixWorld(true);
 gl.scene.traverse(o=>{if(o.isMesh){const g=o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(R,o.matrixWorld));parts.push({g,map:o.material.map})}});
 const b=new THREE.Box3();parts.forEach(p=>{p.g.computeBoundingBox();b.union(p.g.boundingBox)});
 const sz=b.getSize(new THREE.Vector3()),sc=sp.h?sp.h/sz.y:sp.w/sz.z,c=b.getCenter(new THREE.Vector3());
 const M=new THREE.Matrix4().makeTranslation(0,sp.top-b.max.y*sc,0).multiply(new THREE.Matrix4().makeScale(sc,sc,sc)).multiply(new THREE.Matrix4().makeTranslation(-c.x,0,-c.z));
 parts.forEach(p=>{p.g.applyMatrix4(M);p.g.computeBoundingSphere();p.g.userData.keep=1});
 /* średnia jasność jasnych pikseli tekstury = punkt odniesienia cieniowania */
 let ref=.5;try{const im=parts[0].map.image,cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d');cx.drawImage(im,0,0,64,64);const d=cx.getImageData(0,0,64,64).data;let sum=0,n=0;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/765;if(l>.3){sum+=l;n++}}if(n)ref=Math.pow(sum/n,2.2)}catch(e){}
 return{parts,ref}}
function helmGlbLoad(id,cb){if(HELM_CACHE[id])return cb&&cb();(HELM_WAIT[id]=HELM_WAIT[id]||[]).push(cb);if(HELM_WAIT[id].length>1||!THREE.GLTFLoader)return;
 new THREE.GLTFLoader().load('assets/helmets/'+id+'.glb?v='+(typeof VERSION!=='undefined'?VERSION:0),gl=>{HELM_CACHE[id]=helmGlbPrepare(id,gl);HELM_WAIT[id].forEach(f=>f&&f());HELM_WAIT[id]=[]},undefined,e=>console.warn('kask nie wczytany',id,e))}
function helmGlbMat(map,ref,base,acc,pat){const U={uB:{value:new THREE.Color(base)},uA:{value:new THREE.Color(acc)},uPat:{value:pat},uRef:{value:ref}};
 const m=new THREE.MeshStandardMaterial({map,roughness:.5,metalness:.04});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='varying vec3 vLp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position;');
  sh.fragmentShader='uniform vec3 uB,uA;uniform float uPat,uRef;varying vec3 vLp;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'
   +'{float g=dot(diffuseColor.rgb,vec3(.3333)),a=atan(vLp.x,-vLp.z),m=0.;\n'
   +'if(uPat<.5){float d=fract(vLp.y*8.+vLp.z*5.*sign(vLp.x));m=smoothstep(.0,.1,d)*(1.-smoothstep(.2,.3,d))*smoothstep(.07,.11,abs(vLp.x))*smoothstep(-.09,-.03,vLp.y);}\n'
   +'else if(uPat<1.5){m=1.-smoothstep(.011,.015,abs(abs(vLp.x)-.04));}\n'
   +'else if(uPat<2.5){float cx=floor(a*16./3.14159),cy=floor(vLp.y*75.);m=step(abs(vLp.y-.03),.02)*mod(cx+cy,2.);}\n'
   +'else if(uPat<3.5){float w=.04+.012*sin(a*6.);m=max(1.-smoothstep(.01,.014,abs(vLp.y-w)),1.-smoothstep(.004,.007,abs(vLp.y-w-.028)));}\n'
   +'diffuseColor.rgb=mix(uB,uA,m)*clamp(g/uRef,0.,1.4);}')};
 return m}
function buildHelmet(G){
 const H=HELMETS[G.h]||HELMETS[0],base=GEAR_PAL[G.hc][1],acc=(()=>{const c=palCol(G.hc),l=c.r*.3+c.g*.59+c.b*.11;return l>.55?'#1d1f24':'#f2f3f5'})(),vis=new THREE.Color(HEL_VISORS[G.hv][1]);
 const grp=new THREE.Group();
 const shell=mat(0xffffff,{map:helmTex(base,acc,G.hp),roughness:.38,metalness:.04,side:THREE.DoubleSide});
 const solid=mat(base,{roughness:.42,metalness:.04,side:THREE.DoubleSide});
 const foam=mat(0x22252a,{roughness:.85,side:THREE.DoubleSide}),vent=mat(0x0b0c0f,{roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide});
 const strapM=mat(0x16171a,{roughness:.8}),lining=mat(vis,{roughness:.6,side:THREE.DoubleSide}),metal=mat(0x9aa1ab,{metalness:.7,roughness:.3});
 const add=(geo,m,pos)=>{const o=new THREE.Mesh(geo,m);if(pos)o.position.set(...pos);o.castShadow=true;grp.add(o);return o};
 /* głowa pod kaskiem */
 {const skin=mat(SKIN,{roughness:.7}),hair=mat(0x2a1d14,{roughness:.9});
  const hd=add(new THREE.SphereGeometry(.098,24,18),skin,[0,-.012,.004]);hd.scale.set(.95,1.08,1.02);
  add(new THREE.SphereGeometry(.02,10,8),skin,[0,-.03,-.098]);
  for(const s of [-1,1]){add(new THREE.SphereGeometry(.012,8,6),mat(0x1b1613),[s*.04,.012,-.088]);add(new THREE.SphereGeometry(.022,10,8),skin,[s*.098,-.02,.01]).scale.set(.5,1,.8)}
  const hr=add(new THREE.SphereGeometry(.1,20,14,0,Math.PI*2,0,Math.PI*.62),hair,[0,-.005,.012]);hr.scale.set(.98,1.1,1.06)}
 if(H.glb&&HELM_CACHE[H.id]){const c=HELM_CACHE[H.id];
  for(const p of c.parts)add(p.g,helmGlbMat(p.map,c.ref,base,acc,G.hp));
  if(H.id==='mtb'||H.id==='road'||H.id==='city'){const strapM=mat(0x16171a,{roughness:.8});
   for(const s of [-1,1]){strapTube(grp,[[s*.094,-.03,-.06],[s*.098,-.04,-.02],[s*.06,-.1,-.075],[0,-.122,-.09]],strapM);strapTube(grp,[[s*.097,-.03,.04],[s*.1,-.04,.02],[s*.098,-.035,-.02]],strapM)}
   add(new THREE.BoxGeometry(.024,.012,.014),mat(0x2a2d33,{metalness:.5,roughness:.4}),[0,-.124,-.093])}
  if(H.id==='full'){/* gogle: zakrzywiona ramka i szkło wzdłuż łuku twarzy, pasek wokół kopuły */
   const gy=.018,gr=.103,arc=(r,h,a0,dy)=>new MB().grid(20,2,(u,v)=>{const A=(-a0+2*a0*u)*DEG;return[Math.sin(A)*r*1.04,gy+dy+(v-.5)*h,-Math.cos(A)*r]},null,false).geo();
   const fm=mat(0x23262b,{roughness:.6,side:THREE.DoubleSide}),lm=mat(vis,{roughness:.15,metalness:.4,side:THREE.DoubleSide});
   add(arc(gr,.046,44,0),fm);add(arc(gr+.003,.034,41,0),lm);
   const pts=[];for(let k=0;k<=24;k++){const A=(50+k*(260/24))*DEG;pts.push([Math.sin(A)*gr*1.04,gy,-Math.cos(A)*gr*1.0])}
   strapTube(grp,pts,fm,.006)}
  return grp}
 const sh=(sp)=>{const d=domeParts(sp);add(d.outer,shell);add(d.inner,foam);add(d.rim,foam);return d};
 /* paski pod brodę: z przodu i z tyłu skorupy do klamry pod brodą */
 const straps=(fz,bz,fy,by)=>{for(const s of [-1,1]){strapTube(grp,[[s*.118,fy,fz],[s*.098,-.03,fz*.2],[s*.06,-.1,-.075],[0,-.122,-.09]],strapM);strapTube(grp,[[s*.1,by,bz],[s*.1,-.03,bz*.3],[s*.098,-.035,fz*.2]],strapM)}
  add(new THREE.BoxGeometry(.024,.012,.014),mat(0x2a2d33,{metalness:.5,roughness:.4}),[0,-.124,-.093])};
 if(H.shape==='mtb'){
  /* MTB z daszkiem (Fox/POC): wydłużona kopuła, nisko z tyłu, uszy odsłonięte, długie szczeliny */
  const d=sh({Rx:.153,Ry:.13,Rz:.17,rim:[[0,63],[28,66],[58,82],[84,91],[100,93],[122,113],[150,122],[180,124]],tw:(x,y,z,A,th)=>[x*(1-.05*smooth(0,1,z/.17)),y,z]});
  const m=new MB();fillRibbon(m,d.Sy,[vline(0,-.125,0,-.045,.024),vline(0,-.02,0,.06,.02),vline(0,.085,0,.13,.016),
   ...[-1,1].flatMap(s=>[vline(s*.05,-.1,s*.062,-.03,.02),vline(s*.085,-.085,s*.105,.0,.022),vline(s*.07,.02,s*.085,.1,.02),vline(s*.122,-.05,s*.128,.03,.018)])]);
  add(m.geo(),vent);
  peakMesh(grp,{y:.062,z:-.14,hw:.12,len:.145,rise:.12,tip:.5},solid,lining);
  add(new THREE.BoxGeometry(.05,.016,.012),metal,[0,.075,-.148]);
  straps(-.1,.06,.05,.03);
  for(const s of [-1,1])add(new THREE.SphereGeometry(.009,8,6),metal,[s*.148,.032,-.03]);
 }else if(H.shape==='road'){
  /* szosowy: niski, aerodynamiczny, z wydłużonym tyłem i wieloma otworami zbiegającymi się do tyłu */
  const d=sh({Rx:.147,Ry:.118,Rz:.175,thick:.91,rim:[[0,70],[34,75],[66,90],[100,103],[132,111],[180,113]],tw:(x,y,z,A,th)=>{const t=smooth(.0,1,z/.175);return[x*(1-.2*t*t),y-.012*t,z*(1+.07*t)]}});
  const m=new MB(),cv=(x0,z0,x1,z1,w)=>vline(x0,z0,x1,z1,w,8);
  fillRibbon(m,d.Sy,[cv(0,-.11,0,-.05,.03),cv(0,-.02,0,.13,.026),
   ...[-1,1].flatMap(s=>[cv(s*.05,-.1,s*.04,.0,.03),cv(s*.05,.03,s*.03,.145,.022),cv(s*.095,-.08,s*.08,.04,.03),cv(s*.1,.07,s*.065,.13,.02),cv(s*.128,-.04,s*.118,.03,.022)])]);
  add(m.geo(),vent);
  straps(-.1,.07,.045,.0);
 }else if(H.shape==='city'){
  /* miejski: gładka, zaokrąglona skorupa, kilka otworów, krótki daszek i tylna lampka */
  const d=sh({Rx:.152,Ry:.13,Rz:.158,thick:.91,rim:[[0,69],[36,74],[66,90],[100,104],[130,113],[180,116]]});
  const m=new MB();fillRibbon(m,d.Sy,[vline(0,-.1,0,-.04,.026),...[-1,1].flatMap(s=>[vline(s*.062,-.09,s*.07,-.02,.02),vline(s*.105,-.05,s*.112,.03,.016)])]);
  add(m.geo(),vent);
  peakMesh(grp,{y:.058,z:-.142,hw:.1,len:.085,rise:.05,tip:.35},solid,foam);
  const lamp=add(new THREE.BoxGeometry(.05,.012,.012),mat(0xd8281e,{emissive:0x5a0c08,roughness:.4}),[0,-.012,.152]);
  straps(-.1,.06,.05,.0);
 }else{
  /* full-face: kopuła z dużym otworem na oczy + oddzielna szczęka; shape 'full' = zjazdowy z goglami, 'enduro' = z daszkiem i odpinaną szczęką */
  const en=H.shape==='enduro',Rx=.156,Ry=.134,Rz=.172;
  const d=sh({Rx,Ry,Rz,thick:.92,rim:[[0,61],[34,62],[54,88],[72,106],[96,109],[130,117],[180,123]]});
  const m=new MB();fillRibbon(m,d.Sy,[vline(0,-.12,0,-.05,.026),vline(0,-.01,0,.08,.02),
   ...[-1,1].flatMap(s=>[vline(s*.05,-.11,s*.07,-.035,.022),vline(s*.095,-.07,s*.115,.02,.022),vline(s*.07,.03,s*.085,.1,.02)])]);
  add(m.geo(),vent);
  /* szczęka: pas wokół brody od policzka do policzka; góra łączy się z krawędzią kopuły, dół z wystającym podbródkiem */
  const rimF=rimFn([[0,61],[34,62],[54,88],[72,106],[96,109],[130,117],[180,123]]);
  const chin=(u,t,off)=>{const A=(u*2-1)*100*DEG,aa=Math.abs(A)/DEG,k=smooth(28,72,aa),th=rimF(A),rimY=Ry*Math.cos(th),
   yt=(-.042*(1-k)+rimY*k),yb=-.138+.07*smooth(15,100,aa),y=yt+(yb-yt)*t,
   fw=1+.1*Math.sin(Math.PI*t)*(1-.5*k)-.1*t*k,px=(.118*(1-k)+Rx*k)*fw,pz=(.15*(1-k)+Rz*k)*fw*(1+.1*t*(1-k)+.05*Math.exp(-(aa/22)*(aa/22))*t);
   return[(px+off)*Math.sin(A),y,-(pz+off)*Math.cos(A)]};
  const cu=(u,v)=>[.75-(u*2-1)*.2,1-(.8+.2*v)];
  add(new MB().grid(40,10,(u,t)=>chin(u,t,0),cu,true).geo(),shell);
  add(new MB().grid(40,10,(u,t)=>chin(u,t,-.012),cu,false).geo(),foam);
  const eT=[],eB=[],iT=[],iB=[];for(let i=0;i<=40;i++){eT.push(chin(i/40,0,0));iT.push(chin(i/40,0,-.012));eB.push(chin(i/40,1,0));iB.push(chin(i/40,1,-.012))}
  add(new MB().strip(eT,iT).geo(),en?mat(0x2b2e34,{roughness:.6,side:THREE.DoubleSide}):foam);add(new MB().strip(eB,iB).geo(),foam);
  /* wlot powietrza na brodzie: kratka z pionowych szczelin */
  for(let i=-2;i<=2;i++){const x=i*.0155,rb=new MB(),L=[],R=[];
   for(let j=0;j<6;j++){const hw=.0055*Math.pow(Math.sin(Math.PI*(j+.5)/6),.5),q=chin(.5+x/.36,.38+j*.09,.0022);L.push([x-hw,q[1],q[2]]);R.push([x+hw,q[1],q[2]])}
   add(rb.strip(L,R).geo(),vent)}
  /* odpinana szczęka: zawiasy po bokach i wyraźna przerwa */
  if(en)for(const s of [-1,1]){add(new THREE.CylinderGeometry(.014,.014,.008,12),metal,[s*(Rx+.002),-.045,.0]).rotation.z=Math.PI/2;add(new THREE.CylinderGeometry(.008,.008,.01,10),mat(0x1b1d21,{metalness:.4}),[s*(Rx+.006),-.045,.0]).rotation.z=Math.PI/2}
  else for(const s of [-1,1])add(new THREE.SphereGeometry(.011,10,8),metal,[s*(Rx-.006),.07,-.115]);
  if(en)peakMesh(grp,{y:.066,z:-.146,hw:.126,len:.16,rise:.16,tip:.55},solid,lining);
  else peakMesh(grp,{y:.062,z:-.146,hw:.118,len:.12,rise:.05,tip:.45},solid,lining);
  if(!en){/* gogle na oczach: ramka, szkło w kolorze „szyby” i pasek wokół kopuły */
   const pv=new THREE.Group(),fr=new THREE.Mesh(new THREE.BoxGeometry(.17,.062,.04),mat(0x23262b,{roughness:.6})),ln=new THREE.Mesh(new THREE.BoxGeometry(.15,.044,.044),mat(vis,{roughness:.15,metalness:.4}));
   ln.position.z=-.006;pv.add(fr,ln);pv.position.set(0,.022,-.128);pv.rotation.x=.08;grp.add(pv);
   const pts=[];for(let k=0;k<=24;k++){const A=(50+k*(260/24))*DEG;pts.push([Math.sin(A)*(Rx*.985)*1.02,.03,-Math.cos(A)*(Rz*.985)*1.02])}
   strapTube(grp,pts,mat(0x23262b,{roughness:.8}),.0055)}
 }
 return grp;
}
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
 sc.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bn=o.skeleton.bones.map(b=>/Head_1$/.test(b.name));
  const hw=new Float32Array(si.count);for(let i=0;i<si.count;i++){let w=0;for(let k=0;k<4;k++)if(bn[si.getComponent(i,k)])w+=sw.getComponent(i,k);hw[i]=w}
  const ix=g.index.array,out=[];for(let t=0;t<ix.length;t+=3)if(!(hw[ix[t]]>.5&&hw[ix[t+1]]>.5&&hw[ix[t+2]]>.5))out.push(ix[t],ix[t+1],ix[t+2]);
  g.setIndex(out)});
 sc.updateMatrixWorld(true);
 const b=N.hd2,inv=new THREE.Matrix4().copy(sc.matrixWorld).invert().multiply(b.matrixWorld).invert();
 const HG=new THREE.Group();HG.matrixAutoUpdate=false;
 HG.matrix.copy(inv.multiply(new THREE.Matrix4().compose(new THREE.Vector3(GEAR_HX,GEAR_HY,0),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-Math.PI/2),new THREE.Vector3(GEAR_HS,GEAR_HS,GEAR_HS))));
 b.add(HG);return HG}
const GEAR_HX=-.017,GEAR_HY=.9,GEAR_HS=.42;
function setHelmet(HG,G){HG.userData.G=G;while(HG.children.length){const c=HG.children.pop();c.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()})}HG.add(buildHelmet(G));
 const H=HELMETS[G.h];if(H&&H.glb&&!HELM_CACHE[H.id])helmGlbLoad(H.id,()=>{if(HG.userData.G===G)setHelmet(HG,G)})}

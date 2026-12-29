'use strict';
const $=id=>document.getElementById(id);
const SAVE_KEY='stromizna.v1',BIKE0={tires:50,brakes:50,fork:50,shock:50,frame:50,gear:50};
const SV=(()=>{let o={};try{o=JSON.parse(localStorage.getItem(SAVE_KEY))||{}}catch(e){}return Object.assign({name:'',hr:0,hf:0,gear:null,mv:100,sv:100,muted:false,q:'high',scores:[],tricks:[]},o,{bike:Object.assign({},BIKE0,o.bike)})})();
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(SV))}catch(e){}};
const BS=()=>{const b=SV.bike,s=(b.fork+b.shock)/200,t=b.tires/100,f=b.frame/100,g=b.gear/100,k=b.brakes/100;return{grip:1.1-.2*t+.08*(f-.5)+.06*(s-.5),roll:1.2-.4*t,brk:.7+.6*k,cush:1.25-.5*s,acc:(.96+.08*s)*(1.1-.2*f)*(1.12-.24*g),vmax:27+6*g}};
let BK=BS(),paused=false;
const HUEU={r:{value:SV.hr*Math.PI/180},f:{value:SV.hf*Math.PI/180}};
function patchHue(root,u){root.traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material)){if(m.__hue)continue;m.__hue=1;m.onBeforeCompile=sh=>{sh.uniforms.uHue=u;sh.fragmentShader='uniform float uHue;\nvec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a),sa=sin(a);return c*ca+cross(k,c)*sa+k*dot(k,c)*(1.-ca);}\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float sat=(mx-mn)/max(mx,.001);float w=smoothstep(.55,.72,sat)*smoothstep(.3,.45,mx);diffuseColor.rgb=mix(diffuseColor.rgb,hueRot(diffuseColor.rgb,uHue),w);}')};m.needsUpdate=true}})}
$('ver').textContent='Stromizna v'+VERSION;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)}

let LEN=1500, HW=3.4;const G=12;
const BIOMES=[
 {sky:['#5f8fb8','#f0e4bd'],fog:0xc9cfa8,far:230,sun:0xffe2a8,dirt:[.47,.34,.21],ground:[.20,.31,.10],alt:[.33,.40,.12],side:.16,mount:0x6d8272},
 {sky:['#123f8c','#f4b272'],fog:0xd9a070,far:320,sun:0xffd0a0,dirt:[.72,.43,.22],ground:[.62,.27,.13],alt:[.80,.45,.22],side:.55,mount:0x9a4f38}];
let biome=0, seed=1+Math.floor(Math.random()*9000), T, B, RT=null;
/* ---------- prawdziwe mapy (ślad GPX + wysokości terenu) ---------- */
const MAPS=[{id:'stary-singiel',name:'Stary Singiel',hw:2.3,surf:'dirt',area:'chel',len:1182,drop:170,dif:3},{id:'pascia-gora-access',name:'Paścia Góra Access',hw:2.6,surf:'gravel',ditch:1,area:'chel',len:3117,drop:192,dif:1},
 {id:'macicielka',name:'Mącicielka',hw:1.9,surf:'dirt',rabka:1,area:'rabka',len:1442,drop:136,dif:2},{id:'zazdrosnica',name:'Zazdrośnica',hw:1.9,surf:'dirt',rabka:1,area:'rabka',len:1129,drop:128,dif:3},{id:'wloczykij',name:'Włóczykij',hw:1.9,surf:'dirt',rabka:1,area:'rabka',len:2052,drop:134,dif:2},
 {id:'macicielka-2',name:'Mącicielka 2',hw:1.9,surf:'dirt',rabka:1,area:'rabka',len:1420,drop:125,dif:3}],mapCache={};
/* Zima: każda trasa ma trzy zimowe warianty (opad = głębokość śniegu). To osobne wpisy MAPS (id = trasa + '-zima1..3'), więc mają własne listy wyników i działają w multiplayerze. Mapa (JSON) jest ta sama co latem. */
const SNOW_N=['','lekki','średni','głęboki'],SNOW_D=[0,.14,.38,.75],SNOW_SLK=[0,.14,.27,.4];
MAPS.slice().forEach(m=>{for(let w=1;w<=3;w++)MAPS.push(Object.assign({},m,{id:m.id+'-zima'+w,name:m.name+' ❄ '+SNOW_N[w],base:m.id,bn:m.name,winter:w}))});
function prepMap(d,mp){
 const b=atob(d.grid.h),n=b.length>>1,h=new Float32Array(n);for(let i=0;i<n;i++)h[i]=((b.charCodeAt(2*i)|(b.charCodeAt(2*i+1)<<8))<<16>>16)/10;
 const g=d.grid,L=d.length,at=(a,s)=>{const x=clamp(s,0,a.length-1),i=Math.min(a.length-2,Math.floor(x));return lerp(a[i],a[i+1],x-i)};
 const bn=d.name.split(': ').pop();
 return{name:d.name,short:mp.winter?mp.name:bn,bn,winter:mp.winter||0,length:L,hw:mp.hw,surf:mp.surf,ditch:mp.ditch,rabka:mp.rabka,area:mp.area,
  cx:s=>at(d.cx,s),cosA:s=>{const k=(at(d.cx,s+3)-at(d.cx,s-3))/6;return 1/Math.sqrt(1+k*k)},
  base:s=>s<0?d.ele[0]-s*.1:s>L?d.ele[d.ele.length-1]-(s-L)*.1:at(d.ele,s),
  side:(s,dd)=>{const fx=clamp((s-g.s0)/g.ds,0,g.nS-1.001),fy=clamp((dd-g.d0)/g.dd,0,g.nD-1.001),i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,k=i*g.nD+j;
   return lerp(lerp(h[k],h[k+1],v),lerp(h[k+g.nD],h[k+g.nD+1],v),u)}}}
const loadMap=id=>{const mp=MAPS.find(m=>m.id===id),bid=mp&&mp.base||id;return mapCache[id]||(mapCache[id]=fetch('assets/maps/'+bid+'.json?v='+VERSION).then(r=>r.json()).then(d=>prepMap(d,mp)))};

/* ---------- generator trasy ---------- */
function makeTrack(){
 LEN=RT?RT.length:1500;HW=RT?RT.hw:3.4;
 const r=rng(seed*7+biome), p=[r()*7,r()*7,r()*7,r()*7];
 const jumps=[],drops=[];
 if(RT&&RT.rabka)for(let s=70+r()*30;s<LEN-70;s+=80+r()*70)jumps.push({s,h:.8+r()*.8,L:11+r()*5});
 else if(RT)for(let s=90+r()*40;s<LEN-70;s+=95+r()*90)jumps.push({s,h:.9+r()*.7,L:WG+12,wood:true});
 else for(let s=110;s<LEN-90;s+=75+r()*55){ if(r()<.7) jumps.push({s,h:1+r()*1.3,L:11+r()*6}); else drops.push({s,d:1+r()*1.1}); }
 const obs=[],bucket=new Map();
 const add=o=>{obs.push(o);const k=Math.floor(o.s/10);(bucket.get(k)||bucket.set(k,[]).get(k)).push(o)};
 const clear=s=>jumps.every(j=>s<j.s-22||s>j.s+j.L+28)&&drops.every(j=>s<j.s-14||s>j.s+24);
 for(let s=70;s<LEN-30;s+=16+r()*26) if(clear(s)&&(!RT||r()<.45)) add({s,d:(r()<.5?-1:1)*(.5+r()*(HW-1.2))*dm(s),r:.42+r()*.25,rock:true});
if(RT)for(let s=-10;s<LEN+120;s+=SV.q==='low'?.5:.42){const side=r()<.5?-1:1,dd=HW+(RT.ditch&&side>0?2.6:RT.rabka?1.9:1.3)+Math.pow(r(),1.4)*36;add({s:s+r()*.5,d:clamp(side*dd*dm(s),-46,46),r:.2,sc:(RT.rabka?.75:.9)+r()*.8,rot:r()*6.3,beech:r()<(RT.rabka?.42:.18)})}
 else for(let s=-10;s<LEN+120;s+=biome?3.2:1.15){const side=r()<.5?-1:1;add({s:s+r(),d:clamp(side*(HW+1.8+Math.pow(r(),1.6)*(biome?30:34))*dm(s),-46,46),r:biome?.34:.3,sc:biome?.7+r()*.8:.7+r()*.6,rot:r()*6.3,beech:!biome&&r()<.3,cact:biome?(r()<.4?1:2):0})}
 const rb=rng(seed*13+biome+5);
 for(let s=25;s<LEN+100;s+=4+rb()*9){const side=rb()<.5?-1:1,sz=.3+Math.pow(rb(),2)*1.2;add({s:s+rb()*3,d:clamp(side*(HW+1.4+Math.pow(rb(),1.5)*17)*dm(s),-46,46),r:sz/1.15,rock:true})}
 T={p,jumps,drops,obs,bucket};
}
const cx=s=>{if(RT)return RT.cx(s);const a=smooth(10,90,s);return a*(15*Math.sin(s/58+T.p[0])+6*Math.sin(s/27+T.p[1]))};
function base(s){if(RT)return RT.base(s);let h=-.21*s+2.2*Math.sin(s/44+T.p[2])+.7*Math.sin(s/17+T.p[3]);for(const d of T.drops) if(s>d.s) h-=d.d*smooth(d.s,d.s+1.6,s);return h}
const WG=8,WR=6;
function woodH(s,a){let m=1-smooth(HW-.6,HW-.25,a);if(m<=0)return 0;for(const j of T.jumps)if(j.wood){const t=s-j.s;
 if(t>-WR&&t<=0){const u=(t+WR)/WR;return m*j.h*Math.pow(u,1.35)}
 if(t>0&&t<.5)return m*j.h*(1-smooth(0,.5,t));}return 0}
function jumpH(s){for(const j of T.jumps){const t=s-j.s;if(j.wood){if(t>WG-3&&t<WG+12)return j.h*.6*smooth(WG-3,WG,t)*(1-smooth(WG,WG+12,t));continue}if(t>-7&&t<=0){const u=(t+7)/7;return j.h*u*Math.sqrt(u)}if(t>0&&t<j.L) return j.h*(1-t/j.L)}return 0}
const wd=(s,d)=>RT?Math.abs(d)*RT.cosA(s):Math.abs(d), dm=s=>RT?1/RT.cosA(s):1;
/* głębokość śniegu (m) w punkcie trasy s, odległość od osi a. Na szlaku jest ubity (ok. 30%), poza nim pełna warstwa, wzdłuż trasy zaspy (x0,75..x1,45) */
function snowD(s,a){const D=SNOW_D[RT.winter],tr=1-smooth(HW-.2,HW+1.4,a);return D*(.75+.7*noise(s*.045+3,2.2))*(1-.7*tr)}
function ground(s,d,nd){
 const a=wd(s,d), k=(cx(s+4)-2*cx(s)+cx(s-4))/16;
 let y=base(s)+jumpH(s)*(1-smooth(HW-.6,HW+1.2,a))+(nd?0:woodH(s,a));
 if(d*k<0) y+=Math.min(1.5,Math.abs(k)*170)*smooth(.8,HW+.6,a)*(1-smooth(HW+1,HW+7,a));
 if(RT&&RT.ditch&&d>0){const dz=Math.exp(-Math.pow((a-HW-1.2)/.9,2))*smooth(35,70,s)*(1-smooth(LEN-45,LEN-10,s));y-=.8*dz}
 const off=smooth(HW,HW+5,a);
 if(RT)y+=smooth(HW-.4,HW+4,a)*(RT.side(s,d)+(noise(s*.13,d*.13)-.5)*.9);else
 y+=off*((a-HW)*B.side+(noise(s*.11,d*.11)-.4)*3.2);
 if(biome) y+=smooth(12,20,a)*(7+noise(s*.05,d*.2)*5);
 if(RT&&RT.winter)y+=snowD(s,a);
 return y+(noise(s*.9,d*.9)-.5)*.07;
}

/* ---------- scena ---------- */
/* Three.js r187: zachowujemy wygląd z r128 (bez konwersji kolorów, wyjście liniowe, światła ×π jak dawny tryb legacy) */
THREE.ColorManagement.enabled=false;const LP=Math.PI;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);
const camera=new THREE.PerspectiveCamera(65,1,.1,900);
/* Jakość grafiki (SV.q): 'low' = szybko, 'high' = cienie, 'ultra' = + bloom, SSAO (GTAO), miększe cienie */
const FX=(()=>{let comp=null,rp,ao,bl,mb,mbk=0,sun=null,sz=0,rs=1,ft=0,fn=0,base=1/60,okT=0,need=4,slow=0,drops=0;
 const lv=()=>SV.q==='ultra'?2:SV.q==='low'?0:1,pr=()=>(lv()===0?1:Math.min(devicePixelRatio,lv()===2?1.5:2))*rs;
 const SH=[[1024,1],[2048,1.5],[2048,3.2]];
 function build(){
  const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});
  comp=new THREE.EffectComposer(renderer,rt);comp.setPixelRatio(pr());comp.setSize(innerWidth,innerHeight);
  rp=new THREE.RenderPass(scene,camera);
  ao=new THREE.GTAOPass(scene,camera,innerWidth,innerHeight);
  ao.updateGtaoMaterial({radius:.7,distanceExponent:1.4,thickness:1.2,scale:1.1,samples:12,distanceFallOff:1,screenSpaceRadius:false});
  ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,radiusExponent:1,rings:2,samples:12});
  ao.blendIntensity=.85;
  /* karty roślinności, niebo, góry i sprite'y nie biorą udziału w AO */
  ao._overrideVisibility=function(){const c=this._visibilityCache;this.scene.traverse(o=>{if(!o.visible)return;const m=o.material&&[].concat(o.material)[0];if(o.isPoints||o.isLine||o.isSprite||(m&&(m.isMeshBasicMaterial||m.transparent||m.alphaTest>0))){o.visible=false;c.push(o)}})};
  bl=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.22,.5,1.08);
  /* rozmycie radialne od prędkości + lekkie wypranie kolorów (tylko ultra) */
  mb=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},k:{value:0},sat:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D tDiffuse;uniform float k,sat;varying vec2 vUv;void main(){vec2 d=(vec2(.5,.46)-vUv);vec3 c=texture2D(tDiffuse,vUv).rgb;if(k>0.){c*=.143;for(int i=1;i<=6;i++){c+=.143*texture2D(tDiffuse,vUv+d*k*float(i)*.17).rgb;}}float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);gl_FragColor=vec4(c,1.);}'});
  comp.addPass(rp);comp.addPass(ao);comp.addPass(bl);comp.addPass(mb);comp.addPass(new THREE.OutputPass())}
 return{
  size(){renderer.setPixelRatio(pr());renderer.setSize(innerWidth,innerHeight);if(comp){comp.setPixelRatio(pr());comp.setSize(innerWidth,innerHeight)}},
  shadow(s){if(s)sun=s;if(!sun)return;const[m,r]=SH[lv()];if(sz!==m||!sun.shadow.map||sun.shadow.map.width!==m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sz=m}sun.shadow.radius=r;sun.shadow.normalBias=.02},
  apply(){this.size();this.shadow()},
  /* adaptacyjna rozdzielczość: gdy jazda zwalnia poniżej ok. 45 kl./s, zmniejsza skalę renderu (min 0,6), gdy jest zapas, wraca */
  adapt(dt,on){if(!on||dt>.1){ft=0;fn=0;return}ft+=dt;fn++;if(ft<2)return;const a=ft/fn;ft=0;fn=0;base=Math.min(Math.max(Math.min(base*1.02,a),1/144),1/57);
   /* zmiana skali przestawia bufor płótna i dla gracza wygląda jak mrugnięcie, więc: dwa wolne okna z rzędu, jeden krok na raz, a po trzech spadkach już nie wracamy w górę (koniec huśtawki) */
   if(a>base*1.4&&rs>.6){if(++slow>=2){slow=0;drops++;rs=Math.max(.6,rs-.1);okT=0;need=Math.min(need*2,64);this.size()}}
   else{slow=0;if(a<base*1.15&&rs<1&&drops<3&&++okT>=need){rs=Math.min(1,rs+.1);okT=0;this.size()}else if(a>=base*1.15)okT=0}},
  render(){if(lv()===2){if(!comp)build();rp.scene=scene;ao.scene=scene;bl.enabled=mode!=='menu';const play=mode==='play'&&!paused;mb.uniforms.k.value=play?mbk:0;mb.uniforms.sat.value=RT&&!RT.winter?.86:1;comp.render()}else renderer.render(scene,camera)},
  speed(v){mbk=smooth(12,28,v)*.04},
  get level(){return lv()}}})();
const resize=()=>{FX.size();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
let scene, sun, chunks=[], world, skyMesh, mounts, bike, riderModel=null, frameGltf=null;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));

function canvasTex(n,draw){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const detail=canvasTex(256,(g,n)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,n,n);const r=rng(5);for(let i=0;i<5200;i++){const v=150+r()*105|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.arc(r()*n,r()*n,.5+r()*r()*3.2,0,7);g.fill()}});
detail.anisotropy=8;
const texL=new THREE.TextureLoader(),maxAn=8;
function ldTex(u,enc){const t=texL.load(u+'?v='+VERSION);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=maxAn;if(enc)t.colorSpace=enc;return t}
const groundTex=ldTex('assets/ground.jpg'),groundNrm=ldTex('assets/ground_n.jpg');
/* sypka: kamyki, igły, liście, grudki. Tekstura koloru i mapa normalnych liczone raz z jednej mapy wysokości (kafel bez szwów) */
const looseTex=(()=>{const N=512,r=rng(77),ca=document.createElement('canvas'),ch=document.createElement('canvas');ca.width=ca.height=ch.width=ch.height=N;
 const a=ca.getContext('2d'),h=ch.getContext('2d');a.fillStyle='#7a7468';a.fillRect(0,0,N,N);h.fillStyle='#303030';h.fillRect(0,0,N,N);
 const wrap=(x,y,f)=>{for(const dx of [-N,0,N])for(const dy of [-N,0,N])if(x+dx>-40&&x+dx<N+40&&y+dy>-40&&y+dy<N+40)f(x+dx,y+dy)};
 const dome=(g,x,y,rx,ry,rot,c0,c1)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(rx,ry);const gr=g.createRadialGradient(-.3,-.3,.05,0,0,1);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
 for(let i=0;i<1500;i++){const x=r()*N,y=r()*N,R=2+r()*r()*9,rot=r()*6.3,el=.65+r()*.35,v=95+r()*120|0,t=r(),cr=v*(.92+.1*t),cg=v*(.92+.04*t),cb=v*(.86-.1*t);
  wrap(x,y,(X,Y)=>{dome(a,X,Y,R,R*el,rot,`rgb(${Math.min(255,cr*1.25)|0},${Math.min(255,cg*1.25)|0},${Math.min(255,cb*1.25)|0})`,`rgb(${cr*.55|0},${cg*.55|0},${cb*.55|0})`);dome(h,X,Y,R,R*el,rot,'#fff','#707070')})}
 for(let i=0;i<110;i++){const x=r()*N,y=r()*N,R=5+r()*7,rot=r()*6.3,k=r(),col=k<.5?[150,92,42]:k<.8?[110,70,36]:[176,140,60];
  wrap(x,y,(X,Y)=>{dome(a,X,Y,R,R*.55,rot,`rgb(${col[0]},${col[1]},${col[2]})`,`rgb(${col[0]*.6|0},${col[1]*.6|0},${col[2]*.6|0})`);dome(h,X,Y,R,R*.55,rot,'#a8a8a8','#808080')})}
 for(let i=0;i<520;i++){const x=r()*N,y=r()*N,L=8+r()*16,rot=r()*6.3,dx=Math.cos(rot)*L,dy=Math.sin(rot)*L,k=r(),col=k<.6?'#8a5a2c':k<.85?'#5e4020':'#b88a48';
  wrap(x,y,(X,Y)=>{a.strokeStyle=col;a.lineWidth=1+r()*.8;a.beginPath();a.moveTo(X,Y);a.lineTo(X+dx,Y+dy);a.stroke();h.strokeStyle='#d0d0d0';h.lineWidth=1.6;h.beginPath();h.moveTo(X,Y);h.lineTo(X+dx,Y+dy);h.stroke()})}
 const hd=h.getImageData(0,0,N,N).data,nm=document.createElement('canvas');nm.width=nm.height=N;const ng=nm.getContext('2d'),no=ng.createImageData(N,N),H=(x,y)=>hd[(((y+N)%N)*N+((x+N)%N))*4];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(H(x+1,y)-H(x-1,y))/255,dy=(H(x,y+1)-H(x,y-1))/255,l=Math.hypot(dx*3.2,dy*3.2,1),o=(y*N+x)*4;no.data[o]=(-dx*3.2/l*.5+.5)*255;no.data[o+1]=(dy*3.2/l*.5+.5)*255;no.data[o+2]=(1/l*.5+.5)*255;no.data[o+3]=255}
 ng.putImageData(no,0,0);
 const mk=(c,enc)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=maxAn;if(enc)t.colorSpace=enc;return t};
 return{map:mk(ca),nrm:mk(nm)}})();
const plankTex=ldTex('assets/tex/planks.jpg',THREE.SRGBColorSpace),rockTex=ldTex('assets/tex/rock.jpg',THREE.SRGBColorSpace),logTex=ldTex('assets/tex/logwood.jpg',THREE.SRGBColorSpace);
const texMat=(t,c,o)=>mat(c==null?0xffffff:c,Object.assign({map:t,roughness:.92},o));
const puff=canvasTex(64,g=>{const gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});

function merge(parts){const P=[],N=[],C=[];for(const [geo,color,m] of parts){const g=geo.index?geo.toNonIndexed():geo.clone();if(m)g.applyMatrix4(m);const c=new THREE.Color(color),pos=g.attributes.position,no=g.attributes.normal;for(let i=0;i<pos.count;i++){P.push(pos.getX(i),pos.getY(i),pos.getZ(i));N.push(no.getX(i),no.getY(i),no.getZ(i));const k=.85+.3*hash(i,pos.getY(i));C.push(c.r*k,c.g*k,c.b*k)}}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));out.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return out}
const at=(x,y,z,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,rz)),V(sx,sy,sz));
function pineGeo(){const parts=[[new THREE.CylinderGeometry(.18,.34,5,7),0x4a3020,at(0,2.3,0)]];for(let i=0;i<6;i++){const R=2.1-i*.3;const c=new THREE.ConeGeometry(R,1.9,9,1,true);const p=c.attributes.position;for(let k=0;k<p.count;k++){if(p.getY(k)<0){const f=k%2?1.18:.72;p.setX(k,p.getX(k)*f);p.setZ(k,p.getZ(k)*f)}}c.computeVertexNormals();parts.push([c,i%2?0x2c5a26:0x1f481f,at(0,3+i*1.05,0)])}return merge(parts)}
function cactusGeo(){const c=(r,h)=>new THREE.CylinderGeometry(r,r,h,8);return merge([[c(.3,3.4),0x3f6b33,at(0,1.7,0)],[c(.18,1),0x3f6b33,at(.6,1.7,0,Math.PI/2)],[c(.18,1.3),0x4c7a3a,at(1,2.3,0)],[c(.16,.8),0x3f6b33,at(-.5,2.2,0,Math.PI/2)],[c(.16,.9),0x4c7a3a,at(-.85,2.6,0)]])}
function rockGeo(det=1){const g=new THREE.IcosahedronGeometry(1,det).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.75+.5*hash(Math.round(x*9)+Math.round(z*9)*3,Math.round(y*9));p.setXYZ(i,x*k,y*k*.75,z*k)}g.computeVertexNormals();return g}
function tuftGeo(){const P=[];for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*.16,z=Math.sin(a)*.16,w=.035;P.push(x-w,0,z, x+w,0,z, x*2.2,.34+.2*hash(i,3),z*2.2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const n=new Float32Array(P.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));return g}

/* ---------- las świerkowo-bukowy (prawdziwe mapy) ---------- */
/* mokry, mglisty las (wzór: zdjęcie z rajdu): chłodna szara mgła, stonowana zieleń, ciemna mokra droga, słońce tylko przebija */
const FOREST={sky:['#8b9ca2','#e3e9e8'],fog:0xa4b2b3,far:125,sun:0xf1f1e6,dirt:[.19,.15,.11],ground:[.10,.16,.075],alt:[.14,.20,.085],side:.16,mount:0x66797d,hemi:1.3,sunI:.8};
const GRAVEL=[.30,.30,.29];
function gmesh(P,N,U,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function cardsGeo(cards){const P=[],N=[],U=[],I=[];for(const c of cards){const k=P.length/3,{o,d,n,L,W,cen}=c,sd=d.clone().cross(n).normalize();
  const a=cen?o.clone().addScaledVector(d,-L/2):o.clone(),q=[[0,-1],[1,-1],[1,1],[0,1]];
  for(const [u,v] of q){const p=a.clone().addScaledVector(d,u*L).addScaledVector(sd,v*W/2);P.push(p.x,p.y,p.z);const nn=n.clone().multiplyScalar(.45).add(V(0,.55,0)).normalize();N.push(nn.x,nn.y,nn.z);U.push(u,(v+1)/2)}
  I.push(k,k+1,k+2,k,k+2,k+3)}return gmesh(P,N,U,I)}
function trunkGeo(h,r0,r1,seg,rep){const P=[],N=[],U=[],I=[],rows=6;for(let j=0;j<=rows;j++){const t=j/rows,r=lerp(r0,r1,Math.pow(t,.8));for(let i=0;i<=seg;i++){const a=i/seg*6.2832;P.push(Math.cos(a)*r,t*h,Math.sin(a)*r);N.push(Math.cos(a),.1,Math.sin(a));U.push(i/seg*2,t*h/rep)}}
 for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,a+1,b,b+1)}return gmesh(P,N,U,I)}
function spruceFoliage(){const r=rng(11),cards=[],NW=22;
 for(let k=0;k<NW;k++){const t=k/(NW-1),y=2.4+t*13.6,L=lerp(3.1,.6,Math.pow(t,.8)),nb=6-Math.floor(t*2.2);
  for(let i=0;i<nb;i++){const a=k*2.399+i*6.2832/nb+(r()-.5)*.5,dr=lerp(.38,-.05,t)+(r()-.5)*.15,d=V(Math.cos(a)*Math.cos(dr),-Math.sin(dr),Math.sin(a)*Math.cos(dr)).normalize();
   const roll=(r()-.5)*1.3,up=V(0,1,0),n=up.clone().applyAxisAngle(d,roll).normalize();cards.push({o:V(0,y,0).addScaledVector(d,.12),d,n,L:L*(.85+r()*.3),W:L*.78})}}
 for(let i=0;i<4;i++){const a=i*1.571,d=V(Math.cos(a)*.35,.94,Math.sin(a)*.35).normalize(),n=V(-Math.sin(a),0,Math.cos(a));cards.push({o:V(0,15.6,0),d,n,L:1.6,W:1.1})}
 return cardsGeo(cards)}
function beechFoliage(){const r=rng(23),cards=[];
 for(let i=0;i<46;i++){const a=r()*6.283,b=Math.acos(2*r()-1),rad=Math.cbrt(r()),c=V(Math.sin(b)*Math.cos(a)*3.4*rad,9.8+Math.cos(b)*2.4*rad,Math.sin(b)*Math.sin(a)*3.4*rad);
  const d=V(r()-.5,r()-.5,r()-.5).normalize(),h=V(r()-.5,r()-.5,r()-.5).cross(d).normalize();cards.push({o:c,d,n:h,L:2.1+r()*.9,W:2.1+r()*.9,cen:true})}
 return cardsGeo(cards)}
function plantGeo(){const cards=[],r=rng(5);for(let i=0;i<3;i++){const a=i*2.1,d=V(Math.cos(a),0,Math.sin(a)),n=V(0,1,0);cards.push({o:V(0,.18+i*.04,0),d:d.clone().applyAxisAngle(V(0,1,0),0),n,L:1.3,W:1.3,cen:true});}
 for(let i=0;i<2;i++){const a=i*3.1+.7,d=V(Math.cos(a),.6,Math.sin(a)).normalize();cards.push({o:V(0,.3,0),d,n:V(-Math.sin(a),0,Math.cos(a)),L:1.1,W:1.1,cen:true})}return cardsGeo(cards)}
function starGeo(n,W,H){const P=[],N=[],U=[],I=[];for(let i=0;i<n;i++){const a=i/n*Math.PI,x=Math.cos(a)*W/2,z=Math.sin(a)*W/2,k=P.length/3;P.push(-x,0,-z,x,0,z,x,H,z,-x,H,-z);U.push(0,0,1,0,1,1,0,1);for(let j=0;j<4;j++)N.push(0,1,0);I.push(k,k+1,k+2,k,k+2,k+3)}return gmesh(P,N,U,I)}
let vegA=null,detGeo=null;
function vegAssets(){if(vegA)return vegA;
 const T=n=>{const t=ldTex('assets/veg/'+n+'.png',THREE.SRGBColorSpace);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t},fm=(n,c)=>new THREE.MeshStandardMaterial({map:T(n),color:c,alphaTest:.45,side:THREE.DoubleSide,roughness:1});
 vegA={grass:starGeo(3,1.2,1.15),grassM:fm('grass',0xe6f0dc),flower:starGeo(2,.9,.95),flowerM:fm('flowers',0xffffff),shrub:starGeo(3,1.9,1.7),shrubM:fm('shrub',0xdfe9d4),fern:starGeo(3,1.5,1.35),fernM:fm('fern',0xe3ecd8),
  dry:starGeo(3,1.3,1.3),dryM:fm('drygrass',0xf0e6d2),opun:starGeo(2,1.5,1.6),opunM:fm('opuntia',0xf0f0e4),sag:starGeo(2,2.2,5.4),sagM:fm('saguaro',0xf0f0e4)};
 return vegA}
let forestA=null;
function forestAssets(){if(forestA)return forestA;
 const T=(u,e)=>ldTex('assets/forest/'+u,e),rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},sRGB=THREE.SRGBColorSpace;
 const bark=rep(T('bark.jpg',sRGB)),spr=T('spruce.png',sRGB),bee=T('beech.png',sRGB),pl=T('plant.png',sRGB);[spr,bee,pl].forEach(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping});
 const fm=(map,color)=>new THREE.MeshStandardMaterial({map,color,alphaTest:.5,side:THREE.DoubleSide,roughness:1});
 const snowFol=(m,k,col)=>{const n=new THREE.MeshStandardMaterial({map:m.map,color:col,alphaTest:.5,side:THREE.DoubleSide,roughness:1});n.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.74,.8),clamp('+k+'*(.8+.35*vMapUv.y)-.08*sin(vMapUv.y*6.),0.,.85));')};return n};
 forestA={spruceTrunk:trunkGeo(17,.30,.05,8,2.2),beechTrunk:trunkGeo(11,.30,.08,9,2.5),spruceF:spruceFoliage(),beechF:beechFoliage(),plant:plantGeo(),
  barkM:new THREE.MeshStandardMaterial({map:bark,color:0xc8c0b4,roughness:1}),beechBarkM:new THREE.MeshStandardMaterial({map:bark,color:0x9a9a94,roughness:1}),
  spruceM:fm(spr,0xd6dccf),beechM:fm(bee,0xe3ead8),plantM:fm(pl,0xdfe6d6)};
 forestA.spruceW=snowFol(forestA.spruceM,'.42',0xd6dccf);forestA.beechW=snowFol(forestA.beechM,'.5',0xc9bfae);
 return forestA}

const WINTER={sky:['#9fb0c0','#e4ebf1'],fog:0xdde5ec,sun:0xf2f5ff,ground:[.88,.92,.97],alt:[.82,.87,.95],mount:0xc2cdd8,hemi:.95,sunI:.65,side:.16};
function buildWorld(){
 B=RT?Object.assign({},FOREST,{dirt:RT.surf==='gravel'?GRAVEL:RT.rabka?[.25,.18,.12]:FOREST.dirt}):BIOMES[biome];
 const WN=RT&&RT.winter||0;if(WN)Object.assign(B,WINTER,{far:[0,190,150,115][WN]});
 makeTrack();
 if(world){world.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 scene=new THREE.Scene();scene.fog=new THREE.Fog(B.fog,WN?[0,26,20,14][WN]:RT?7:35,B.far);world=scene;SNF.init(WN);
 scene.add(new THREE.HemisphereLight(WN?0xdfe8f5:RT?0xd6e2ea:0xcfe0ff,biome?0x8a4a28:WN?0x8794a8:RT?0x38472a:0x4a5530,(B.hemi||1.05)*LP));
 sun=new THREE.DirectionalLight(B.sun,(B.sunI||1.6)*LP);sun.castShadow=true;FX.shadow(sun);
 Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:120});sun.shadow.bias=-.0006;scene.add(sun,sun.target);menuSun=new THREE.DirectionalLight(0xffdfae,0);menuAmb=new THREE.AmbientLight(0xdfe8d8,0);scene.add(menuSun,menuSun.target,menuAmb);
 const sky=canvasTex(256,(g,n)=>{const gr=g.createLinearGradient(0,0,0,n);gr.addColorStop(0,B.sky[0]);gr.addColorStop(.46,B.sky[1]);gr.addColorStop(1,B.sky[1]);g.fillStyle=gr;g.fillRect(0,0,n,n);if(!biome){const r=rng(9);for(let i=0;i<46;i++){const x=r()*n,y=44+r()*70,R=10+r()*22,gr=g.createRadialGradient(x,y,1,x,y,R);gr.addColorStop(0,'rgba(255,252,242,.34)');gr.addColorStop(.6,'rgba(255,250,235,.12)');gr.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=gr;g.save();g.translate(x,y);g.scale(1,.38);g.translate(-x,-y);g.fillRect(x-R,y-R,2*R,2*R);g.restore()}}});
 skyMesh=new THREE.Mesh(new THREE.SphereGeometry(600,24,16),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,fog:false}));scene.add(skyMesh);MOTE.init(WN);ATMO.init(WN);
 mounts=new THREE.Group();const r=rng(seed);
 for(let i=0;i<22;i++){const a=i/22*6.283,h=45+r()*90;const m=new THREE.Mesh(new THREE.ConeGeometry(70+r()*60,h,biome?6:9),new THREE.MeshBasicMaterial({color:new THREE.Color(B.mount).lerp(new THREE.Color(B.sky[1]),.35+r()*.3),fog:false}));m.position.set(Math.cos(a)*470,h/2-90,Math.sin(a)*470);mounts.add(m)}
 scene.add(mounts);
 const ground_m=mat(0xffffff,{vertexColors:true,map:groundTex,normalMap:groundNrm,roughness:1});
 ground_m.normalScale.set(1.1,1.1);
 const LU={tL:{value:looseTex.map},tN:{value:looseTex.nrm},uW:{value:WN?1:0},uPd:{value:RT&&!WN?1:0}};
 ground_m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,LU);
  sh.vertexShader='attribute float aL;varying float vL;varying vec2 vW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;vW=position.xz;');
  sh.fragmentShader='uniform sampler2D tL;uniform sampler2D tN;uniform float uW;uniform float uPd;varying float vL;varying vec2 vW;float gP;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
  {vec2 q=vW*.16;vec2 i0=floor(q),f0=fract(q);f0=f0*f0*(3.-2.*f0);float h0=fract(sin(dot(i0,vec2(127.1,311.7)))*43758.5),h1=fract(sin(dot(i0+vec2(1.,0.),vec2(127.1,311.7)))*43758.5),h2=fract(sin(dot(i0+vec2(0.,1.),vec2(127.1,311.7)))*43758.5),h3=fract(sin(dot(i0+vec2(1.,1.),vec2(127.1,311.7)))*43758.5);float n=mix(mix(h0,h1,f0.x),mix(h2,h3,f0.x),f0.y)*.75+texture2D(tL,vW*.5).r*.25;gP=uPd*smoothstep(.58,.64,n)*smoothstep(.55,.9,vL)*(1.-smoothstep(30.,60.,length(vViewPosition)));}
  vec4 t1=texture2D(map,vMapUv),t2=texture2D(map,vMapUv*.137+vec2(.31,.57));
  diffuseColor*=vec4(mix(t1.rgb*clamp(t2.rgb*1.25,.55,1.35),vec3(.75+.4*dot(t1.rgb,vec3(.333))*dot(clamp(t2.rgb*1.25,.55,1.35),vec3(.333))),uW),1.);
  float fdist=length(vViewPosition),lf=vL*(1.-smoothstep(14.,46.,fdist))*(1.-.9*uW);
  vec3 lc=texture2D(tL,vW*1.05).rgb*.7+texture2D(tL,vW*.31+vec2(.4,.2)).rgb*.3;
  float cav=dot(t1.rgb,vec3(.333));
  diffuseColor.rgb*=mix(vec3(1.),clamp(lc*3.3,.2,1.35),lf)*mix(1.,.5+.55*smoothstep(.5,.95,cav),.6);
  diffuseColor.rgb*=1.-.4*gP;`).replace('#include <normal_fragment_maps>',`
  vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;
  vec3 mN2=texture2D(normalMap,vNormalMapUv*3.1+vec2(.17,.43)).xyz*2.-1.;
  vec3 mN3=texture2D(tN,vW*1.05).xyz*2.-1.;
  float nf=1.-smoothstep(10.,40.,fdist);
  mapN.xy=(mapN.xy*normalScale+mN2.xy*.55)*(.7+.6*nf)+mN3.xy*lf*1.25;
  normal=normalize(mix(normalize(tbn*mapN),nonPerturbedNormal,gP*.85));`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.08,gP);').replace('#include <opaque_fragment>','{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight=mix(outgoingLight,vec3(.60,.68,.72)*.9,gP*(.45+.5*fr));}\n#include <opaque_fragment>')};
 const veg=mat(RT&&!WN?0xc9d3cb:0xffffff,{vertexColors:true,side:THREE.DoubleSide,roughness:.9});
 const rockM=mat(biome?0xd8805a:WN?0xaeb6c0:0xb4b2aa,{flatShading:true,map:rockTex});
 const rockMT=rockM.clone();
 const pebM=mat(biome?0xa8734f:WN?0xa8b0ba:0x86817a,{flatShading:true}),stkM=mat(0x5a4128);
 const tuftM=mat(biome?0xb59a4a:0x5c8a24,{side:THREE.DoubleSide});
 const treeG=biome?cactusGeo():pineGeo(), rockG=rockGeo(), tuftG=tuftGeo();
 const ds=[];for(let d=-48;d<=48;){ds.push(d);const a=Math.abs(d);d+=a<6?.36:a<14?.9:a<24?2.2:5}
 chunks=[];const C=50,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
 for(let s0=-50;s0<LEN+200;s0+=C){
  const g=new THREE.Group(),P=[],U=[],Col=[],AL=[],I=[],n=2*C+1;
  for(let i=0;i<n;i++){const s=s0+i*.5,x0=cx(s);for(const d of ds){let y=ground(s,d,1);const a=wd(s,d);
    {const gl=1-smooth(HW+3,HW+10,a),gr=(noise(s*.85+4,d*1.05)-.5)*.07,rutB=Math.exp(-Math.pow((a-HW+.2)/.45,2))*.05*noise(s*.35,3);y+=gr*gl+rutB}
    P.push(x0+d,y,-s);U.push((x0+d)/2.5,s/2.5);
    const nz=noise(s*.3,d*.3),t=smooth(HW-.7,HW+.7,a+(nz-.5)*1.6),gn=noise(s*.07+9,d*.07);
    const rut=1-.18*Math.exp(-Math.pow((a-.8)*2.2,2))+(noise(s*.5,d*2)-.5)*.16;
    let dc=B.dirt;
    if(RT&&RT.surf==='gravel'){const sp=.8+.4*noise(s*5.3,d*5.3)+.15*(hash(Math.floor(s*6),Math.floor(d*6))-.5),mid=Math.exp(-Math.pow(d/.9,2));dc=[0,1,2].map(k=>lerp(B.dirt[k]*sp,[.34,.29,.23][k]*(.9+.2*noise(s*1.3,d*3)),mid*.8))}
    let c=[0,1,2].map(k=>lerp(dc[k]*rut,lerp(B.ground[k],B.alt[k],gn)*(.8+.4*nz)*(.82+.36*noise(s*1.9+3,d*1.9)),t));
    if(RT&&RT.ditch&&d>0){const dz=Math.exp(-Math.pow((a-HW-1.1)/.9,2))*smooth(35,70,s)*(1-smooth(LEN-45,LEN-10,s));c=c.map((v,k)=>lerp(v,[.17,.13,.08][k],dz*.9))}
    if(WN){const sd=snowD(s,a),cov=smooth(.015,.09+.02*WN,sd),sh=.94+.07*noise(s*.6,d*.6)+.05*(nz-.5),rr=rut*.9+.1;
     c=c.map((v,k)=>lerp(v,lerp([.5,.54,.6][k]*sh*rr,[.64,.68,.74][k]*sh,t),cov))}
    if(biome&&a>5){const band=.78+.34*hash(Math.floor(y*1.3+noise(s*.04,d)*2),2);c=c.map(v=>v*band)}
    if(s>LEN-.6&&s<LEN+.9&&a<HW){const k=(Math.floor(d*1.5)+Math.floor(s*1.5))&1;c=[k,k,k]}
    Col.push(...c);const tr=RT&&RT.surf==='gravel'?1:.6,of=RT&&RT.surf==='gravel'?.55:.85;AL.push(WN?.02:biome?lerp(.55,.5,t):lerp(tr,of,t))}}
  const w=ds.length;for(let i=0;i<n-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+w;I.push(a,a+1,b,a+1,b+1,b)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(Col,3));geo.setAttribute('aL',new THREE.Float32BufferAttribute(AL,1));geo.setIndex(I);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,ground_m);mesh.receiveShadow=true;g.add(mesh);
  const inst=(geom,material,list,shadow,tint)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geom,material,list.length);const cc=new THREE.Color();list.forEach((l,i)=>{E.set(l[5]||0,l[4],0);Q.setFromEuler(E);M.compose(V(l[0],l[1],l[2]),Q,V(l[3],l[3],l[3]));m.setMatrixAt(i,M);if(tint){const k=.78+.42*hash(l[0]*3.1,l[2]*1.7);cc.setRGB(k,k*(.94+.1*hash(l[2],l[0])),k*.9);m.setColorAt(i,cc)}});m.computeBoundingSphere();m.castShadow=shadow;m.receiveShadow=shadow&&!(material.alphaTest>0);g.add(m)};
  const here=T.obs.filter(o=>o.s>=s0&&o.s<s0+C);
  const xy=(o,dy)=>[cx(o.s)+o.d,ground(o.s,o.d,1)+dy,-o.s];
  if(RT){const FA=forestA||forestAssets(),tr=here.filter(o=>!o.rock),sp=tr.filter(o=>!o.beech).map(o=>[...xy(o,-.2),o.sc,o.rot]),be=tr.filter(o=>o.beech).map(o=>[...xy(o,-.2),o.sc,o.rot]);
   FA.beechM.color.setHex(RT.rabka?0xf0b060:0xe3ead8);inst(FA.spruceTrunk,FA.barkM,sp,true);inst(FA.spruceF,WN?FA.spruceW:FA.spruceM,sp,true,1);inst(FA.beechTrunk,FA.beechBarkM,be,true);inst(FA.beechF,WN?FA.beechW:FA.beechM,be,true,1)}
  else if(!biome){const FA=forestA||forestAssets(),tr=here.filter(o=>!o.rock),sp=tr.filter(o=>!o.beech).map(o=>[...xy(o,-.2),o.sc*.85,o.rot]),be=tr.filter(o=>o.beech).map(o=>[...xy(o,-.2),o.sc*.85,o.rot]);
   FA.beechM.color.setHex(0xe3ead8);inst(FA.spruceTrunk,FA.barkM,sp,true);inst(FA.spruceF,FA.spruceM,sp,true,1);inst(FA.beechTrunk,FA.beechBarkM,be,true);inst(FA.beechF,FA.beechM,be,true,1)}
  else{const VA=vegAssets(),tr=here.filter(o=>!o.rock),sg=tr.filter(o=>o.cact===1).map(o=>[...xy(o,-.05),o.sc*.8,o.rot]),op=tr.filter(o=>o.cact!==1).map(o=>[...xy(o,-.05),o.sc*.9,o.rot]);inst(VA.sag,VA.sagM,sg,false,1);inst(VA.opun,VA.opunM,op,false,1)}
  inst(rockG,rockM,here.filter(o=>o.rock&&!o.log).map(o=>[...xy(o,.12),o.r*1.15,o.s]),true);
  const rr=rng(seed+s0*13),stones=[],tufts=[];
  for(let i=0;i<(WN?0:biome?160:RT?450:1300);i++){const s=s0+rr()*C,d=(rr()<.5?-1:1)*(HW+.2+rr()*rr()*18)*dm(s);tufts.push([cx(s)+d,ground(s,d)-.03,-s,.7+rr()*1.1,rr()*6])}
  for(let i=0;i<90;i++){const s=s0+rr()*C,d=(rr()<.5?-1:1)*(HW-.5+rr()*rr()*14)*dm(s);stones.push([cx(s)+d,ground(s,d),-s,.07+rr()*rr()*(Math.abs(d)>HW+2?.23:.2),rr()*6,rr()])}
  if(RT){const FA=forestA||forestAssets(),pl=[];for(let i=0;i<(WN?0:190);i++){const s=s0+rr()*C;let d=(rr()<.5?-1:1)*(HW+.4+rr()*rr()*16)*dm(s);if(RT.ditch&&d>0&&d<(HW+2.6)*dm(s))d+=2.2*dm(s);pl.push([cx(s)+d,ground(s,d)-.02,-s,.55+rr()*.9,rr()*6])}inst(FA.plant,FA.plantM,pl,false,1)}
  {const VA=vegAssets(),near=(n0,f,lo,hi,x0)=>{const L=[],n=WN?0:n0;for(let i=0;i<n;i++){const s=s0+rr()*C;let d=(rr()<.5?-1:1)*(HW+x0+rr()*rr()*f)*dm(s);if(RT&&RT.ditch&&d>0&&d<(HW+2.6)*dm(s))d+=2.2*dm(s);L.push([cx(s)+d,ground(s,d)-.03,-s,lo+rr()*(hi-lo),rr()*6])}return L};
   if(biome){inst(VA.dry,VA.dryM,near(260,22,.7,1.5,.3),false,1);inst(VA.dry,VA.dryM,near(60,6,.5,1,.1),false,1)}
   else{inst(VA.grass,VA.grassM,near(RT?260:700,18,.7,1.5,.2),false,1);inst(VA.grass,VA.grassM,near(RT?90:200,3,.5,1,.05),false,1);inst(VA.flower,VA.flowerM,near(RT?55:90,9,.6,1.1,.3),false,1);inst(VA.shrub,VA.shrubM,near(RT?26:30,24,.8,1.6,1.8),false,1);inst(VA.fern,VA.fernM,near(RT?50:20,16,.7,1.3,.8),false,1)}}
  inst(rockG,rockMT,stones,false,1);
  {const peb=[],stk=[],gv=RT&&RT.surf==='gravel';for(let i=0;i<(WN?40:gv?340:210);i++){const s=s0+rr()*C,d=(rr()<.5?-1:1)*(rr()*rr()*(HW+(gv?3:5)))*dm(s);peb.push([cx(s)+d,ground(s,d)+.005,-s,.025+rr()*rr()*.07,rr()*6,rr()*3])}
   for(let i=0;i<(biome||WN?0:45);i++){const s=s0+rr()*C,d=(rr()<.5?-1:1)*(HW*.5+rr()*(HW+7))*dm(s);stk.push([cx(s)+d,ground(s,d)+.02,-s,.6+rr()*.9,rr()*6,0])}
   if(!detGeo)detGeo={peb:rockGeo(0),stk:new THREE.CylinderGeometry(.012,.02,1,5).rotateZ(Math.PI/2)};
   inst(detGeo.peb,pebM,peb,false,1);inst(detGeo.stk,stkM,stk,false,1)}
  scene.add(g);chunks.push({s0,g});
 }
 const cv=(w,h,f,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=maxAn;t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial(Object.assign({map:t},o||{}))};
 const lgM=texMat(logTex,0xb59a74),gPost=(s,d,h,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.1,h,8),lgM);m.position.set(cx(s)+d,ground(s,d)+h/2-.1,-s);m.castShadow=true;scene.add(m);return m};
 const mtName=RT?(RT.area==='rabka'?'KRZYWOŃ · RABKA TRAILS':'LAS CHEŁMIECKI'):(biome?'KANION · GÓRA NR '+seed:'LAS · GÓRA NR '+seed);
 const trName=RT?RT.bn.toUpperCase()+(RT.winter?' · ZIMA':''):'GÓRA NR '+seed;
 const gateSpan=(s,txt,sub)=>{const w=HW+.9,x0=cx(s),y=Math.max(ground(s,-w),ground(s,w))+3.1;
  gPost(s,-w,y-ground(s,-w)+.1,.14);gPost(s,w,y-ground(s,w)+.1,.14);
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,2*w+.6,8),lgM);bm.rotation.z=Math.PI/2;bm.position.set(x0,y,-s);scene.add(bm);
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(2*w-.4,.9),cv(512,150,(g,W,H)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,W,H);g.fillStyle='#c8201e';g.fillRect(0,H-34,W,34);g.fillStyle='#1c1c1c';g.textAlign='center';let f=74;do{g.font='bold '+f+'px sans-serif';f-=2}while(g.measureText(txt).width>W-24&&f>20);g.fillText(txt,W/2,84);g.fillStyle='#fff';f=26;do{g.font='bold '+f+'px sans-serif';f-=1}while(g.measureText(sub).width>W-20&&f>10);g.fillText(sub,W/2,H-9)}));
  bd.position.set(x0,y-.62,-s+.02);scene.add(bd)};
 gateSpan(10,trName,mtName+' · START');gateSpan(LEN-4,'META',trName+' · '+mtName);
 /* znaki ostrzegawcze A-18b: zwierzę może wbiec na trasę */
 const animSign=()=>cv(256,300,(g,W,H)=>{g.lineJoin='round';g.lineCap='round';g.fillStyle='#fff';g.fillRect(0,0,W,H);
  g.beginPath();g.moveTo(128,16);g.lineTo(242,212);g.lineTo(14,212);g.closePath();g.fillStyle='#f6a800';g.fill();g.lineWidth=14;g.strokeStyle='#111';g.stroke();
  g.fillStyle='#111';g.beginPath();g.moveTo(112,70);g.quadraticCurveTo(128,60,144,70);g.lineTo(138,150);g.quadraticCurveTo(128,158,118,150);g.closePath();g.fill();g.beginPath();g.arc(128,178,11,0,7);g.fill();
  g.fillStyle='#ffc20e';g.fillRect(14,230,W-28,58);g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(14,230,W-28,58);g.fillStyle='#111';g.textAlign='center';g.font='bold 26px sans-serif';g.fillText('UWAGA!',W/2,258);g.font='bold 20px sans-serif';g.fillText('Zwierzyna',W/2,282)});
 const rockSign=()=>cv(256,300,(g,W,H)=>{g.lineJoin='round';g.lineCap='round';g.fillStyle='#fff';g.fillRect(0,0,W,H);
  g.beginPath();g.moveTo(128,16);g.lineTo(242,212);g.lineTo(14,212);g.closePath();g.fillStyle='#f6a800';g.fill();g.lineWidth=14;g.strokeStyle='#111';g.stroke();
  g.fillStyle='#111';g.beginPath();g.moveTo(70,196);g.lineTo(96,150);g.lineTo(132,142);g.lineTo(158,190);g.lineTo(150,196);g.closePath();g.fill();g.beginPath();g.moveTo(128,70);g.lineTo(150,84);g.lineTo(140,108);g.lineTo(116,104);g.lineTo(112,82);g.closePath();g.fill();g.beginPath();g.arc(168,118,11,0,7);g.fill();g.beginPath();g.arc(98,110,8,0,7);g.fill();
  g.fillStyle='#ffc20e';g.fillRect(14,230,W-28,58);g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(14,230,W-28,58);g.fillStyle='#111';g.textAlign='center';g.font='bold 26px sans-serif';g.fillText('UWAGA!',W/2,258);g.font='bold 20px sans-serif';g.fillText('Spadające skały',W/2,282)});
 const fr0=rng(seed*7+5);T.fsigns=[];
 for(let s=130+fr0()*60;s<LEN-110;s+=140+fr0()*90){const type0=fr0()<.15?'bear':fr0()<.55?'deer':'hare',type=(biome===1&&!RT)?'rock':(WN&&type0==='bear')?'deer':type0,sd=fr0()<.5?-1:1,d=sd*(HW+1.3)*dm(s),y0=ground(s,d);
  gPost(s,d,2.4,.07);const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.29),type==='rock'?rockSign():animSign());sg.material.transparent=true;sg.material.alphaTest=.5;sg.material.side=THREE.DoubleSide;sg.position.set(cx(s)+d,y0+2.05,-s+.08);scene.add(sg);T.fsigns.push({s,type,used:false})}
 for(const j of T.jumps) for(const d of [-HW,HW]){const s=j.s-.4,f=new THREE.Mesh(new THREE.ConeGeometry(.22,1.1,6),mat(0xff5a1f,{emissive:0x552000}));f.position.set(cx(s)+d,ground(s,d)+.5,-s);scene.add(f)}

 for(const j of T.jumps)if(j.wood){const ss=[];for(let s=j.s-WR;s<j.s+.5;s+=.25)ss.push(s);ss.push(j.s+.5);
  const P=[],Co=[],I=[],wcol=(i)=>i%3===0?[.62,.54,.46]:i&1?[1,.92,.82]:[.84,.76,.66],UV=[];
  ss.forEach((s,i)=>{const w=(HW-.6)*dm(s),c=wcol(Math.floor(s*3));for(const dd of [-w,w]){P.push(cx(s)+dd,ground(s,dd),-s);Co.push(...c);UV.push((dd+w)/1.8,s/1.8)}});
  for(let i=0;i<ss.length-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gm.setAttribute('color',new THREE.Float32BufferAttribute(Co,3));gm.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));gm.setIndex(I);gm.computeVertexNormals();
  const wm=new THREE.MeshStandardMaterial({vertexColors:true,map:plankTex,roughness:.9,side:THREE.DoubleSide}),bm=new THREE.MeshStandardMaterial({color:0xb09a84,map:plankTex,roughness:.9,side:THREE.DoubleSide});
  const m=new THREE.Mesh(gm,wm);m.receiveShadow=true;m.castShadow=true;scene.add(m);
  for(const sg of [-1,1]){const bp=[],bi=[];ss.forEach((s,i)=>{const w=(HW-.6)*dm(s)*sg,x=cx(s)+w,y=ground(s,w);bp.push(x,y+.2,-s,x,y-.28,-s)});for(let i=0;i<ss.length-1;i++){const a=i*2;bi.push(a,a+2,a+1,a+1,a+2,a+3)}
   const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bg.setIndex(bi);bg.computeVertexNormals();const bmesh=new THREE.Mesh(bg,bm);bmesh.castShadow=true;scene.add(bmesh)}
  {const s=j.s+.5,w=(HW-.6)*dm(s),y0=ground(s,0),fg=new THREE.BoxGeometry(w*2,.28,.08),f=new THREE.Mesh(fg,bm);f.position.set(cx(s),y0-.14,-s);scene.add(f)}
  const pg=new THREE.BoxGeometry(.2,1,.2);
  for(let s=j.s-WR+.4;s<j.s+.4;s+=1.6)for(const sg of [-1,1]){const w=(HW-.9)*dm(s)*sg,yt=ground(s,w)-.28,yb=ground(s,w,1)-.15,hh=yt-yb;if(hh<.15)continue;const q=new THREE.Mesh(pg,bm);q.scale.y=hh;q.position.set(cx(s)+w,yb+hh/2,-s);q.castShadow=true;scene.add(q)}
  for(let s=j.s-WR+.4;s<j.s;s+=3.2){const w=(HW-.9)*dm(s),yt=ground(s,0)-.28,yb=ground(s,0,1);if(yt-yb<.5)continue;const q=new THREE.Mesh(new THREE.BoxGeometry(w*2,.12,.12),bm);q.position.set(cx(s),(yt+yb)/2+.1,-s);scene.add(q)}}
 {const s=LEN+22,w=(HW+1.6)*dm(s),y=ground(s,0),g=new THREE.Group(),red=mat(0xd8201a),wh=mat(0xf2f2ee);
  for(const sg of[-1,1]){const q=new THREE.Mesh(new THREE.BoxGeometry(.22,1.5,.22),mat(0x555a5e));q.position.set(sg*w,.75,0);g.add(q)}
  const n=8,L=2*w/n;for(let i=0;i<n;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(L,.16,.12),i&1?wh:red);b.position.set(-w+L*(i+.5),1.0,0);g.add(b)}
  g.position.set(cx(s),y,-s);g.rotation.y=-Math.atan(0);scene.add(g)}
 if(RT&&RT.ditch){const a0=75,a1=LEN-18,ss=[];for(let q=a0;q<=a1;q+=1)ss.push(q);const P=[],U=[],I=[];
  ss.forEach((q,i)=>{const dc=(HW+1.2)*dm(q),w=.28*dm(q),y=ground(q,dc,1)+.07;for(const k of[-1,1]){P.push(cx(q)+dc+k*w,y,-q);U.push(k<0?0:1,q/3)}});
  for(let i=0;i<ss.length-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  waterTex=canvasTex(128,(c,n)=>{c.fillStyle='#3d6272';c.fillRect(0,0,n,n);for(let i=0;i<60;i++){c.fillStyle='rgba(200,230,240,'+(.15+Math.random()*.3)+')';c.fillRect(Math.random()*n,Math.random()*n,2+Math.random()*3,8+Math.random()*26)}});
  waterTex.wrapS=waterTex.wrapT=THREE.RepeatWrapping;
  const wm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:waterTex,roughness:.15,metalness:.25,transparent:true,opacity:.85,side:THREE.DoubleSide}));wm.renderOrder=2;scene.add(wm)}
 if(RT){/* wiata + stosy kłód */
  if(RT.rabka){/* Rabka Trails: bramki, tablice, powalone pnie */
   const FA0=forestA||forestAssets(),pm=texMat(logTex,0xb59a74),bk=FA0.barkM.clone();bk.color.setHex(0x8f8578);const sc=(f,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)})};
   const post=(x,s,d,h,r=.11)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.1,h,8),pm);m.position.set(x,ground(s,d)+h/2-.1,-s);scene.add(m);return m};
   const gateSpan=(s,txt,sub)=>{const w=HW+.9,x0=cx(s),a=ground(s,-w)+3.1,b=ground(s,w)+3.1,y=Math.max(a,b);
    post(x0-w,s,-w,y-ground(s,-w)+.1,.14);post(x0+w,s,w,y-ground(s,w)+.1,.14);
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,2*w+.6,8),pm);bm.rotation.z=Math.PI/2;bm.position.set(x0,y,-s);scene.add(bm);
    const bd=new THREE.Mesh(new THREE.PlaneGeometry(2*w-.4,.9),sc((g,W,H)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,W,H);g.fillStyle='#c8201e';g.fillRect(0,H-34,W,34);g.fillStyle='#1c1c1c';g.font='bold 74px sans-serif';g.textAlign='center';g.fillText(txt,W/2,84);g.fillStyle='#fff';g.font='bold 26px sans-serif';g.fillText(sub,W/2,H-9)},512,150));
    bd.position.set(x0,y-.62,-s+.02);scene.add(bd)};
   const warn=sc((g,W,H)=>{g.fillStyle='#f2b807';g.fillRect(0,0,W,H);g.fillStyle='#111';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('Uwaga!',W/2,28);g.fillStyle='#d3201f';g.beginPath();g.arc(W/2,H*.62,W*.3,0,7);g.fill();g.fillStyle='#fff';g.fillRect(W*.28,H*.57,W*.44,H*.1)},128,160);
   const trailCol=RT.bn==='Mącicielka'?'#2a6fd6':RT.bn==='Zazdrośnica'?'#d3201f':'#2f9e44';
   for(let k=1;k<=3;k++){const s=Math.round(LEN*k/4),d=-(HW+1.1)*dm(s),x=cx(s)+d,h=1.5;post(x,s,d,h);
    const bd=new THREE.Mesh(new THREE.PlaneGeometry(.62,.8),sc((g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=trailCol;g.fillRect(0,0,W,22);g.fillStyle='#111';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('NR '+(['Mącicielka','Zazdrośnica','Włóczykij'].indexOf(RT.bn)+1)+': '+RT.bn.toUpperCase(),W/2,48);g.font='bold 120px sans-serif';g.fillText(k,W/2,170);g.font='bold 26px sans-serif';g.fillText('SEKCJA',W/2,205);g.fillStyle='#d3201f';g.fillRect(0,H-26,W,26)},200,260));
    bd.position.set(x,ground(s,d)+1.2,-s+.14);scene.add(bd)}
   for(const [k,sd] of [[.33,1],[.66,-1]]){const s=Math.round(LEN*k),d=sd*(HW+1.4)*dm(s),x=cx(s)+d,g0=ground(s,d);
    post(x,s,d,1.7,.1);post(x+sd*2.6,s,d+sd*2.6,1.7,.1);
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.7,8),pm);bm.rotation.z=Math.PI/2;bm.position.set(x+sd*1.3,g0+1.35,-s);scene.add(bm);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(.34,.42),warn);sg.position.set(x,g0+1.05,-s+.14);scene.add(sg)}
   const fr=rng(seed*5+3),tg=new THREE.CylinderGeometry(.24,.28,1,8);
   const addOb=o=>{T.obs.push(o);const k=Math.floor(o.s/10);(T.bucket.get(k)||T.bucket.set(k,[]).get(k)).push(o)};
   for(let s=25;s<LEN-15;s+=22+fr()*30){const sd=fr()<.5?-1:1;let d=sd*(HW+1.0+fr()*3.2)*dm(s);const len=3.5+fr()*4,rr=.9+fr()*.5,th=(fr()-.5)*1.1,adx=Math.abs(Math.cos(th));
    d=sd*Math.max(Math.abs(d),HW*.3+len/2*adx);/* kłoda nigdy nie zagradza całej trasy */
    const m=new THREE.Mesh(tg,bk);m.scale.set(rr,len,rr);m.rotation.z=Math.PI/2;m.rotation.y=th;m.position.set(cx(s)+d,ground(s,d)+.2*rr,-s);scene.add(m);
    /* kolizja: łańcuch okręgów wzdłuż osi kłody (oś w świecie: (-cos th, sin th) w (x,z)) */
    const rad=.28*rr,n=Math.max(2,Math.round(len/.55));
    for(let k=0;k<=n;k++){const t=(k/n-.5)*len,xw=cx(s)+d-Math.cos(th)*t,zw=-s+Math.sin(th)*t,si=-zw;addOb({s:si,d:xw-cx(si),r:rad*.8,sc:1,rock:1,log:1,h:rad*1.7+.1,rot:0})}}
  }
  const wood=texMat(plankTex,0xd6b890),dark=texMat(plankTex,0x6a5a4a),sx=cx(4)-(HW+5.5)*dm(4),sy=ground(4,-(HW+5.5)),g=new THREE.Group();
  for(const[x,z]of[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]]){const q=new THREE.Mesh(new THREE.BoxGeometry(.18,2.4,.18),wood);q.position.set(x,1.2,z);g.add(q)}
  for(const sg of[-1,1]){const rf=new THREE.Mesh(new THREE.BoxGeometry(2.4,.08,3.2),dark);rf.position.set(sg*1.15,3.05,0);rf.rotation.z=-sg*.62;g.add(rf)}
  const tb=new THREE.Mesh(new THREE.BoxGeometry(2.4,.08,.7),wood);tb.position.set(0,.8,0);g.add(tb);
  const bn=new THREE.Mesh(new THREE.BoxGeometry(2.4,.08,.35),wood);bn.position.set(0,.45,-.75);g.add(bn);
  g.position.set(sx,sy,-4);g.rotation.y=-Math.PI/2;if(!RT.rabka)scene.add(g);
  const lr=rng(seed*3+11),cyl=new THREE.CylinderGeometry(.16,.16,2.6,8),lm=(()=>{const q=(forestA||forestAssets()).barkM.clone();q.color.setHex(0xb9ab98);return q})();
  const piles=[];for(let s=60;s<LEN-40;s+=130+lr()*120)piles.push([s,lr()<.5?-1:1]);piles.push([MENU_S+6,-1],[MENU_S+20,-1],[MENU_S-16,-1]);
  for(const [s,sd] of piles){const d=sd*(HW+1.6)*dm(s),lg=new THREE.Group();for(let a=0;a<3;a++)for(let b=0;b<3-a;b++){const c=new THREE.Mesh(cyl,lm);c.rotation.x=Math.PI/2;c.position.set((b+a*.5)*.34,.2+a*.3,0);lg.add(c)}
   lg.position.set(cx(s)+d,ground(s,d),-s);lg.rotation.y=lr()*.5;scene.add(lg)}}
 bike=makeBike();typeof applyBikeParts!=='undefined'&&applyBikeParts(bike,SV.gear);scene.add(bike.root,bike.pivot);if(riderModel)bike.useModel(riderModel);if(frameGltf)bike.useFrame(frameGltf);typeof frameApply!=='undefined'&&frameApply(bike,SV.gear);bikeShine(bike.root);
 dust.init();trk.init();buildMini();
}


/* ---------- minimapa ---------- */
const mini=$('mini'),mg=mini.getContext('2d');let mm=null,mmT=0;
function miniScale(){const m=$('mini');if(!m)return;if(matchMedia('(pointer:coarse)').matches){m.style.transform='';m.style.transformOrigin='';return}const sc=Math.max(1,Math.min(2,(innerHeight-170)/((m.offsetHeight||380)+10),(innerWidth*.4)/Math.max(m.offsetWidth||300,1)));m.style.transformOrigin='bottom right';m.style.transform='scale('+sc.toFixed(2)+')'}
addEventListener('resize',miniScale);
function buildMini(){
 let a=1e9,b=-1e9;const pts=[];for(let s=0;s<=LEN;s+=4){const x=cx(s);pts.push([x,s]);a=Math.min(a,x);b=Math.max(b,x)}
 const H=380,pad=16,sc=Math.min(1.2,(H-2*pad)/LEN,(300-2*pad)/Math.max(b-a,60)),W=Math.round(clamp((b-a)*sc+2*pad+6,100,300));
 const dpr=Math.min(devicePixelRatio||1,2);mini.width=W*dpr;mini.height=H*dpr;mini.style.width=W+'px';mini.style.height=H+'px';miniScale();
 const mx=x=>pad+3+(x-a)*sc,my=s=>H-pad-s*sc,off=document.createElement('canvas');off.width=W*dpr;off.height=H*dpr;
 const o=off.getContext('2d');o.scale(dpr,dpr);o.lineJoin=o.lineCap='round';
 o.beginPath();pts.forEach(([x,s],i)=>i?o.lineTo(mx(x),my(s)):o.moveTo(mx(x),my(s)));
 o.strokeStyle='rgba(0,0,0,.6)';o.lineWidth=5;o.stroke();o.strokeStyle='#f1ead8';o.lineWidth=2.5;o.stroke();
 o.fillStyle='#7ddc4a';o.beginPath();o.arc(mx(cx(0)),my(0),4,0,7);o.fill();
 o.fillStyle='#fff';o.fillRect(mx(cx(LEN))-4,my(LEN)-4,8,8);o.fillStyle='#111';o.fillRect(mx(cx(LEN))-4,my(LEN)-4,4,4);o.fillRect(mx(cx(LEN)),my(LEN),4,4);
 mm={off,W,H,dpr,mx,my}}
function drawMini(){
 if(!mm||!P)return;const{off,W,H,dpr,mx,my}=mm;mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,mini.width,mini.height);mg.drawImage(off,0,0);mg.scale(dpr,dpr);
 const s=clamp(P.s,0,LEN),x=mx(cx(s)+P.d),y=my(s),h=P.psi;
 mg.save();mg.translate(x,y);mg.rotate(h);mg.fillStyle='#ff5a1f';mg.strokeStyle='#fff';mg.lineWidth=1.5;mg.beginPath();mg.moveTo(0,-7);mg.lineTo(5,5);mg.lineTo(0,2);mg.lineTo(-5,5);mg.closePath();mg.fill();mg.stroke();mg.restore();
 if(typeof MPmini!=='undefined')MPmini(q=>{const Q=q.Q,gx=mx(cx(clamp(Q.s,0,LEN))+Q.d),gy=my(clamp(Q.s,0,LEN));mg.fillStyle=q.col;mg.strokeStyle='#fff';mg.lineWidth=1.5;mg.beginPath();mg.arc(gx,gy,6,0,7);mg.fill();mg.stroke();mg.fillStyle='#111';mg.font='700 8px sans-serif';mg.textAlign='center';mg.textBaseline='middle';mg.fillText(q.ini,gx,gy+.5)})}

/* ---------- kask full-face ---------- */
function helmetTex(){return canvasTex(1024,(g,n)=>{
 const gr=g.createLinearGradient(0,0,0,n);gr.addColorStop(0,'#f5f6f8');gr.addColorStop(.6,'#e6e8ec');gr.addColorStop(.8,'#c3c8cf');gr.addColorStop(1,'#6f757e');g.fillStyle=gr;g.fillRect(0,0,n,n);
 const r=rng(42);
 const claw=(x0,dir)=>{for(let k=0;k<5;k++){const sx=x0-dir*n*.11+dir*k*n*.028,sy=n*(.16+k*.035),len=n*(.6-k*.06),w=n*(.05-k*.006),dx=dir*len*.42;
   const px=t=>sx+dx*t+Math.sin(t*7+k*2)*n*.008, py=t=>sy+len*t;
   g.fillStyle='#15171b';g.beginPath();g.moveTo(px(0),py(0));
   for(let t=0;t<=1.001;t+=.04)g.lineTo(px(t)+dir*w*(1-t*.9)*(.7+.3*Math.sin(t*15+k)),py(t));
   for(let t=1;t>=-.001;t-=.04)g.lineTo(px(t)-dir*w*(1-t)*.3,py(t));g.fill();
   for(let i=0;i<900;i++){const t=r();g.fillStyle=`rgba(21,23,27,${.2+.6*r()})`;g.fillRect(px(t)+(r()-.5)*w*4*(1.3-t),py(t)+(r()-.5)*n*.02,3,3)}}};
 for(const [x,d] of [[n*.5,1],[0,-1],[n,-1]])claw(x,d);
 const badge=(x,y,s=1)=>{g.fillStyle='#1fa3b0';g.beginPath();g.moveTo(x-26*s,y+18*s);g.lineTo(x-9*s,y-12*s);g.lineTo(x,y+3*s);g.lineTo(x+11*s,y-18*s);g.lineTo(x+26*s,y+18*s);g.closePath();g.fill()};
 badge(n*.63,n*.7);badge(n-n*.13,n*.7);badge(-n*.13+n,n*.7);
 g.fillStyle='#8e959f';g.fillRect(n*.25-n*.07,n*.2,n*.14,n*.08);badge(n*.25,n*.24,.8);
 const rr=(x,y,w,h,rad,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+rad,y);g.arcTo(x+w,y,x+w,y+h,rad);g.arcTo(x+w,y+h,x,y+h,rad);g.arcTo(x,y+h,x,y,rad);g.arcTo(x,y,x+w,y,rad);g.fill()};
 rr(n*.635,n*.51,n*.23,n*.25,n*.03,'#0d0e10');
 rr(n*.7,n*.82,n*.1,n*.1,n*.015,'#16181c');g.fillStyle='#5b616a';for(let i=0;i<5;i++)g.fillRect(n*.705,n*(.83+i*.018),n*.09,n*.006);
 badge(n*.75,n*.79,.6);
 for(const s of [-1,1])rr(n*(.75+s*.05)-n*.02,n*.4,n*.04,n*.05,n*.008,'#1a1c20');
 g.fillStyle='#24272c';g.fillRect(0,n-n*.035,n,n*.035);
})}
function makeHelmet(){
 const h=new THREE.Group(),R=.15,SC=[1,1.08,1.18];
 const deform=(geo,sc=SC)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.hypot(x,y,z)||1,ny=y/l,nz=z/l;
   const f=smooth(-.2,-.8,ny)*smooth(.2,-.8,nz);y-=.24*f*l;z-=.55*f*l;x*=1-.3*f*smooth(-.4,-.95,nz);const tp=smooth(.3,.9,ny);x*=1-.08*tp;
   const b=smooth(-.35,-.85,ny)*smooth(-.1,.6,nz);y+=.14*b*l;
   p.setXYZ(i,x*sc[0]*R,y*sc[1]*R,z*sc[2]*R)}geo.computeVertexNormals();return geo};
 const add=(geo,m,pos)=>{const o=new THREE.Mesh(geo,m);if(pos)o.position.set(...pos);o.castShadow=true;h.add(o);return o};
 const F=Math.PI*1.5;
 add(deform(new THREE.SphereGeometry(1,56,40,0,Math.PI*2,0,Math.PI*.8)),mat(0xffffff,{map:helmetTex(),roughness:.3,metalness:.05,side:THREE.DoubleSide}));
 const visor=(rad,col,lift)=>{const g=new THREE.SphereGeometry(rad,32,8,F-.85,1.7,Math.PI*.22,Math.PI*.17),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),th=Math.acos(clamp(y/rad,-1,1)),u=smooth(Math.PI*.22,Math.PI*.39,th),fr=smooth(.2,.95,-z/rad);
   const k=1+.6*u*fr;p.setXYZ(i,x*(1+.15*u*fr),y+(.1+lift)*u*fr*rad,z*k)}
  deform(g);add(g,mat(col,{roughness:.35,side:THREE.DoubleSide}))};
 visor(1.03,0xeceef1,0);visor(1.015,0x2a2d33,-.03);
 for(const s of [-1,1])add(new THREE.SphereGeometry(.011,10,8),mat(0x9aa1ab,{metalness:.7,roughness:.3}),[s*.105,.09,-.115]);
 return h;
}

/* ---------- rower i kolarz ---------- */
function tube(r,m,parent){const t=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,9),m);t.userData.r=r;t.castShadow=true;parent.add(t);return t}
const UP=V(0,1,0),_d=V(0,0,0);
function span(t,a,b){_d.subVectors(b,a);const l=_d.length()||.001;t.position.addVectors(a,b).multiplyScalar(.5);t.scale.set(t.userData.r,l,t.userData.r);t.quaternion.setFromUnitVectors(UP,_d.divideScalar(l))}
/* pula wektorów tymczasowych (bez alokacji w każdej klatce): wartość żyje do ok. 768 kolejnych wywołań */
const _R=[...Array(768)].map(()=>new THREE.Vector3());let _ri=0;
const tv=(x=0,y=0,z=0)=>_R[_ri=(_ri+1)%768].set(x,y,z),tc=v=>_R[_ri=(_ri+1)%768].copy(v);
function ik(a,b,l1,l2,bend){const d=_d.subVectors(b,a).length(),u=tc(_d).normalize(),x=clamp((l1*l1-l2*l2+d*d)/(2*d),0,l1),h=Math.sqrt(Math.max(0,l1*l1-x*x));const n=tc(bend).addScaledVector(u,-bend.dot(u)).normalize();return tc(a).addScaledVector(u,x).addScaledVector(n,h)}
/* ---------- rower downhillowy full suspension ---------- */
const FT=.3, TH=.5, HA=63*Math.PI/180;
function rotX(v,a){const c=Math.cos(a),s=Math.sin(a);return V(v.x,v.y*c-v.z*s,v.y*s+v.z*c)}
let wheelTex=new THREE.TextureLoader().load('assets/wheel.png?v='+VERSION);wheelTex.colorSpace=THREE.SRGBColorSpace;wheelTex.anisotropy=8;
function makeWheel(Rt,tr,Rr,tireM,rimM,metalM){
 const w=new THREE.Group();
 const t=new THREE.Mesh(new THREE.TorusGeometry(Rt,tr,12,40),tireM);t.rotation.y=Math.PI/2;t.castShadow=true;w.add(t);
 const kn=new THREE.InstancedMesh(new THREE.BoxGeometry(.03,.02,.03),tireM,108),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),p3=new THREE.Vector3(),sc=new THREE.Vector3(1,1,1);
 let n=0;for(const b of [0,.7,-.7])for(let i=0;i<36;i++){const th=(i+(b?.5:0))/36*Math.PI*2,r=Rt+(tr+.004)*Math.cos(b),x=(tr+.004)*Math.sin(b);
  p3.set(x,r*Math.sin(th),r*Math.cos(th));E.set(Math.PI/2-th,0,-b*.6);Q.setFromEuler(E);M.compose(p3,Q,sc);kn.setMatrixAt(n++,M)}
 kn.castShadow=true;kn.frustumCulled=false;w.add(kn);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(Rr,.012,8,40),rimM);rim.rotation.y=Math.PI/2;w.add(rim);
 const DR=Rr+.014,dg=new THREE.CircleGeometry(DR,56),du=dg.attributes.uv,dp=dg.attributes.position;
 for(let i=0;i<du.count;i++)du.setXY(i,.5+.485*dp.getX(i)/DR*.97/.97,.5+.485*dp.getY(i)/DR);
 const disc=new THREE.Mesh(dg,new THREE.MeshLambertMaterial({map:wheelTex,side:THREE.DoubleSide,transparent:true,alphaTest:.35,depthWrite:true}));disc.rotation.y=Math.PI/2;w.add(disc);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.105,12),metalM);hub.rotation.z=Math.PI/2;w.add(hub);
 return w;
}

/* odbicia otoczenia na rowerze: mała mapa nieba (gradient + słońce), liczona raz na paletę nieba */
const ENVC={};
function bikeEnv(){const key=B.sky[0]+B.sky[1]+(B.ground?B.ground.join():'');if(ENVC[key])return ENVC[key];
 const c=canvasTex(256,(g,n)=>{const gr=g.createLinearGradient(0,0,0,n);gr.addColorStop(0,B.sky[0]);gr.addColorStop(.45,B.sky[1]);gr.addColorStop(.5,'#c9d3c6');gr.addColorStop(.56,'#4d5b3f');gr.addColorStop(1,'#2a3320');g.fillStyle=gr;g.fillRect(0,0,n,n);
  const sg=g.createRadialGradient(n*.2,n*.2,2,n*.2,n*.2,n*.09);sg.addColorStop(0,'rgba(255,248,225,1)');sg.addColorStop(1,'rgba(255,248,225,0)');g.fillStyle=sg;g.fillRect(0,0,n,n)});
 const sc=new THREE.Scene();sc.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,14),new THREE.MeshBasicMaterial({map:c,side:THREE.BackSide})));
 const pm=new THREE.PMREMGenerator(renderer),rt=pm.fromScene(sc,.04);pm.dispose();c.dispose();return ENVC[key]=rt.texture}
function bikeShine(root){const env=bikeEnv();root.traverse(o=>{if(!o.isMesh||o.userData.noEnv)return;for(const m of [].concat(o.material)){if(!m.isMeshStandardMaterial||m.envMap)continue;const k=m.metalness>.5?1.1:m.roughness<.5?.7:.2;m.envMap=env;m.envMapIntensity=k;m.needsUpdate=true}})}
function makeBike(){
 const root=new THREE.Group(),body=new THREE.Group(),frame=new THREE.Group(),rider=new THREE.Group();root.add(body);body.add(frame,rider);
 const paint=mat(0xe23a1c,{roughness:.28,metalness:.35}),black=mat(0x141414),carbon=mat(0x1b1c1f,{roughness:.4,metalness:.25}),alloy=mat(0x3a3d43,{metalness:.8,roughness:.3}),metal=mat(0xb8bcc0,{metalness:.8,roughness:.3}),tireM=mat(0x101010,{roughness:.95}),stan=mat(0x2b2c30,{metalness:.85,roughness:.22}),springM=mat(0xff6a1f,{roughness:.3,metalness:.4}),jersey=mat(0xf2e94e),pants=mat(0x1c2430),skin=mat(0xc58c68);
 const DIR=V(0,-Math.sin(HA),-Math.cos(HA)),UPF=DIR.clone().negate(),PHI=Math.atan2(UPF.z,UPF.y);
 const C=V(0,.804,-.458),A0=C.clone().addScaledVector(DIR,.48);
 const PIV=V(0,.40,.22),R0=V(0,.35,.66),S0=V(0,.78,.10),S1=V(0,.52,.33),BB=V(0,.36,.08);
 const bar=(a,b,r,m,p=frame)=>span(tube(r,m,p),a,b);
 const cyl=(r,l,m,pos,parent=frame)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,14),m);o.rotation.z=Math.PI/2;o.position.copy(pos);o.castShadow=true;parent.add(o);return o};
 const box=(w,h,d,m,pos,rx=0,parent=frame)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.copy(pos);o.rotation.x=rx;o.castShadow=true;parent.add(o);return o};
 /* rama */
 const fr0=frame.children.length;
 const H0=V(0,.84,-.44),H1=H0.clone().addScaledVector(UPF,.19);
 bar(H0,H1,.05,paint);bar(V(0,.84,-.43),V(0,.38,.10),.065,paint);
 bar(H0.clone().addScaledVector(UPF,.1),V(0,.765,.23),.042,paint);bar(BB,V(0,.78,.24),.038,paint);
 bar(V(0,.70,-.28),V(0,.88,-.21),.036,paint);bar(V(0,.58,-.16),V(0,.82,-.02),.032,paint);bar(BB,PIV,.04,paint);
 cyl(.04,.13,alloy,BB);cyl(.03,.15,alloy,PIV);cyl(.03,.12,alloy,S0);
 bar(V(0,.78,.24),V(0,.84,.27),.016,metal);
 box(.11,.05,.28,black,V(0,.86,.27)).visible=false;
 const fr1=frame.children.length;
 /* widelec */
 const nf0=frame.children.length;
 box(.21,.045,.07,stan,C,PHI);
 for(const sx of [-1,1]){const a=V(sx*.09,C.y,C.z).addScaledVector(UPF,.02);bar(a,V(sx*.09,C.y,C.z).addScaledVector(DIR,.30),.017,stan)}
 const forkUp=frame.children.slice(nf0);
 const fork=new THREE.Group();fork.position.copy(A0);frame.add(fork);
 const rimMat=mat(0x1b1c1f,{roughness:.4,metalness:.25}),calM=mat(0x141414),pedM=mat(0x141414),sadM=mat(0x16171a,{roughness:.8}),gripM=mat(0x0d0d0e,{roughness:.9}),rotors=[],cals=[];
 const rotorM=mat(0x9a9da3,{metalness:.7,roughness:.35});rotorM.alphaMap=canvasTex(256,(g,n)=>{g.fillStyle='#000';g.fillRect(0,0,n,n);g.fillStyle='#fff';g.beginPath();g.arc(n/2,n/2,n*.5,0,7);g.arc(n/2,n/2,n*.36,0,7,true);g.fill();g.fillStyle='#000';for(let i=0;i<22;i++){const a=i/22*6.283,r=n*.43;g.beginPath();g.arc(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r,n*.022,0,7);g.fill()}g.fillStyle='#fff';for(let i=0;i<5;i++){const a=i/5*6.283;g.save();g.translate(n/2,n/2);g.rotate(a);g.fillRect(n*.1,-n*.025,n*.3,n*.05);g.restore()}});rotorM.alphaTest=.5;rotorM.side=THREE.DoubleSide;
 const fw=makeWheel(.343,.032,.314,tireM,rimMat,metal);fork.add(fw);
 rotors.push(cyl(.1,.004,rotorM,V(-.065,0,0),fw));rotors[0].geometry=new THREE.CylinderGeometry(.1,.1,.004,28);
 const nk0=fork.children.length;
 for(const sx of [-1,1])bar(V(sx*.095,0,0),V(sx*.095,0,0).addScaledVector(UPF,.25),.025,alloy,fork);
 box(.2,.03,.05,alloy,UPF.clone().multiplyScalar(.2),PHI,fork);cyl(.012,.25,metal,V(0,0,0),fork);cals.push(box(.035,.07,.05,calM,V(-.12,.05,.085),0,fork));const forkLo=fork.children.slice(nk0).filter(o=>!cals.includes(o));
 /* kierownica */
 bar(H1,V(0,1.03,-.34),.03,black);bar(V(-.34,1.03,-.34),V(.34,1.03,-.34),.02,black);
 for(const sx of [-1,1]){bar(V(sx*.26,1.03,-.34),V(sx*.37,1.03,-.34),.024,black);bar(V(sx*.30,1.04,-.36),V(sx*.27,1.035,-.46),.008,metal)}
 /* wahacz */
 const swing=new THREE.Group();swing.position.copy(PIV);frame.add(swing);
 const R=R0.clone().sub(PIV),S1l=S1.clone().sub(PIV);
 const rw=makeWheel(.318,.032,.289,tireM,rimMat,metal);rw.position.copy(R);swing.add(rw);
 rotors.push(cyl(.1,.004,rotorM,V(-.065,0,0),rw));rotors[1].geometry=new THREE.CylinderGeometry(.1,.1,.004,28);
 cyl(.055,.05,metal,V(.075,0,0),rw);
 for(const sx of [-1,1]){
  bar(V(sx*.055,0,0),V(sx*.075,R.y,R.z),.02,carbon,swing);
  bar(V(sx*.095,R.y,R.z),V(sx*.05,S1l.y,S1l.z),.017,paint,swing);
  bar(V(sx*.045,0,0),V(sx*.05,S1l.y,S1l.z),.02,alloy,swing)}
 cyl(.03,.15,alloy,V(0,0,0),swing);cyl(.018,.13,alloy,S1l,swing);
 box(.03,.12,.05,alloy,V(.09,R.y-.08,R.z+.03),0,swing);cals.push(box(.04,.06,.045,calM,V(-.11,-.03,.36),0,swing));
 /* amortyzator */
 const shBody=tube(.03,alloy,frame),shShaft=tube(.012,metal,frame),shRes=tube(.02,paint,frame);
 const shock=[shBody,shShaft,shRes];
 const rings=[...Array(9)].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.036,.008,6,16),springM);frame.add(m);return m});
 /* napęd */
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.012,6,20),metal);ring.rotation.y=Math.PI/2;ring.position.set(.05,.36,.08);frame.add(ring);
 const cranks=[0,1].map(()=>tube(.02,alloy,frame)),pedals=[0,1].map(()=>box(.1,.02,.1,pedM,V(0,0,0)));
 const chT=tube(.007,black,frame),chB=tube(.007,black,frame);
 /* detale: siodło, mostek, manetki, dźwignie, wspornik wspornika, łańcuchowa prowadnica */
 let sadMesh,noseMesh;const rails=[];{const rub=mat(0x0d0d0e,{roughness:.9}),sad=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),sadM);sadMesh=sad;sad.scale.set(.068,.03,.16);sad.position.set(0,.885,.30);sad.rotation.x=-.06;sad.castShadow=true;frame.add(sad);
  const nose=new THREE.Mesh(new THREE.CylinderGeometry(.018,.05,.17,10),sadM);nose.rotation.x=Math.PI/2-.04;nose.position.set(0,.88,.14);nose.scale.set(1,1,.55);nose.castShadow=true;frame.add(nose);noseMesh=nose;
  for(const sx of [-1,1]){const t=tube(.007,metal,frame);span(t,V(sx*.035,.86,.40),V(sx*.02,.86,.17));rails.push(t)}
  box(.1,.045,.07,alloy,V(0,1.03,-.34),0);
  for(const sx of [-1,1]){cyl(.027,.012,alloy,V(sx*.255,1.03,-.34));const g=cyl(.03,.1,gripM,V(sx*.32,1.03,-.34));
   bar(V(sx*.29,1.045,-.37),V(sx*.275,1.04,-.50),.008,alloy);box(.012,.018,.05,alloy,V(sx*.27,1.036,-.41),0)}
  const bash=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.008,20),alloy);bash.rotation.z=Math.PI/2;bash.position.set(.07,.36,.08);frame.add(bash)}
 function suspend(fc,rc){
  fc=clamp(fc,-.05,1.05);rc=clamp(rc,-.05,1.05);
  fork.position.copy(A0).addScaledVector(UPF,fc*FT);
  const a=-rc*TH;swing.rotation.x=a;
  const s1=rotX(S1l,a).add(PIV),u=s1.clone().sub(S0),L=u.length();u.divideScalar(L);
  const e1=S0.clone().addScaledVector(u,.12);span(shBody,S0,e1);span(shShaft,e1,s1);
  const rs=V(.045,0,0).add(S0).addScaledVector(u,.04);span(shRes,rs,V(.045,0,0).add(S0).addScaledVector(u,.17));
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),u);
  rings.forEach((m,i)=>{m.position.copy(S0).addScaledVector(u,.12+(L-.15)*(i+.5)/9);m.quaternion.copy(q)});
  const Rw=rotX(R,a).add(PIV);
  span(chT,V(.05,.455,.08),V(.05,Rw.y+.05,Rw.z));span(chB,V(.05,.265,.08),V(.05,Rw.y-.115,Rw.z+.02));
 }
let frameObj=null;
 function useFrame(gl,cfg){
  cfg=cfg||{MB:[.171,-.242],MH:[-.183,.171],flip:0,hideSwing:0};
  if(frameObj){frame.remove(frameObj);frameObj=null}
  const s=gl.scene.clone(),MB=cfg.MB,MH=cfg.MH;/* [z,y] w modelu: suport i główka (po obrocie flip) */
  const GB=[.08,.36],GH=[-.40,.925];
  const mv=[MH[1]-MB[1],MH[0]-MB[0]],gv=[GH[1]-GB[1],GH[0]-GB[0]];
  let sc=Math.hypot(...gv)/Math.hypot(...mv),th=Math.atan2(gv[1],gv[0])-Math.atan2(mv[1],mv[0])+(cfg.dth||0),sy=sc,sz=sc;
  if(cfg.rax){/* dopasowanie do główki i tylnej osi naraz: obrót i osobne skale wzdłuż i w górę (najmniejsze kwadraty) */
   const GA=[.66,.35],hv=[MH[0]-MB[0],MH[1]-MB[1]],av=[cfg.rax[0]-MB[0],cfg.rax[1]-MB[1]],hg=[GH[0]-GB[0],GH[1]-GB[1]],ag=[GA[0]-GB[0],GA[1]-GB[1]];let best=1e9;
   for(let t=th-.6;t<=th+.6;t+=.002){const c=Math.cos(t),s=Math.sin(t);let A=0,B=0,Cc=0,D=0,E=0;/* gy=c*sy*dy-s*sz*dz, gz=s*sy*dy+c*sz*dz */
    for(const [v,gq] of [[hv,hg],[av,ag]]){const a1=c*v[1],b1=-s*v[0],a2=s*v[1],b2=c*v[0];A+=a1*a1+a2*a2;B+=a1*b1+a2*b2;Cc+=b1*b1+b2*b2;D+=a1*gq[1]+a2*gq[0];E+=b1*gq[1]+b2*gq[0]}
    const det=A*Cc-B*B;if(Math.abs(det)<1e-9)continue;const Y=(D*Cc-B*E)/det,Z=(A*E-B*D)/det;if(Y<.5||Z<.5)continue;
    let r=0;for(const [v,gq] of [[hv,hg],[av,ag]]){const ey=c*Y*v[1]-s*Z*v[0]-gq[1],ez=s*Y*v[1]+c*Z*v[0]-gq[0];r+=ey*ey+ez*ez}
    if(r<best){best=r;th=t;sy=Y;sz=Z}}}
  const g=new THREE.Group(),w=new THREE.Group();w.add(s);if(cfg.flip)w.rotation.y=Math.PI;g.add(w);g.scale.set((sy+sz)*.25,sy,sz);g.rotation.x=th;
  const c=Math.cos(th),sn=Math.sin(th),by=MB[1]*sy,bz=MB[0]*sz;
  g.position.set(0,GB[1]-(by*c-bz*sn),GB[0]-(by*sn+bz*c));
  s.traverse(o=>{if(o.isMesh){o.castShadow=true;const m=o.material;m.metalness=.1;m.roughness=.45;if(m.map)m.map.colorSpace=THREE.SRGBColorSpace}});
  frame.add(g);frameObj=g;
  for(let i=fr0;i<fr1-2;i++)frame.children[i].visible=false;
  shock.forEach(m=>m.visible=false);rings.forEach(m=>m.visible=false);
  swing.children.forEach(ch=>{if(ch!==rw)ch.visible=!cfg.hideSwing});
 }
 const limbs={};for(const k of ['tl','tr','sl','sr','ul','ur','fl','fr'])limbs[k]=tube({t:.085,s:.062,u:.062,f:.048}[k[0]],k[0]==='t'||k[0]==='s'?pants:k[0]==='u'?jersey:skin,rider);
 const torso=tube(.155,jersey,rider),hips=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),pants),chest=new THREE.Mesh(new THREE.SphereGeometry(.18,14,12),jersey),hd=new THREE.Group();
 const helmet=makeHelmet();hd.add(helmet);
 const shoes=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.07,.22),black);rider.add(m);return m});
 rider.add(hips,chest,hd);[hips,chest].forEach(m=>m.castShadow=true);
 /* widok z kierownicy (camMode 2): bez korpusu i głowy, tylko ręce w rękawach, przedramiona i rękawice */
 const gloveM=mat(0x1c1e22,{roughness:.8}),glv=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.052,14,10),gloveM);m.scale.set(1.05,.85,1.5);m.visible=false;rider.add(m);return m});
 let fpOn=false;
 function setFP(on){if(on===fpOn)return;fpOn=on;if(model)model.G.visible=!on;
  if(model)for(const k of ['fl','fr']){limbs[k].visible=on}else for(const o of [torso,hips,chest,hd,...shoes,limbs.tl,limbs.tr,limbs.sl,limbs.sr])o.visible=!on;
  const sk=limbs.fl.material;if(!setFP.sk)setFP.sk=sk;for(const k of ['fl','fr'])limbs[k].material=on?gloveM:setFP.sk;glv.forEach(m=>m.visible=on)}
 const Z5=[0,0,0,0,0],I4=new THREE.Matrix4(),V0=V(0,0,0);
 let model=null;
 function pose(crouch,trick,crank,shift=0,rise=0,fx=null){
  const tk=fx?fx.tk:Z5,F=fx?fx.F:I4,RO=fx?fx.RO:V0,su=tk[1],cc=tk[2],tb=tk[4]-tk[3],kk=fx&&fx.kick||0;
  const hip=tv(0,1.08-crouch*.2+rise,.27+crouch*.04+shift), sh=tv(tb*.12,1.53-crouch*.3+trick*.12+rise*.6-.4*su,.03-crouch*.04+trick*.12+shift*.6-.45*su);
  const feet=[],hands=[];
  span(torso,hip,sh);hips.position.copy(hip);chest.position.copy(sh);hd.position.set(0,sh.y+.24,sh.z-.1);
  [-1,1].forEach((x,i)=>{const k=i?'r':'l',a=crank+i*Math.PI;
   const ped=tv(x*.13,.36+Math.sin(a)*.17,.08+Math.cos(a)*.17);span(cranks[i],tv(x*.07,.36,.08),ped);pedals[i].position.copy(ped);
   const foot=tc(ped).add(tv(0,.045,0)).applyMatrix4(F).sub(RO);
   if(su)foot.lerp(tv(x*.13,hip.y+.03,hip.z+.8),su);
   if(cc&&i===0)foot.lerp(tv(.2,.92,-.1),cc);
   if(kk&&Math.sign(kk)===x)foot.lerp(tv(x*1.0,hip.y-.1,hip.z+.05),Math.min(1,Math.abs(kk)));
   shoes[i].position.copy(foot);feet.push(tc(foot));
   const h=tv(x*.11,hip.y,hip.z),knee=ik(h,foot,.46,.46,tv(x*.15,0,-1));span(limbs['t'+k],h,knee);span(limbs['s'+k],knee,foot);
   const s=tv(x*.19,sh.y,sh.z),hand=tv(x*.3,1.03,-.34).applyMatrix4(F).sub(RO).lerp(tv(x*.85,sh.y+.25,sh.z+.05),trick),el=ik(s,hand,.31,.31,tv(x,-.3,.3));
   span(limbs['u'+k],s,el);span(limbs['f'+k],el,hand);glv[i].position.copy(hand);hands.push(tc(hand))});
  if(model)model.drive(rider,{hip:tv(0,hip.y,hip.z),sh,feet,hands})}
 function useModel(rg){model=rg;rider.add(rg.G);[torso,hips,chest,hd,...shoes,...Object.values(limbs)].forEach(o=>o.visible=false);if(fpOn){fpOn=false;setFP(true)}}
 frame.position.y=rider.position.y=-.5;pose(0,0,0);suspend(.25,.25);const pivot=new THREE.Group();
 const parts={stan,spring:springM,rim:rimMat,wheelG:[fw,rw],tire:tireM,sad:sadM,sadMesh,nose:{material:sadM},noseMesh,rails,forkUp,forkLo,fork,fG:{C,DIR,UPF,A0},grip:gripM,rotors,cal:cals,pedals};
 return{root,body,frame,rider,wheels:[fw,rw],wr:[.375,.35],pose,pivot,suspend,useModel,useFrame,parts,setFP};
}

/* ---------- model rowerzysty (GLB ze szkieletem) sterowany kośćmi ---------- */
const _qa=new THREE.Quaternion(),_qb=new THREE.Quaternion(),_wa=V(0,0,0),_wb=V(0,0,0);
function aimB(bone,child,dir){
 bone.getWorldPosition(_wa);child.getWorldPosition(_wb);_wb.sub(_wa).normalize();
 _qa.setFromUnitVectors(_wb,dir);bone.getWorldQuaternion(_qb).premultiply(_qa);
 bone.parent.getWorldQuaternion(_qa).invert();bone.quaternion.copy(_qb.premultiply(_qa));bone.updateMatrixWorld(true);
}
const _cq=new THREE.Quaternion(),_cp=new THREE.Quaternion();
function rotW(bone,axis,ang){bone.getWorldQuaternion(_cq);bone.parent.getWorldQuaternion(_cp).invert();
 _cq.premultiply(new THREE.Quaternion().setFromAxisAngle(axis,ang));bone.quaternion.copy(_cq.premultiply(_cp));bone.updateMatrixWorld(true)}
function riderRig(gltf,gear,dh){
 const G=new THREE.Group(),S=2.0,sc=gltf.scene;G.scale.setScalar(S);G.rotation.y=Math.PI/2;G.add(sc);
 const by=n=>sc.getObjectByName(n),L=(a,b)=>`tripo0_${a}_Limb_${b}`;
 const N={pel:by('tripo1_Left_Limb_0'),ch:by('tripo1_Left_Limb_2'),hd:by('tripoHead_0'),hd2:by('tripoHead_1'),
  sh:[by('tripo1_Left_Limb_4'),by('bone_26')],el:[by('tripo1_Left_Limb_5'),by('bone_27')],wr:[by('tripo1_Left_Limb_6'),by('bone_28')],
  hp:[by(L('Left',0)),by(L('Right',0))],kn:[by(L('Left',1)),by(L('Right',1))],an:[by(L('Left',2)),by(L('Right',2))],to:[by(L('Left',3)),by(L('Right',3))],fg:[by('tripo1_Left_Limb_7'),by('bone_29')]};
 /* palce: [kciuk, 4 palce] x 3 kości, lewa i prawa ręka */
 const FB=[[['tripo1_Left_Limb_7',11,12],[13,14,15],[16,17,18],[19,20,21],[22,23,24]],[[29,30,31],[32,33,34],[35,36,37],[38,39,40],[41,42,43]]].map(h=>h.map(c=>c.map(n=>by(typeof n==='number'?'bone_'+n:n))));
 const bones=[N.pel,N.ch,N.hd,N.hd2,by('tripo1_Left_Limb_1'),...N.wr,...N.sh,...N.el,...N.hp,...N.kn,...N.an];
 for(let k=9;k<=44;k++){const fb=by('bone_'+k);if(fb)bones.push(fb)}bones.push(by('tripo1_Left_Limb_7'));
 const bind=bones.map(b=>[b,b.quaternion.clone()]);
 sc.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;const m=o.material;m.metalness=0;m.roughness=.75;if(m.map){m.map.colorSpace=THREE.LinearSRGBColorSpace;m.map.anisotropy=4;m.map.needsUpdate=true}}});
 G.updateMatrixWorld(true);
 const dist=(a,b)=>a.getWorldPosition(_wa).distanceTo(b.getWorldPosition(_wb));
 const len={arm:[dist(N.sh[1],N.el[1]),dist(N.el[1],N.wr[1])],leg:[dist(N.hp[1],N.kn[1]),dist(N.kn[1],N.an[1])]};
 const P=V(0,0,0),Q=V(0,0,0),W=V(0,0,0);
 function curl(i,ax){FB[i].forEach((ch,k)=>{const cu=k?[-.55,-1,-.9]:[-.3,-.5,-.4];ch.forEach((bn,j)=>bn&&rotW(bn,ax,cu[j]))})}
 function drive(rider,T){
  rider.updateWorldMatrix(true,false);
  for(const [b,q] of bind)b.quaternion.copy(q);
  G.position.set(0,0,0);G.updateMatrixWorld(true);
  N.hp[0].getWorldPosition(P);N.hp[1].getWorldPosition(Q);P.add(Q).multiplyScalar(.5);rider.worldToLocal(P);
  G.position.copy(T.hip).sub(P);G.updateMatrixWorld(true);
  const toW=v=>rider.localToWorld(tc(v)),dirW=v=>tc(v).transformDirection(rider.matrixWorld);
  /* tułów i głowa */
  const shW=toW(T.sh);N.pel.getWorldPosition(P);const td=tc(shW).sub(P).normalize();
  aimB(N.pel,N.ch,td);N.ch.getWorldPosition(P);aimB(N.ch,N.hd,tc(shW).sub(P).normalize());
  const tl=tc(T.sh).sub(T.hip).normalize(),hdir=dirW(tl.multiplyScalar(.4).add(tv(0,1,-.35).multiplyScalar(.6)).normalize());
  aimB(N.hd,N.hd2,hdir);
  /* ręce i nogi: dwukostkowe IK z biegunem */
  const limb=(root,mid,end,target,pole,l1,l2,after)=>{
   root.getWorldPosition(P);const rl=rider.worldToLocal(tc(P)),tl2=rider.worldToLocal(tc(target));
   const kl=ik(rl,tl2,l1,l2,pole),kw=toW(kl);
   aimB(root,mid,tc(kw).sub(P).normalize());
   mid.getWorldPosition(P);aimB(mid,end,tc(target).sub(P).normalize());if(after)after()};
  for(let i=0;i<2;i++){const x=i?1:-1;
   limb(N.sh[i],N.el[i],N.wr[i],toW(tc(T.hands[i]).add(tv(0,.05,.13))),tv(x,-.3,.3),len.arm[0],len.arm[1],
    ()=>{aimB(N.wr[i],N.fg[i],dirW(tv(x*-.1,-.2,-.98).normalize()));curl(i,dirW(tv(1,0,0)))});
   limb(N.hp[i],N.kn[i],N.an[i],toW(tc(T.feet[i]).add(tv(0,.065,.05))),tv(x*.15,0,-1),len.leg[0],len.leg[1],
    ()=>aimB(N.an[i],N.to[i],dirW(tv(0,-.3,-1).normalize())))}
 }
 const U=outfitUniforms(),HG=riderHead(sc,N);patchOutfit(sc,U);
 const PS={m:[]},SS={m:[]};
 function setGear(g){g=gearClean(g);applyOutfit(U,g,dh);setHelmet(HG,g);try{for(const [b,q] of bind)b.quaternion.copy(q);protectorsApply(sc,N,g,PS);shoesApply(sc,N,g,SS,()=>{if(HG.userData.G===g||1)setGear(g)})}catch(e){console.warn('ochraniacze',e)}}setGear(gear);
 return{G,drive,setGear};
}

/* ---------- kurz i dźwięk ---------- */

/* ślady opon i kamyczki */
const trk={M:2600,init(){this.k=0;this.last=null;this.brk=true;const M=this.M;this.pos=new Float32Array(M*6);const idx=[];for(let i=0;i<M;i++){const a=i*2,b=((i+1)%M)*2;idx.push(a,a+1,b,a+1,b+1,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3).setUsage(THREE.DynamicDrawUsage));g.setIndex(idx);
  this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:RT&&RT.winter?0x6d7a8a:RT?0x3a2c1c:biome?0x6b3f22:0x3a2a18,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));this.m.frustumCulled=false;this.m.renderOrder=1;scene.add(this.m);
  const N=70;this.sp=new Float32Array(N*3).fill(-9999);this.sv=[...Array(N)].map(()=>[0,0,0,0]);this.si=0;
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(this.sp,3));this.sm=new THREE.Points(sg,new THREE.PointsMaterial({color:RT&&RT.winter?0xc8d0da:RT&&RT.surf==='gravel'?0x8f8b84:0x6b5a46,size:RT&&RT.winter?.2:.14,sizeAttenuation:true}));this.sm.frustumCulled=false;scene.add(this.sm)},
 reset(){this.pos.fill(0);this.m.geometry.attributes.position.needsUpdate=true;this.brk=true;this.last=null;this.sp.fill(-9999);this.sv.forEach(v=>v[3]=0)},
 put(i,x,y,z,nx,nz,w){const o=(i%this.M)*6;this.pos[o]=x-nx*w;this.pos[o+1]=y;this.pos[o+2]=z-nz*w;this.pos[o+3]=x+nx*w;this.pos[o+4]=y;this.pos[o+5]=z+nz*w},
 step(dt,inp){if(!this.m)return;if(waterTex)waterTex.offset.y-=dt*.9;
  const wx=cx(P.s)+P.d-.62*Math.sin(P.psi+P.sy),wz=-P.s+.62*Math.cos(P.psi+P.sy),rs=-wz,rd=wx-cx(rs),x=wx,z=wz,gr=!P.air&&P.crashT<=0&&mode!=='menu';
  if(gr&&P.v>1.5){const y=ground(rs,rd)+.035;
   if(!this.last||this.brk||Math.hypot(x-this.last[0],z-this.last[2])>.3){
    let dx=0,dz=-1;if(this.last&&!this.brk){dx=x-this.last[0];dz=z-this.last[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
    const w=.07+(P.skid>.2?.04:0)+(inp.b?.03:0)+P.sl*.06,nx=-dz,nz=dx;
    if(this.brk&&this.last){this.put(this.k++,this.last[0],this.last[1],this.last[2],0,0,0);this.put(this.k++,x,y,z,0,0,0);this.brk=false}
    this.put(this.k,x,y,z,nx,nz,w);this.put(this.k+1,x,y,z,nx,nz,w);this.last=[x,y,z];this.k++;this.m.geometry.attributes.position.needsUpdate=true}
  }else if(this.last&&!this.brk){this.brk=true}
  if(gr&&P.v>7&&Math.random()<dt*(2+P.v*.25+P.skid*14+(inp.b?8:0)+P.sl*34)){const i=this.si=(this.si+1)%70,L=.8+Math.random()*P.v*.12;const nowT=performance.now();if(au&&nowT>(this.snT||0)&&Math.random()<.35){this.snT=nowT+1500+Math.random()*2500;if(au.peb&&au.peb.length){const bs=au.c.createBufferSource(),g=au.c.createGain();bs.buffer=au.peb[Math.random()*au.peb.length|0];bs.playbackRate.value=.9+Math.random()*.4;g.gain.value=.1+.1*Math.random();bs.connect(g).connect(au.out);bs.start()}else mNoise(au.c.currentTime,'bandpass',3500+Math.random()*2500,.04,.07,3)}this.sp.set([x+(Math.random()-.5)*.2,ground(rs,rd)+.12,z],i*3);this.sv[i]=[(Math.random()-.5)*2.2,1.3+Math.random()*2.2,-P.v*.3*Math.cos(P.psi)+L*.9+Math.random()*2,2.5]}
  for(let i=0;i<70;i++){const v=this.sv[i];if(v[3]<=0){this.sp[i*3+1]=-9999;continue}v[3]-=dt;v[1]-=9.8*dt;let px=this.sp[i*3]+v[0]*dt,py=this.sp[i*3+1]+v[1]*dt,pz=this.sp[i*3+2]+v[2]*dt;const ss=-pz,g=ground(ss,px-cx(ss),1);if(py<g+.02){v[1]*=-.3;v[0]*=.5;v[2]*=.5;py=g+.02;if(Math.abs(v[1])<.5)v[3]=Math.min(v[3],.5)}this.sp[i*3]=px;this.sp[i*3+1]=py;this.sp[i*3+2]=pz}
  this.sm.geometry.attributes.position.needsUpdate=true}};
const dust={N:220,init(){this.p=new Float32Array(this.N*3).fill(-9999);this.v=[...Array(this.N)].map(()=>[0,0,0,0]);this.i=0;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));
  this.m=new THREE.Points(g,new THREE.PointsMaterial({map:puff,color:RT&&RT.winter?0xc8d0da:biome?0xd99460:0xb59a70,size:RT&&RT.winter?1.0:.8,transparent:true,opacity:RT&&RT.winter?.7:.5,depthWrite:false}));this.m.frustumCulled=false;scene.add(this.m)},
 emit(x,y,z,n,k=1){while(n-->0){const i=this.i=(this.i+1)%this.N;this.p.set([x+(Math.random()-.5)*.4,y+.1,z+Math.random()*.4],i*3);this.v[i]=[(Math.random()-.5)*2*k,Math.random()*1.6*k,(Math.random()-.2)*2*k,.7]}},
 step(dt){for(let i=0;i<this.N;i++){const v=this.v[i];if(v[3]<=0){this.p[i*3+1]=-9999;continue}v[3]-=dt;this.p[i*3]+=v[0]*dt;this.p[i*3+1]+=v[1]*dt;this.p[i*3+2]+=v[2]*dt;v[1]*=1-dt*2}this.m.geometry.attributes.position.needsUpdate=true}};
/* padający śnieg: płatki w pudełku 40x18x40 wokół kamery, wiatr i prędkość opadania zależą od poziomu opadu (1 lekki, 2 średni, 3 zawieje) */
const SNF={m:null,init(w){this.w=w;this.m=null;this.t=0;if(!w)return;const N=this.N=Math.round([0,250,550,900][w]*(SV.q==='low'?.5:1)*(matchMedia('(pointer:coarse)').matches?.6:1)),c=camera.position;
  this.p=new Float32Array(N*3);this.v=new Float32Array(N*2);for(let i=0;i<N;i++){this.p.set([c.x+(Math.random()-.5)*40,c.y-6+Math.random()*18,c.z+(Math.random()-.5)*40],i*3);this.v[i*2]=.65+Math.random()*.7;this.v[i*2+1]=Math.random()*6.3}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3).setUsage(THREE.DynamicDrawUsage));
  this.m=new THREE.Points(g,new THREE.PointsMaterial({map:puff,color:0xdfe6ee,size:[0,.1,.12,.15][w],transparent:true,opacity:.75,depthWrite:false}));this.m.frustumCulled=false;this.m.renderOrder=5;scene.add(this.m)},
 step(dt){if(!this.m)return;this.t+=dt;const c=camera.position,w=this.w,fall=[0,1.1,1.8,2.9][w],wind=[0,.3,1.1,3.2][w],N=this.N,p=this.p,v=this.v,t=this.t,gy=c.y-6;
  for(let i=0;i<N;i++){const k=i*3;p[k]+=(wind*v[i*2]+Math.sin(t*1.3+v[i*2+1])*.35)*dt;p[k+1]-=fall*v[i*2]*dt;p[k+2]+=Math.cos(t*1.1+v[i*2+1])*.3*dt-wind*.15*dt;
   p[k]=c.x+((p[k]-c.x+20)%40+40)%40-20;p[k+2]=c.z+((p[k+2]-c.z+20)%40+40)%40-20;p[k+1]=gy+((p[k+1]-gy)%18+18)%18}
  this.m.geometry.attributes.position.needsUpdate=true}};
/* pyłki i drobinki w świetle słońca: powoli dryfują wokół kamery (bez śniegu) */
const MOTE={m:null,init(w){this.m=null;this.t=0;if(w)return;const N=this.N=SV.q==='low'?0:Math.round(matchMedia('(pointer:coarse)').matches?50:110),c=camera.position;if(!N)return;
  this.p=new Float32Array(N*3);this.v=new Float32Array(N*2);for(let i=0;i<N;i++){this.p.set([c.x+(Math.random()-.5)*24,c.y-1.5+Math.random()*7,c.z+(Math.random()-.5)*24],i*3);this.v[i*2]=.4+Math.random()*.8;this.v[i*2+1]=Math.random()*6.3}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3).setUsage(THREE.DynamicDrawUsage));
  this.m=new THREE.Points(g,new THREE.PointsMaterial({map:puff,color:RT?0xfff2c8:0xfff6dc,size:.09,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:true}));this.m.frustumCulled=false;this.m.renderOrder=6;scene.add(this.m)},
 step(dt){if(!this.m)return;this.t+=dt;const c=camera.position,N=this.N,p=this.p,v=this.v,t=this.t,gy=c.y-1.5;
  for(let i=0;i<N;i++){const k=i*3,a=v[i*2+1];p[k]+=Math.sin(t*.5*v[i*2]+a)*.25*dt;p[k+1]+=Math.sin(t*.7+a*2)*.08*dt+.04*dt;p[k+2]+=Math.cos(t*.4*v[i*2]+a)*.25*dt;
   p[k]=c.x+((p[k]-c.x+12)%24+24)%24-12;p[k+2]=c.z+((p[k+2]-c.z+12)%24+24)%24-12;p[k+1]=gy+((p[k+1]-gy)%7+7)%7}
  this.m.geometry.attributes.position.needsUpdate=true}};
/* smugi światła przez korony drzew i niska mgła przy ziemi: kilka półprzezroczystych kart wokół trasy przed rowerzystą, recyklowanych w miarę jazdy */
const ATMO={items:null,init(w){this.items=null;this.t=0;if(w||SV.q==='low')return;const cs=matchMedia('(pointer:coarse)').matches,NS=cs?5:9,NM=cs?7:13,r=rng(seed+91);
  const sg=new THREE.PlaneGeometry(4.6,30);sg.translate(0,14,0);const sg2=sg.clone().rotateY(Math.PI/2),L=V(22,34,17).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),L);
  const tex=canvasTex(128,(g,n)=>{const gr=g.createLinearGradient(0,0,0,n);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.18,'rgba(255,255,255,.85)');gr.addColorStop(.6,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,n,n);
   g.globalCompositeOperation='destination-in';const hg=g.createLinearGradient(0,0,n,0);hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(.5,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hg;g.fillRect(0,0,n,n)});tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  const grp=new THREE.Group(),sh=[],mi=[];
  for(let i=0;i<NS;i++){const m=new THREE.MeshBasicMaterial({map:tex,color:RT?0xfff0c8:0xfff4d8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),o=new THREE.Group();
   o.add(new THREE.Mesh(sg,m),new THREE.Mesh(sg2,m));o.quaternion.copy(q);o.scale.set(.8+r()*.9,.7+r()*.5,.8+r()*.9);grp.add(o);sh.push({o,m,s:6+r()*80,d:(r()-.5)*12,k:r()*9})}
  const fc=new THREE.Color(B.fog).lerp(new THREE.Color(0xffffff),.35);
  for(let i=0;i<NM;i++){const m=new THREE.SpriteMaterial({map:puff,color:fc,transparent:true,opacity:0,depthWrite:false,fog:true}),o=new THREE.Sprite(m);o.scale.set(13+r()*9,2.6+r()*1.4,1);o.renderOrder=4;grp.add(o);mi.push({o,m,s:3+r()*85,d:(r()-.5)*16,k:r()*9,a:.16+r()*.1})}
  scene.add(grp);this.items={grp,sh,mi}},
 step(dt){const I=this.items;if(!I||!P)return;this.t+=dt;const t=this.t,ps=P.s;
  for(const a of I.sh){if(a.s<ps-14){a.s+=95;a.d=(Math.random()-.5)*12}const s=a.s,x=cx(s)+a.d,z=-s;a.o.position.set(x,ground(s,a.d)-.5,z);
   const fd=smooth(10,22,s-ps)*(1-smooth(60,92,s-ps)),sw=.5+.5*Math.sin(t*.35+a.k*3)*Math.sin(t*.21+a.k);a.m.opacity=(RT?.24:.15)*fd*(.35+.65*sw)}
  for(const a of I.mi){if(a.s<ps-14){a.s+=100;a.d=(Math.random()-.5)*16}const s=a.s,x=cx(s)+a.d+Math.sin(t*.12+a.k)*.8;a.o.position.set(x,ground(s,a.d)+.9,-s);a.m.opacity=a.a*smooth(8,20,s-ps)*(1-smooth(70,98,s-ps))*(.75+.25*Math.sin(t*.3+a.k))}}};
/* krople na obiektywie (jakość high/ultra, tylko lasy z prawdziwych tras bez zimy): mała kanwa 2D rozciągnięta na cały ekran */
const DROPS=(()=>{let cv=null,g=null,L=[],acc=0,fr=0,W=0,H=0;
 const on=()=>mode==='play'&&!paused&&RT&&!RT.winter&&SV.q!=='low';
 function mk(){cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;opacity:.9';document.body.appendChild(cv);g=cv.getContext('2d');cv.width=W=Math.round(innerWidth/3);cv.height=H=Math.round(innerHeight/3)}
 return{step(dt){if(!on()){if(cv&&cv.style.display!=='none'){cv.style.display='none';L=[]}return}
  if(!cv)mk();cv.style.display='';if(W!==Math.round(innerWidth/3)){cv.width=W=Math.round(innerWidth/3);cv.height=H=Math.round(innerHeight/3)}
  const max=matchMedia('(pointer:coarse)').matches?9:16;acc+=dt;fr+=dt;
  for(const d of L){d.age+=dt;if(d.slide){d.y+=d.vy*dt;d.vy*=.985}}
  if(Math.random()<dt*(.7+Math.min(P.v,25)*.04)&&L.length<max)L.push({x:Math.random()*W,y:Math.random()*H*.8,r:1.8+Math.random()*4.2,age:0,life:5+Math.random()*7,slide:Math.random()<.35,vy:2+Math.random()*7});
  if(fr<.07)return;fr=0;L=L.filter(d=>d.age<d.life&&d.y<H+8);g.clearRect(0,0,W,H);
  for(const d of L){const a=Math.min(1,d.age*2)*Math.min(1,(d.life-d.age)*.8);if(d.slide&&d.vy>1){g.strokeStyle='rgba(205,220,230,'+.12*a+')';g.lineWidth=d.r*.8;g.beginPath();g.moveTo(d.x,d.y-d.vy*.7);g.lineTo(d.x,d.y);g.stroke()}
   g.fillStyle='rgba(215,228,236,'+.2*a+')';g.beginPath();g.arc(d.x,d.y,d.r,0,6.283);g.fill();
   g.strokeStyle='rgba(25,35,40,'+.45*a+')';g.lineWidth=.8;g.beginPath();g.arc(d.x,d.y,d.r,.4,2.7);g.stroke();
   g.fillStyle='rgba(255,255,255,'+.8*a+')';g.beginPath();g.arc(d.x-d.r*.35,d.y-d.r*.4,d.r*.28,0,6.283);g.fill()}}}})();
let au=null;
function audioInit(){if(au)return;try{const c=new (window.AudioContext||window.webkitAudioContext)(),out=c.createGain(),b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 out.connect(c.destination);const loop=(type,f)=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;fl.type=type;fl.frequency.value=f;g.gain.value=0;s.connect(fl).connect(g).connect(out);s.start();return{g,fl}};
 au={c,b,out,wind:loop('bandpass',500),tyre:loop('lowpass',260),gravel:loop('highpass',2600),forest:loop('bandpass',1100),stream:loop('bandpass',2000)};
 au.stream.fl.Q.value=.5;au.forest.fl.Q.value=.4;au.forest.g.gain.value=.03;
 au.mus=c.createGain();au.mus.gain.value=.2*SV.mv/100;au.out.gain.value=SV.muted?0:SV.sv/100;au.mus.connect(out);au.nt=0;au.st=0;au.birdT=0;
 setInterval(()=>musicTick(),25);loadAudio()}catch(e){}}
function loadAudio(){
 const dec=u=>fetch(u+'?v='+VERSION).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>au.c.decodeAudioData(a,ok,no)));
 const lp=(buf,vol)=>{const s=au.c.createBufferSource(),fl=au.c.createBiquadFilter(),g=au.c.createGain();s.buffer=buf;s.loop=true;fl.type='lowpass';fl.frequency.value=22000;g.gain.value=0;s.connect(fl).connect(g).connect(au.out);s.start();return{g,fl,s,real:1}};
 for(const[k,f]of[['gravel','gravel'],['forest','forest'],['stream','stream']])dec('assets/audio/'+f+'.mp3').then(b=>{au[k].g.gain.value=0;au[k]=lp(b)}).catch(()=>{});
 for(const[k,f]of[['rollG','roll_gravel'],['rollR','roll_road'],['free','freewheel']])dec('assets/audio/'+f+'.mp3').then(b=>{au[k]=lp(b)}).catch(()=>{});
 au.peb=[];for(const i of[1,2,3])dec('assets/audio/peb'+i+'.mp3').then(b=>au.peb.push(b)).catch(()=>{});
 au.mel={race:new Audio('assets/audio/music_race.mp3?v='+VERSION),menu:new Audio('assets/audio/music_menu.mp3?v='+VERSION)};
 for(const k in au.mel){const e=au.mel[k];e.loop=true;e.volume=0;e.addEventListener('error',()=>{au.mel=null})}
 try{au.mg=au.c.createGain();au.mg.gain.value=SV.muted?0:SV.mv/100;au.mg.connect(au.c.destination);for(const k in au.mel){au.mel[k].volume=1;au.c.createMediaElementSource(au.mel[k]).connect(au.mg)}au.mgOk=true}catch(e){au.mgOk=false}}
function musicCtl(n){const m=au&&au.mel;if(!m)return;const want=(!musicOn||SV.muted)?null:(mode==='play'?'race':'menu');
 if(au.cur!==want){for(const k in m)if(k!==want)m[k].pause();if(want){const e=m[want];e.currentTime=want==='race'?0:e.currentTime;const pr=e.play();pr&&pr.catch(()=>{au.cur=null})}au.cur=want}
 if(want)m[want].volume=Math.min(1,(want==='race'?.5+.25*n:.45)*(au.mgOk?1:SV.mv/100))}
addEventListener('pointerdown',()=>{audioInit();au&&au.c.resume()});addEventListener('keydown',()=>{audioInit();au&&au.c.resume()});
function musicTick(){if(!au||au.mel||!musicOn||mode!=='play'||au.c.state!=='running'){if(au)au.nt=0;return}
 const c=au.c,SD=60/172/4;if(!au.nt||au.nt<c.currentTime-.2){au.nt=c.currentTime+.05}
 while(au.nt<c.currentTime+.15){mStep(au.st%32,au.nt,Math.min(1,P.v/22),SD);au.st++;au.nt+=SD}}
function mNoise(t,type,f,dur,v,Q){const s=au.c.createBufferSource(),fl=au.c.createBiquadFilter(),g=au.c.createGain();s.buffer=au.b;fl.type=type;fl.frequency.value=f;if(Q)fl.Q.value=Q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g).connect(au.mus);s.start(t,Math.random());s.stop(t+dur+.02)}
function mTone(t,type,f0,f1,dur,v,lp){const o=au.c.createOscillator(),g=au.c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);let n=o;if(lp){const fl=au.c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);n=fl}n.connect(g).connect(au.mus);o.start(t);o.stop(t+dur+.02)}
const BASS=[55,55,65.41,49,55,55,73.42,65.41],LEAD=[440,523.25,659.25,587.33,392,523.25,440,329.63];
function mStep(i,t,n,SD){
 if([0,10,16,26].includes(i))mTone(t,'sine',150,42,.22,.95);
 if([4,12,20,28].includes(i)){mNoise(t,'bandpass',1800,.16,.5,.8);mTone(t,'triangle',230,160,.1,.4)}
 if(i%2===0)mNoise(t,'highpass',7500,.04,.12+.12*n);else if(n>.3)mNoise(t,'highpass',9000,.03,.06);
 if(i===14||i===30)mNoise(t,'highpass',6500,.14,.12);
 if(i%4===0){const f=BASS[(i/4)|0];mTone(t,'sawtooth',f,f,SD*4,.2+.1*n,300+700*n);mTone(t,'sawtooth',f*1.007,f*1.007,SD*4,.14,260+500*n);mTone(t,'sine',f/2,f/2,SD*4,.3)}
 if(i===0||i===16){[220,261.63,329.63].forEach(f=>mTone(t,'triangle',f,f,SD*14,.035))}
 if(n>.25&&[2,3,6,7,11,14,15,18,19,22,23,27,30].includes(i)){const f=LEAD[(i*3+((i/8)|0))%8];mTone(t,'square',f,f,SD*1.6,.04+.03*n,2400)}}
let musicOn=true,waterTex=null;
function thud(v,f){if(!au)return;const s=au.c.createBufferSource(),fl=au.c.createBiquadFilter(),g=au.c.createGain(),t=au.c.currentTime;s.buffer=au.b;fl.type='lowpass';fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);s.connect(fl).connect(g).connect(au.out);s.start(t);s.stop(t+.5)}

/* ---------- sterowanie ---------- */
const keys={},touch={x:0,y:0,j:false,q:false,e:false,b:false};
addEventListener('keydown',e=>{if(e.code==='Space'||e.code.startsWith('Arrow')||(e.ctrlKey&&mode==='play'))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyT')backOnTrack();if(e.code==='KeyN'){musicOn=!musicOn;say(musicOn?'Muzyka: wł.':'Muzyka: wył.')}if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='KeyR'&&mode!=='menu'&&!(typeof MP!=='undefined'&&(MP.on||MP.room)))start();if((e.code==='KeyM'||e.code==='Escape')&&mode==='play')UI.pause()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function input(){
 const k=(...a)=>a.some(c=>keys[c])?1:0;
 let x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+touch.x, y=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')+touch.y, j=!!keys.Space||touch.j, q=!!keys.KeyQ||touch.q, e=!!keys.KeyE||touch.e, kl=!!keys.KeyZ||touch.kl, kr=!!keys.KeyX||touch.kr, b=!!(keys.ControlLeft||keys.ControlRight)||touch.b;
 const pad=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p);
 if(pad){const dz=v=>Math.abs(v)<.15?0:v;x+=dz(pad.axes[0]);y+=-dz(pad.axes[1])+(pad.buttons[7]?.value||0);b=b||(pad.buttons[6]?.value||0)>.3;j=j||pad.buttons[0]?.pressed;q=q||pad.buttons[2]?.pressed;e=e||pad.buttons[1]?.pressed}
 return{x:clamp(x,-1,1),y:clamp(y,-1,1),j,q,e,b,kl,kr};
}
const stick=$('stick'),knob=stick.firstChild;let sid=null;
function stickMove(e){const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-66)/50,y=(e.clientY-r.top-66)/50;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;touch.x=x;touch.y=-y;knob.style.transform=`translate(${x*40}px,${y*40}px)`}
stick.onpointerdown=e=>{sid=e.pointerId;stick.setPointerCapture(sid);stickMove(e)};
stick.onpointermove=e=>{if(e.pointerId===sid)stickMove(e)};
stick.onpointerup=stick.onpointercancel=()=>{sid=null;touch.x=touch.y=0;knob.style.transform=''};
$('back').onpointerdown=e=>{e.preventDefault();backOnTrack()};
for(const [id,k] of [['bJ','j'],['bQ','q'],['bE','e'],['bB','b'],['bKL','kl'],['bKR','kr']]){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch[k]=true};b.onpointerup=b.onpointercancel=()=>touch[k]=false}

/* ---------- fizyka i zasady ---------- */
let mode='menu', P, camMode=0, msgT=0;
let menuSun,menuAmb;const MENU_S=72,freshP=()=>({s:(mode==='menu'&&RT)?MENU_S:3,d:(mode==='menu'&&RT)?1.3:0,y:ground((mode==='menu'&&RT)?MENU_S:3,0),v:4,vy:0,psi:0,pitch:0,air:false,airT:0,rot:0,tq:0,te:0,qs:0,es:0,tk:[0,0,0,0,0],qkt:[0,0,0,0,0],spin:0,spinV:0,lives:3,score:0,time:0,crashT:0,jHeld:false,crouch:0,steer:0,crank:0,safe:2,tumble:0,charge:0,pw:0,fc:.25,fcv:0,rc:.25,rcv:0,lean:0,pedal:0,skid:0,sl:0,sy:0,rz:0,ry:0,rvz:0,rvy:0,wa:0,ww:0,wt:0,tl:[]});
function say(t,bad){$('msg').textContent=t;$('msg').className='c'+(bad?' bad':'');msgT=1.8}
const trailAng=s=>Math.atan((cx(s+2)-cx(s-2))/4);
/* twarde przeszkody: drzewa, kaktusy, kamienie i głazy; pozycje w świecie (x, s) */
function forNear(s,fn){const k=Math.floor(s/10);for(let i=k-1;i<=k+1;i++){const l=T.bucket.get(i);if(l)for(const o of l)fn(o)}}
const obsR=o=>o.rock?o.r*1.1+.2:o.r*o.sc+.22;
const obsTop=o=>ground(o.s,o.d)+(o.h!==undefined?o.h:o.rock?o.r*.9:4);
function collide(q){let hit=0;q.o=null;
 forNear(q.s,o=>{if(Math.abs(o.s-q.s)>2.4)return;
  const dx=q.x-(cx(o.s)+o.d),ds=q.s-o.s,R=obsR(o)+(q.pad||0),dist=Math.hypot(dx,ds);
  if(dist>=R||q.y>=obsTop(o))return;
  const nx=dist?dx/dist:0,ns=dist?ds/dist:1,pen=R-dist+.02;q.x+=nx*pen;q.s+=ns*pen;
  const vn=-(q.vx*nx+q.vs*ns);if(vn>0){q.vx+=(1+q.e)*vn*nx;q.vs+=(1+q.e)*vn*ns}
  if(vn>hit)hit=vn;q.o=o});
 return hit}
function crash(why){
 if(P.crashT>0)return;P.spin=P.spinV=0;P.tk.fill(0);P.qkt.fill(0);P.te=P.tq=0;P.fc=P.rc=0;P.fcv=P.rcv=0;P.sl=P.sy=0;P.wa=P.ww=P.wt=0;P.lives--;P.crashT=3;Object.assign(P,{rs:P.s,rd:P.d,ryW:P.y+.9,rv:Math.max(2,P.v*.8),rvy:2+P.v*.12,rvd:(Math.random()-.5)*2,rpsi:P.psi,roll:0,rspin:P.v*.6,rtilt:(Math.random()-.5)*.6});P.charge=0;P.pedal=0;say(why,true);thud(.9,700);dust.emit(cx(P.s)+P.d,P.y,-P.s,60,2.5);
}
function step(dt,inp){
 if(P.crashT>0){P.crashT-=dt;P.tumble+=dt*(3+P.v*.5);P.v*=1-2.2*dt;const ns=P.s+P.v*dt*.6;P.s=ns;
  {const q={x:cx(P.s)+P.d,s:P.s,y:P.y,vx:0,vs:P.v*.6,e:0};collide(q);if(q.o){P.s=q.s;P.d=q.x-cx(P.s);P.v=Math.max(0,q.vs/.6)}}const g=ground(P.s,P.d);P.vy-=G*dt;P.y=Math.max(g,P.y+P.vy*dt);if(P.y===g)P.vy=0;
  P.rvy-=G*dt;P.ryW+=P.rvy*dt;P.rs+=P.rv*Math.cos(P.rpsi)*dt;P.rd+=(P.rv*Math.sin(P.rpsi)+P.rvd)*dt;
  {const q={x:cx(P.rs)+P.rd,s:P.rs,y:P.ryW-.3,vx:P.rv*Math.sin(P.rpsi)+P.rvd,vs:P.rv*Math.cos(P.rpsi),e:.3,pad:-.05},vn=collide(q);
   if(q.o){P.rs=q.s;P.rd=q.x-cx(P.rs);P.rv=Math.hypot(q.vx,q.vs)*.8;P.rpsi=Math.atan2(q.vx,q.vs);P.rvd=0;if(vn>2.5)thud(Math.min(.5,vn*.07),500)}}
  const rg=ground(P.rs,P.rd)+.32;
  if(P.ryW<=rg){P.ryW=rg;
   if(P.rvy<-2.5){P.rvy*=-.38;thud(Math.min(.5,-P.rvy*.1),500);dust.emit(cx(P.rs)+P.rd,rg-.3,-P.rs,8,1.2)}else P.rvy=0;
   const rsl=Math.atan(ground(P.rs+.5,P.rd)-ground(P.rs-.5,P.rd));P.rv=Math.max(0,P.rv-(G*Math.sin(rsl)*.6+3.5)*dt);P.rvd*=1-dt*3;
   P.rspin=lerp(P.rspin,P.rv/.32,Math.min(1,dt*6));if(P.rv>2&&Math.random()<dt*8)dust.emit(cx(P.rs)+P.rd,rg-.3,-P.rs,1)}
  P.roll+=P.rspin*dt;
  if(P.crashT<=0){if(P.lives<=0)return end(false);let s=Math.max(3,P.s-14);Object.assign(P,{s,d:0,y:ground(s,0),v:8,vy:0,psi:trailAng(s),air:false,airT:0,rot:0,tq:0,te:0,tumble:0,safe:2,pitch:0,charge:0,pw:0,fc:.25,fcv:0,rc:.25,rcv:0,lean:0,skid:0,rz:0,ry:0,wa:0,ww:0,wt:0})}return}
 P.time+=dt;P.safe-=dt;
 const WN=RT&&RT.winter||0,sn=WN?snowD(P.s,wd(P.s,P.d)):0,slk=WN?SNOW_SLK[WN]*(.85+.3*Math.min(1,sn/.3)):0;P.sn=sn;
 const hurt=3-P.lives, grip=(1-hurt*.14)*BK.grip*(1-slk);
 P.steer=lerp(P.steer,inp.x,Math.min(1,dt*9));
 typeof MP!=='undefined'&&MP.on&&MP.hook(dt,inp);
 if(P.crashT>0)return;
 const offT=wd(P.s,P.d)>HW+.4;P.offTime=offT&&!P.air&&P.crashT<=0?(P.offTime||0)+dt:0;P.stuck=P.v<2.6&&!P.air&&P.crashT<=0?(P.stuck||0)+dt:0;
 const along=k=>{const s=P.s+Math.cos(P.psi)*k,d=P.d+Math.sin(P.psi)*k+cx(P.s)-cx(s);return ground(s,d)};
 const slopeA=Math.atan((along(.6)-along(-.6))/1.2);
 if(!P.air){
  /* ślizg na hamulcu: zablokowane tylne koło, tył wychodzi na bok, mniej przyczepności, ale nos słucha kierownicy */
  P.sl=clamp(P.sl+((inp.b&&P.v>(WN?3.5:5.5))?dt*(4+slk*5):-dt*6),0,1);
  P.sy+=(((P.steer*.55+(noise(P.s*.6,5.5)-.5)*.3)*clamp(P.v/12,.35,1))*P.sl+(WN?P.steer*slk*1.1*clamp(P.v/12,.3,1)+(noise(P.s*.5,8.1)-.5)*slk*.5*clamp(P.v/12,0,1):0)-P.sy)*Math.min(1,dt*(WN?5:7));
  let rate=P.steer*Math.min(1.9,15/Math.max(P.v,5))*grip*(1+.45*P.sl)*(1-clamp(sn*.7,0,.45));
  const maxLat=(offT?7:11.5)*grip*(1-P.charge*.3)*(1-.3*P.sl), lat=Math.abs(rate)*P.v;
  P.skid=lat>maxLat?Math.min(1,(lat-maxLat)/5):Math.max(0,P.skid-dt*4);
  if(lat>maxLat)rate*=lerp(maxLat/lat,1,.35);
  rate*=1-P.wa*.4;
  if(WN){P.ss=lerp(P.ss||0,-rate*P.v*slk*.22*(1+P.sl),Math.min(1,dt*(2.4-slk*2)));P.d+=P.ss*dt}else P.ss=0;
  P.psi+=rate*dt;
  if(Math.abs(inp.x)<.1)P.psi+=(trailAng(P.s+4)-P.psi)*Math.min(1,dt*1.3);
  P.lean=lerp(P.lean,-Math.atan(rate*P.v/G)*.9,Math.min(1,dt*8));
  const sl=Math.atan((along(1.4)-along(-1.4))/2.8);
  let a=-G*Math.sin(sl)-.35-.0042*BK.roll*P.v*P.v-(offT?1.6+P.v*.09:0)-Math.abs(P.steer)*P.v*.05-P.skid*P.v*.35;
  if(WN)a-=sn*(1.8+.14*P.v)+Math.max(0,sn-.3)*Math.max(0,11-P.v*.6)*1.5;
  const ped=inp.y>0?inp.y:0;
  if(ped&&P.v<13)a+=3.4*BK.acc*ped*grip*(1-P.charge*.5); if(inp.b)a-=(9*BK.brk-2.4*P.sl)*(1-slk*.9);
  if(P.bt>0){a+=7;P.bt-=dt}
  P.v=clamp(P.v+a*dt,WN?lerp(2,.3,clamp((sn-.1)/.3,0,1)):2,P.bt>0?BK.vmax+6:BK.vmax);
  if(WN&&sn>.3&&P.v<1.4&&!P.bogMsg){P.bogMsg=1;say('Ugrzązłeś w śniegu! Pedałuj, zjedź na ubity szlak albo wciśnij T',true)}else if(P.v>3)P.bogMsg=0;
  P.pedal=lerp(P.pedal,ped,Math.min(1,dt*6));
  const wantW=inp.y<-.1&&P.v>3;
  if(P.wa>0||wantW){
   const acc=(wantW?3.8:-2.2)+1.5*(P.wa-.8)-P.ww*1.2;
   P.ww+=acc*dt;P.wa+=P.ww*dt;
   if(P.wa<=0){P.wa=P.ww=0;endWheelie()}
   else if(P.wa>1.45){P.wa=P.ww=0;P.wt=0;crash('Przewrotka do tyłu!')}
   else if(Math.abs(P.wa-.8)<.2){P.wt+=dt;P.score+=dt*60}
  }
  if(P.pedal>.05)P.crank+=P.pedal*dt*(7+P.v*.25);else{const t=Math.round(P.crank/Math.PI)*Math.PI;P.crank+=(t-P.crank)*Math.min(1,dt*3)}
 }
 P.psi=clamp(P.psi,-1.25,1.25);
 const vs=P.v*Math.cos(P.psi), vx=P.v*Math.sin(P.psi), x=cx(P.s)+P.d+vx*dt;
 P.s+=vs*dt;P.d=x-cx(P.s);
 if(Math.abs(P.d)>40){P.d=clamp(P.d,-40,40);P.psi*=.5}
 const g=ground(P.s,P.d);
 if(inp.j&&!P.air)P.charge=Math.min(1,P.charge+dt/.75);
 const hop=!inp.j&&P.jHeld&&!P.air&&P.charge>.02;P.jHeld=inp.j;
 if(!inp.j&&!hop)P.charge=0;
 if(hop){const c=P.charge;P.vy+=2.2+5*Math.pow(c,.8);P.pw=.5*c;P.charge=0;P.y+=.05;P.air=true;P.airT=0;P.rot=0;P.y+=P.vy*dt;P.fcv-=1.5*c;P.rcv-=1.5*c;thud(.15+.2*c,900)}
 else{
  const by=P.y+P.vy*dt-.5*G*dt*dt;
  if(by>g+(P.air?0:.025)){if(!P.air){P.air=true;P.airT=0;P.rot=0}P.y=by;P.vy-=G*dt}
  else{
   if(P.air){const rise=(ground(P.s+.8,P.d)-ground(P.s-.8,P.d))/1.6,u=Math.max(0,vs*rise-P.vy),sl0=Math.atan(rise),ff=clamp(.5-Math.atan2(Math.sin(P.pitch-sl0),Math.cos(P.pitch-sl0))*.9,.12,.88);P.fcv+=u*4.8*ff;P.rcv+=u*4.8*(1-ff)}
   else{const dv=clamp((g-P.y)/dt,-16,12)-P.vy;P.fcv+=dv*1.7;P.rcv+=dv*1.7}
   if(P.air)land((g-P.y)/dt*(WN?1-.4*Math.min(1,sn/.4):1));
   const nv=clamp((g-P.y)/dt,-16,12);if(P.wa>0)P.ww-=(nv-P.vy)*.04;P.vy=nv;P.y=g;P.air=false;
  }
 }
 if(P.air){
  P.sl=Math.max(0,P.sl-dt*6);P.sy*=1-Math.min(1,dt*8);
  if(P.wa>0){P.pitch+=P.wa;P.pw=P.ww*.5;P.wa=P.ww=0;endWheelie()}
  P.airT+=dt;
  const iy=inp.q?0:inp.y,tw=P.airT>.18?-iy*(iy<0?4.2:2.4):P.pw*.9;
  P.pw=lerp(P.pw,tw,Math.min(1,dt*(Math.abs(iy)>.1?5:2)));
  P.pitch+=P.pw*dt;P.rot+=P.pw*dt;
  if(Math.abs(iy)<.1){const want=clamp(Math.atan2(P.vy,P.v)*.8,-.5,.4),w=Math.atan2(Math.sin(want-P.pitch),Math.cos(want-P.pitch));P.pitch+=w*Math.min(1,dt*1.8)}
  const dX=Math.abs(inp.x)>.35?Math.sign(inp.x):0,dY=Math.abs(inp.y)>.35?Math.sign(inp.y):0,spinning=inp.e&&dX!==0;
  P.psi+=P.steer*.5*dt*(spinning||inp.q?.3:1);
  P.te=clamp(P.te+(inp.e&&!dX?3:-4)*dt,0,1);if(P.te>.9)P.es+=dt;
  if(spinning)P.spinV=lerp(P.spinV,dX*8.5,Math.min(1,dt*6));else P.spinV=(Math.round(P.spin/TAU)*TAU-P.spin)*5;
  P.spin+=P.spinV*dt;
  const kind=inp.q?(dX?(dX<0?3:4):dY>0?1:dY<0?2:0):-1;
  for(let k=0;k<5;k++){P.tk[k]=clamp(P.tk[k]+(k===kind?3.2:-4)*dt,0,1);if(P.tk[k]>.9)P.qkt[k]+=dt}
  P.tq=Math.max(...P.tk);
 }else if(P.crashT<=0){P.pitch=lerp(P.pitch,slopeA,Math.min(1,dt*14));P.tq=P.te=0;P.tk.fill(0);P.spin*=1-Math.min(1,dt*12);P.spinV=0}
 {const gnd=!P.air,brk=inp.b&&gnd?1:0,cr=clamp(P.v/18,0,1);
  const tf=gnd?clamp(.24+brk*.3+P.charge*.35-P.wa*.3+(noise(P.s*1.1,P.d*1.1)-.5)*.3*cr,0,1):0;
  const tr=gnd?clamp(.26+P.charge*.35+P.wa*.35+(noise(P.s*1.1+7,P.d*1.1+3)-.5)*.3*cr,0,1):0;
  P.fcv+=(190*(tf-P.fc)-14*P.fcv)*dt;P.fc+=P.fcv*dt;P.rcv+=(190*(tr-P.rc)-14*P.rcv)*dt;P.rc+=P.rcv*dt;
  for(const k of ['fc','rc']){if(P[k]>1){if(P[k+'v']>3)thud(.3,350);P[k]=1;P[k+'v']*=-.25}else if(P[k]<-.03){P[k]=-.03;P[k+'v']*=-.2}}}
 if(P.crashT<=0){
  const q={x:cx(P.s)+P.d,s:P.s,y:P.y,vx:P.v*Math.sin(P.psi),vs:P.v*Math.cos(P.psi),e:.15},vn=collide(q);
  if(q.o){P.s=q.s;P.d=q.x-cx(P.s);P.psi=Math.atan2(q.vx,q.vs);P.v=Math.max(1,Math.hypot(q.vx,q.vs)*.85);
   if(vn>5.5&&P.safe<=0){P.v*=.6;crash(q.o.log?'Kłoda!':q.o.rock?'Kamień!':biome?'Kaktus!':'Drzewo!')}
   else if(vn>1){thud(Math.min(.4,vn*.06),500);dust.emit(cx(P.s)+P.d,P.y,-P.s,6,1)}}}
 if(WN&&!P.air&&P.v>2&&Math.random()<dt*(10+sn*P.v*14+P.sl*30))dust.emit(cx(P.s)+P.d,P.y,-P.s+.5,1+(sn>.2?1:0),1.4);
 if(!P.air&&P.v>6&&Math.random()<dt*(P.v+(inp.b?40:0)+Math.abs(P.steer)*30+P.skid*120))dust.emit(cx(P.s)+P.d,P.y,-P.s+.7,1);
 if(P.sl>.25&&!P.air&&Math.random()<dt*P.sl*(40+P.v*4)){const a=P.psi+P.sy;dust.emit(cx(P.s)+P.d-.6*Math.sin(a),P.y,-P.s+.6*Math.cos(a),2,1.3)}
 P.score+=P.v*dt*.5;
 if(P.s>=LEN&&P.crashT<=0)end(true);
}
function endWheelie(){if(P.wt>.6){const pts=Math.round(P.wt*200);P.score+=pts;P.tl.push({n:'Wheelie '+P.wt.toFixed(1)+' s',p:pts});say(`Wheelie ${P.wt.toFixed(1)} s +${pts}`)}P.wt=0}
const TAU=Math.PI*2,KN=['Bez rąk','Superman','Can-can','Tabletop','Tabletop'],KB=[150,260,210,320,320],KR=[400,520,450,560,560];
function backOnTrack(){if(mode!=='play'||P.crashT>0)return;const s=Math.max(3,P.s-2);Object.assign(P,{s,d:0,y:ground(s,0),v:Math.max(6,Math.min(P.v,12)),vy:0,psi:trailAng(s),air:false,airT:0,rot:0,tq:0,te:0,tumble:0,safe:2,pitch:0,charge:0,pw:0,fc:.25,fcv:0,rc:.25,rcv:0,lean:0,skid:0,rz:0,ry:0,wa:0,ww:0,wt:0,offTime:0,stuck:0,spin:0,spinV:0});P.time+=3;trk.brk=true;say('Z powrotem na trasie, +3 s')}
function land(gv){
 const t=P.airT, impact=gv-P.vy;
 const sl=Math.atan((ground(P.s+.8,P.d)-ground(P.s-.8,P.d))/1.6);
 const diff=Math.atan2(Math.sin(P.pitch-sl),Math.cos(P.pitch-sl));
 const flips=Math.floor((Math.abs(P.rot)+1.4)/(Math.PI*2));
 const se=P.spin-Math.round(P.spin/TAU)*TAU,turns=Math.round(Math.abs(P.spin)/TAU);
 if(t>.3){
  if(P.tq>.35||P.te>.35)return crash('Nie zdążyłeś złapać!');
  if(Math.abs(se)>.8)return crash('Zła rotacja!');
  if(diff<-.6)return crash('Przez kierownicę!');
  if(diff>.8)return crash('Na plecy!');
  if(impact>13*BK.cush)return crash('Za twarde lądowanie!');
  let pts=Math.round(t*100),name=[];
  if(flips){pts+=800*flips;name.push(flips>1?'Podwójne salto':'Salto')}
  for(let k=0;k<5;k++)if(P.qkt[k]>.05&&!name.includes(KN[k])){pts+=Math.round(KB[k]+P.qkt[k]*KR[k]);name.push(KN[k])}
  if(turns){pts+=600*turns;name.push(`Spin ${turns*360}`)}
  if(P.es>.05){pts+=Math.round(120+P.es*350);name.push('Whip')}
  if(Math.abs(diff)<.14&&t>.55){pts+=100;name.push('Czysto')}
  const trick=flips||turns||P.es>.05||P.qkt.some(x=>x>.05);
  if(trick){P.v+=1+Math.min(2.5,pts/700);P.bt=1.3+Math.min(1.2,pts/1500);name.push('Turbo')}
  P.score+=pts;if(trick)P.tl.push({n:name.filter(x=>x!=='Turbo').join(' + '),p:pts});if(t>.55||trick)say(`${name.join(' + ')||'Lot'} +${pts}`);
  P.crouch=1;thud(Math.min(.6,impact*.06),400);dust.emit(cx(P.s)+P.d,P.y,-P.s,16,1.4);
 }
 if(t>.12){const k=clamp(impact/9,.2,1.6);P.fcv+=k*5;P.rcv+=k*6.5}
 P.pitch=sl;P.qs=P.es=P.rot=0;P.pw=0;P.qkt.fill(0);P.spin=se;P.spinV=0;
}

/* ---------- pętla ---------- */
const look=V(0,0,0),TF=new THREE.Matrix4(),TR=new THREE.Matrix4(),TT=new THREE.Matrix4(),FB=new THREE.Matrix4(),RO=V(0,0,0);
function poseBike(b,Q,dt,brake,isMe){
 const x=cx(Q.s)+Q.d,z=-Q.s;
 Q.snk=lerp(Q.snk||0,RT&&RT.winter&&!Q.air?clamp(snowD(Q.s,wd(Q.s,Q.d))*.5,0,.28):0,Math.min(1,dt*6));
 b.root.position.set(x,Q.y-Q.snk,z);b.root.rotation.set(0,-(Q.psi+(Q.sy||0)),0,'YXZ');
 Q.crouch=Math.max(0,Q.crouch-dt*2.5);
 if(Q.air)Q.lean=lerp(Q.lean,0,Math.min(1,dt*4));
 const sway=Q.air?0:Math.sin(Q.crank)*.07*Q.pedal*clamp(1-Q.v/14,0,1);
 const lean=clamp(Q.lean,-.75,.75)+sway;
 const dF=clamp(Q.fc,0,1)*FT*Math.sin(HA),dR=clamp(Q.rc,0,1)*.22,Ry=-.13,Rz=.66,cw=Math.cos(Q.wa),sw=Math.sin(Q.wa);
 b.body.position.y=.5-(dF+dR)/2-Q.charge*.06+Ry-(Ry*cw-Rz*sw);b.body.position.z=Rz-(Ry*sw+Rz*cw);
 b.body.rotation.set(Q.wa+Q.pitch+(dR-dF)/1.33+(Q.crashT>0?-Q.tumble:0),-Q.te*.9-Q.spin,lean+(Q.crashT>0?Q.tumble*.4:Q.te*.5));
 TF.makeTranslation(0,.55,0).multiply(TR.makeRotationZ((Q.tk[3]-Q.tk[4])*1.15)).multiply(TT.makeTranslation(0,-.55,0));
 FB.makeTranslation(0,-.5,0).multiply(TF).decompose(b.frame.position,b.frame.quaternion,b.frame.scale);
 RO.set(0,.12*Q.tk[1],.55*Q.tk[1]);
 const down=Q.crashT>0&&mode!=='menu';
 if(!down)b.rider.position.set(0,-.5+RO.y,RO.z);
 if(down&&b.rider.parent!==b.pivot){b.pivot.add(b.rider);b.rider.position.set(0,-.85,-.1);b.rider.rotation.set(0,0,0)}
 if(!down&&b.rider.parent!==b.body){b.body.add(b.rider);b.rider.position.set(0,-.5,0);b.rider.rotation.set(0,0,0)}
 if(down){b.pivot.position.set(cx(Q.rs)+Q.rd,Q.ryW,-Q.rs);b.pivot.rotation.set(-Q.roll,-Q.rpsi,Q.rtilt,'YXZ')}
 const wv=mode==='menu'?0:Q.v;b.wheels.forEach((w,i)=>w.rotation.x-=wv*dt/b.wr[i]*(i?1-clamp((Q.sl||0)*1.6,0,1):1));b.suspend(Q.fc,Q.rc);
  const shift=Q.air?clamp(-Q.pw*.04,-.1,.1):clamp(-Q.pitch*.6+brake*.12-Q.pedal*.08+Q.wa*.15,-.12,.3);
 const rise=Q.air?0:Q.pedal*.05*clamp(1-Q.v/14,0,1);
 if(down)b.pose(1.2,.45+.35*Math.sin(Q.roll*1.3),Q.roll*.7,0,0);else b.pose(clamp(Q.crouch+Q.charge*.9+clamp((Q.fc+Q.rc)*.5-.25,-.25,.75)*.35+(Q.air?.15:.35*clamp(Q.v/25,0,1)),0,1.2),Q.tk[0],Q.crank,shift,rise,{tk:Q.tk,F:TF,RO,kick:Q.kick||0});
 isMe&&typeof TRN!=='undefined'&&TRN.post(b);
}
/* Kamera zbliżenia w kreatorze: orbituje wolno wokół wybranej części rowerzysty lub roweru (CAMF.set('head') itd.).
   Tabela: [wysokość celu nad ziemią, przesunięcie do przodu roweru (m), odległość kamery, wysokość kamery względem celu] */
const CAMF={id:null,on:false,t:0,pos:new THREE.Vector3(),look:new THREE.Vector3(),ph:.6,sh:.22,sh:.22,
 T:{head:[1.52,.1,0,.05,3.14,.24],body:[1.28,0,0,.1,3.14,.6],arms:[1.2,.3,0,.05,3.14,.65],legs:[.62,0,0,.2,3.3,.7],feet:[.2,.05,0,.25,2.3,.6],
  bike:[.62,0,0,.3,2.5,1.25],frame:[.7,0,0,.25,2.3,.65],fork:[.65,.62,0,.12,3.14,.5],shock:[.62,-.2,0,.15,.6,.45],wheelF:[.34,.62,0,.1,3.0,.5],wheelR:[.34,-.62,0,.1,.4,.5],
  saddle:[.98,-.25,0,.1,.5,.4],brakes:[1.05,.45,0,.15,2.7,.4],drive:[.3,0,0,.2,2.3,.45]},
 set(id){this.id=id&&this.T[id]?id:null;this.on=!!this.id;this.init=0;this.ph=-.6},
 free(){/* wolny obszar ekranu poza panelem kreatora: największy z czterech prostokątów wokół niego */
  const W=innerWidth,H=innerHeight,bx=document.querySelector('#char:not([hidden]) .box');let R={x:0,y:0,w:W,h:H};
  if(bx){const r=bx.getBoundingClientRect(),c=[{x:0,y:0,w:W,h:Math.max(0,r.top)},{x:0,y:Math.min(H,r.bottom),w:W,h:Math.max(0,H-r.bottom)},{x:0,y:0,w:Math.max(0,r.left),h:H},{x:Math.min(W,r.right),y:0,w:Math.max(0,W-r.right),h:H}];
   R=c.reduce((m,q)=>q.w*q.h>m.w*m.h?q:m,c[0]);if(R.w*R.h<W*H*.12)R={x:0,y:0,w:W,h:H*.45}}
  R.y+=Math.min(56,R.h*.12);R.h-=Math.min(56,R.h*.12)+8;return R},
 clear(){if(this.vo){camera.clearViewOffset();this.vo=0}},
 step(dt,x,y,z){const t=this.T[this.id];this.t+=dt;const W=innerWidth,H=innerHeight,F=this.free(),tf=Math.tan(camera.fov*Math.PI/360);
  const r=Math.max(t[5]/(tf*Math.max(.2,F.h/H)),t[5]/(tf*(W/H)*Math.max(.2,F.w/W)))*1.08,a=t[4]+.6*Math.sin(this.t*.55+this.ph);
  const tx=x,tz=z-t[1],ty=y+t[0],px=tx+Math.sin(a)*r,pz=tz+Math.cos(a)*r,py=ty+t[3]*r,k=Math.min(1,dt*6);
  if(!this.init){this.pos.set(px,py,pz);this.look.set(tx,ty,tz);this.init=1}
  this.pos.x+=(px-this.pos.x)*k;this.pos.y+=(py-this.pos.y)*k;this.pos.z+=(pz-this.pos.z)*k;
  this.look.x+=(tx-this.look.x)*k;this.look.y+=(ty-this.look.y)*k;this.look.z+=(tz-this.look.z)*k;
  /* przesunięcie obrazu: cel w środku wolnego obszaru (płótno bywa odbite w poziomie) */
  const xc=F.x+F.w/2,yc=F.y+F.h/2,xcv=document.body.classList.contains('flip')?W-xc:xc;
  camera.setViewOffset(W,H,W/2-xcv,H/2-yc,W,H);this.vo=1}
};
function frame(dt){
 const hold=typeof MP!=='undefined'&&MP.hold,inp=mode==='play'&&!paused&&!hold?input():{x:0,y:0};
 typeof TUT!=='undefined'&&TUT.tick(inp,dt);
 if(mode==='play'&&!paused&&!hold)for(let i=0,n=Math.ceil(dt/.0083);i<n&&mode==='play';i++)step(dt/n,inp);
 typeof TRN!=='undefined'&&(TRN.tick(dt),TRN.trainTick());
 typeof FAUNA!=='undefined'&&FAUNA.update(dt);
 const x=cx(P.s)+P.d,z=-P.s,b=bike;
 P.kick=P.kick||0;poseBike(b,P,dt,mode==='play'&&!P.air&&inp.b?1:0,true);
 typeof MP!=='undefined'&&MP.on&&MP.tick(dt);
 dust.step(dt);trk.step(dt,inp);SNF.step(dt);MOTE.step(dt);ATMO.step(dt);$('back').hidden=!(mode==='play'&&(P.offTime>2.5||P.stuck>3));
 const back=[5.2,8.5,.1][camMode],high=[2.5,4,1.85][camMode],a=trailAng(P.s)*.5+P.psi*.5;
 let tx=x-Math.sin(a)*back,tz=z+Math.cos(a)*back,ty=P.y+high;
 const asp=innerWidth/innerHeight,por=asp<.9;
 if(mode==='menu'){if(RT){if(por){tx=x-3.7;tz=z-5.1;ty=P.y+1.7}else{tx=x-2.6;tz=z-3.6;ty=P.y+1.7}}else if(por){tx=x+3.7;tz=z-5.1;ty=P.y+1.7}else{tx=x+2.6;tz=z-3.6;ty=P.y+1.7}}
 ty=Math.max(ty,ground(-tz,tx-cx(-tz))+1);
 const k=camMode===2?1:Math.min(1,dt*9);
 camera.position.set(lerp(camera.position.x,tx,k),lerp(camera.position.y,ty,Math.min(1,dt*(camMode===2?40:8))),lerp(camera.position.z,tz,k));
 if(camMode===2){const fp=mode==='play';b.setFP(fp);if(fp){b.root.updateMatrixWorld(true);camera.position.copy(b.body.localToWorld(V(0,.96,.6)))}else camera.position.set(x,P.y+high,z-.1)}else b.setFP(false)
 const hurt=3-P.lives;
 if(mode==='menu')look.set(...(RT?(por?[x+.4,P.y+.35,z+.3]:[x-1.8,P.y+.9,z]):(por?[x-.7,P.y+.35,z-.5]:[x+1.1,P.y+.9,z])));else camMode===2?look.set(camera.position.x+Math.sin(a)*5,camera.position.y-.5+Math.sin(P.pitch)*2,camera.position.z-Math.cos(a)*5):look.set(x+Math.sin(a)*5,P.y+1+Math.sin(P.pitch)*2,z-Math.cos(a)*5);
 const sh=(P.v>18?(P.v-18)*.0035:0)+hurt*.006;
 camera.position.x+=(Math.random()-.5)*sh;camera.position.y+=(Math.random()-.5)*sh;
 if(mode==='menu'&&CAMF.id&&CAMF.on){CAMF.step(dt,x,P.y,z);camera.position.copy(CAMF.pos);look.copy(CAMF.look)}else{CAMF.t=0;CAMF.clear()}
 camera.lookAt(look);
 const fov=62+clamp(P.v-8,0,20)*1.1;if(Math.abs(camera.fov-fov)>.1){camera.fov=lerp(camera.fov,fov,Math.min(1,dt*4));camera.updateProjectionMatrix()}
 skyMesh.position.copy(camera.position);mounts.position.copy(camera.position);
 sun.position.set(x+22,P.y+34,z+8);sun.target.position.set(x,P.y,z-9);
 {const m=mode==='menu'&&RT;document.body.classList.toggle('flip',!!m);if(menuSun){menuSun.intensity=m?1.5*LP:0;menuAmb.intensity=m?.4*LP:0;menuSun.position.set(x-3,P.y+6,z-7);menuSun.target.position.set(x,P.y+.8,z)}}
 for(const c of chunks)c.g.visible=c.s0<P.s+B.far+10&&c.s0+50>P.s-45;
 if(au){const t=au.c.currentTime,n=mode==='play'?P.v/30:0;au.wind.g.gain.setTargetAtTime(n*n*.35,t,.1);au.wind.fl.frequency.setTargetAtTime(350+n*900,t,.1);au.tyre.g.gain.setTargetAtTime(P.air?0:n*(au.rollG?.08:.3),t,.05);
  const gr=mode==='play'&&!paused&&!P.air&&P.crashT<=0?1:0,gs=(RT&&RT.surf==='gravel'?1:.6)*(P.skid*.5+(inp.b?.35:0)+P.sl*.7+.5)*(RT&&RT.winter?.4:1);
  au.gravel.g.gain.setTargetAtTime(gr*n*(au.gravel.real?(au.rollG?.4:.75):.16)*gs,t,.08);
  if(au.rollG&&au.rollR&&au.free){const gv=RT&&RT.surf==='gravel',rn=Math.min(1,n*1.3),sk=1+P.skid*.4+(inp.b?.3:0),ped=mode==='play'&&inp.y>0,cs=!ped?Math.min(1,P.v/1.5):0;
   au.rollG.g.gain.setTargetAtTime(gr*rn*(gv?.9:.35)*sk,t,.1);au.rollR.g.gain.setTargetAtTime(gr*rn*(gv?.35:.9)*sk,t,.1);
   au.rollG.s.playbackRate.setTargetAtTime(.75+.6*n,t,.1);au.rollR.s.playbackRate.setTargetAtTime(.75+.6*n,t,.1);
   au.free.g.gain.setTargetAtTime(gr*cs*(.25+.75*rn)*1.1,t,.15);au.free.s.playbackRate.setTargetAtTime(.7+.9*n,t,.1)}au.gravel.real||au.gravel.fl.frequency.setTargetAtTime(2200+n*1800,t,.1);musicCtl(n);
  au.forest.g.gain.setTargetAtTime(au.forest.real?(mode==='play'?.55:.45):(mode==='play'?.05+.02*Math.sin(performance.now()/3000):.04),t,.5);au.forest.real||au.forest.fl.frequency.setTargetAtTime(900+300*Math.sin(performance.now()/4100),t,.3);
  let sw=0;if(RT&&RT.ditch&&mode==='play'&&!paused){const sd=smooth(35,70,P.s)*(1-smooth(LEN-45,LEN-10,P.s));sw=sd*Math.max(0,1-Math.abs(P.d-(HW+1.2))/9)}au.stream.g.gain.setTargetAtTime(sw*(au.stream.real?.9:.13),t,.3);au.stream.real||au.stream.fl.frequency.setTargetAtTime(1700+300*Math.sin(performance.now()/700),t,.1);
  au.birdT-=dt;if(au.birdT<=0&&!au.forest.real){au.birdT=3+Math.random()*7;if(mode!=='over'){const b=au.c.currentTime,f=2400+Math.random()*1500,k=2+(Math.random()*3|0);for(let q=0;q<k;q++){const o=au.c.createOscillator(),g=au.c.createGain(),tt=b+q*.13;o.type='sine';o.frequency.setValueAtTime(f,tt);o.frequency.exponentialRampToValueAtTime(f*1.35,tt+.07);g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(.018,tt+.02);g.gain.exponentialRampToValueAtTime(.0001,tt+.09);o.connect(g).connect(au.out);o.start(tt);o.stop(tt+.1)}}}}
 if(mode==='play'){
  $('kmh').textContent=Math.round(P.v*3.6);
  const cg=$('chg');cg.style.visibility=P.charge>0?'visible':'hidden';cg.firstChild.style.width=Math.round(P.charge*100)+'%';cg.firstChild.style.background=P.charge>=1?'var(--hot)':'';
  const wb=$('wb');wb.style.visibility=P.wa>0?'visible':'hidden';wb.lastChild.style.left=clamp(P.wa/1.45*100,0,100)+'%';wb.lastChild.style.background=Math.abs(P.wa-.8)<.2?'var(--ok)':'var(--hot)';
  let tt='';if(P.air){const mk=P.tk.indexOf(P.tq);if(P.tq>.5)tt=KN[mk];if(Math.abs(P.spin)>.6)tt=(tt?tt+' + ':'')+'Spin '+Math.round(Math.abs(P.spin)*57.3)+'°'}
  $('wtx').textContent=P.wt>.05?`WHEELIE ${P.wt.toFixed(1)} s`:tt;
  $('score').textContent=Math.round(P.score);
  $('time').textContent=clock(P.time);$('dist').textContent=`${Math.max(0,Math.round(LEN-P.s))} m do mety`;
  $('bar').firstChild.style.width=clamp(P.s/LEN*100,0,100)+'%';
  if((mmT+=dt)>.07){mmT=0;drawMini()}
  $('lives').innerHTML=[0,1,2].map(i=>`<span class="${i<P.lives?'':'off'}"></span>`).join('');
  $('hurt').textContent=['','OBITY: słabszy skręt','POŁAMANY: ostatnia szansa',''][hurt];
  if((msgT-=dt)<=0)$('msg').textContent='';
 }
 FX.speed(P.air?P.v*.7:P.v);DROPS.step(dt);FX.render();
}
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const coarse=matchMedia('(pointer:coarse)').matches;
function start(){{const s=$('sum');s&&(s.hidden=true);$('sumBtns').hidden=true}typeof TUT!=='undefined'&&TUT.stop();typeof FAUNA!=='undefined'&&FAUNA.reset();audioInit();au&&au.c.resume();mode='play';P=freshP();trk.reset();paused=false;BK=BS();camera.position.set(cx(0),P.y+3,6);UI.show(null);$('hud').hidden=false;$('vig').classList.toggle('on',!!RT&&!RT.winter);$('touch').hidden=!coarse;say('Jazda!');document.activeElement.blur()}
function menu(){typeof TUT!=='undefined'&&TUT.stop();mode='menu';paused=false;menuArea(RT?RT.area:'rand');UI.show('menu');$('hud').hidden=true;$('vig').classList.remove('on');$('touch').hidden=true;$('go').textContent='Zjeżdżaj'}
function end(won){
 if(typeof MP!=='undefined'&&MP.on){MP.finish(won);return}
 let score=Math.round(P.score)+(won?P.lives*1000+Math.max(0,Math.round((150-P.time)*20)):0),best=0;
 try{best=+localStorage.getItem('stromizna.best')||0;if(score>best)localStorage.setItem('stromizna.best',score)}catch(e){}
 try{const mp=RT&&MAPS.find(x=>x.name===RT.short),lost=Math.max(0,3-P.lives),ms=Math.round((P.time+10*lost)*1000);
  SV.scores.push({n:SV.name||'Kolarz',sc:score,t:Math.round(P.time),w:!!won,d:Math.round(P.s),m:RT?RT.short:'Losowa góra',k:mp?mp.id:'rand',ms:won?ms:0,lost,ts:Date.now()});SV.scores.sort((a,b)=>b.sc-a.sc);SV.scores=SV.scores.slice(0,300);save();
  if(won&&mp&&window.HS&&!(typeof TUT!=='undefined'&&TUT.on))HS.submit({name:SV.name||'Kolarz',map:mp.id,ms,time:Math.round(P.time*1000),lost,version:VERSION,t:Math.floor(Date.now()/1000)})}catch(e){}
 const tl=P.tl||[],tsum=tl.reduce((a,t)=>a+t.p,0),bt=tl.reduce((a,t)=>t.p>a.p?t:a,{p:0,n:''});
 try{if(bt.p>0){const mp=RT&&MAPS.find(x=>x.name===RT.short);(SV.tricks||(SV.tricks=[])).push({n:SV.name||'Kolarz',tr:bt.n,p:bt.p,m:RT?RT.short:'Losowa góra',v:VERSION,ts:Date.now()});SV.tricks.sort((a,b)=>b.p-a.p);SV.tricks=SV.tricks.slice(0,100);save();if(mp&&window.HS&&!(typeof TUT!=='undefined'&&TUT.on))HS.submitTrick({name:SV.name||'Kolarz',map:mp.id,trick:bt.n,pts:bt.p,version:VERSION,t:Math.floor(Date.now()/1000)})}}catch(e){}
 const sumHtml=`<h3>Podsumowanie zjazdu</h3><div class="sumr"><span>Czas</span><b>${clock(P.time)}</b></div><div class="sumr"><span>Życia</span><b>${P.lives} z 3</b></div><div class="sumr"><span>Punkty razem</span><b>${score}</b></div><div class="lbl">Triki (${tl.length}), razem ${tsum} pkt</div>`+(tl.length?'<ul class="suml">'+tl.slice(0,12).map(t=>`<li><span>${t.n.replace(/[&<>]/g,'')}</span><b>+${t.p}</b></li>`).join('')+(tl.length>12?`<li><span>…i ${tl.length-12} innych</span><b></b></li>`:'')+'</ul>':'<p class="chint">Brak trików w tym zjeździe. Skocz (Spacja), a w powietrzu użyj Q i E.</p>');
 LAST={won:!!won,time:P.time,lives:P.lives,score,best:bt,tl:tl.length,dist:Math.round(P.s),map:RT?RT.short:'Losowa góra',img:null};
 try{FX.render();const im=new Image();im.src=renderer.domElement.toDataURL('image/jpeg',.82);LAST.img=im}catch(e){}
 menu();mode='over';$('go').textContent='Jeszcze raz';$('sum').innerHTML=sumHtml;$('sum').hidden=false;$('sumBtns').hidden=false;
 $('intro').textContent=(won?`Meta! Czas ${clock(P.time)}, zostało żyć: ${P.lives}.`:`Koniec wyprawy po ${Math.round(P.s)} m.`)+` Wynik: ${score}${score>best?' (nowy rekord)':`, rekord: ${best}`}.`;
}

/* ---------- karta wyniku do udostępnienia (PNG 1080x1350) ---------- */
let LAST=null;
function shareCard(){const L=LAST;if(!L)return null;const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),F="'Barlow Condensed','Arial Narrow',sans-serif";
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1d2b1b');bg.addColorStop(1,'#0c120c');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const im=L.img;if(im&&im.naturalWidth){const k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;g.drawImage(im,(W-w)/2,(H-h)/2,w,h)}
 const sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(8,12,8,.78)');sh.addColorStop(.3,'rgba(8,12,8,.1)');sh.addColorStop(.58,'rgba(8,12,8,.35)');sh.addColorStop(1,'rgba(8,12,8,.92)');g.fillStyle=sh;g.fillRect(0,0,W,H);
 g.textBaseline='alphabetic';g.fillStyle='#f4f1e4';g.font=`italic 900 120px ${F}`;g.fillText('STRO',64,150);const w1=g.measureText('STRO').width;g.fillStyle='#ff5a1f';g.fillText('MIZNA',64+w1,150);
 g.fillStyle='#f4f1e4';g.font=`600 46px ${F}`;g.fillText(L.map.toUpperCase(),68,214);
 g.fillStyle='#ff5a1f';g.fillRect(68,236,150,8);
 g.fillStyle='#c8f04a';g.font=`700 44px ${F}`;g.fillText(L.won?'META':'KONIEC WYPRAWY, '+L.dist+' m',68,H-520);
 g.fillStyle='#f4f1e4';g.font=`italic 900 330px ${F}`;g.fillText(clock(L.time),58,H-250);
 g.font=`600 46px ${F}`;g.fillStyle='rgba(244,241,228,.75)';g.fillText('CZAS ZJAZDU',68,H-200);
 const row=(x,lab,val)=>{g.fillStyle='rgba(244,241,228,.7)';g.font=`600 36px ${F}`;g.fillText(lab,x,H-120);g.fillStyle='#f4f1e4';g.font=`italic 800 76px ${F}`;g.fillText(val,x,H-50)};
 row(68,'PUNKTY',String(L.score));row(430,'ŻYCIA',L.lives+' z 3');
 const bt=L.best&&L.best.p>0?L.best.n.replace(/ \+ /g,' + ').slice(0,18)+' +'+L.best.p:'brak';row(700,'NAJLEPSZY TRIK',bt.length>16?bt.slice(0,16)+'…':bt);
 g.textAlign='right';g.fillStyle='rgba(244,241,228,.55)';g.font=`600 30px ${F}`;g.fillText('thenatoorat1.github.io/stromizna',W-48,H-16);g.textAlign='left';
 return c}
async function shareResult(){const c=shareCard();if(!c){say('Najpierw zjedź trasę');return}
 const blob=await new Promise(r=>c.toBlob(r,'image/png')),name='stromizna-wynik.png',text=`Zjechałem ${LAST.map} w ${clock(LAST.time)}, wynik ${LAST.score} pkt. Pobij mnie: https://thenatoorat1.github.io/stromizna/`;
 try{const f=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text,title:'Stromizna'});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 try{await navigator.clipboard.writeText(text)}catch(e){}}
function rebuild(){seedEl.textContent=RT?'—':seed;buildWorld();P=freshP();camera.position.set(cx(0)+3,P.y+2,-7);if(mode==='over'){mode='menu';$('go').textContent='Zjeżdżaj'}}
$('go').onclick=start;
const markSel=()=>{document.querySelectorAll('[data-b]').forEach(o=>o.setAttribute('aria-pressed',!RT&&+o.dataset.b===biome));document.querySelectorAll('[data-m]').forEach(o=>o.setAttribute('aria-pressed',!!RT&&MAPS[+o.dataset.m].name===RT.bn));document.querySelectorAll('[data-sea]').forEach(o=>o.setAttribute('aria-pressed',+o.dataset.sea===(RT?RT.winter:0)));
 if(curArea)$('intro').textContent=RT?`Prawdziwy teren: ${RT.rabka?'góra Krzywoń, Rabka Trails w Rabce-Zdroju':'Las Chełmiecki koło Nowego Sącza'}, trasa ${RT.bn} (${Math.round(RT.length)} m, spadek ${Math.round(RT.base(0)-RT.base(RT.length))} m).${RT.winter?` Zima, opad ${SNOW_N[RT.winter]}: śnieg ok. ${Math.round(SNOW_D[RT.winter]*100)} cm na nieubitym, na szlaku ubity, więc ślizga i grzęźnie.`:''} Masz trzy życia.`:'Każda góra jest nowa. Masz trzy życia na 1,5 km w dół, a każda wywrotka zostawia kontuzję.'};
const AREAS=[{id:'rand',name:'Losowe góry',sub:'Nowa góra za każdym razem, 1,5 km w dół'},{id:'chel',name:'Las Chełmiec-Rdziostów',sub:'Prawdziwy teren koło Nowego Sącza'},{id:'rabka',name:'Rabka-Zdrój, Krzywoń',sub:'Rabka Trails, enduro MTB'}];
const DIF=['','łatwa','średnia','trudna'],km=m=>(m/1000).toFixed(1).replace('.',',')+' km';
const mk=(cls,html)=>{const b=document.createElement('button');b.className=cls;b.innerHTML=html;b.setAttribute('aria-pressed','false');return b};
const seedEl=document.createElement('span'),routeBtns={rand:[],chel:[],rabka:[]};
{const row=(name,meta,dif)=>mk('trow',`<span><b>${name}</b><small>${meta}</small></span><span class="dif d${dif}">${DIF[dif]}</span>`);
 [['Las',0,2],['Kanion',1,3]].forEach(([n,bi,df])=>{const b=row(n,'1,5 km · losowa góra, zjazd w dół',df);b.dataset.b=bi;b.onclick=()=>{RT=null;biome=bi;rebuild();markSel()};routeBtns.rand.push(b)});
 const rr=row('Góra nr ','1,5 km · losuj nową górę ⟳',2);rr.querySelector('b').appendChild(seedEl);rr.onclick=()=>{RT=null;seed=1+Math.floor(Math.random()*9000);rebuild();markSel()};routeBtns.rand.push(rr);
 MAPS.forEach((m,i)=>{if(m.winter)return;const b=row(m.name,`${km(m.len)} · spadek ${m.drop} m`,m.dif);b.dataset.m=i;b.onclick=()=>{const t=b.querySelector('b');t.textContent=m.name+' …';loadMap(SEAS?m.id+'-zima'+SEAS:m.id).then(r=>{RT=r;biome=0;t.textContent=m.name;rebuild();markSel()}).catch(()=>{t.textContent=m.name+' (błąd wczytania)'})};routeBtns[m.area].push(b)})}
/* pora roku: Lato albo zima z trzema poziomami opadu (głębokość śniegu); przełączenie przeładowuje wybraną trasę */
let SEAS=0;
const seasBar=document.createElement('div');seasBar.id='seas';seasBar.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px';
['☀ Lato','❄ Lekki opad','❄ Średni opad','❄ Zawieje'].forEach((n,i)=>{const b=mk('',n);b.dataset.sea=i;b.style.cssText='padding:9px 4px;font-size:13.5px;line-height:1.15';b.onclick=()=>{SEAS=i;SV.sea=i;try{save()}catch(e){}const cur=RT&&MAPS.find(x=>x.name===RT.bn);if(cur)loadMap(i?cur.id+'-zima'+i:cur.id).then(r=>{RT=r;biome=0;rebuild();markSel()});else markSel()};seasBar.appendChild(b)});
SEAS=Math.max(0,Math.min(3,SV.sea|0));
let curArea=null;
function menuArea(a){curArea=a;const t=$('tlist'),ms=$('mtns');ms.hidden=!!a;t.hidden=!a;$('goRow').hidden=!a;t.innerHTML='';
 if(!a){$('mTitle').textContent='Wybierz górę';$('intro').textContent='Wybierz górę, a potem trasę. Masz trzy życia, a każda wywrotka zostawia kontuzję.';return}
 const A=AREAS.find(x=>x.id===a);$('mTitle').textContent=A.name;if(a!=='rand')t.appendChild(seasBar);routeBtns[a].forEach(b=>t.appendChild(b));markSel()}
function menuBack(){if(curArea)menuArea(null);else{UI.go('char');charStep(2)}}
{const ms=$('mtns');AREAS.forEach(A=>{const n=routeBtns[A.id].length,b=mk('mtn',`<span><b>${A.name}</b><small>${A.sub}</small></span><span class="n">${A.id==='rand'?'3 opcje':n===1?'1 trasa':n+' trasy'} ›</span>`);b.onclick=()=>{menuArea(A.id);if((RT?RT.area:'rand')!==A.id)routeBtns[A.id][0].click()};ms.appendChild(b)})}
rebuild();
loadMap(SEAS?'pascia-gora-access-zima'+SEAS:'pascia-gora-access').then(r=>{RT=r;biome=0;rebuild();markSel()}).catch(()=>{});
if(THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/rider.glb?v='+VERSION,g=>{riderModel=riderRig(g,SV.gear);bike.useModel(riderModel)},undefined,e=>console.warn('model kolarza nie wczytany',e));
if(THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/frame.glb?v='+VERSION,g=>{patchHue(g.scene,HUEU.f);frameGltf=g;bike.useFrame(g);bikeShine(bike.root)},undefined,e=>console.warn('rama nie wczytana',e));
let last=performance.now();
renderer.setAnimationLoop(now=>{const rdt=(now-last)/1000,dt=clamp(rdt,0,.05);last=now;FX.adapt(rdt,mode==='play'&&!paused&&!P.air&&P.crashT<=0);frame(dt)});
window.__g={get P(){return P},get T(){return T},get mode(){return mode},step,start,trailAng,end};

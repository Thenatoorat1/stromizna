/* Ekrany: tytuł, kreator postaci, hiscore, ustawienia, credits, pauza. Wczytywany po game.js (współdzieli globalne). */
/* przestarzały index.html z pamięci podręcznej (np. Safari): przeładuj raz z nowym adresem */
if(!document.getElementById('gtabs')&&!/[?&]r=/.test(location.search)){location.replace(location.pathname+'?r='+Date.now()+location.hash);throw new Error('reload')}
const UI=(()=>{
 const SCR=['title','char','scores','settings','credits','pause','menu','learn','mp'];
 let ret='title',bikeEdit=false,bikeRet='pause';const DESK=matchMedia('(min-width:900px) and (min-height:600px) and (min-aspect-ratio:11/10)');
 const show=id=>{for(const s of SCR)$(s).hidden=s!==id;if(id!=='char'){document.body.classList.remove('lower');CAMF.set(null)}$('bMenu').hidden=!(mode==='play'&&id===null)};
 const go=id=>{show(id);if(id==='scores')renderScores();if(id==='char')renderChar();if(id==='settings')renderSet();if(id==='credits')$('credVer').textContent='Wersja '+VERSION};
 /* dźwięk */
 const applyAudio=()=>{$('bMute').textContent=SV.muted?'🔇':'🔊';if(au){au.out.gain.value=SV.muted?0:SV.sv/100;au.mus.gain.value=.2*SV.mv/100;if(au.mg)au.mg.gain.value=SV.muted?0:SV.mv/100;if(au.mel)musicCtl(0)}};
 const quality=()=>FX.apply();
 $('bMute').onclick=()=>{SV.muted=!SV.muted;save();applyAudio();audioInit();au&&au.c.resume()};
 /* pauza */
 const pause=()=>{if(mode!=='play')return;paused=true;go('pause')};
 const resume=()=>{paused=false;show(null);$('bMenu').hidden=false};
 $('bMenu').onclick=()=>paused?resume():pause();
 $('pResume').onclick=resume;
 $('pSet').onclick=()=>{ret='pause';go('settings')};
 $('pRestart').onclick=()=>{start()};
 $('pRoute').onclick=()=>{TUT.stop();paused=false;mode='menu';$('hud').hidden=true;$('touch').hidden=true;$('back').hidden=true;rebuild();menuArea(null);go('menu')};
 $('pBike').onclick=()=>{bikeRet='pause';bikeEdit=true;go('char');charStep(2)};
 $('pMain').onclick=()=>{TUT.stop();paused=false;mode='menu';$('hud').hidden=true;$('touch').hidden=true;$('back').hidden=true;rebuild();go('title')};
 $('sShare').onclick=()=>shareResult();
 $('sRoute').onclick=()=>menuArea(null);
 $('sMain').onclick=()=>{$('sum').hidden=true;$('sumBtns').hidden=true;$('pMain').onclick()};
 $('sBike').onclick=()=>{bikeRet='menu';bikeEdit=true;go('char');charStep(2)};
 /* tytuł */
 $('mStart').onclick=()=>{audioInit();au&&au.c.resume();go('char')};
 $('mHi').onclick=()=>go('scores');
 $('mSet').onclick=()=>{ret='title';go('settings')};
 $('mCred').onclick=()=>go('credits');
 $('hBack').onclick=$('crBack').onclick=()=>go('title');
 $('sBack').onclick=()=>go(ret);
 $('rBack').onclick=()=>menuBack();
 $('cBack').onclick=()=>{if(bikeEdit){bikeEdit=false;go(bikeRet);return}if(cst>0)charStep(cst-1);else go('title')};
 $('cNext').onclick=()=>{SV.name=($('pname').value||'').trim().slice(0,14);save();if(cst<2){charStep(cst+1);return}BK=BS();if(bikeEdit){bikeEdit=false;start();return}menuArea(null);go('menu')};
 /* hiscore */
 const clk=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* Hiscore: lokalny + globalny (Firestore REST). Wynik trasy = czas + 10 s za stracone życie. Triki: najlepszy pojedynczy trik z zjazdu.
    KONFIGURACJA BAZY W JEDNYM MIEJSCU: wpisz project id i klucz webowy nowego projektu Firebase Stromizny. Puste = tylko lista lokalna. */
 const HS_CFG={project:'stromizna-58d82',key:'AIzaSyCIBbWWBz_EG0_HvGxo_6MCtP986FV2h5Y'};window.HS_CFG=HS_CFG;
 const FBU='https://firestore.googleapis.com/v1/projects/'+HS_CFG.project+'/databases/(default)/documents',HSQ='stromizna.hsq2',ON=!!(HS_CFG.project&&HS_CFG.key);
 try{localStorage.removeItem('stromizna.hsq')}catch(e){}
 const coll=id=>'stromizna_'+id.replace(/-/g,'_'),TRK='stromizna_tricks';
 const fmt=ms=>{const t=Math.round(ms/100)/10,m=Math.floor(t/60);return m+':'+(t-m*60).toFixed(1).padStart(4,'0')};
 let hsTab='g',hsMap=null,hsCache={},hsBusy=false;
 const S=v=>({stringValue:String(v)}),I=v=>({integerValue:String(v|0)});
 function fbSend(r){const f=r.q==='t'?{name:S(String(r.name).slice(0,14)),map:S(r.map),trick:S(String(r.trick).slice(0,40)),pts:I(r.pts),version:S(String(r.version).slice(0,12)),t:I(r.t)}:{name:S(String(r.name).slice(0,14)),map:S(r.map),ms:I(r.ms),time:I(r.time),lost:I(r.lost),version:S(String(r.version).slice(0,12)),t:I(r.t)};
  return fetch(FBU+'/'+(r.q==='t'?TRK:coll(r.map))+'?key='+HS_CFG.key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:f})}).then(x=>{if(!x.ok)throw x.status})}
 const getQ=()=>{try{const q=JSON.parse(localStorage.getItem(HSQ)||'[]');return Array.isArray(q)?q:[]}catch(e){return[]}};
 const setQ=q=>{try{localStorage.setItem(HSQ,JSON.stringify(q.slice(-30)))}catch(e){}};
 let flushing=false;
 function flushQ(){if(!ON||flushing)return;if(!getQ().length)return;flushing=true;
  (function nx(){const q=getQ(),r=q[0];if(!r){flushing=false;hsCache={};return}fbSend(r).then(()=>{const c=getQ();c.shift();setQ(c);nx()}).catch(()=>{flushing=false})})()}
 function submit(r){if(!ON)return;const q=getQ();q.push(r);setQ(q);flushQ()}
 const submitTrick=r=>submit(Object.assign({q:'t'},r));
 const gv=(f,k)=>f[k]?(f[k].stringValue!==undefined?f[k].stringValue:+f[k].integerValue):'';
 function fbTop(id){const tr=id===TRK;return fetch(FBU+':runQuery?key='+HS_CFG.key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:tr?TRK:coll(id)}],orderBy:[{field:{fieldPath:tr?'pts':'ms'},direction:tr?'DESCENDING':'ASCENDING'}],limit:300}})}).then(x=>{if(!x.ok)throw x.status;return x.json()}).then(a=>{const seen={},out=[];for(const o of a){if(!o.document)continue;const f=o.document.fields||{};const r=tr?{name:gv(f,'name'),trick:gv(f,'trick'),pts:gv(f,'pts'),map:gv(f,'map'),version:gv(f,'version')}:{name:gv(f,'name'),ms:gv(f,'ms'),time:gv(f,'time'),lost:gv(f,'lost'),version:gv(f,'version')};const key=tr?r.name+'|'+r.trick+'|'+r.pts:r.name;if(seen[key])continue;seen[key]=1;out.push(r)}return out.slice(0,tr?20:50)})}
 const mineName=()=>SV.name||'Kolarz';
 const mapNm=id=>(MAPS.find(m=>m.id===id)||{name:id}).name;
 function rows(a,glob){return '<table><tr><th>#</th><th>Gracz</th><th>Wynik</th>'+(glob?'<th>Wersja</th>':'')+'</tr>'+a.map((r,i)=>`<tr class="${r.name===mineName()?'me':''}"><td>${i+1}</td><td>${esc(r.name)}</td><td>${fmt(r.ms)}<small>czas ${fmt(r.time)}${r.lost?` · stracone życia: ${r.lost}`:''}</small></td>${glob?`<td>${esc(r.version||'')}</td>`:''}</tr>`).join('')+'</table>'}
 function trows(a,glob){return '<table><tr><th>#</th><th>Gracz</th><th>Trik</th><th>Pkt</th></tr>'+a.map((r,i)=>`<tr class="${r.name===mineName()?'me':''}"><td>${i+1}</td><td>${esc(r.name)}</td><td>${esc(r.trick)}<small>${esc(glob?mapNm(r.map):r.map)}${r.version?' · wersja '+esc(r.version):''}</small></td><td>${r.pts}</td></tr>`).join('')+'</table>'}
 const OFFMSG='<p>Lista globalna zostanie włączona, gdy baza będzie gotowa. Na razie działają listy lokalne, a nowe wyniki z tego urządzenia nie są jeszcze wysyłane.</p>';
 function renderScores(){const el=$('hs'),sel=$('hsMap');
  if(!sel.options.length){MAPS.forEach(m=>sel.add(new Option(m.name,m.id)));sel.add(new Option('Losowe góry (tylko lokalnie)','rand'));sel.onchange=()=>{hsMap=sel.value;renderScores()}}
  if(!hsMap){const m=RT&&MAPS.find(x=>x.name===RT.short);hsMap=m?m.id:MAPS[0].id}
  sel.value=hsMap;document.querySelectorAll('#hsTabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t===hsTab);b.onclick=()=>{hsTab=b.dataset.t;renderScores()}});
  const tricks=hsTab[0]==='t';sel.hidden=tricks;$('hsRule').textContent=tricks?'Najlepszy pojedynczy trik z każdego zjazdu. Top 20 ze wszystkich tras.':'Wynik to czas zjazdu plus 10 s za każde stracone życie. Wygrywa najniższy.';
  const mapName=hsMap==='rand'?'Losowa góra':mapNm(hsMap);
  if(hsTab==='tl'){const a=(SV.tricks||[]).slice(0,20).map(r=>({name:r.n,trick:r.tr,pts:r.p,map:r.m,version:r.v}));el.innerHTML=a.length?trows(a,false):'<p>Nie masz jeszcze zapisanych trików. Skocz i zrób trik w powietrzu.</p>';return}
  if(hsTab==='l'||(hsTab==='g'&&hsMap==='rand')){const a=SV.scores.filter(r=>r.w&&r.ms&&(r.k?r.k===hsMap:r.m===mapName)).sort((x,y)=>x.ms-y.ms).slice(0,50).map(r=>({name:r.n,ms:r.ms,time:r.t*1000,lost:r.lost|0}));
   el.innerHTML=a.length?rows(a,false):'<p>Na tej trasie nie masz jeszcze ukończonego zjazdu. Dojedź do mety.</p>';return}
  if(!ON){el.innerHTML=OFFMSG;return}
  flushQ();const key=tricks?TRK:hsMap,c=hsCache[key];
  if(c&&c.a&&Date.now()-c.t<60000){el.innerHTML=c.a.length?(tricks?trows(c.a,true):rows(c.a,true)):'<p>Jeszcze nic tu nie ma. Bądź pierwszy!</p>';return}
  el.innerHTML=c&&c.a?(tricks?trows(c.a,true):rows(c.a,true)):'<p>Wczytywanie wyników…</p>';
  if(!hsBusy){hsBusy=true;fbTop(key).then(a=>{hsCache[key]={a,t:Date.now()}}).catch(e=>{hsCache[key]={a:null,t:Date.now()-50000,err:1}}).then(()=>{hsBusy=false;if(!$('scores').hidden&&(hsTab==='g'||hsTab==='tg'))renderScores()})}
  if(c&&c.err&&!c.a)el.innerHTML='<p>Lista globalna jest chwilowo niedostępna (brak internetu). Zakładki lokalne działają bez sieci, a Twoje wyniki zostaną wysłane później.</p>'}
 window.HS={submit,submitTrick,flush:flushQ};flushQ();
 /* ustawienia */
 function renderSet(){$('sMus').value=SV.mv;$('sSfx').value=SV.sv;$('sMute').textContent='Dźwięk: '+(SV.muted?'wył.':'wł.');$('sQ').textContent='Grafika: '+({low:'niska (szybsza)',ultra:'ultra (bloom, SSAO, miękkie cienie)'}[SV.q]||'wysoka')}
 $('sMus').oninput=e=>{SV.mv=+e.target.value;save();applyAudio()};
 $('sSfx').oninput=e=>{SV.sv=+e.target.value;save();applyAudio()};
 $('sMute').onclick=()=>{SV.muted=!SV.muted;save();applyAudio();renderSet()};
 $('sQ').onclick=()=>{SV.q=SV.q==='low'?'high':SV.q==='ultra'?'low':'ultra';save();quality();renderSet()};
 /* kreator postaci */
 const PARTS=[
  ['tires','Opony','Decydują o przyczepności w zakrętach i o tym, jak łatwo rower się toczy.',['Miękkie','Dużo przyczepności w zakrętach, ale toczą się wolniej i szybciej tracą prędkość.'],['Twarde','Szybciej się toczą i lepiej trzymają prędkość, ale słabiej trzymają się ziemi w zakrętach.']],
  ['brakes','Hamulce','Siła hamowania na Ctrl lub przycisku „Hamuj”.',['Słabe','Dłuższa droga hamowania, trudniej zatrzymać się przed zakrętem.'],['Mocne','Krótka droga hamowania, możesz hamować później przed zakrętem.']],
  ['fork','Widelec','Przednie zawieszenie. Razem z amortyzatorem decyduje, jak rower przyjmuje nierówności i lądowania.',['Miękki','Lepiej tłumi nierówności i lądowania, ale rower jest trochę mniej żwawy i ma nieco mniej przyczepności.'],['Twardy','Żwawszy, z lepszą przyczepnością i przyspieszeniem, ale gorzej tłumi nierówności i lądowania.']],
  ['shock','Amortyzator','Tylne zawieszenie. Działa razem z widelcem, razem ustalają komfort i żwawość roweru.',['Miękki','Lepiej tłumi nierówności i lądowania, ale rower jest trochę mniej żwawy.'],['Twardy','Żwawszy i szybciej przyspiesza, ale gorzej tłumi nierówności i lądowania.']],
  ['frame','Rama','Waga i sztywność ramy roweru.',['Lekka','Szybciej przyspiesza, łatwiej ruszać po hamowaniu, ale ma nieco mniej przyczepności.'],['Stabilna','Lepiej trzyma tor i przyczepność, ale przyspiesza trochę wolniej.']],
  ['gear','Przełożenie','Jak „długo” działa napęd: czy bardziej liczy się start, czy prędkość na prostej.',['Krótkie','Szybkie przyspieszenie po zakrętach, ale niższa prędkość maksymalna.'],['Długie','Wyższa prędkość maksymalna na prostej, ale wolniejsze rozpędzanie.']]];
 const STATS=[['Przyspieszenie','Jak szybko nabierasz prędkość',()=>BK.acc,.7,1.3],['Prędkość maks.','Jak szybko możesz jechać po prostej',()=>BK.vmax,27,33],['Przyczepność','Jak pewnie jedziesz w zakrętach',()=>BK.grip,.85,1.15],['Hamowanie','Jak szybko się zatrzymasz',()=>BK.brk,.7,1.3],['Amortyzacja','Jak miękko lądujesz i jedziesz po nierównościach',()=>1/BK.cush,.8,1.25],['Toczenie','Jak długo trzymasz prędkość bez pedałowania',()=>1/BK.roll,.8,1.25]];
 const HUES=[0,45,90,135,180,225,270,315];
 const hueCss=(h,r)=>r?`hsl(${(r+h)%360} 85% 52%)`:`hsl(${h} 85% 52%)`;
 function swatches(el,key,base){el.innerHTML='';const U=key==='hr'?HUEU.r:HUEU.f;HUES.forEach(h=>{const b=document.createElement('button');b.style.background=hueCss(h,base);b.title=h?`Odcień ${h}°`:'Oryginał';b.setAttribute('aria-pressed',SV[key]===h);b.onclick=()=>{SV[key]=h;U.value=h*Math.PI/180;save();swatches(el,key,base)};el.appendChild(b)})}
 function renderStats(){BK=BS();$('stats').innerHTML=STATS.map(([n,d,f,a,b])=>{const v=Math.round(Math.max(4,Math.min(100,(f()-a)/(b-a)*100)));return `<div class="st2"><div class="sn"><span>${n}</span><span>${v}</span></div><div class="sd">${d}</div><i><b style="width:${v}%"></b></i></div>`}).join('')}
 const poleOn=(el,v)=>{const [l,r]=el.querySelectorAll('.poles div');l.classList.toggle('on',v<46);r.classList.toggle('on',v>54)};
 let cst=0;const TT=['Kim jesteś?','Kask, strój i kolory','Ustaw rower'];
 function charStep(n){cst=Math.max(0,Math.min(2,n));$('char').classList.toggle('g1',cst===1);for(let i=0;i<3;i++)$('cs'+i).hidden=i!==cst;[...$('cSteps').children].forEach((e,i)=>{e.className=i===cst?'on':i<cst?'done':''});$('cTitle').textContent=TT[cst];$('char').classList.toggle('tall',cst===2);$('cNext').textContent=cst<2?'Dalej':bikeEdit?'Zatwierdź i zacznij zjazd od nowa':'Dalej: wybierz trasę';$('cBack').textContent=bikeEdit?'Wróć do pauzy':cst?'Wstecz':'Menu główne';if(cst===0)CAMF.set(null);else if(cst===1)CAMF.set(GFOC[[...$('gtabs').children].findIndex(e=>e.classList.contains('on'))]||'head');else CAMF.set('bike');CAMF.sh=cst===2?.09:.22;const b=document.querySelector('#char .box');if(b)b.parentElement.scrollTop=0}
 window.charStep=charStep;
 /* kask i strój: wybór z katalogów w gear.js, zapis w SV.gear (indeksy) */
 const hueOf=i=>{const h={};palCol(i).getHSL(h);return Math.round(h.h*360)};
 function gearSet(k,v){SV.gear[k]=v;SV.hr=SV.gear.j>=0?(hueOf(SV.gear.j)-45+360)%360:0;if(HUEU)HUEU.r.value=SV.hr*Math.PI/180;save();if(riderModel)riderModel.setGear(SV.gear);renderGear()}
 function chipRow(el,list,cur,k){el.innerHTML='';list.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.className=i===cur?'on':'';b.setAttribute('aria-pressed',i===cur);b.onclick=()=>gearSet(k,i);el.appendChild(b)})}
 function palRow(el,cur,k,orig){el.innerHTML='';const add=(i,col,t)=>{const b=document.createElement('button');b.style.background=col;b.title=t;b.className=(i===cur?'on ':'')+(i<0?'orig':'');b.setAttribute('aria-pressed',i===cur);b.onclick=()=>gearSet(k,i);el.appendChild(b)};
  if(orig)add(-1,'','Oryginał');GEAR_PAL.forEach((c,i)=>add(i,c[1],c[0]))}
 const FROW={gPc:'body',swF:'frame',gHc:'head',gHp:'head',gHv:'head',gHel:'head',gJ:'body',gP:'legs',gA:'arms',gOut:'body'};
 function renderGear(){const G=SV.gear;
  chipRow($('gHel'),HELMETS.map(h=>h.n),G.h,'h');$('gHelD').textContent=HELMETS[G.h].d;
  palRow($('gHc'),G.hc,'hc');{const on=!!HELMETS[G.h].gog;$('gHv').hidden=!on;$('gHv').previousElementSibling.hidden=!on}chipRow($('gHp'),HEL_PATTERNS,G.hp,'hp');
  $('gHv').innerHTML='';HEL_VISORS.forEach((v,i)=>{const b=document.createElement('button');b.style.background=v[1];b.title=v[0];b.className=i===G.hv?'on':'';b.setAttribute('aria-pressed',i===G.hv);b.onclick=()=>gearSet('hv',i);$('gHv').appendChild(b)});
  const o=$('gOut');o.innerHTML='';OUTFITS.forEach(f=>{const b=document.createElement('button');b.textContent=f.n;const on=f.j===G.j&&f.p===G.p&&f.a===G.a;b.className=on?'on':'';b.onclick=()=>{SV.gear.p=f.p;SV.gear.a=f.a;gearSet('j',f.j)};o.appendChild(b)});
  {const fl=$('fList');fl.innerHTML='';FRAMES.forEach((p,i)=>{const b=document.createElement('button');b.className=G.fr===i?'on':'';b.innerHTML=`<b>${p.n}</b><small>${p.b} · ${p.sp} · ${p.st}</small><span>${p.d}</span>`;b.onclick=()=>{CAMF.set('frame');SV.gear.fr=i;save();frameApply(bike,SV.gear);renderGear()};fl.appendChild(b)})}
  palRow($('gJ'),G.j,'j',1);palRow($('gP'),G.p,'p',1);palRow($('gA'),G.a,'a',1);renderProt();renderParts()}

 const PSHORT=['Brak','Lekkie','Enduro','Zjazd'];
 function protSet(arr){SV.gear.pr=arr;save();if(riderModel)riderModel.setGear(SV.gear);renderGear()}
 function renderProt(){const G=SV.gear,set=$('gPrSet');set.innerHTML='';PROT_LIST.forEach((p,i)=>{const b=document.createElement('button');b.textContent=PSHORT[i];b.className=G.pr.every(v=>v===i)?'on':'';b.onclick=()=>{CAMF.set('body');protSet(PROT_CATS.map(()=>i))};set.appendChild(b)});
  const box=$('gPr');box.innerHTML='';PROT_CATS.forEach((c,ci)=>{const r=document.createElement('div');r.className='prow';r.innerHTML='<i>'+c.n+'</i>';const ch=document.createElement('div');ch.className='chips';
   PROT_LIST.forEach((p,i)=>{const b=document.createElement('button');b.textContent=PSHORT[i];b.title=p.d;b.className=G.pr[ci]===i?'on':'';b.onclick=()=>{CAMF.set(c.foc);const a=G.pr.slice();a[ci]=i;protSet(a)};ch.appendChild(b)});r.appendChild(ch);box.appendChild(r)});
  const sh=$('gSh');sh.innerHTML='';SHOES.forEach((p,i)=>{const b=document.createElement('button');b.className=G.sh===i?'on':'';b.innerHTML=`<b>${p.n}</b>${p.b?`<small>${p.b} · ${p.sp} · ${p.st}</small>`:''}<span>${p.d}</span>`;b.onclick=()=>{CAMF.set('feet');SV.gear.sh=i;save();if(riderModel)riderModel.setGear(SV.gear);renderGear()};sh.appendChild(b)});
  palRow($('gPc'),G.pc,'pc');const used=[...new Set(G.pr)].filter(i=>i>0).map(i=>PROT_LIST[i]);$('gPrD').textContent=used.length?used.map(p=>p.n+' ('+p.b+', '+p.sp+', '+p.st+'): '+p.d).join(' '):'Dodatkowe ochraniacze nakładają się na to, co rowerzysta ma już w stroju.'}
 let bcat=0,bsp='';
 function renderParts(){const G=SV.gear,cat=BIKE_CATS[bcat];
  chipRow($('bCat'),BIKE_CATS.map(c=>c.n),bcat,'__');$('bCat').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{bcat=i;CAMF.set(BIKE_CATS[i].foc);renderParts()});
  const sp=$('bSp');sp.innerHTML='';['Wszystkie',...SPORTS].forEach(n=>{const b=document.createElement('button');b.textContent=n;const on=(n==='Wszystkie'?'':n)===bsp;b.className=on?'on':'';b.onclick=()=>{bsp=n==='Wszystkie'?'':n;renderParts()};sp.appendChild(b)});
  const L=$('bList');L.innerHTML='';cat.list.forEach((p,i)=>{if(bsp&&p.sp!==bsp&&i!==G.b[bcat])return;const b=document.createElement('button');b.className=G.b[bcat]===i?'on':'';b.innerHTML=`<b>${p.n}</b><small>${p.b} · ${p.sp} · ${p.st}</small><span>${p.d}</span>`;
   b.onclick=()=>{CAMF.set(cat.foc);const a=G.b.slice();a[bcat]=i;SV.gear.b=a;Object.assign(SV.bike,bikeSetSliders(SV.gear));save();applyBikeParts(bike,SV.gear);$('parts').querySelectorAll('input').forEach(i=>{i.value=SV.bike[i.dataset.k];const c=i.closest('.pc');c.querySelector('[data-v]').textContent=i.value;poleOn(c,+i.value)});renderStats();renderParts()};L.appendChild(b)})}

 const GFOC=['head','body','body','frame','bike'];
 function gearTab(n){CAMF.set(GFOC[n]);[...$('gtabs').children].forEach((b,i)=>b.classList.toggle('on',i===n));document.querySelectorAll('#cs1 .gp').forEach(e=>e.hidden=+e.dataset.g!==n)}
 function renderChar(){SV.gear=gearClean(SV.gear);$('pname').value=SV.name;swatches($('swF'),'hf',0);
  $('gtabs').innerHTML='';['Kask','Strój','Ochrona','Rama','Części'].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>gearTab(i);$('gtabs').appendChild(b)});gearTab(0);renderGear();
  $('parts').innerHTML=PARTS.map(([k,n,w,l,r])=>`<div class="pc" data-c="${k}"><div class="ph"><span>${n}</span><em data-v="${k}">${SV.bike[k]}</em></div><div class="pw">${w}</div><input type="range" min="0" max="100" data-k="${k}" value="${SV.bike[k]}"><div class="poles"><div><b>◀ ${l[0]}</b>${l[1]}</div><div><b>${r[0]} ▶</b>${r[1]}</div></div></div>`).join('');
  const GR=[['Koła i hamulce',['tires','brakes']],['Zawieszenie',['fork','shock']],['Rama i napęd',['frame','gear']]];
  $('parts').querySelectorAll('.pc').forEach(c=>{c.dataset.g=GR.findIndex(g=>g[1].includes(c.dataset.c))});
  const tab=n=>{[...$('ptabs').children].forEach((b,i)=>b.classList.toggle('on',i===n));$('parts').querySelectorAll('.pc').forEach(c=>c.classList.toggle('hid',+c.dataset.g!==n))};
  $('ptabs').innerHTML='';GR.forEach((g,i)=>{const b=document.createElement('button');b.textContent=g[0];b.onclick=()=>tab(i);$('ptabs').appendChild(b)});tab(0);
  $('parts').querySelectorAll('.pc').forEach(c=>poleOn(c,SV.bike[c.dataset.c]));
  const PF={tires:'wheelF',brakes:'brakes',fork:'fork',shock:'shock',frame:'frame',gear:'drive'};
  $('parts').querySelectorAll('.pc').forEach(c=>{const f=()=>CAMF.set(PF[c.dataset.c]);c.addEventListener('pointerdown',f);c.addEventListener('focusin',f)});
  $('parts').querySelectorAll('input').forEach(i=>i.oninput=()=>{SV.bike[i.dataset.k]=+i.value;const c=i.closest('.pc');c.querySelector('[data-v]').textContent=i.value;poleOn(c,+i.value);save();renderStats()});renderStats();charStep(0)}
 ['gHel','gHc','gHp','gHv','gOut','gJ','gP','gA','gPc','swF'].forEach(id=>$(id).addEventListener('pointerdown',()=>CAMF.set(FROW[id])));
 $('pname').oninput=()=>{SV.name=$('pname').value.slice(0,14);save()};
 /* start */
 applyAudio();quality();try{applyBikeParts(bike,SV.gear)}catch(e){}
 return{show,go,pause,resume};
})();

/* Tutorial sterowania: kroki na żywo w grze, zapamiętany w SV.tut */
const TUT=(()=>{
 const K=!coarse,steps=[
  {t:'Jazda i skręcanie',d:K?'Trzymaj W (lub ↑), żeby pedałować, i skręcaj klawiszami A / D (lub ←/→). Przejedź kawałek trasy.':'Joystick po lewej: pchnij do przodu, żeby pedałować, i na boki, żeby skręcać. Przejedź kawałek trasy.',ok:(i,P,c)=>P.s>c.s0+30},
  {t:'Hamowanie',d:K?'Przytrzymaj Ctrl, żeby zahamować przed zakrętem.':'Przytrzymaj przycisk „Hamuj”, żeby zahamować przed zakrętem.',ok:(i,P,c)=>i.b?(c.h=(c.h||0)+c.dt)>.5:false},
  {t:'Skok',d:K?'Przytrzymaj Spację, żeby naładować skok (pasek pod rowerzystą), i puść, żeby wybić się w górę.':'Przytrzymaj „Skok”, żeby naładować, i puść, żeby wybić się w górę.',ok:(i,P)=>P.air&&P.airT>.15},
  {t:'Jazda na tylnym kole',d:K?'Przytrzymaj S (lub ↓) na prostej, żeby podnieść przednie koło. Pilnuj paska równowagi.':'Pociągnij joystick do tyłu na prostej, żeby podnieść przednie koło. Pilnuj paska równowagi.',ok:(i,P)=>P.wa>.3},
  {t:'Triki w powietrzu',d:K?'W locie naciśnij E (obrót) lub trzymaj Q i kierunek (figury). Udany trik daje chwilowe przyspieszenie. Ląduj prosto!':'W locie dotknij „Trik E” (obrót) lub „Trik Q” z kierunkiem (figury). Udany trik daje przyspieszenie. Ląduj prosto!',ok:(i,P)=>P.air&&(i.e||i.q)}
 ];
 let on=false,st=0,c={};
 const el=$('tut');
 const draw=()=>{const f=st>=steps.length;$('tutN').textContent=f?'Gotowe':'Tutorial '+(st+1)+' / '+steps.length;
  $('tutT').textContent=f?'Wszystko jasne!':steps[st].t;
  $('tutD').textContent=f?(K?'Wskazówki: T wraca na trasę, N włącza lub wyłącza muzykę, Esc robi pauzę. Teraz zaczynamy prawdziwy zjazd.':'Wskazówki: przycisk „Wróć na trasę” pojawia się, gdy zjedziesz z trasy, a ☰ otwiera pauzę. Teraz zaczynamy prawdziwy zjazd.'):steps[st].d;
  $('tutB').style.width=Math.round(100*Math.min(st,steps.length)/steps.length)+'%';$('tutNext').textContent=f?'Jedziemy!':'Dalej';$('tutSkip').hidden=f};
 const next=()=>{st++;c={s0:P.s,dt:0};draw()};
 const finish=()=>{on=false;el.hidden=true;SV.tut=1;save();start()};
 return{
  begin(){on=true;st=0;c={s0:P.s,dt:0};el.hidden=false;draw()},
  get on(){return on},
  tick(inp,dt){if(!on||paused||mode!=='play')return;P.lives=3;P.time=0;c.dt=dt;if(st<steps.length&&!c.adv&&steps[st].ok(inp,P,c)){c.adv=1;$('tutB').style.width='100%';setTimeout(()=>{if(on)next()},450)}},
  next(){if(st>=steps.length)finish();else next()},finish,stop(){on=false;el.hidden=true}
 };
})();
$('tutNext').onclick=()=>TUT.next();$('tutSkip').onclick=()=>TUT.finish();
{const go0=$('go');go0.onclick=()=>{start();if(!SV.tut)TUT.begin()}}
$('sTut').onclick=()=>{SV.tut=0;save();$('sTut').textContent='Tutorial: pokaże się przy następnym starcie'};
const TRN=(()=>{
 const K=!coarse,Q=K?'Q':'„Trik Q”',E=K?'E':'„Trik E”';
 const kb=t=>`<kbd>${t}</kbd>`;
 const TRICKS=[
  {id:'jump',n:'Skok',p:'ok. 100 pkt za sekundę lotu',how:K?`Przytrzymaj ${kb('Spacja')} (pasek ładowania pod rowerzystą) i puść tuż przy krawędzi hopki.`:`Przytrzymaj ${kb('Skok')} (pasek ładowania) i puść tuż przy krawędzi hopki.`,when:'Ładuj skok podczas najazdu, puść dokładnie przy końcu rampy. Im dłużej ładujesz (do pełna), tym wyżej polecisz.',tip:'Skok jest podstawą wszystkich trików: im dłużej w powietrzu, tym więcej czasu na trik.',anim:'jump'},
  {id:'wheelie',n:'Wheelie',p:'200 pkt za sekundę (od 0,6 s)',how:K?`Na prostej przytrzymaj ${kb('S')} (lub ${kb('↓')}).`:'Na prostej pociągnij joystick do tyłu.',when:'Na ziemi, przy średniej prędkości. Pasek równowagi pokazuje kąt przedniego koła.',tip:'Trzymaj pasek w zielonym polu. Za wysoko i rower przewróci się na plecy.',anim:'wheelie'},
  {id:'salto',n:'Salto',p:'800 pkt za pełny obrót',how:K?`W powietrzu przytrzymaj ${kb('S')} (salto w tył) lub ${kb('W')} (w przód).`:'W powietrzu pociągnij joystick do tyłu (w tył) lub do przodu (w przód).',when:'Zaraz po wybiciu, gdy jesteś wysoko. Potrzebny duży skok z pełnym naładowaniem.',tip:'Puść, gdy rower jest prawie obrócony do końca i da się go wyrównać do lądowania. Zbyt wolno i lądujesz na plecy lub przez kierownicę.',anim:'flip'},
  {id:'spin',n:'Spin 360',p:'600 pkt za każde 360°',how:K?`W powietrzu przytrzymaj ${kb(E)} i kierunek ${kb('←')} lub ${kb('→')}.`:'W powietrzu przytrzymaj „Trik E” i pchnij joystick w bok.',when:'W środku lotu. Obrót domyka się do pełnych 360° po puszczeniu.',tip:'Puść z zapasem: lądowanie bokiem kończy się wywrotką „Zła rotacja!”.',anim:'spin'},
  {id:'whip',n:'Whip',p:'120 pkt + 350 za sekundę',how:K?`W powietrzu przytrzymaj ${kb(E)} bez kierunku.`:'W powietrzu przytrzymaj „Trik E” bez kierunku.',when:'W najwyższym punkcie skoku. Rower kładzie się bokiem.',tip:'Puść najpóźniej 0,3 s przed lądowaniem, inaczej „Nie zdążyłeś złapać!”.',anim:'whip'},
  {id:'nohand',n:'Bez rąk',p:'150 pkt + 400 za sekundę',how:K?`W powietrzu przytrzymaj ${kb(Q)} bez kierunku.`:'W powietrzu przytrzymaj „Trik Q” bez kierunku.',when:'Gdy jesteś wysoko. Trzymaj ok. sekundy, żeby trik się naliczył.',tip:'Puść 0,3 s przed lądowaniem i złap kierownicę.',anim:'nohand'},
  {id:'super',n:'Superman',p:'260 pkt + 520 za sekundę',how:K?`W powietrzu przytrzymaj ${kb(Q)} i ${kb('W')} (↑).`:'W powietrzu przytrzymaj „Trik Q” i pchnij joystick do przodu.',when:'W środku lotu. Rowerzysta wyciąga się nad ramą.',tip:'Dobrze wygląda i dobrze punktuje, ale potrzebuje czasu: puść wcześniej niż przy innych.',anim:'super'},
  {id:'cancan',n:'Can-can',p:'210 pkt + 450 za sekundę',how:K?`W powietrzu przytrzymaj ${kb(Q)} i ${kb('S')} (↓).`:'W powietrzu przytrzymaj „Trik Q” i pociągnij joystick do tyłu.',when:'W środku lotu. Noga przechodzi nad ramą.',tip:'Puść 0,3 s przed lądowaniem.',anim:'cancan'},
  {id:'table',n:'Tabletop',p:'320 pkt + 560 za sekundę',how:K?`W powietrzu przytrzymaj ${kb(Q)} i ${kb('←')} lub ${kb('→')}.`:'W powietrzu przytrzymaj „Trik Q” i pchnij joystick w bok.',when:'W najwyższym punkcie. Rower kładzie się płasko w bok.',tip:'Najlepiej punktowany trik Q. Puść wcześnie, żeby zdążyć wyprostować rower.',anim:'table'},
  {id:'bonus',n:'Lądowanie i bonusy',p:'Czysto +100, Turbo za trik',how:'Wyląduj równo z kołami w dół, rower ma być równolegle do stoku.',when:'Czyste lądowanie po locie dłuższym niż 0,55 s daje +100 pkt. Każdy udany trik daje turbo, chwilowe przyspieszenie.',tip:'Wywrotki: za wolna lub za szybka rotacja, lądowanie na plecy, przez kierownicę, zbyt twarde lub trzymanie triku przy lądowaniu.',anim:'jump'}];
 let sel=0,on=false,t=0,lift=0,train=false,J=null,prevRT=null;
 const el=id=>$(id);
 function renderList(){el('lList').innerHTML=TRICKS.map((r,i)=>`<button data-i="${i}" class="${i===sel?'on':''}">${r.n}<small>${r.p}</small></button>`).join('');
  el('lList').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;t=0;renderList()});
  const r=TRICKS[sel];el('lDet').innerHTML=`<h3>${r.n}</h3><span class="lk">Jak wykonać</span>${r.how}<span class="lk">Kiedy</span>${r.when}<span class="lk">Na co uważać</span>${r.tip}<span class="lk">Punkty</span>${r.p}`}
 const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const open=()=>{on=true;sel=0;t=0;UI.go('learn');renderList()};
 const close=()=>{on=false;lift=0;P=freshP();UI.go('title')};
 /* animacja pokazowa: bez fizyki, ustawia pola rowerzysty (mode==='menu') */
 function tick(dt){if(!on||mode!=='menu')return;t+=dt;const T=3.6,c=t%T,r=TRICKS[sel].anim;
  P.air=false;P.tk.fill(0);P.te=0;P.spin=0;P.pitch=0;P.wa=0;P.charge=0;P.pw=0;lift=0;P.crouch=0;
  if(r==='wheelie'){P.wa=.75*sm(c/.5)*(1-sm((c-2.8)/.5));return}
  const A=2,t0=.8;
  if(c<t0){P.charge=sm(c/(t0-.1))*.9;return}
  if(c<t0+A){const p=(c-t0)/A,env=Math.min(1,Math.min(p/.14,(1-p)/.2));P.air=true;lift=.7*4*p*(1-p);
   if(r==='nohand')P.tk[0]=env;else if(r==='super')P.tk[1]=env;else if(r==='cancan')P.tk[2]=env;else if(r==='table')P.tk[3]=env;
   else if(r==='whip')P.te=env;else if(r==='spin')P.spin=-Math.PI*2*sm((p-.1)/.7);else if(r==='flip')P.pitch=Math.PI*2*sm((p-.1)/.7);
   else P.pitch=-.15*Math.sin(p*Math.PI);return}
  P.crouch=Math.max(0,1-(c-t0-A)*3)*.8}
 const post=b=>{if(on&&mode==='menu')b.root.position.y+=lift};
 /* trening: prawdziwa gra na stałej górze z hopką, bez życia i bez zapisu */
 function place(){const j=J;P.crashT=0;P.lives=3;P.s=j.s-30;P.d=0;P.y=ground(P.s,0);P.v=12;P.psi=trailAng(P.s);P.vy=0;P.air=false;P.pitch=0;P.spin=0;P.rot=0;P.safe=2;P.charge=0;P.tl=[];P.score=0;P.time=0}
 function begin(){on=false;lift=0;prevRT=RT;RT=null;biome=0;seed=33;rebuild();start();J=T.jumps[1]||T.jumps[0];train=true;place();
  const r=TRICKS[sel];el('trnT').textContent='Trening: '+r.n;el('trnD').innerHTML=r.how+(K?' '+r.when:'');el('trnBar').hidden=false}
 function trainTick(){if(!train)return;if(mode!=='play'){train=false;el('trnBar').hidden=true;RT=prevRT;rebuild();return}
  if(!paused){P.lives=3;P.time=0;P.score=0;if(P.crashT<=0&&P.s>J.s+45)place()}}
 const endTrain=()=>{TUT.stop();paused=false;mode='menu';$('hud').hidden=true;$('touch').hidden=true;$('back').hidden=true;trainTick();open()};
 $('mLearn').onclick=open;$('lBack').onclick=close;$('lTry').onclick=begin;$('trnEnd').onclick=endTrain;
 return{tick,post,trainTick,setT(v){t=v},get on(){return on},get train(){return train}}
})();
UI.go('title');

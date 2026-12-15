/* Ekrany: tytuł, kreator postaci, hiscore, ustawienia, credits, pauza. Wczytywany po game.js (współdzieli globalne). */
const UI=(()=>{
 const SCR=['title','char','scores','settings','credits','pause','menu'];
 let ret='title',bikeEdit=false;const DESK=matchMedia('(min-width:900px) and (min-height:600px) and (min-aspect-ratio:11/10)');
 const show=id=>{for(const s of SCR)$(s).hidden=s!==id;if(id!=='char')document.body.classList.remove('lower');$('bMenu').hidden=!(mode==='play'&&id===null)};
 const go=id=>{show(id);if(id==='scores')renderScores();if(id==='char')renderChar();if(id==='settings')renderSet();if(id==='credits')$('credVer').textContent='Wersja '+VERSION};
 /* dźwięk */
 const applyAudio=()=>{$('bMute').textContent=SV.muted?'🔇':'🔊';if(au){au.out.gain.value=SV.muted?0:SV.sv/100;au.mus.gain.value=.2*SV.mv/100;if(au.mg)au.mg.gain.value=SV.muted?0:SV.mv/100;if(au.mel)musicCtl(0)}};
 const quality=()=>{renderer.setPixelRatio(SV.q==='low'?1:Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight)};
 $('bMute').onclick=()=>{SV.muted=!SV.muted;save();applyAudio();audioInit();au&&au.c.resume()};
 /* pauza */
 const pause=()=>{if(mode!=='play')return;paused=true;go('pause')};
 const resume=()=>{paused=false;show(null);$('bMenu').hidden=false};
 $('bMenu').onclick=()=>paused?resume():pause();
 $('pResume').onclick=resume;
 $('pSet').onclick=()=>{ret='pause';go('settings')};
 $('pRestart').onclick=()=>{start()};
 $('pRoute').onclick=()=>{TUT.stop();paused=false;mode='menu';$('hud').hidden=true;$('touch').hidden=true;$('back').hidden=true;rebuild();menuArea(null);go('menu')};
 $('pBike').onclick=()=>{bikeEdit=true;go('char');charStep(2)};
 $('pMain').onclick=()=>{TUT.stop();paused=false;mode='menu';$('hud').hidden=true;$('touch').hidden=true;$('back').hidden=true;rebuild();go('title')};
 /* tytuł */
 $('mStart').onclick=()=>{audioInit();au&&au.c.resume();go('char')};
 $('mHi').onclick=()=>go('scores');
 $('mSet').onclick=()=>{ret='title';go('settings')};
 $('mCred').onclick=()=>go('credits');
 $('hBack').onclick=$('crBack').onclick=()=>go('title');
 $('sBack').onclick=()=>go(ret);
 $('rBack').onclick=()=>menuBack();
 $('cBack').onclick=()=>{if(bikeEdit){bikeEdit=false;go('pause');return}if(cst>0)charStep(cst-1);else go('title')};
 $('cNext').onclick=()=>{SV.name=($('pname').value||'').trim().slice(0,14);save();if(cst<2){charStep(cst+1);return}BK=BS();if(bikeEdit){bikeEdit=false;start();return}menuArea(null);go('menu')};
 /* hiscore */
 const clk=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* Hiscore: lokalny + globalny (Firestore REST, osobna kolekcja na trasę: stromizna_<id>). Wynik = czas + 10 s za stracone życie, im mniej tym lepiej. */
 const FB={p:'lochy-potwory',k:'AIzaSyBQaOvSN19uWlMm4NEBAg6AJOzOyN9vn'},FBU='https://firestore.googleapis.com/v1/projects/'+FB.p+'/databases/(default)/documents',HSQ='stromizna.hsq';
 const coll=id=>'stromizna_'+id.replace(/-/g,'_');
 const fmt=ms=>{const t=Math.round(ms/100)/10,m=Math.floor(t/60);return m+':'+(t-m*60).toFixed(1).padStart(4,'0')};
 const RMAPS=()=>MAPS.map(m=>({id:m.id,name:m.name}));
 let hsTab='g',hsMap=null,hsCache={},hsBusy=false;
 function fbSend(r){const f={name:{stringValue:String(r.name).slice(0,14)},map:{stringValue:r.map},ms:{integerValue:String(r.ms|0)},time:{integerValue:String(r.time|0)},lost:{integerValue:String(r.lost|0)},version:{stringValue:String(r.version).slice(0,12)},t:{integerValue:String(r.t|0)}};
  return fetch(FBU+'/'+coll(r.map)+'?key='+FB.k,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:f})}).then(x=>{if(!x.ok)throw x.status})}
 const getQ=()=>{try{const q=JSON.parse(localStorage.getItem(HSQ)||'[]');return Array.isArray(q)?q:[]}catch(e){return[]}};
 const setQ=q=>{try{localStorage.setItem(HSQ,JSON.stringify(q.slice(-20)))}catch(e){}};
 let flushing=false;
 function flushQ(){const q=getQ();if(!q.length||flushing)return;flushing=true;
  (function nx(){const r=q[0];if(!r){flushing=false;setQ([]);hsCache={};return}fbSend(r).then(()=>{q.shift();nx()}).catch(()=>{flushing=false;setQ(q)})})()}
 function submit(r){const q=getQ();q.push(r);setQ(q);flushQ()}
 function fbTop(id){return fetch(FBU+':runQuery?key='+FB.k,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:coll(id)}],orderBy:[{field:{fieldPath:'ms'},direction:'ASCENDING'}],limit:300}})}).then(x=>{if(!x.ok)throw x.status;return x.json()}).then(a=>{const seen={},out=[];for(const o of a){if(!o.document)continue;const f=o.document.fields||{},g=k=>f[k]?(f[k].stringValue!==undefined?f[k].stringValue:+f[k].integerValue):'';const r={name:g('name'),ms:g('ms'),time:g('time'),lost:g('lost'),version:g('version')};if(seen[r.name])continue;seen[r.name]=1;out.push(r)}return out.slice(0,50)})}
 const mineName=()=>SV.name||'Kolarz';
 function rows(a,glob){return '<table><tr><th>#</th><th>Gracz</th><th>Wynik</th>'+(glob?'<th>Wersja</th>':'')+'</tr>'+a.map((r,i)=>`<tr class="${r.name===mineName()?'me':''}"><td>${i+1}</td><td>${esc(r.name)}</td><td>${fmt(r.ms)}<small>czas ${fmt(r.time)}${r.lost?` · stracone życia: ${r.lost}`:''}</small></td>${glob?`<td>${esc(r.version||'')}</td>`:''}</tr>`).join('')+'</table>'}
 function renderScores(){const el=$('hs'),sel=$('hsMap');
  if(!sel.options.length){const o=RMAPS();o.forEach(m=>sel.add(new Option(m.name,m.id)));sel.add(new Option('Losowe góry (tylko lokalnie)','rand'));sel.onchange=()=>{hsMap=sel.value;renderScores()}}
  if(!hsMap){const m=RT&&MAPS.find(x=>x.name===RT.short);hsMap=m?m.id:MAPS[0].id}
  sel.value=hsMap;document.querySelectorAll('#hsTabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t===hsTab);b.onclick=()=>{hsTab=b.dataset.t;renderScores()}});
  const mapName=hsMap==='rand'?'Losowa góra':(MAPS.find(m=>m.id===hsMap)||{}).name;
  if(hsTab==='l'||hsMap==='rand'){const a=SV.scores.filter(r=>r.w&&r.ms&&(r.k?r.k===hsMap:r.m===mapName)).sort((x,y)=>x.ms-y.ms).slice(0,50).map(r=>({name:r.n,ms:r.ms,time:r.t*1000,lost:r.lost|0}));
   el.innerHTML=a.length?rows(a,false):'<p>Na tej trasie nie masz jeszcze ukończonego zjazdu. Dojedź do mety.</p>';return}
  flushQ();const c=hsCache[hsMap];
  if(c&&c.a&&Date.now()-c.t<60000){el.innerHTML=c.a.length?rows(c.a,true):'<p>Nikt jeszcze nie ukończył tej trasy. Bądź pierwszy!</p>';return}
  el.innerHTML=c&&c.a?rows(c.a,true):'<p>Wczytywanie wyników…</p>';
  if(!hsBusy){hsBusy=true;const m=hsMap;fbTop(m).then(a=>{hsCache[m]={a,t:Date.now()}}).catch(e=>{hsCache[m]={a:null,t:Date.now()-50000,err:1}}).then(()=>{hsBusy=false;if(!$('scores').hidden&&hsTab==='g')renderScores()})}
  if(c&&c.err&&!c.a)el.innerHTML='<p>Lista globalna jest chwilowo niedostępna (brak internetu albo baza jeszcze nie włączona). Zakładka Lokalne działa bez sieci, a Twoje wyniki zostaną wysłane później.</p>'}
 window.HS={submit,flush:flushQ};flushQ();
 /* ustawienia */
 function renderSet(){$('sMus').value=SV.mv;$('sSfx').value=SV.sv;$('sMute').textContent='Dźwięk: '+(SV.muted?'wył.':'wł.');$('sQ').textContent='Grafika: '+(SV.q==='low'?'niska (szybsza)':'wysoka')}
 $('sMus').oninput=e=>{SV.mv=+e.target.value;save();applyAudio()};
 $('sSfx').oninput=e=>{SV.sv=+e.target.value;save();applyAudio()};
 $('sMute').onclick=()=>{SV.muted=!SV.muted;save();applyAudio();renderSet()};
 $('sQ').onclick=()=>{SV.q=SV.q==='low'?'high':'low';save();quality();renderSet()};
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
 let cst=0;const TT=['Kim jesteś?','Wybierz kolory','Ustaw rower'];
 function charStep(n){cst=Math.max(0,Math.min(2,n));for(let i=0;i<3;i++)$('cs'+i).hidden=i!==cst;[...$('cSteps').children].forEach((e,i)=>{e.className=i===cst?'on':i<cst?'done':''});$('cTitle').textContent=TT[cst];$('char').classList.toggle('tall',cst===2);$('cNext').textContent=cst<2?'Dalej':bikeEdit?'Zatwierdź i zacznij zjazd od nowa':'Dalej: wybierz trasę';$('cBack').textContent=bikeEdit?'Wróć do pauzy':cst?'Wstecz':'Menu główne';document.body.classList.toggle('lower',cst===2&&DESK.matches);const b=document.querySelector('#char .box');if(b)b.parentElement.scrollTop=0}
 window.charStep=charStep;
 function renderChar(){$('pname').value=SV.name;swatches($('swR'),'hr',50);swatches($('swF'),'hf',0);
  $('parts').innerHTML=PARTS.map(([k,n,w,l,r])=>`<div class="pc" data-c="${k}"><div class="ph"><span>${n}</span><em data-v="${k}">${SV.bike[k]}</em></div><div class="pw">${w}</div><input type="range" min="0" max="100" data-k="${k}" value="${SV.bike[k]}"><div class="poles"><div><b>◀ ${l[0]}</b>${l[1]}</div><div><b>${r[0]} ▶</b>${r[1]}</div></div></div>`).join('');
  const GR=[['Koła i hamulce',['tires','brakes']],['Zawieszenie',['fork','shock']],['Rama i napęd',['frame','gear']]];
  $('parts').querySelectorAll('.pc').forEach(c=>{c.dataset.g=GR.findIndex(g=>g[1].includes(c.dataset.c))});
  const tab=n=>{[...$('ptabs').children].forEach((b,i)=>b.classList.toggle('on',i===n));$('parts').querySelectorAll('.pc').forEach(c=>c.classList.toggle('hid',+c.dataset.g!==n))};
  $('ptabs').innerHTML='';GR.forEach((g,i)=>{const b=document.createElement('button');b.textContent=g[0];b.onclick=()=>tab(i);$('ptabs').appendChild(b)});tab(0);
  $('parts').querySelectorAll('.pc').forEach(c=>poleOn(c,SV.bike[c.dataset.c]));
  $('parts').querySelectorAll('input').forEach(i=>i.oninput=()=>{SV.bike[i.dataset.k]=+i.value;const c=i.closest('.pc');c.querySelector('[data-v]').textContent=i.value;poleOn(c,+i.value);save();renderStats()});renderStats();charStep(0)}
 $('pname').oninput=()=>{SV.name=$('pname').value.slice(0,14);save()};
 /* start */
 applyAudio();quality();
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
UI.go('title');

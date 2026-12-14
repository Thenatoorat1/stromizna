/* Ekrany: tytuł, kreator postaci, hiscore, ustawienia, credits, pauza. Wczytywany po game.js (współdzieli globalne). */
const UI=(()=>{
 const SCR=['title','char','scores','settings','credits','pause','menu'];
 let ret='title';
 const show=id=>{for(const s of SCR)$(s).hidden=s!==id;$('bMenu').hidden=!(mode==='play'&&id===null)};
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
 $('pMain').onclick=()=>{paused=false;mode='menu';$('hud').hidden=true;$('touch').hidden=true;$('back').hidden=true;rebuild();go('title')};
 /* tytuł */
 $('mStart').onclick=()=>{audioInit();au&&au.c.resume();go('char')};
 $('mHi').onclick=()=>go('scores');
 $('mSet').onclick=()=>{ret='title';go('settings')};
 $('mCred').onclick=()=>go('credits');
 $('hBack').onclick=$('crBack').onclick=()=>go('title');
 $('sBack').onclick=()=>go(ret);
 $('rBack').onclick=()=>go('char');
 $('cBack').onclick=()=>go('title');
 $('cNext').onclick=()=>{SV.name=($('pname').value||'').trim().slice(0,14);save();BK=BS();go('menu')};
 /* hiscore */
 const clk=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function renderScores(){const L=SV.scores.slice(0,10);$('hs').innerHTML=L.length?'<table><tr><th>#</th><th>Gracz</th><th>Wynik</th><th>Trasa</th><th>Czas</th></tr>'+L.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.n)}</td><td>${r.sc}</td><td>${esc(r.m)}${r.w?' ✓':` (${r.d} m)`}</td><td>${clk(r.t)}</td></tr>`).join('')+'</table>':'<p>Jeszcze nie ma wyników. Zjedź pierwszą trasę.</p>'}
 /* ustawienia */
 function renderSet(){$('sMus').value=SV.mv;$('sSfx').value=SV.sv;$('sMute').textContent='Dźwięk: '+(SV.muted?'wył.':'wł.');$('sQ').textContent='Grafika: '+(SV.q==='low'?'niska (szybsza)':'wysoka')}
 $('sMus').oninput=e=>{SV.mv=+e.target.value;save();applyAudio()};
 $('sSfx').oninput=e=>{SV.sv=+e.target.value;save();applyAudio()};
 $('sMute').onclick=()=>{SV.muted=!SV.muted;save();applyAudio();renderSet()};
 $('sQ').onclick=()=>{SV.q=SV.q==='low'?'high':'low';save();quality();renderSet()};
 /* kreator postaci */
 const PARTS=[['tires','Opony','miękkie, przyczepne ↔ twarde, szybkie'],['brakes','Hamulce','słabe ↔ mocne'],['fork','Widelec','miękki ↔ twardy'],['shock','Amortyzator','miękki ↔ twardy'],['frame','Rama','lekka ↔ stabilna'],['gear','Przełożenie','krótkie (przyspieszenie) ↔ długie (prędkość)']];
 const STATS=[['Przyspieszenie',()=>BK.acc,.7,1.3],['Prędkość maks.',()=>BK.vmax,27,33],['Przyczepność',()=>BK.grip,.85,1.15],['Hamowanie',()=>BK.brk,.7,1.3],['Amortyzacja',()=>1/BK.cush,.8,1.25],['Toczenie',()=>1/BK.roll,.8,1.25]];
 const HUES=[0,45,90,135,180,225,270,315];
 const hueCss=(h,r)=>r?`hsl(${(r+h)%360} 85% 52%)`:`hsl(${h} 85% 52%)`;
 function swatches(el,key,base){el.innerHTML='';const U=key==='hr'?HUEU.r:HUEU.f;HUES.forEach(h=>{const b=document.createElement('button');b.style.background=hueCss(h,base);b.title=h?`Odcień ${h}°`:'Oryginał';b.setAttribute('aria-pressed',SV[key]===h);b.onclick=()=>{SV[key]=h;U.value=h*Math.PI/180;save();swatches(el,key,base)};el.appendChild(b)})}
 function renderStats(){BK=BS();$('stats').innerHTML=STATS.map(([n,f,a,b])=>`<div class="st"><span>${n}</span><i><b style="width:${Math.round(Math.max(4,Math.min(100,(f()-a)/(b-a)*100)))}%"></b></i></div>`).join('')}
 function renderChar(){$('pname').value=SV.name;swatches($('swR'),'hr',50);swatches($('swF'),'hf',0);
  $('parts').innerHTML=PARTS.map(([k,n,h])=>`<div class="prow"><span>${n}<small>${h}</small></span><input type="range" min="0" max="100" data-k="${k}" value="${SV.bike[k]}"><span data-v="${k}">${SV.bike[k]}</span></div>`).join('');
  $('parts').querySelectorAll('input').forEach(i=>i.oninput=()=>{SV.bike[i.dataset.k]=+i.value;$('parts').querySelector(`[data-v=${i.dataset.k}]`).textContent=i.value;save();renderStats()});renderStats()}
 $('pname').oninput=()=>{SV.name=$('pname').value.slice(0,14);save()};
 /* start */
 applyAudio();quality();
 return{show,go,pause,resume};
})();
UI.go('title');

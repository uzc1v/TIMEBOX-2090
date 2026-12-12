const $=s=>document.querySelector(s);
const S={lang:Store.get('lang',detectLang()),theme:Store.get('theme','auto'),name:Store.get('name','Commander'),
 tasks:Store.get('tasks',[]),focus:Store.get('focus',{}),view:'dash',filter:'all',cf:'all',q:''};
const T=()=>I18N[S.lang]||I18N.uz;
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const day=()=>iso(new Date());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>Store.set('tasks',S.tasks);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2400)}
function applyTheme(){const d=S.theme==='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):S.theme;document.documentElement.dataset.theme=d;document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr'}
matchMedia('(prefers-color-scheme:light)').addEventListener('change',applyTheme);

// ---- starfield + shooting stars
(function () {
  const c = $('#stars'), x = c.getContext('2d');
  let st = [], meteor = null, nextMeteor = performance.now() + 2200;
  function rs() {
    c.width = innerWidth;
    c.height = innerHeight;
    st = Array.from({ length: Math.min(150, Math.floor(innerWidth / 8)) }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      z: Math.random() * 1.7 + 0.4,
      p: Math.random() * Math.PI * 2
    }));
  }
  rs();
  addEventListener('resize', rs);
  const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function spawnMeteor() {
    meteor = { x: Math.random() * c.width * 0.8 + c.width * 0.1, y: Math.random() * c.height * 0.25, vx: -8, vy: 4.5, life: 1 };
  }
  (function f(now = 0) {
    x.clearRect(0, 0, c.width, c.height);
    const light = document.documentElement.dataset.theme === 'light';
    st.forEach(s => {
      if (!rm) {
        s.y += s.z * 0.2;
        s.p += 0.03;
        if (s.y > c.height) { s.y = -4; s.x = Math.random() * c.width; }
      }
      const alpha = light ? 0.22 + 0.18 * Math.sin(s.p) : 0.4 + 0.45 * Math.sin(s.p);
      x.fillStyle = light ? `rgba(0,122,255,${alpha})` : `rgba(186,230,253,${alpha})`;
      x.fillRect(s.x, s.y, s.z, s.z);
    });
    if (!rm) {
      if (!meteor && now > nextMeteor) { spawnMeteor(); nextMeteor = now + 4200 + Math.random() * 4000; }
      if (meteor) {
        meteor.x += meteor.vx; meteor.y += meteor.vy; meteor.life -= 0.025;
        const g = x.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 11, meteor.y - meteor.vy * 11);
        g.addColorStop(0, `rgba(56,189,248,${meteor.life})`);
        g.addColorStop(1, 'rgba(192,132,252,0)');
        x.strokeStyle = g; x.lineWidth = 2;
        x.beginPath(); x.moveTo(meteor.x, meteor.y);
        x.lineTo(meteor.x - meteor.vx * 11, meteor.y - meteor.vy * 11); x.stroke();
        if (meteor.life <= 0) meteor = null;
      }
      requestAnimationFrame(f);
    }
  })();
})();

// ---- nav with colored Apple-style icon badges
const NAV=['dash','tasks','time','focus','ai','settings'];
function renderNav(){
  $('#nav').innerHTML=`<div class="brand">${iconBadge('time')}<span>TIMEBOX <b>2090</b></span></div>`+
    NAV.map(k=>`<button data-v="${k}" class="${S.view===k?'on':''}" aria-label="${T()[k]}">${iconBadge(k,true)}<span>${T()[k]}</span></button>`).join('');
  document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{S.view=b.dataset.v;Sound.beep(520);render()});
}
function renderTop(){
  $('#top').innerHTML=`<div class="row"><span class="avatar-pill">${iconBadge(S.avatar||'rocket')}</span><h2>${T()[S.view]}</h2></div><div class="mono" id="topClock"></div>`;
  tick();
}
function tick(){
  const e=$('#topClock');if(e)e.textContent=new Date().toLocaleString(S.lang==='uz'?'uz-UZ':S.lang,{dateStyle:'medium',timeStyle:'medium'});
  const c=$('#bigClock');if(c)c.textContent=new Date().toLocaleTimeString('en-GB');
}
setInterval(tick,1000);
let timers=[];const clearT=()=>{timers.forEach(clearInterval);timers=[]};
function render(){clearT();renderNav();renderTop();const v=$('#view');v.innerHTML='';views[S.view](v)}

// ---- views
const views={
dash(v){const o=S.tasks.filter(t=>!t.done),d=S.tasks.length-o.length,pct=S.tasks.length?Math.round(d/S.tasks.length*100):0,f=S.focus[day()]||{min:0,n:0};
 v.innerHTML=`<div class="grid">
 <div class="card"><div class="card-title">${iconBadge('time',true)}<span>${T().hello}, ${esc(S.name)}</span></div><div class="big" id="bigClock"></div></div>
 <div class="card"><div class="card-title">${iconBadge('tasks',true)}<span>${T().open}</span></div><div class="big">${o.length}</div><div class="bar"><i style="width:${pct}%"></i></div><small>${T().done}: ${d} (${pct}%)</small></div>
 <div class="card"><div class="card-title">${iconBadge('focus',true)}<span>${T().focusToday}</span></div><div class="big">${f.min}</div><small>${T().sessions}: ${f.n}</small></div>
 <div class="card"><div class="card-title">${iconBadge('habits',true)}<span>${T().next}</span></div>${o.slice(0,4).map(t=>`<div class="task"><span class="t">${esc(t.title)}</span><span class="tag p-${t.p}">${T()[t.p]}</span></div>`).join('')||`<div class="empty">${T().empty}</div>`}</div>
 <div class="card"><div class="card-title">${iconBadge('ai',true)}<span>${T().quick}</span></div><div class="row" style="margin-top:8px"><button class="btn pri" data-g="daily">${rawIcon('daily')} ${T().daily}</button><button class="btn" data-g="vision">${rawIcon('vision')} ${T().vision}</button><button class="btn" data-g="tasks">${rawIcon('tasks')} ${T().tasks}</button></div></div></div>`;
 v.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.view=b.dataset.g;render()});tick()},
tasks(v){v.innerHTML=`<div class="card"><div class="row"><input id="nt" placeholder="${T().ph}" maxlength="120"><select id="np"><option value="high">${T().high}</option><option value="med" selected>${T().med}</option><option value="low">${T().low}</option></select><select id="nc">${['work','personal','study'].map(k=>`<option value="${k}">${T()['c_'+k]}</option>`).join('')}</select><input id="nd" type="date" style="flex:0"><button class="btn pri" id="na">${T().add}</button></div>
 <div class="row" style="margin-top:10px"><input id="sq" placeholder="${T().search}" value="${esc(S.q)}"><select id="sf">${['all','high','med','low'].map(k=>`<option value="${k}" ${S.filter===k?'selected':''}>${T()[k]}</option>`).join('')}</select><select id="sc">${['all','work','personal','study'].map(k=>`<option value="${k}" ${S.cf===k?'selected':''}>${k==='all'?T().all:T()['c_'+k]}</option>`).join('')}</select></div><div id="tl"></div></div>`;
 const list=()=>{const L=S.tasks.filter(t=>(S.filter==='all'||t.p===S.filter)&&(S.cf==='all'||t.c===S.cf)&&t.title.toLowerCase().includes(S.q.toLowerCase()));
  $('#tl').innerHTML=L.map(t=>`<div class="task ${t.done?'done':''}"><input type="checkbox" data-i="${t.id}" ${t.done?'checked':''} aria-label="${T().done}"><span class="t">${esc(t.title)}${t.dl?` <small class="${t.dl<day()&&!t.done?'p-high':''}">· ${esc(t.dl)}</small>`:''}</span><span class="tag p-${t.p}">${T()[t.p]}</span>${t.c?`<small style="color:var(--mu)">${T()['c_'+t.c]}</small>`:''}<button class="btn sm" data-e="${t.id}">${rawIcon('edit')}</button><button class="btn sm" data-d="${t.id}" aria-label="${T().del}">${rawIcon('trash')}</button></div>`).join('')||`<div class="empty">${T().empty}</div>`;
  $('#tl').querySelectorAll('[data-i]').forEach(c=>c.onchange=()=>{const t=S.tasks.find(x=>x.id==c.dataset.i);t.done=c.checked;t.doneAt=c.checked?day():null;save();Sound.beep(c.checked?900:500);list()});
  $('#tl').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.tasks=S.tasks.filter(x=>x.id!=b.dataset.d);save();Sound.beep(300);list()});
  $('#tl').querySelectorAll('[data-e]').forEach(b=>b.onclick=async()=>{const t=S.tasks.find(x=>x.id==b.dataset.e),r=await modal(T().edit,[{k:'title',label:T().ph,value:t.title},{k:'p',label:T().prio,value:t.p,opts:['high','med','low'].map(k=>[k,T()[k]])},{k:'c',label:T().cat,value:t.c||'work',opts:['work','personal','study'].map(k=>[k,T()['c_'+k]])},{k:'dl',label:T().dl,type:'date',value:t.dl}]);if(r&&r.title.trim()){Object.assign(t,{title:r.title.trim().slice(0,120),p:r.p,c:r.c,dl:r.dl});save();list()}})};
 const add=()=>{const t=$('#nt').value.trim();if(!t)return;S.tasks.unshift({id:Date.now(),title:t,p:$('#np').value,c:$('#nc').value,dl:$('#nd').value,done:false});save();$('#nt').value='';Sound.beep(700);list()};
 $('#na').onclick=add;$('#nt').onkeydown=e=>{if(e.key==='Enter')add()};
 $('#sq').oninput=e=>{S.q=e.target.value;list()};$('#sf').onchange=e=>{S.filter=e.target.value;list()};$('#sc').onchange=e=>{S.cf=e.target.value;list()};list()},
time(v){const Z=['Asia/Tashkent','Europe/London','America/New_York','Asia/Tokyo','Europe/Moscow'];
 v.innerHTML=`<div class="grid"><div class="card"><div class="card-title">${iconBadge('planet',true)}<span>${T().world}</span></div>${Z.map(z=>`<div class="task"><span class="t">${z.split('/')[1].replace('_',' ')}</span><b class="mono" data-z="${z}"></b></div>`).join('')}</div>
 <div class="card"><div class="card-title">${iconBadge('time',true)}<span>${T().lap}</span></div><div class="big" id="sw">00:00.0</div><div class="row"><button class="btn pri" id="sws">${T().start}</button><button class="btn" id="swr">${T().reset}</button></div></div>
 <div class="card"><div class="card-title">${iconBadge('focus',true)}<span>${T().timer}</span></div><div class="big" id="tm">05:00</div><div class="row"><input id="tmin" type="number" min="1" max="999" value="5" style="flex:0;width:90px" aria-label="${T().minutes}"><button class="btn pri" id="tms">${T().start}</button><button class="btn" id="tmr">${T().reset}</button></div></div></div>`;
 const wz=()=>v.querySelectorAll('[data-z]').forEach(e=>e.textContent=new Date().toLocaleTimeString('en-GB',{timeZone:e.dataset.z}));wz();timers.push(setInterval(wz,1000));
 const fm=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
 let sw=0,swt=null,swb=0;const swu=()=>$('#sw').textContent=fm(sw)+'.'+Math.floor(sw%1000/100);
 $('#sws').onclick=()=>{Sound.beep();if(swt){clearInterval(swt);swt=null;$('#sws').textContent=T().start}else{swb=Date.now()-sw;swt=setInterval(()=>{sw=Date.now()-swb;swu()},100);timers.push(swt);$('#sws').textContent=T().pause}};
 $('#swr').onclick=()=>{clearInterval(swt);swt=null;sw=0;swu();$('#sws').textContent=T().start};
 let tl=0,tt=null;const tu=()=>$('#tm').textContent=fm(tl);
 $('#tms').onclick=()=>{Sound.beep();if(tt){clearInterval(tt);tt=null;$('#tms').textContent=T().start;return}
  if(tl<=0)tl=Math.max(1,+$('#tmin').value||1)*60000;const end=Date.now()+tl;$('#tms').textContent=T().pause;
  tt=setInterval(()=>{tl=end-Date.now();if(tl<=0){tl=0;clearInterval(tt);tt=null;tu();$('#tms').textContent=T().start;Sound.alert();toast(T().timeUp)}else tu()},250);timers.push(tt)};
 $('#tmr').onclick=()=>{clearInterval(tt);tt=null;tl=Math.max(1,+$('#tmin').value||1)*60000;tu();$('#tms').textContent=T().start};
 tl=300000;tu()},
focus(v){const P={work:25,brk:5};let mode='work',left=P.work*60,run=null;
 v.innerHTML=`<div class="card" style="max-width:480px;margin:auto;text-align:center"><div class="row" style="justify-content:center"><button class="btn" data-m="work">${T().work}</button><button class="btn" data-m="brk">${T().brk}</button></div>
 <div class="big" id="fc" style="font-size:clamp(3rem,16vw,5rem);margin:18px 0"></div><div class="row" style="justify-content:center"><input id="fm" type="number" min="1" max="180" value="25" style="flex:0;width:84px" aria-label="${T().minutes}"><button class="btn pri" id="fs">${T().start}</button><button class="btn" id="fr">${T().reset}</button></div>
 <p id="fst" style="color:var(--mu);margin-top:14px"></p></div>`;
 const fm=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 const u=()=>{$('#fc').textContent=fm(left);const f=S.focus[day()]||{min:0,n:0};$('#fst').textContent=`${T().sessions}: ${f.n} · ${f.min} min`};
 const stop=()=>{clearInterval(run);run=null;$('#fs').textContent=T().start};
 v.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{stop();mode=b.dataset.m;$('#fm').value=P[mode];left=P[mode]*60;u()});
 $('#fm').onchange=()=>{P[mode]=Math.min(180,Math.max(1,+$('#fm').value||1));if(!run){left=P[mode]*60;u()}};
 $('#fs').onclick=()=>{Sound.beep();if(run){stop();return}const end=Date.now()+left*1000;$('#fs').textContent=T().pause;
  run=setInterval(()=>{left=Math.round((end-Date.now())/1000);if(left<=0){left=0;stop();Sound.alert();toast(T().focusEnd);
   if(mode==='work'){const f=S.focus[day()]||{min:0,n:0};f.min+=P.work;f.n++;S.focus[day()]=f;Store.set('focus',S.focus)}left=P[mode]*60}u()},500);timers.push(run)};
 $('#fr').onclick=()=>{stop();left=P[mode]*60;u()};u()},
ai(v){v.innerHTML=`<div class="card"><p style="color:var(--warn)">${Store.get('aiCfg',{}).key?'':T().demo}</p><div class="chips">${['c1','c2','c3'].map(k=>`<button class="btn sm" data-c="${k}">${T()[k]}</button>`).join('')}</div><div class="chat" id="ch"></div><div class="row" style="margin-top:10px"><input id="ci" placeholder="${T().askPh}" maxlength="200"><button class="btn pri" id="cs">${T().send}</button></div></div>`;
 const m=(t,me)=>{const d=document.createElement('div');d.className='msg'+(me?' me':'');d.textContent=t;$('#ch').append(d);$('#ch').scrollTop=1e9};
 const go=async q=>{q=q.trim();if(!q)return;m(q,1);$('#ci').value='';Sound.beep(740);const f=(S.focus[day()]||{min:0}).min;m(await AI.ask(q,{tasks:S.tasks,T:T(),focus:f,addTask:t=>{S.tasks.unshift({id:Date.now(),title:t.slice(0,120),p:'med',dl:'',c:'work',done:false});save()}}))};
 m(Store.get('aiCfg',{}).key?'AI: remote endpoint':T().demo);$('#cs').onclick=()=>go($('#ci').value);$('#ci').onkeydown=e=>{if(e.key==='Enter')go(e.target.value)};
 v.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>go(T()[b.dataset.c]))},
settings(v){const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${k}" ${cur===k?'selected':''}>${l}</option>`).join('')}</select>`;
 v.innerHTML=`<div class="card" style="max-width:560px"><div class="grid" style="grid-template-columns:1fr"><label>${T().name}<br><input id="sn" value="${esc(S.name)}" maxlength="30"></label>
 <label>${T().lang}<br>${sel('sl',[['uz','O‘zbekcha'],['en','English'],['ru','Русский']],S.lang)}</label>
 <label>${T().theme}<br>${sel('st',[['auto',T().auto],['dark',T().dark],['light',T().light]],S.theme)}</label>
 <label><input type="checkbox" id="so" ${Sound.on?'checked':''}> ${T().sound}</label>
 <label>${T().vol}<br><input type="range" id="sv" min="0" max="1" step=".05" value="${Sound.vol}"></label></div></div>`;
 $('#sn').onchange=e=>{S.name=e.target.value.trim()||'Commander';Store.set('name',S.name);toast(T().saved)};
 $('#sl').onchange=e=>{S.lang=e.target.value;Store.set('lang',S.lang);applyTheme();render()};
 $('#st').onchange=e=>{S.theme=e.target.value;Store.set('theme',S.theme);applyTheme()};
 const snd=()=>{Sound.init();Sound.set($('#so').checked,+$('#sv').value);Sound.beep()};$('#so').onchange=snd;$('#sv').onchange=snd}
};

// ---- boot
function boot(){applyTheme();$('#skip').textContent=T().skip;$('#introTag').textContent=T().tag;
 let done=false;const enter=()=>{if(done)return;done=true;$('#intro').classList.add('out');$('#app').hidden=false;render();setTimeout(()=>$('#intro').remove(),900)};
 $('#skip').onclick=()=>{Sound.init();enter()};setTimeout(enter,3200);
 addEventListener('pointerdown',()=>Sound.init(),{once:true})}
boot();

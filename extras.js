const X={en:{c_work:'Work',c_personal:'Personal',c_study:'Study',cdn:'Countdown',cdAdd:'Add countdown',cdName:'Name',hist:'Focus history',avatar:'Profile Icon'},
ru:{c_work:'Работа',c_personal:'Личное',c_study:'Учёба',cdn:'Обратный отсчёт',cdAdd:'Добавить отсчёт',cdName:'Название',hist:'История фокуса',avatar:'Иконка профиля'},
uz:{c_work:'Ish',c_personal:'Shaxsiy',c_study:"O'qish",cdn:'Teskari sanoq',cdAdd:"Sanoq qo'shish",cdName:'Nomi',hist:'Fokus tarixi',avatar:'Profil belgisi'}};
for(const l in X)Object.assign(I18N[l],X[l]);
for(const c of ['tr','de','ko','ar'])Object.assign(I18N[c],X.en);

S.avatar=Store.get('avatar','rocket');if(!ICONS[S.avatar])S.avatar='rocket';
S.cd=Store.get('cd',[]);
function modal(title,fields){return new Promise(res=>{const o=document.createElement('div');o.className='ov';
 o.innerHTML=`<form class="card md" role="dialog" aria-modal="true"><h3>${esc(title)}</h3>${fields.map(f=>`<label>${esc(f.label||'')}${f.opts?`<select name="${f.k}">${f.opts.map(([k,l])=>`<option value="${k}" ${k===f.value?'selected':''}>${esc(l)}</option>`).join('')}</select>`:`<input name="${f.k}" type="${f.type||'text'}" value="${esc(f.value||'')}" maxlength="120">`}</label>`).join('')}<div class="row"><button class="btn pri" type="submit">OK</button><button class="btn" type="button" id="mc">✕</button></div></form>`;
 const close=v=>{o.remove();removeEventListener('keydown',kd);res(v)},kd=e=>{if(e.key==='Escape')close(null)};addEventListener('keydown',kd);
 o.querySelector('form').onsubmit=e=>{e.preventDefault();close(Object.fromEntries(new FormData(e.target)))};o.querySelector('#mc').onclick=()=>close(null);
 o.onpointerdown=e=>{if(e.target===o)close(null)};document.body.append(o);o.querySelector('input,select').focus()})}
const ask=(l,v)=>modal(l,[{k:'v',value:v}]).then(r=>r?r.v:null);

const oT=views.time;views.time=function(v){oT(v);const c=document.createElement('div');c.className='card';c.innerHTML=`<div class="card-title">${iconBadge('daily',true)}<span>${T().cdn}</span></div><div id="cdl"></div><button class="btn pri" id="cda" style="margin-top:10px">${T().cdAdd}</button>`;v.querySelector('.grid').append(c);
 const left=d=>{let ms=new Date(d+'T00:00')-Date.now();if(ms<=0)return '0';const s=Math.floor(ms/1e3);return `${Math.floor(s/86400)}d ${Math.floor(s%86400/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`};
 const upd=()=>c.querySelectorAll('[data-ct]').forEach(e=>e.textContent=left(e.dataset.ct));
 const draw=()=>{c.querySelector('#cdl').innerHTML=S.cd.map((x,i)=>`<div class="task"><span class="t">${esc(x.name)}</span><b class="mono" data-ct="${esc(x.date)}"></b><button class="btn sm" data-x="${i}">${rawIcon('trash')}</button></div>`).join('')||`<div class="empty">${T().empty}</div>`;
  c.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{S.cd.splice(+b.dataset.x,1);Store.set('cd',S.cd);draw()});upd()};
 c.querySelector('#cda').onclick=async()=>{const r=await modal(T().cdAdd,[{k:'name',label:T().cdName},{k:'date',label:T().dl,type:'date'}]);if(r&&r.name.trim()&&r.date){S.cd.push({name:r.name.trim().slice(0,60),date:r.date});Store.set('cd',S.cd);draw()}};
 draw();timers.push(setInterval(upd,1000))};

const oS2=views.settings;views.settings=function(v){oS2(v);const g=v.querySelector('.card .grid'),d=document.createElement('div');
 d.innerHTML=`<div style="margin-bottom:6px">${T().avatar}</div><div class="row">${['rocket','bot','planet','spark','shield','crown'].map(a=>`<button class="btn ${a===S.avatar?'pri':''}" data-av="${a}">${iconBadge(a,true)}</button>`).join('')}</div>`;g.append(d);
 d.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{S.avatar=b.dataset.av;Store.set('avatar',S.avatar);render()})};

const oF=views.focus;views.focus=function(v){oF(v);const c=document.createElement('div');c.className='card';c.style.cssText='max-width:480px;margin:16px auto 0';
 const ks=Object.keys(S.focus).sort().reverse().slice(0,10);c.innerHTML=`<div class="card-title">${iconBadge('stats',true)}<span>${T().hist}</span></div>`+(ks.map(k=>`<div class="task"><span class="t">${k}</span><b>${S.focus[k].n} × · ${S.focus[k].min} min</b></div>`).join('')||`<div class="empty">${T().empty}</div>`);v.append(c)};

const CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
function loadThree(){return window.THREE?Promise.resolve():new Promise((ok,no)=>{const l=src=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();src===CDN?no():l(CDN)};document.head.append(s)};l('js/vendor/three.min.js')})}
function hero(card){const cv=card.querySelector('canvas');loadThree().then(()=>{
 const w=card.clientWidth,h=card.clientHeight,r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(w,h,false);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,w/h,.1,100);cam.position.z=6;
 const mk=(g,c,o)=>new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,wireframe:true,transparent:true,opacity:o}));
 const a=mk(new THREE.TorusKnotGeometry(1.3,.35,90,10),0x38bdf8,.72),b=mk(new THREE.IcosahedronGeometry(2.2,1),0xc084fc,.28);sc.add(a,b);
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(900).map(()=>(Math.random()-.5)*14),3));sc.add(new THREE.Points(pg,new THREE.PointsMaterial({color:0x9fe8ff,size:.04})));
 card.onpointermove=e=>{const rx=(e.offsetY/h-.5)*2.2,ry=(e.offsetX/w-.5)*2.2;b.rotation.x=rx;b.rotation.y=ry;a.rotation.z=ry*.4};
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 (function f(){if(!document.body.contains(cv)){r.dispose();return}if(!document.hidden){a.rotation.x+=.006;a.rotation.y+=.01;b.rotation.y-=.003;r.render(sc,cam)}if(!rm)requestAnimationFrame(f)})()}).catch(()=>hero2d(card))}
const oD=views.dash;views.dash=function(v){oD(v);const c=document.createElement('div');c.className='card hero';c.innerHTML='<canvas></canvas><b class="mono lbl">TIMEBOX 2090</b>';v.querySelector('.grid').prepend(c);hero(c);upc(v)};
const Y={en:{prio:'Priority',aiCfg:'AI connection (optional)',aiUrl:'Endpoint URL',aiModel:'Model',aiKey:'API key',aiNote:'Any OpenAI-compatible chat endpoint. The key stays in this browser and is sent only to that URL. Without it, local demo mode is used.',uis:'Interface sounds',amb:'Cosmic ambience'},
ru:{prio:'Приоритет',aiCfg:'Подключение AI (необязательно)',aiUrl:'URL эндпоинта',aiModel:'Модель',aiKey:'API-ключ',aiNote:'Любой OpenAI-совместимый чат-эндпоинт. Ключ хранится только в этом браузере и отправляется только на этот URL. Без него работает локальный демо-режим.',uis:'Звуки интерфейса',amb:'Космический эмбиент'},
uz:{prio:'Muhimlik',aiCfg:"AI ulanishi (ixtiyoriy)",aiUrl:'Endpoint URL',aiModel:'Model',aiKey:'API kalit',aiNote:"Har qanday OpenAI-mos chat endpoint. Kalit faqat shu brauzerda saqlanadi va faqat shu URL ga yuboriladi. Usiz lokal demo rejim ishlaydi.",uis:'Interfeys tovushlari',amb:'Kosmik fon'}};
for(const l in Y)Object.assign(I18N[l],Y[l]);
for(const c of ['tr','de','ko','ar'])Object.assign(I18N[c],Y.en);

function upc(v){const t=day(),L=S.events.filter(e=>e.date>=t).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))).slice(0,4),od=S.tasks.filter(x=>!x.done&&x.dl&&x.dl<t).length,c=document.createElement('div');c.className='card';
 c.innerHTML=`<div class="card-title">${iconBadge('cal',true)}<span>${T().events}</span></div>`+(L.map(e=>`<div class="task"><b class="mono">${esc(e.date.slice(5))} ${esc(e.time||'')}</b><span class="t">${esc(e.title)}</span></div>`).join('')||`<div class="empty">${T().noEv}</div>`)+(od?`<small class="p-high">${T().overdue}: ${od}</small>`:'');v.querySelector('.grid').append(c)}
const oS3=views.settings;views.settings=function(v){oS3(v);const g=v.querySelector('.card .grid'),cfg=Store.get('aiCfg',{}),a=document.createElement('div');
 a.innerHTML=`<h3>${T().aiCfg}</h3><small style="color:var(--mu)">${T().aiNote}</small><label>${T().aiUrl}<input id="au" value="${esc(cfg.url||'')}" placeholder="https://…/v1/chat/completions"></label><label>${T().aiModel}<input id="am" value="${esc(cfg.model||'')}"></label><label>${T().aiKey}<input id="ak" type="password" autocomplete="off" value="${esc(cfg.key||'')}"></label><label><input type="checkbox" id="pu" ${Sound.ui?'checked':''}> ${T().uis}</label><label><input type="checkbox" id="pa" ${Sound.ambOn?'checked':''}> ${T().amb}</label>`;g.append(a);
 ['#au','#am','#ak'].forEach(s=>$(s).onchange=()=>{Store.set('aiCfg',{url:$('#au').value.trim(),model:$('#am').value.trim(),key:$('#ak').value.trim()});toast(T().saved)});
 $('#pu').onchange=$('#pa').onchange=()=>{Sound.init();Sound.prefs($('#pu').checked,$('#pa').checked)}};

function hero2d(card){const cv=card.querySelector('canvas'),w=card.clientWidth,h=card.clientHeight,dpr=Math.min(devicePixelRatio,1.5);cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const P=Array.from({length:180},(_,i)=>{const t=i/180*Math.PI*2;return[(Math.sin(t)+2*Math.sin(2*t))*.55,(Math.cos(t)-2*Math.cos(2*t))*.55,-Math.sin(3*t)*.9]}),rm=matchMedia('(prefers-reduced-motion:reduce)').matches;let a=0;
 (function f(){if(!document.body.contains(cv))return;a+=.012;const c=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#38bdf8',ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(a*.6),sb=Math.sin(a*.6);
  x.clearRect(0,0,w,h);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=1.5;x.shadowColor=c;x.shadowBlur=8;
  const q=P.map(([X,Y,Z])=>{const x1=X*ca+Z*sa,z1=-X*sa+Z*ca,y1=Y*cb-z1*sb,z2=Y*sb+z1*cb,k=5/(5+z2);return[w/2+x1*k*h*.2,h/2+y1*k*h*.2,k]});
  q.forEach((p,i)=>{const n=q[(i+1)%q.length];x.globalAlpha=Math.min(1,.25+(p[2]-.7)*1.4);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(n[0],n[1]);x.stroke()});
  x.globalAlpha=.5;for(let i=0;i<q.length;i+=9){x.beginPath();x.arc(q[i][0],q[i][1],2*q[i][2],0,7);x.fill()}
  if(!rm)requestAnimationFrame(f)})()}
